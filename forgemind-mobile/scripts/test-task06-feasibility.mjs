import test from 'node:test';
import assert from 'node:assert/strict';
import { BudgetGuidance } from '../src/utils/budgetGuidance.ts';
import loader from './load-production.cjs';
loader.mock('../forgemind-backend/src/auth/session.ts', { requireSession: async () => { throw Error('inject test authentication'); } });
const { createPlanningRouter } = loader.load('../forgemind-backend/src/planning/router.ts');
const engine = loader.load('../forgemind-backend/src/planning/engine/index.ts');
const { PlanningError } = loader.load('../forgemind-backend/src/planning/repository.ts');
const plan = { plan: { id: '00000000-0000-0000-0000-000000000001' }, version: 1, state: { currency: 'PHP', budget_total: 10000, slots: { coat: { cap: 9000, spent: 0, planned: null, status: 'unknown' } } } };
const response = () => ({ version: 1, analysis: { assessment: 'unknown', estimated_total: { min: 0, max: null, incomplete_components: ['coat'] }, shortfall: 0, risks: ['Prices unknown.'], proposal_only: true } });
const storage = { getItem: async () => null, setItem: async () => { throw Error('must not write'); } };
test('feasibility uses only GET; preserves project and pending decisions', async () => {
  const calls = []; const c = new BudgetGuidance(storage, async (...args) => { calls.push(args); return response(); }, 'a', 'p');
  c.current = structuredClone(plan); c.pending = { title: 'Keep pending', path: '/edit', body: {} };
  const before = structuredClone(c.current); assert.equal((await c.feasibility()).analysis.assessment, 'unknown');
  assert.deepEqual(c.current, before); assert.equal(c.pending.title, 'Keep pending'); assert.deepEqual(calls, [[`/${plan.plan.id}/feasibility`]]);
});
test('stale, malformed and unavailable assessment fails without changing saved plan', async () => {
  for (const value of [{ ...response(), version: 2 }, { ...response(), analysis: { ...response().analysis, estimated_total: null } }, { ...response(), analysis: { ...response().analysis, shortfall: -1 } }]) {
    const c = new BudgetGuidance(storage, async () => value, 'a', 'p'); c.current = structuredClone(plan);
    assert.equal(await c.feasibility(), null); assert.ok(c.error); assert.deepEqual(c.current, plan);
  }
  const c = new BudgetGuidance(storage, async () => { throw Error('offline'); }, 'a', 'p'); c.current = plan;
  assert.equal(await c.feasibility(), null); assert.equal(c.error, 'offline');
});
test('no saved plan means no request', async () => {
  const c = new BudgetGuidance(storage, async () => { throw Error('must not request'); }, 'a', 'p'); assert.equal(await c.feasibility(), null);
});
test('external reasoning needs per-send consent and never writes project values', async () => {
  let calls = 0; const c = new BudgetGuidance(storage, async (_path, method, body) => {
    calls++; assert.equal(method, 'POST'); assert.deepEqual(body, { expected_version: 1, external_reasoning: true, external_consent: true });
    return { version: 1, reasoning: { status: 'unavailable' } };
  }, 'a', 'p'); c.current = structuredClone(plan);
  assert.equal(await c.explain(false), null); assert.equal(calls, 0);
  assert.equal((await c.explain(true)).status, 'unavailable'); assert.equal(calls, 1); assert.deepEqual(c.current, plan);
});
test('mounted backend handlers enforce owner, revision, requirements and no-consent fallback without writes', async () => {
  const state = engine.buildComponentState(engine.money(10000), { skill: 'beginner', deadline: null, owned: [] }, [{ id: 'coat', label: 'Coat', type: 'top', owned: false }]);
  const before = structuredClone(state);
  const store = { get: async (owner, id) => {
    if (owner !== 'alice' || id !== plan.plan.id) throw new PlanningError(404, 'plan_not_found');
    return { version: 1, state };
  }, append: async () => { throw Error('assessment must not write'); } };
  const invoke = async (path, body, owner = 'alice') => {
    const router = createPlanningRouter({ store, requireUser: async () => ({ user_id: owner }) });
    const layer = router.stack.find(l => l.route?.path === path);
    const res = { statusCode: 200, on() { return this; }, off() { return this; }, status(n) { this.statusCode = n; return this; }, json(v) { this.body = v; return this; } };
    await layer.route.stack[0].handle({ body, params: { id: plan.plan.id } }, res); return res;
  };
  assert.equal((await invoke('/:id/feasibility', {})).body.analysis.assessment, 'unknown');
  assert.equal((await invoke('/:id/feasibility', {}, 'bob')).statusCode, 404);
  assert.equal((await invoke('/:id/analyze', { expected_version: 2 })).statusCode, 409);
  assert.equal((await invoke('/:id/analyze', { expected_version: 1, requirements: 'invalid' })).statusCode, 400);
  const declined = await invoke('/:id/analyze', { expected_version: 1, external_reasoning: true, external_consent: false });
  assert.equal(declined.body.reasoning.status, 'consent_required'); assert.deepEqual(state, before);
});
