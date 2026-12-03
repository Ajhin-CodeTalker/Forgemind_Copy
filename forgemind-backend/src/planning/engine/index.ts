import rawConfig from './config.json';

export interface Money { centavos: number; currency: string }
export interface CostRange { min: number; max: number; currency: string; unit: string; date: string; source: string }
export interface SlotPlan { cap: number; spent: number; planned: number | null; status: 'unknown' | 'ok' | 'warning' | 'over'; locked: boolean; bought: boolean; priority?: number; accepted_overspend?: boolean; component_id?: string; label?: string; type?: string; estimate?: CostRange | null }
export interface ProjectPlanState { expenses?: import('../expenses').Expense[]; currency: string; budget_total: number; contingency: number; reserved_overrun: number; slots: Record<string, SlotPlan>; resources: { skill: string; deadline: string | null; owned: string[]; local_project_id?: string }; ledger_version: number }
export interface LedgerEntry { version: number; before: ProjectPlanState; after: ProjectPlanState; reason: string }
const allowedAi = ['currency', 'budget_total', 'contingency', 'reserved_overrun', 'slots', 'resources', 'ledger_version'] as const;
type AiField = typeof allowedAi[number] | 'slots.accepted_overspend';
export interface EngineConfig { slotWeights: Record<string, number>; contingencyPercent: number; overspendWarningPercent: number; rebalanceMode: 'priority' | 'proportional'; maxDonorReductionPercent: number; unknownCostDonation: 'none' | 'limited'; currencies: string[]; resourceSkills: string[]; aiFields: AiField[] }
function fail(message: string): never { throw new Error(`Planning engine: ${message}`); }
function integer(value: number, label: string) { if (!Number.isSafeInteger(value) || value < 0) fail(`${label} must be nonnegative safe integer centavos`); return value; }
export function validateConfig(value: unknown): EngineConfig {
  const c = value as EngineConfig;
  if (!c || typeof c !== 'object' || !c.slotWeights || typeof c.slotWeights !== 'object' || Array.isArray(c.slotWeights) || !Object.keys(c.slotWeights).length || Object.entries(c.slotWeights).some(([k, v]) => !/^[a-z][a-z_]*$/.test(k) || !Number.isSafeInteger(v) || v <= 0)) fail('config.slotWeights requires named positive integer weights');
  for (const key of ['contingencyPercent', 'overspendWarningPercent', 'maxDonorReductionPercent'] as const) if (!Number.isInteger(c[key]) || c[key] < 0 || c[key] > 100) fail(`config.${key} must be an integer percent from 0 to 100`);
  if (!['none', 'limited'].includes(c.unknownCostDonation)) fail('config.unknownCostDonation invalid');
  if (!['priority', 'proportional'].includes(c.rebalanceMode)) fail('config.rebalanceMode invalid');
  if (!Array.isArray(c.currencies) || !c.currencies.length || c.currencies[0] !== 'PHP' || c.currencies.some(x => typeof x !== 'string' || !/^[A-Z]{3}$/.test(x)) || new Set(c.currencies).size !== c.currencies.length) fail('config.currencies requires PHP first and unique currency codes');
  if (!Array.isArray(c.aiFields) || !c.aiFields.length || c.aiFields.some(x => ![...allowedAi, 'slots.accepted_overspend'].includes(x)) || new Set(c.aiFields).size !== c.aiFields.length) fail('config.aiFields contains invalid or duplicate fields');
  if (!Array.isArray(c.resourceSkills) || !c.resourceSkills.length || c.resourceSkills.some(x => typeof x !== 'string' || !/^[a-z_]+$/.test(x)) || new Set(c.resourceSkills).size !== c.resourceSkills.length) fail('config.resourceSkills requires unique skill codes');
  return structuredClone(c);
}
export const config = validateConfig(rawConfig);
export function money(centavos: number, currency = config.currencies[0]): Money { integer(centavos, 'money'); if (!config.currencies.includes(currency)) fail('unsupported currency'); return { centavos, currency }; }
function sum(values: number[]) { return integer(values.reduce((a, b) => a + b, 0), 'sum'); }
/** Hamilton largest remainder, ties in input order. BigInt prevents intermediate rounding. */
export function allocate(total: number, weights: number[]): number[] {
  integer(total, 'total'); weights.forEach(w => integer(w, 'weight'));
  const denominator = weights.reduce((a, b) => a + BigInt(b), 0n);
  if (!denominator) { if (total) fail('no eligible allocation weight'); return weights.map(() => 0); }
  const products = weights.map(w => BigInt(total) * BigInt(w));
  const result = products.map(p => Number(p / denominator));
  const order = products.map((p, i) => ({ i, remainder: p % denominator })).sort((a, b) => a.remainder === b.remainder ? a.i - b.i : a.remainder > b.remainder ? -1 : 1);
  const remainder = total - sum(result);
  for (let j = 0; j < remainder; j++) result[order[j].i]++;
  return result;
}
export interface Piece { id: string; materials: { id: string; quantity: number; unit: string }[]; shipping?: CostRange; tools?: string[] }
export type Estimate = { status: 'unknown'; excluded: string[]; shipping: CostRange | null; tools: string[] } | { status: 'estimated' | 'owned'; range: CostRange; shipping: CostRange | null; tools: string[]; excluded: string[] };
function validDate(date: string) { const timestamp = Date.parse(date); return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date; }
function range(r: CostRange, currency: string) { money(r.min, r.currency); money(r.max, r.currency); if (r.currency !== currency || r.max < r.min || !r.unit || !r.source || !validDate(r.date)) fail('invalid price range/unit/date/source/currency'); return r; }
export function estimatePieceCost(piece: Piece, materials: readonly string[], priceData: Record<string, CostRange>, owned: readonly string[], currency = config.currencies[0]): Estimate {
  money(0, currency);
  if (owned.includes(piece.id)) return { status: 'owned', range: { min: 0, max: 0, currency, unit: 'piece', date: '1970-01-01', source: 'owned: no new purchase' }, shipping: null, tools: [], excluded: [] };
  const shipping = piece.shipping ? range(piece.shipping, currency) : null;
  const excluded = piece.materials.filter(m => !materials.includes(m.id) || !priceData[m.id]).map(m => m.id);
  if (!piece.materials.length || excluded.length) return { status: 'unknown', excluded: excluded.length ? excluded : [piece.id], shipping, tools: [...new Set(piece.tools ?? [])] };
  const prices = piece.materials.map(m => { integer(m.quantity, 'material quantity'); const p = range(priceData[m.id], currency); if (m.unit !== p.unit) fail('material unit mismatch'); return { ...p, min: integer(p.min * m.quantity, 'minimum'), max: integer(p.max * m.quantity, 'maximum') }; });
  return { status: 'estimated', range: { min: sum(prices.map(p => p.min)), max: sum(prices.map(p => p.max)), currency, unit: 'piece', date: prices.map(p => p.date).sort()[0], source: [...new Set(prices.map(p => p.source))].join('; ') }, shipping, tools: [...new Set(piece.tools ?? [])], excluded: [] };
}
export function totalEstimates(estimates: Record<string, Estimate>, currency = config.currencies[0]) {
  money(0, currency);
  const excluded = Object.keys(estimates).filter(id => estimates[id].status === 'unknown');
  const known = Object.values(estimates).filter((e): e is Exclude<Estimate, { status: 'unknown' }> => e.status !== 'unknown');
  known.forEach(e => { range(e.range, currency); if (e.shipping) range(e.shipping, currency); });
  return { currency, min: sum(known.map(e => sum([e.range.min, e.shipping?.min ?? 0]))), max: sum(known.map(e => sum([e.range.max, e.shipping?.max ?? 0]))), excluded, tools: [...new Set(Object.values(estimates).flatMap(e => e.tools))] };
}
export function proposeCaps(total: Money, slots: string[], weights = config.slotWeights, costRanges: Record<string, CostRange> = {}, owned: readonly string[] = [], locks: Record<string, number> = {}) {
  money(total.centavos, total.currency);
  if (new Set(slots).size !== slots.length || slots.some(s => !Object.hasOwn(config.slotWeights, s))) fail('unknown or duplicate slot');
  if (Object.keys(locks).some(s => !slots.includes(s))) fail('lock references absent slot');
  const contingency = allocate(total.centavos, [config.contingencyPercent, 100 - config.contingencyPercent])[0];
  const caps: Record<string, number> = {};
  for (const s of slots) { if (owned.includes(s) && locks[s]) fail('owned slot conflicts with nonzero lock'); if (Object.hasOwn(locks, s)) caps[s] = integer(locks[s], 'locked cap'); else if (owned.includes(s)) caps[s] = 0; }
  const remaining = total.centavos - contingency - sum(Object.values(caps));
  if (remaining < 0) fail('locked caps exceed available budget');
  const eligible = slots.filter(s => !Object.hasOwn(caps, s));
  // Range midpoint influences relative weights; unknown ranges retain the known mean.
  const known = eligible.filter(s => costRanges[s]).map(s => { const r = range(costRanges[s], total.currency); return sum([r.min, r.max]); });
  const mean = known.length ? Math.max(1, Number(BigInt(sum(known)) / BigInt(known.length))) : 1;
  const adjusted = eligible.map(s => { const w = weights[s]; if (!Number.isSafeInteger(w) || w <= 0) fail('invalid slot weight'); const r = costRanges[s]; return integer(w * (r ? Math.max(1, sum([r.min, r.max])) : mean), 'adjusted weight'); });
  allocate(remaining, adjusted).forEach((v, i) => caps[eligible[i]] = v);
  return { caps, contingency };
}
function status(s: SlotPlan): SlotPlan['status'] { const amount = Math.max(s.spent, s.planned ?? 0); return amount > s.cap ? 'over' : s.planned === null && !s.spent ? 'unknown' : BigInt(amount) * 100n >= BigInt(s.cap) * BigInt(config.overspendWarningPercent) && amount > 0 ? 'warning' : 'ok'; }
export function buildProjectState(total: Money, resources: ProjectPlanState['resources'], owned: string[] = [], locks: Record<string, number> = {}): ProjectPlanState {
  const proposal = proposeCaps(total, Object.keys(config.slotWeights), config.slotWeights, {}, owned, locks);
  const state: ProjectPlanState = { currency: total.currency, budget_total: total.centavos, contingency: proposal.contingency, reserved_overrun: 0, resources: structuredClone(resources), ledger_version: 0, slots: Object.fromEntries(Object.entries(proposal.caps).map(([id, cap]) => [id, { cap, spent: 0, planned: owned.includes(id) ? 0 : null, status: owned.includes(id) ? 'ok' : 'unknown', locked: Object.hasOwn(locks, id), bought: owned.includes(id) }])) };
  validateState(state); return state;
}
function update(state: ProjectPlanState, id: string, amount: number, planned: boolean, bought: boolean): ProjectPlanState {
  validateState(state); integer(amount, 'amount'); if (!Object.hasOwn(state.slots, id)) fail('unknown slot');
  const next = structuredClone(state); const slot = next.slots[id];
  if (planned) slot.planned = amount; else { slot.spent = sum([slot.spent, amount]); slot.bought ||= bought; }
  slot.status = status(slot); next.ledger_version = integer(next.ledger_version + 1, 'ledger version'); return next;
}
export const recordSpend = (state: ProjectPlanState, id: string, amount: number, bought = false) => update(state, id, amount, false, bought);
export const editPlannedCost = (state: ProjectPlanState, id: string, amount: number) => update(state, id, amount, true, false);
/** Replacement is distinct from recordSpend's additive expense operation. */
export function setActualTotal(state: ProjectPlanState, id: string, amount: number): ProjectPlanState {
  validateState(state); integer(amount, 'actual total');
  if (!Object.hasOwn(state.slots, id)) fail('unknown slot');
  const itemized=sum((state.expenses??[]).filter(e=>!e.deleted&&e.slot_id===id).map(e=>e.amount));
  if(amount<itemized)fail('edit or delete itemized expenses before lowering the actual total');
  const next = structuredClone(state);
  next.slots[id].spent = amount; next.slots[id].status = status(next.slots[id]);
  next.ledger_version++; validateState(next); return next;
}
export interface BudgetComponent { id: string; label: string; type: string; owned: boolean }
export function validComponent(c: BudgetComponent): boolean {
  return !!c && typeof c.id === 'string' && /^[a-zA-Z0-9_-]{1,120}$/.test(c.id) &&
    typeof c.label === 'string' && !!c.label.trim() && c.label.length <= 200 &&
    typeof c.owned === 'boolean' && Object.hasOwn(config.slotWeights, c.type);
}
/** Dynamic IDs distinguish two garments of the same type. No prices are inferred. */
export function buildComponentState(total: Money, resources: ProjectPlanState['resources'], components: BudgetComponent[]): ProjectPlanState {
  money(total.centavos, total.currency);
  if (!Array.isArray(components) || !components.length || components.length > 64 ||
      components.some(c => !validComponent(c)) || new Set(components.map(c => c.id)).size !== components.length) fail('invalid or duplicate components');
  const eligible = components.filter(c => !c.owned);
  const reserve = eligible.length ? allocate(total.centavos, [config.contingencyPercent, 100 - config.contingencyPercent])[0] : total.centavos;
  const caps = allocate(total.centavos - reserve, eligible.map(c => config.slotWeights[c.type]));
  const state: ProjectPlanState = { currency: total.currency, budget_total: total.centavos, contingency: reserve, reserved_overrun: 0,
    resources: structuredClone(resources), ledger_version: 0, slots: Object.fromEntries(components.map(c => [`component:${c.id}`, {
      component_id: c.id, label: c.label.trim(), type: c.type, cap: c.owned ? 0 : caps[eligible.indexOf(c)],
      spent: 0, planned: c.owned ? 0 : null, estimate: null, status: c.owned ? 'ok' : 'unknown', locked: false, bought: c.owned,
    } satisfies SlotPlan])) };
  validateState(state); return state;
}
/** Allocation edits draw from/return to unreserved contingency, never raise the total. */
export function editCeiling(state: ProjectPlanState, id: string, amount: number): ProjectPlanState {
  validateState(state); integer(amount, 'ceiling');
  if (!Object.hasOwn(state.slots, id)) fail('unknown slot');
  const next = structuredClone(state), difference = amount - next.slots[id].cap;
  if (difference > next.contingency - next.reserved_overrun) fail('insufficient unallocated budget; reduce another ceiling first');
  next.contingency -= difference; next.slots[id].cap = amount; next.slots[id].locked = true;
  next.slots[id].status = status(next.slots[id]); next.ledger_version++; validateState(next); return next;
}
export function addProjectCost(state: ProjectPlanState, id: string, label: string, type: 'tool' | 'shipping'): ProjectPlanState {
  validateState(state);
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(id) || !label.trim() || label.length > 200 || !['tool', 'shipping'].includes(type) || Object.hasOwn(state.slots, `cost:${id}`) || Object.values(state.slots).some(s => s.type === type && s.label?.trim().toLowerCase() === label.trim().toLowerCase())) fail('invalid or duplicate project cost');
  const next = structuredClone(state);
  next.slots[`cost:${id}`] = { label: label.trim(), type, cap: 0, spent: 0, planned: null, estimate: null, status: 'unknown', locked: false, bought: false };
  next.ledger_version++; validateState(next); return next;
}
export function syncComponents(state: ProjectPlanState, components: BudgetComponent[]): ProjectPlanState {
  validateState(state);
  // Validate using the same creation contract without taking its allocations.
  buildComponentState(money(state.budget_total, state.currency), state.resources, components);
  const legacy = Object.keys(state.slots).some(id => Object.hasOwn(config.slotWeights, id));
  if (legacy) {
    if (Object.keys(state.slots).some(id => id.startsWith('cost:')) || Object.values(state.slots).some(s => s.spent || s.planned !== null && s.planned !== 0 || s.locked)) fail('legacy plan contains decisions; map costs manually before converting');
    const next = buildComponentState(money(state.budget_total, state.currency), state.resources, components);
    next.ledger_version = state.ledger_version + 1; return next;
  }
  const next = structuredClone(state), ids = new Set(components.map(c => c.id));
  for (const [id, s] of Object.entries(next.slots)) if (s.component_id && !ids.has(s.component_id) && !s.spent && s.planned === null && !s.locked) {
    next.contingency = sum([next.contingency, s.cap]); delete next.slots[id];
  }
  const added = components.filter(c => !Object.hasOwn(next.slots, `component:${c.id}`));
  const eligible = added.filter(c => !c.owned);
  const free = eligible.length ? next.contingency - next.reserved_overrun : 0;
  const caps = allocate(free, eligible.map(c => config.slotWeights[c.type]));
  for (const c of added) next.slots[`component:${c.id}`] = { component_id: c.id, type: c.type, label: c.label, cap: c.owned ? 0 : caps[eligible.indexOf(c)],
    spent: 0, planned: c.owned ? 0 : null, estimate: null, bought: c.owned, locked: false, status: c.owned ? 'ok' : 'unknown' };
  next.contingency -= free; next.ledger_version++; validateState(next); return next;
}
export function validateState(state: ProjectPlanState) {
  money(state.budget_total, state.currency); integer(state.contingency, 'contingency'); integer(state.ledger_version, 'ledger version');
  integer(state.reserved_overrun, 'reserved overrun'); if (state.reserved_overrun > state.contingency) fail('reserved overrun exceeds contingency');
  if (!config.resourceSkills.includes(state.resources.skill) || (state.resources.deadline !== null && !validDate(state.resources.deadline))) fail('invalid resource skill code or deadline');
  if (state.resources.local_project_id !== undefined && !/^[a-zA-Z0-9_-]{1,160}$/.test(state.resources.local_project_id)) fail('invalid local project correlation');
  Object.entries(state.slots).forEach(([id, s]) => {
    const component = id.startsWith('component:') && id === `component:${s.component_id}` && validComponent({ id: s.component_id!, label: s.label!, type: s.type!, owned: s.bought });
    const cost = /^cost:[a-zA-Z0-9_-]{1,120}$/.test(id) && ['tool', 'shipping'].includes(s.type ?? '') && typeof s.label === 'string' && !!s.label.trim() && s.label.length <= 200;
    if (!Object.hasOwn(config.slotWeights, id) && !component && !cost) fail('unknown state slot');
    integer(s.cap, 'cap'); integer(s.spent, 'spent'); if (s.planned !== null) integer(s.planned, 'planned');
    if (s.estimate != null) range(s.estimate, state.currency);
    if (s.accepted_overspend !== undefined && typeof s.accepted_overspend !== 'boolean') fail('invalid accepted_overspend'); if (s.priority !== undefined && (!Number.isSafeInteger(s.priority) || s.priority <= 0)) fail('invalid priority');
  });
  if (sum([state.contingency, ...Object.values(state.slots).map(s => s.cap)]) !== state.budget_total) fail('caps plus contingency must equal total');
  sum(Object.values(state.slots).map(s => s.spent)); // Aggregate spending must retain centavo precision too.
  if (state.expenses !== undefined) {
    if (!Array.isArray(state.expenses) || new Set(state.expenses.map(e => e?.id)).size !== state.expenses.length) fail('invalid expense records');
    for (const e of state.expenses) {
      if (!e || !/^expense-v[0-9]+$/.test(e.id) || typeof e.slot_id !== 'string' || !e.deleted && !Object.hasOwn(state.slots,e.slot_id) || typeof e.deleted !== 'boolean' || typeof e.label !== 'string' || !e.label.trim() || e.label.length > 300) fail('invalid expense record');
      integer(e.amount,'expense'); if (!e.amount) fail('zero expense');
    }
    for(const [id,slot] of Object.entries(state.slots))if(sum(state.expenses.filter(e=>!e.deleted&&e.slot_id===id).map(e=>e.amount))>slot.spent)fail('itemized expenses exceed actual spending');
  }
}
export function proposeRebalance(state: ProjectPlanState, policy: EngineConfig = config) {
  validateConfig(policy);
  validateState(state); const next = structuredClone(state);
  const protectedDemand = sum(Object.values(state.slots).filter(s => s.bought || s.locked).map(s => Math.max(0, Math.max(s.spent, s.planned ?? 0) - s.cap)));
  const editableDemand = sum(Object.values(state.slots).filter(s => !s.bought && !s.locked).map(s => Math.max(0, Math.max(s.spent, s.planned ?? 0) - s.cap)));
  const extraReserve = Math.max(0, protectedDemand - state.reserved_overrun);
  const demand = sum([editableDemand, extraReserve]);
  const donors = Object.keys(state.slots).filter(id => { const s = state.slots[id]; return !s.locked && !s.bought && s.cap > Math.max(s.spent, s.planned ?? 0); });
  const available = donors.map(id => { const s = state.slots[id]; const room = s.cap - Math.max(s.spent, s.planned ?? 0); return s.planned !== null ? room : policy.unknownCostDonation === 'none' ? 0 : Math.min(room, Number(BigInt(s.cap) * BigInt(policy.maxDonorReductionPercent) / 100n)); });
  const possible = sum(available) >= demand;
  if (possible) {
    let left = demand; const capacity = [...available];
    while (left) {
      const weights = capacity.map((c, i) => c ? config.rebalanceMode === 'priority' && donors.some(id => state.slots[id].priority !== undefined) ? Math.max(1, Math.floor(c / (state.slots[donors[i]].priority ?? 1))) : c : 0);
      const reductions = allocate(left, weights).map((n, i) => Math.min(n, capacity[i]));
      reductions.forEach((n, i) => { next.slots[donors[i]].cap -= n; capacity[i] -= n; left -= n; });
    }
    // Bought/locked caps stay unchanged; hold their overrun in project contingency.
    Object.values(next.slots).forEach(s => { const extra = Math.max(0, Math.max(s.spent, s.planned ?? 0) - s.cap); if (!s.bought && !s.locked) s.cap += extra; s.status = status(s); });
    next.contingency = sum([next.contingency, extraReserve]); next.reserved_overrun = sum([next.reserved_overrun, extraReserve]); if (demand) next.ledger_version++;
    validateState(next);
  }
  return { possible, shortfall: Math.max(0, demand - sum(available)), options: [
    { kind: 'rebalance' as const, possible, state: possible ? next : null },
    { kind: 'raise_total' as const, additional: demand, total: sum([state.budget_total, demand]) },
    { kind: 'cheaper_material' as const, estimate: null, reason: 'No priced alternative supplied by cost engine' },
    { kind: 'accept_overspend' as const, state: structuredClone(state) },
  ] };
}
/** Raise only the exact uncovered demand; protected caps remain fixed. */
export function applyRaiseTotal(state: ProjectPlanState): ProjectPlanState {
  validateState(state);
  const next = structuredClone(state);
  const additional = proposeRebalance(state).options[1].additional;
  if (!additional) return next;
  for (const slot of Object.values(next.slots)) {
    if (!slot.bought && !slot.locked) slot.cap = Math.max(slot.cap, slot.spent, slot.planned ?? 0);
    slot.status = status(slot);
  }
  const protectedDemand = sum(Object.values(next.slots).filter(s => s.bought || s.locked).map(s => Math.max(0, Math.max(s.spent, s.planned ?? 0) - s.cap)));
  const extraReserve = Math.max(0, protectedDemand - next.reserved_overrun);
  next.contingency = sum([next.contingency, extraReserve]);
  next.reserved_overrun = sum([next.reserved_overrun, extraReserve]);
  next.budget_total = sum([next.budget_total, additional]); next.ledger_version++;
  validateState(next); return next;
}
export function acceptOverspend(state: ProjectPlanState, slotId: string): ProjectPlanState {
  validateState(state); if (!Object.hasOwn(state.slots, slotId)) fail('unknown slot');
  const next = structuredClone(state);
  if (!next.slots[slotId].accepted_overspend) { next.slots[slotId].accepted_overspend = true; next.ledger_version++; }
  validateState(next); return next;
}
export function buildAiContext(state: ProjectPlanState, minimalFields: readonly AiField[] = config.aiFields): Partial<ProjectPlanState> {
  validateState(state); if (minimalFields.some(f => !config.aiFields.includes(f))) fail('AI field not allowed by config');
  const clean: ProjectPlanState = { currency: state.currency, budget_total: state.budget_total, contingency: state.contingency, reserved_overrun: state.reserved_overrun,
    slots: Object.fromEntries(Object.keys(state.slots).sort().map(id => { const s = state.slots[id]; return [id, { cap: s.cap, spent: s.spent, planned: s.planned, status: status(s), locked: s.locked, bought: s.bought, ...(s.accepted_overspend !== undefined && minimalFields.includes('slots.accepted_overspend') ? { accepted_overspend: s.accepted_overspend } : {}) }]; })),
    resources: { skill: state.resources.skill, deadline: state.resources.deadline, owned: [] }, ledger_version: state.ledger_version };
  return Object.fromEntries(allowedAi.filter(f => config.aiFields.includes(f) && minimalFields.includes(f)).map(f => [f, structuredClone(clean[f])])) as Partial<ProjectPlanState>;
}
export function guardAiNumbers(text: string, state: ProjectPlanState): { valid: boolean; unexpected: string[] } {
  // Deliberately flag exponent notation; ordinary decimal spelling is normalized exactly.
  const canonical = (token: string) => { const stripped = token.replace(/,/g, ''); if (/[eE]/.test(stripped)) return stripped; const [whole, fraction = ''] = stripped.split('.'); const tail = fraction.replace(/0+$/, ''); const normalized = BigInt(whole).toString(); return (whole.startsWith('-') && normalized === '0' && tail ? '-0' : normalized) + (tail ? `.${tail}` : ''); };
  const tokens = (s: string) => (s.match(/[-+]?\d[\d,]*(?:\.\d+)?(?:[eE][-+]?\d+)?/g) ?? []).map(canonical);
  validateState(state);
  const allowed = new Set(tokens(JSON.stringify(state)));
  const unexpected = [...new Set(tokens(text).filter(t => !allowed.has(t)))]; return { valid: !unexpected.length, unexpected };
}
