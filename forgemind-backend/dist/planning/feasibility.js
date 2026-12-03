"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePrices = validatePrices;
exports.analyzeFeasibility = analyzeFeasibility;
const engine_1 = require("./engine");
const date = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const text = (s) => typeof s === 'string' && !!s.trim() && s.length <= 500;
const sum = (xs) => (0, engine_1.money)(xs.reduce((a, b) => a + b, 0)).centavos;
function validatePrices(prices, currency) {
    if (!Array.isArray(prices) || prices.length > 256 || new Set(prices.map(p => p?.id)).size !== prices.length)
        throw Error('Invalid price catalog');
    for (const p of prices) {
        if (!p || ![p.id, p.name, p.category, p.unit, p.source].every(text) || !date(p.updated) || p.currency !== currency)
            throw Error('Invalid material price');
        (0, engine_1.money)(p.average, currency);
    }
}
/** Read-only assessment: ceilings are never used as estimates of market cost. */
function analyzeFeasibility(state, requirements = [], prices = [], today = new Date().toISOString().slice(0, 10)) {
    (0, engine_1.validateState)(state);
    validatePrices(prices, state.currency);
    if (!date(today) || !Array.isArray(requirements) || requirements.length > 64 || new Set(requirements.map(r => r?.slot_id)).size !== requirements.length)
        throw Error('Invalid requirements');
    for (const r of requirements) {
        if (!r || !Object.hasOwn(state.slots, r.slot_id) || !Array.isArray(r.materials) || r.materials.length > 128)
            throw Error('Invalid component requirements');
        for (const m of r.materials)
            if (!m || !text(m.material_id) || !text(m.unit) || typeof m.owned !== 'boolean' || !Number.isFinite(m.quantity) || m.quantity <= 0 || m.quantity > 1000000)
                throw Error('Invalid material quantity');
        for (const n of [r.labor, r.shipping])
            if (n !== null)
                (0, engine_1.money)(n, state.currency);
    }
    const rows = Object.entries(state.slots).map(([id, slot]) => {
        const r = requirements.find(r => r.slot_id === id);
        let min = null, max = null;
        let knownMinimum = slot.spent;
        let basis = 'unknown';
        const sources = [], unknown = [];
        if (slot.planned !== null) {
            min = max = Math.max(slot.spent, slot.planned);
            basis = 'confirmed';
        }
        else if (slot.bought) {
            min = max = slot.spent;
            basis = 'owned';
        }
        else if (r) {
            const costs = r.materials.map(m => {
                if (m.owned)
                    return 0;
                const p = prices.find(p => p.id === m.material_id && p.unit === m.unit);
                if (!p) {
                    unknown.push(m.material_id);
                    return 0;
                }
                sources.push(`${p.source} (${p.updated})`);
                return (0, engine_1.money)(Math.ceil(p.average * m.quantity), state.currency).centavos;
            });
            if (r.labor === null)
                unknown.push('labor');
            if (r.shipping === null)
                unknown.push('shipping');
            if (!r.materials.length)
                unknown.push('materials');
            knownMinimum = Math.max(slot.spent, sum([...costs, r.labor ?? 0, r.shipping ?? 0]));
            if (!unknown.length) {
                min = max = Math.max(slot.spent, sum([...costs, r.labor, r.shipping]));
                basis = 'estimated';
            }
        }
        else if (slot.estimate) {
            min = Math.max(slot.spent, slot.estimate.min);
            max = Math.max(slot.spent, slot.estimate.max);
            basis = 'estimated';
            sources.push(`${slot.estimate.source} (${slot.estimate.date})`);
        }
        if (min === null && !unknown.length)
            unknown.push('complete component cost');
        return { slot_id: id, label: slot.label ?? id, min, max, lower_bound: min ?? knownMinimum, basis, sources, unknown, actual: slot.spent, ceiling: slot.cap,
            over_ceiling: Math.max(slot.spent, slot.planned ?? 0) > slot.cap };
    });
    const incomplete = rows.filter(r => r.min === null).map(r => r.slot_id);
    const lower = sum(rows.map(r => r.lower_bound));
    const upper = incomplete.length ? null : sum(rows.map(r => r.max));
    const reserve = Math.max(0, state.contingency - state.reserved_overrun);
    const committed = sum([lower, reserve]);
    const assessment = committed > state.budget_total ? 'exceeds' : incomplete.length ? 'unknown' : sum([upper, reserve]) > state.budget_total ? 'stretch' : 'within';
    const rebalance = (0, engine_1.proposeRebalance)(state);
    return { schema_version: 1, method: 'deterministic', currency: state.currency, ledger_version: state.ledger_version,
        assessment, estimated_total: { min: lower, max: upper, incomplete_components: incomplete }, contingency: reserve,
        shortfall: Math.max(0, committed - state.budget_total), remaining_after_estimate: incomplete.length ? null : state.budget_total - sum([upper, reserve]),
        actual_expenses: sum(rows.map(r => r.actual)), components: rows,
        expensive_components: rows.filter(r => r.max !== null).sort((a, b) => b.max - a.max).slice(0, 3).map(r => r.slot_id),
        risks: [...(incomplete.length ? ['Incomplete prices: total is a lower bound, not a complete estimate.'] : []),
            ...(rows.some(r => r.basis === 'estimated') ? ['Estimated prices are not supplier quotes.'] : []),
            ...(state.resources.deadline && state.resources.deadline < today ? ['Project deadline has passed.'] : []),
            'Complexity, tool gaps and procurement timing require review; no labor or delivery duration is inferred.'],
        options: rebalance.options.map(o => ({ kind: o.kind,
            possible: o.kind === 'rebalance' ? rebalance.possible : true,
            consequence: o.kind === 'rebalance' ? 'Redistributes eligible ceilings; actual expenses and confirmed prices stay unchanged.'
                : o.kind === 'raise_total' ? 'Requires additional funding; the briefing budget remains unchanged.'
                    : o.kind === 'cheaper_material' ? 'Review alternatives and obtain prices before changing materials; no saving is guaranteed.'
                        : 'Records your decision; spending and the budget shortfall remain.' })),
        proposal_only: true };
}
//# sourceMappingURL=feasibility.js.map