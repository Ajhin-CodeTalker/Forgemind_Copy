"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPlanningRouter = createPlanningRouter;
const express_1 = require("express");
const session_1 = require("../auth/session");
const engine_1 = require("./engine");
const repository_1 = require("./repository");
const feasibility_1 = require("./feasibility");
const planningReasoning_1 = require("../ai/planningReasoning");
const buildAdvice_1 = require("./buildAdvice");
const cheaperQuote_1 = require("./cheaperQuote");
const expenses_1 = require("./expenses");
function invalid() { throw new repository_1.PlanningError(400, 'invalid_input'); }
function object(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value))
        invalid();
    return value;
}
function amount(value) { if (!Number.isSafeInteger(value) || value < 0)
    invalid(); return value; }
function uuid(value) {
    if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value))
        invalid();
    return value;
}
function slot(value) { if (typeof value !== 'string' || !(Object.hasOwn(engine_1.config.slotWeights, value) || /^(component|cost):[a-zA-Z0-9_-]{1,120}$/.test(value)))
    invalid(); return value; }
function reason(body, fallback) {
    if (body.reason === undefined)
        return fallback;
    if (typeof body.reason !== 'string' || !body.reason.trim())
        invalid();
    return body.reason.trim();
}
function engine(fn) {
    try {
        return fn();
    }
    catch (error) {
        if (error instanceof repository_1.PlanningError)
            throw error;
        // Fixed public codes only; never return arbitrary exception text.
        const message = error instanceof Error ? error.message : '';
        if (message.includes('insufficient unallocated budget'))
            throw new repository_1.PlanningError(409, 'insufficient_unallocated_budget_reduce_another_ceiling_first');
        if (message.includes('legacy plan contains decisions'))
            throw new repository_1.PlanningError(409, 'legacy_cost_mapping_required_before_component_conversion');
        if (message.includes('duplicate project cost'))
            throw new repository_1.PlanningError(400, 'duplicate_or_invalid_project_cost');
        throw new repository_1.PlanningError(400, 'invalid_plan_operation');
    }
}
function createState(body) {
    if (typeof body.currency !== 'string')
        invalid();
    const resources = object(body.resources);
    if (typeof resources.skill !== 'string' || !(resources.deadline === null || typeof resources.deadline === 'string'))
        invalid();
    if (resources.local_project_id !== undefined && (typeof resources.local_project_id !== 'string' || !/^[a-zA-Z0-9_-]{1,160}$/.test(resources.local_project_id)))
        invalid();
    if (body.components !== undefined) {
        if (!Array.isArray(body.components) || body.components.some(c => !(0, engine_1.validComponent)(c)))
            invalid();
        return engine(() => (0, engine_1.buildComponentState)((0, engine_1.money)(amount(body.budget_total), body.currency), { skill: resources.skill, deadline: resources.deadline, owned: [], ...(resources.local_project_id ? { local_project_id: resources.local_project_id } : {}) }, body.components));
    }
    const owned = body.owned === undefined ? [] : body.owned;
    if (!Array.isArray(owned) || owned.some(id => typeof id !== 'string' || !Object.hasOwn(engine_1.config.slotWeights, id)) || new Set(owned).size !== owned.length)
        invalid();
    const locks = body.locks === undefined ? {} : object(body.locks);
    for (const [id, cap] of Object.entries(locks)) {
        slot(id);
        amount(cap);
    }
    return engine(() => (0, engine_1.buildProjectState)((0, engine_1.money)(amount(body.budget_total), body.currency), { skill: resources.skill, deadline: resources.deadline, owned: [...owned], ...(resources.local_project_id ? { local_project_id: resources.local_project_id } : {}) }, owned, locks));
}
function createPlanningRouter(options) {
    const router = (0, express_1.Router)();
    const { store } = options;
    const auth = options.requireUser ?? session_1.requireSession;
    const route = (handler) => async (req, res) => {
        const controller = new AbortController();
        const closed = () => controller.abort();
        res.on('close', closed);
        try {
            const user = await auth(req, res);
            if (!user)
                return;
            await handler(req, res, user.user_id, controller.signal);
        }
        catch (error) {
            if (error instanceof repository_1.PlanningError)
                res.status(error.status).json({ error: error.code });
            else
                res.status(503).json({ error: 'planning_unavailable' });
        }
        finally {
            res.off('close', closed);
        }
    };
    router.post('/build-proposal', route(async (req, res, owner, signal) => {
        const body = object(req.body);
        let input = body.context;
        try {
            input = (await Promise.resolve().then(() => __importStar(require('./buildAdvice')))).parseBuildInput(input);
        }
        catch {
            invalid();
        }
        const result = await (0, buildAdvice_1.proposeBuild)(owner, input, body.external_consent === true, signal);
        if (!signal.aborted)
            res.json(result);
    }));
    // A deterministic draft never creates a financial record or calls an AI provider.
    router.post('/preview', route(async (req, res) => {
        const state = createState(object(req.body));
        res.json({ proposal_only: true, state, method: 'weighted_allocation', explanation: 'Component weights allocate the available budget after the configured reserve. Owned pieces require no new purchase. Ceilings are not price estimates.' });
    }));
    router.post('/', route(async (req, res, owner) => {
        const body = object(req.body);
        const state = createState(body);
        const project = body.project_id == null ? null : uuid(body.project_id);
        res.status(201).json(await store.create(owner, state, project, reason(body, 'Create plan')));
    }));
    router.get('/linked/:localId', route(async (req, res, owner) => {
        if (!/^[a-zA-Z0-9_-]{1,160}$/.test(req.params.localId))
            invalid();
        res.json(await store.findLocal(owner, req.params.localId));
    }));
    router.get('/:id', route(async (req, res, owner) => { res.json(await store.get(owner, uuid(req.params.id))); }));
    router.get('/:id/history', route(async (req, res, owner) => {
        const current = await store.get(owner, uuid(req.params.id));
        res.json({ version: current.version, history: current.history });
    }));
    // Read-only guidance; reuse the owner-scoped ledger without requiring migration 031.
    router.get('/:id/feasibility', route(async (req, res, owner) => {
        const current = await store.get(owner, uuid(req.params.id));
        res.json({ version: current.version, analysis: engine(() => (0, feasibility_1.analyzeFeasibility)(current.state)) });
    }));
    router.post('/:id/analyze', route(async (req, res, owner, signal) => {
        const body = object(req.body);
        const current = await store.get(owner, uuid(req.params.id));
        if ((0, repository_1.expectedVersion)(body.expected_version) !== current.version)
            throw new repository_1.PlanningError(409, 'version_conflict');
        const analysis = engine(() => (0, feasibility_1.analyzeFeasibility)(current.state, (body.requirements ?? []), (body.prices ?? [])));
        // External processing is optional and per request. Missing/revoked consent means no call.
        const reasoning = body.external_reasoning === true ? await (0, planningReasoning_1.explainPlanning)(owner, {
            assessment: analysis.assessment, skill: current.state.resources.skill,
            component_count: analysis.components.length, incomplete_count: analysis.estimated_total.incomplete_components.length,
            overspent: analysis.components.some(c => c.over_ceiling),
        }, body.external_consent === true, { signal }) : { status: 'not_requested' };
        if (!signal.aborted)
            res.json({ version: current.version, analysis, reasoning });
    }));
    router.get('/:id/rebalance', route(async (req, res, owner) => {
        const current = await store.get(owner, uuid(req.params.id));
        const proposal = (0, engine_1.proposeRebalance)(current.state), spent = Object.values(current.state.slots).reduce((sum, s) => sum + s.spent, 0);
        res.json({ version: current.version, proposal: { ...proposal, options: proposal.options.map(option => {
                    const next = option.kind === 'raise_total' ? (0, engine_1.applyRaiseTotal)(current.state) : option.kind === 'rebalance' ? option.state : option.kind === 'accept_overspend' ? current.state : null;
                    return { ...option, impact: { projected_total: next?.budget_total ?? null, remaining_after_actual: next ? next.budget_total - spent : null,
                            additional_funding: next ? next.budget_total - current.state.budget_total : null,
                            affected_components: next ? Object.keys(next.slots).filter(id => next.slots[id].cap !== current.state.slots[id]?.cap) : [],
                            explanation: option.kind === 'rebalance' ? 'Changes eligible ceilings; confirmed prices and actual expenses stay unchanged.' : option.kind === 'raise_total' ? 'Requires additional funding; does not rewrite actual expenses.' : option.kind === 'cheaper_material' ? 'A saving is unknown until you supply a real alternative price.' : 'Acknowledges overspending; total and actual spending stay unchanged.' } };
                }) } });
    }));
    // Existing ledger kinds remain compatible with migration 030. The operation name
    // is retained in the reason, with full before/after snapshots for every change.
    for (const operation of ['add_expense', 'set_actual_total', 'set_ceiling', 'set_confirmed_price'])
        router.post(`/:id/${operation}`, route(async (req, res, owner) => {
            const body = object(req.body), id = uuid(req.params.id), slotId = slot(body.slot_id), value = amount(body.amount);
            if (operation === 'add_expense' && value === 0)
                invalid();
            res.json(await store.append(owner, id, (0, repository_1.expectedVersion)(body.expected_version), operation === 'add_expense' ? 'spend' : 'plan_edit', `${operation}: ${reason(body, slotId)}`, state => engine(() => {
                if (!Object.hasOwn(state.slots, slotId))
                    invalid();
                return operation === 'add_expense' ? (0, expenses_1.addExpense)(state, slotId, value, reason(body, state.slots[slotId].label ?? slotId)) : operation === 'set_actual_total' ? (0, engine_1.setActualTotal)(state, slotId, value)
                    : operation === 'set_ceiling' ? (0, engine_1.editCeiling)(state, slotId, value) : (0, engine_1.editPlannedCost)(state, slotId, value);
            })));
        }));
    for (const operation of ['edit_expense', 'delete_expense'])
        router.post(`/:id/${operation}`, route(async (req, res, owner) => {
            const body = object(req.body);
            if (typeof body.expense_id !== 'string' || !/^expense-v[0-9]+$/.test(body.expense_id))
                invalid();
            const value = operation === 'delete_expense' ? null : amount(body.amount);
            if (body.label !== undefined && (typeof body.label !== 'string' || !body.label.trim() || body.label.length > 300))
                invalid();
            res.json(await store.append(owner, uuid(req.params.id), (0, repository_1.expectedVersion)(body.expected_version), 'plan_edit', `${operation}: ${body.expense_id}`, state => engine(() => (0, expenses_1.changeExpense)(state, body.expense_id, value, body.label))));
        }));
    router.post('/:id/cheaper_quote', route(async (req, res, owner) => {
        const body = object(req.body);
        if (typeof body.source !== 'string' || !body.source.trim() || body.source.length > 300)
            invalid();
        const slotId = slot(body.slot_id), total = amount(body.amount);
        res.json(await store.append(owner, uuid(req.params.id), (0, repository_1.expectedVersion)(body.expected_version), 'plan_edit', `Accept alternative quote for ${slotId}: ${body.source.trim()}`, state => engine(() => (0, cheaperQuote_1.applyCheaperQuote)(state, slotId, total))));
    }));
    router.post('/:id/project_cost', route(async (req, res, owner) => {
        const body = object(req.body);
        if (typeof body.cost_id !== 'string' || typeof body.label !== 'string' || !['tool', 'shipping'].includes(body.type))
            invalid();
        res.json(await store.append(owner, uuid(req.params.id), (0, repository_1.expectedVersion)(body.expected_version), 'plan_edit', 'Add project cost', state => engine(() => (0, engine_1.addProjectCost)(state, body.cost_id, body.label, body.type))));
    }));
    router.post('/:id/components', route(async (req, res, owner) => {
        const body = object(req.body);
        if (!Array.isArray(body.components))
            invalid();
        res.json(await store.append(owner, uuid(req.params.id), (0, repository_1.expectedVersion)(body.expected_version), 'plan_edit', 'Accept confirmed component allocation update', state => engine(() => (0, engine_1.syncComponents)(state, body.components))));
    }));
    for (const kind of ['spend', 'plan_edit'])
        router.post(`/:id/${kind}`, route(async (req, res, owner) => {
            const body = object(req.body);
            const id = uuid(req.params.id);
            const expected = (0, repository_1.expectedVersion)(body.expected_version);
            const slotId = slot(body.slot_id);
            const value = amount(body.amount);
            if (body.bought !== undefined && typeof body.bought !== 'boolean')
                invalid();
            res.json(await store.append(owner, id, expected, kind, reason(body, kind), state => engine(() => kind === 'spend'
                ? (0, engine_1.recordSpend)(state, slotId, value, body.bought) : (0, engine_1.editPlannedCost)(state, slotId, value))));
        }));
    router.post('/:id/accept', route(async (req, res, owner) => {
        const body = object(req.body);
        const id = uuid(req.params.id);
        const expected = (0, repository_1.expectedVersion)(body.expected_version);
        if (!['rebalance', 'raise_total', 'accept_overspend'].includes(body.kind))
            invalid();
        const slotId = body.kind === 'accept_overspend' ? slot(body.slot_id) : null;
        const kind = body.kind === 'rebalance' ? 'rebalance_accept' : body.kind;
        res.json(await store.append(owner, id, expected, kind, reason(body, kind), state => engine(() => {
            if (body.kind === 'raise_total')
                return (0, engine_1.applyRaiseTotal)(state);
            if (slotId)
                return (0, engine_1.acceptOverspend)(state, slotId);
            const proposal = (0, engine_1.proposeRebalance)(state);
            if (!proposal.possible)
                throw new repository_1.PlanningError(409, 'rebalance_impossible');
            return proposal.options[0].state;
        })));
    }));
    router.post('/:id/undo', route(async (req, res, owner) => {
        const body = object(req.body);
        res.json(await store.undo(owner, uuid(req.params.id), (0, repository_1.expectedVersion)(body.expected_version), (0, repository_1.expectedVersion)(body.target_version), reason(body, 'Undo')));
    }));
    router.delete('/:id', route(async (req, res, owner) => {
        const body = object(req.body);
        await store.remove(owner, uuid(req.params.id), (0, repository_1.expectedVersion)(body.expected_version), body.confirm);
        res.status(204).end();
    }));
    return router;
}
//# sourceMappingURL=router.js.map