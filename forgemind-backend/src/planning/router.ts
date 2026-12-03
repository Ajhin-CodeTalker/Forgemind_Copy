import { Router, type Request, type Response } from 'express';
import { requireSession } from '../auth/session';
import { acceptOverspend, applyRaiseTotal, buildProjectState, buildComponentState, syncComponents, validComponent, addProjectCost, editCeiling, setActualTotal, config, editPlannedCost, money, proposeRebalance, recordSpend, type BudgetComponent, type ProjectPlanState } from './engine';
import { expectedVersion, PlanningError, type Kind, type PlanningRepository } from './repository';
import { analyzeFeasibility, type ComponentRequirements, type MaterialPrice } from './feasibility';
import { explainPlanning } from '../ai/planningReasoning';
import { proposeBuild } from './buildAdvice';
import { applyCheaperQuote } from './cheaperQuote';
import { addExpense, changeExpense } from './expenses';

function invalid(): never { throw new PlanningError(400, 'invalid_input'); }
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid();
  return value as Record<string, unknown>;
}
function amount(value: unknown): number { if (!Number.isSafeInteger(value) || (value as number) < 0) invalid(); return value as number; }
function uuid(value: unknown): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) invalid();
  return value;
}
function slot(value: unknown): string { if (typeof value !== 'string' || !(Object.hasOwn(config.slotWeights, value) || /^(component|cost):[a-zA-Z0-9_-]{1,120}$/.test(value))) invalid(); return value; }
function reason(body: Record<string, unknown>, fallback: string): string {
  if (body.reason === undefined) return fallback;
  if (typeof body.reason !== 'string' || !body.reason.trim()) invalid();
  return body.reason.trim();
}
function engine<T>(fn: () => T): T {
  try { return fn(); }
  catch (error) {
    if (error instanceof PlanningError) throw error;
    // Fixed public codes only; never return arbitrary exception text.
    const message = error instanceof Error ? error.message : '';
    if (message.includes('insufficient unallocated budget')) throw new PlanningError(409, 'insufficient_unallocated_budget_reduce_another_ceiling_first');
    if (message.includes('legacy plan contains decisions')) throw new PlanningError(409, 'legacy_cost_mapping_required_before_component_conversion');
    if (message.includes('duplicate project cost')) throw new PlanningError(400, 'duplicate_or_invalid_project_cost');
    throw new PlanningError(400, 'invalid_plan_operation');
  }
}
function createState(body: Record<string, unknown>): ProjectPlanState {
  if (typeof body.currency !== 'string') invalid();
  const resources = object(body.resources);
  if (typeof resources.skill !== 'string' || !(resources.deadline === null || typeof resources.deadline === 'string')) invalid();
  if (resources.local_project_id !== undefined && (typeof resources.local_project_id !== 'string' || !/^[a-zA-Z0-9_-]{1,160}$/.test(resources.local_project_id))) invalid();
  if (body.components !== undefined) {
    if (!Array.isArray(body.components) || body.components.some(c => !validComponent(c as BudgetComponent))) invalid();
    return engine(() => buildComponentState(money(amount(body.budget_total), body.currency as string),
      { skill: resources.skill as string, deadline: resources.deadline as string | null, owned: [], ...(resources.local_project_id ? { local_project_id: resources.local_project_id as string } : {}) }, body.components as BudgetComponent[]));
  }
  const owned = body.owned === undefined ? [] : body.owned;
  if (!Array.isArray(owned) || owned.some(id => typeof id !== 'string' || !Object.hasOwn(config.slotWeights, id)) || new Set(owned).size !== owned.length) invalid();
  const locks = body.locks === undefined ? {} : object(body.locks);
  for (const [id, cap] of Object.entries(locks)) { slot(id); amount(cap); }
  return engine(() => buildProjectState(money(amount(body.budget_total), body.currency as string),
    { skill: resources.skill as string, deadline: resources.deadline as string | null, owned: [...owned], ...(resources.local_project_id ? { local_project_id: resources.local_project_id as string } : {}) }, owned, locks as Record<string, number>));
}
export function createPlanningRouter(options: { store: PlanningRepository; requireUser?: typeof requireSession }) {
  const router = Router(); const { store } = options;
  const auth = options.requireUser ?? requireSession;
  const route = (handler: (req: Request, res: Response, owner: string, signal: AbortSignal) => Promise<void>) => async (req: Request, res: Response) => {
    const controller=new AbortController();
    const closed=()=>controller.abort();
    res.on('close',closed);
    try {
      const user = await auth(req, res); if (!user) return;
      await handler(req, res, user.user_id, controller.signal);
    } catch (error) {
      if (error instanceof PlanningError) res.status(error.status).json({ error: error.code });
      else res.status(503).json({ error: 'planning_unavailable' });
    } finally {res.off('close',closed);}
  };
  router.post('/build-proposal', route(async (req, res, owner, signal) => {
    const body = object(req.body);
    let input: unknown = body.context;
    try { input = (await import('./buildAdvice')).parseBuildInput(input); } catch { invalid(); }
    const result=await proposeBuild(owner, input, body.external_consent === true, signal);
    if(!signal.aborted)res.json(result);
  }));
  // A deterministic draft never creates a financial record or calls an AI provider.
  router.post('/preview', route(async (req,res) => {
    const state=createState(object(req.body));
    res.json({proposal_only:true,state,method:'weighted_allocation',explanation:'Component weights allocate the available budget after the configured reserve. Owned pieces require no new purchase. Ceilings are not price estimates.'});
  }));
  router.post('/', route(async (req, res, owner) => {
    const body = object(req.body); const state = createState(body);
    const project = body.project_id == null ? null : uuid(body.project_id);
    res.status(201).json(await store.create(owner, state, project, reason(body, 'Create plan')));
  }));
  router.get('/linked/:localId', route(async (req, res, owner) => {
    if (!/^[a-zA-Z0-9_-]{1,160}$/.test(req.params.localId)) invalid();
    res.json(await store.findLocal(owner, req.params.localId));
  }));
  router.get('/:id', route(async (req, res, owner) => { res.json(await store.get(owner, uuid(req.params.id))); }));
  router.get('/:id/history', route(async (req, res, owner) => {
    const current = await store.get(owner, uuid(req.params.id)); res.json({ version: current.version, history: current.history });
  }));
  // Read-only guidance; reuse the owner-scoped ledger without requiring migration 031.
  router.get('/:id/feasibility', route(async (req, res, owner) => {
    const current = await store.get(owner, uuid(req.params.id));
    res.json({ version: current.version, analysis: engine(() => analyzeFeasibility(current.state)) });
  }));
  router.post('/:id/analyze', route(async (req, res, owner, signal) => {
    const body = object(req.body);
    const current = await store.get(owner, uuid(req.params.id));
    if (expectedVersion(body.expected_version) !== current.version) throw new PlanningError(409, 'version_conflict');
    const analysis = engine(() => analyzeFeasibility(current.state, (body.requirements ?? []) as ComponentRequirements[], (body.prices ?? []) as MaterialPrice[]));
    // External processing is optional and per request. Missing/revoked consent means no call.
    const reasoning = body.external_reasoning === true ? await explainPlanning(owner, {
      assessment: analysis.assessment, skill: current.state.resources.skill,
      component_count: analysis.components.length, incomplete_count: analysis.estimated_total.incomplete_components.length,
      overspent: analysis.components.some(c => c.over_ceiling),
    }, body.external_consent === true, {signal}) : { status: 'not_requested' };
    if(!signal.aborted)res.json({ version: current.version, analysis, reasoning });
  }));
  router.get('/:id/rebalance', route(async (req, res, owner) => {
    const current = await store.get(owner, uuid(req.params.id));
    const proposal = proposeRebalance(current.state), spent = Object.values(current.state.slots).reduce((sum,s)=>sum+s.spent,0);
    res.json({ version: current.version, proposal: { ...proposal, options:proposal.options.map(option=> {
      const next = option.kind==='raise_total'?applyRaiseTotal(current.state):option.kind==='rebalance'?option.state:option.kind==='accept_overspend'?current.state:null;
      return { ...option, impact:{ projected_total:next?.budget_total??null, remaining_after_actual:next?next.budget_total-spent:null,
        additional_funding:next?next.budget_total-current.state.budget_total:null,
        affected_components:next?Object.keys(next.slots).filter(id=>next.slots[id].cap!==current.state.slots[id]?.cap):[],
        explanation:option.kind==='rebalance'?'Changes eligible ceilings; confirmed prices and actual expenses stay unchanged.':option.kind==='raise_total'?'Requires additional funding; does not rewrite actual expenses.':option.kind==='cheaper_material'?'A saving is unknown until you supply a real alternative price.':'Acknowledges overspending; total and actual spending stay unchanged.' } };
    }) } });
  }));
  // Existing ledger kinds remain compatible with migration 030. The operation name
  // is retained in the reason, with full before/after snapshots for every change.
  for (const operation of ['add_expense', 'set_actual_total', 'set_ceiling', 'set_confirmed_price'] as const) router.post(`/:id/${operation}`, route(async (req, res, owner) => {
    const body = object(req.body), id = uuid(req.params.id), slotId = slot(body.slot_id), value = amount(body.amount);
    if (operation === 'add_expense' && value === 0) invalid();
    res.json(await store.append(owner, id, expectedVersion(body.expected_version), operation === 'add_expense' ? 'spend' : 'plan_edit',
      `${operation}: ${reason(body, slotId)}`, state => engine(() => {
        if (!Object.hasOwn(state.slots, slotId)) invalid();
        return operation === 'add_expense' ? addExpense(state, slotId, value, reason(body, state.slots[slotId].label ?? slotId)) : operation === 'set_actual_total' ? setActualTotal(state, slotId, value)
          : operation === 'set_ceiling' ? editCeiling(state, slotId, value) : editPlannedCost(state, slotId, value);
      })));
  }));
  for (const operation of ['edit_expense', 'delete_expense'] as const) router.post(`/:id/${operation}`, route(async (req,res,owner) => {
    const body=object(req.body);
    if(typeof body.expense_id!=='string'||!/^expense-v[0-9]+$/.test(body.expense_id)) invalid();
    const value=operation==='delete_expense'?null:amount(body.amount);
    if(body.label!==undefined&&(typeof body.label!=='string'||!body.label.trim()||body.label.length>300)) invalid();
    res.json(await store.append(owner,uuid(req.params.id),expectedVersion(body.expected_version),'plan_edit',
      `${operation}: ${body.expense_id}`,state=>engine(()=>changeExpense(state,body.expense_id as string,value,body.label as string|undefined))));
  }));
  router.post('/:id/cheaper_quote', route(async (req, res, owner) => {
    const body = object(req.body);
    if (typeof body.source !== 'string' || !body.source.trim() || body.source.length > 300) invalid();
    const slotId = slot(body.slot_id), total = amount(body.amount);
    res.json(await store.append(owner, uuid(req.params.id), expectedVersion(body.expected_version), 'plan_edit',
      `Accept alternative quote for ${slotId}: ${body.source.trim()}`, state => engine(() => applyCheaperQuote(state, slotId, total))));
  }));
  router.post('/:id/project_cost', route(async (req, res, owner) => {
    const body = object(req.body);
    if (typeof body.cost_id !== 'string' || typeof body.label !== 'string' || !['tool', 'shipping'].includes(body.type as string)) invalid();
    res.json(await store.append(owner, uuid(req.params.id), expectedVersion(body.expected_version), 'plan_edit', 'Add project cost',
      state => engine(() => addProjectCost(state, body.cost_id as string, body.label as string, body.type as 'tool' | 'shipping'))));
  }));
  router.post('/:id/components', route(async (req, res, owner) => {
    const body = object(req.body);
    if (!Array.isArray(body.components)) invalid();
    res.json(await store.append(owner, uuid(req.params.id), expectedVersion(body.expected_version), 'plan_edit', 'Accept confirmed component allocation update',
      state => engine(() => syncComponents(state, body.components as BudgetComponent[]))));
  }));
  for (const kind of ['spend', 'plan_edit'] as const) router.post(`/:id/${kind}`, route(async (req, res, owner) => {
    const body = object(req.body); const id = uuid(req.params.id); const expected = expectedVersion(body.expected_version);
    const slotId = slot(body.slot_id); const value = amount(body.amount);
    if (body.bought !== undefined && typeof body.bought !== 'boolean') invalid();
    res.json(await store.append(owner, id, expected, kind, reason(body, kind), state => engine(() => kind === 'spend'
      ? recordSpend(state, slotId, value, body.bought as boolean | undefined) : editPlannedCost(state, slotId, value))));
  }));
  router.post('/:id/accept', route(async (req, res, owner) => {
    const body = object(req.body); const id = uuid(req.params.id); const expected = expectedVersion(body.expected_version);
    if (!['rebalance', 'raise_total', 'accept_overspend'].includes(body.kind as string)) invalid();
    const slotId = body.kind === 'accept_overspend' ? slot(body.slot_id) : null;
    const kind: Exclude<Kind, 'create' | 'undo'> = body.kind === 'rebalance' ? 'rebalance_accept' : body.kind as 'raise_total' | 'accept_overspend';
    res.json(await store.append(owner, id, expected, kind, reason(body, kind), state => engine(() => {
      if (body.kind === 'raise_total') return applyRaiseTotal(state);
      if (slotId) return acceptOverspend(state, slotId);
      const proposal = proposeRebalance(state);
      if (!proposal.possible) throw new PlanningError(409, 'rebalance_impossible');
      return proposal.options[0].state!;
    })));
  }));
  router.post('/:id/undo', route(async (req, res, owner) => {
    const body = object(req.body);
    res.json(await store.undo(owner, uuid(req.params.id), expectedVersion(body.expected_version), expectedVersion(body.target_version), reason(body, 'Undo')));
  }));
  router.delete('/:id', route(async (req, res, owner) => {
    const body = object(req.body);
    await store.remove(owner, uuid(req.params.id), expectedVersion(body.expected_version), body.confirm as boolean);
    res.status(204).end();
  }));
  return router;
}
