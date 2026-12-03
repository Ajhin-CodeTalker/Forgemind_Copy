import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeFeasibility, type MaterialPrice, type ComponentRequirements } from '../src/planning/feasibility';
import { buildComponentState, editPlannedCost, recordSpend, money, syncComponents } from '../src/planning/engine';
import { explainPlanning, validateExplanation } from '../src/ai/planningReasoning';
const initial = (budget = 10000, owned = false) => buildComponentState(money(budget), { skill: 'beginner', deadline: null, owned: [] }, [{ id: 'coat', label: 'Coat', type: 'top', owned }]);
// Invented test observations only; never used as catalog seeds or market evidence.
const price: MaterialPrice = { id: 'cloth', name: 'Fixture fabric', category: 'fabric', unit: 'meter', average: 1000, currency: 'PHP', source: 'TEST ONLY', updated: '2026-11-10' };
const req: ComponentRequirements = { slot_id: 'component:coat', materials: [{ material_id: 'cloth', quantity: 2.5, unit: 'meter', owned: false }], labor: 100, shipping: 200 };
test('below estimated cost exceeds; above cost within, reserve included', () => {
  assert.equal(analyzeFeasibility(initial(2000), [req], [price]).assessment, 'exceeds');
  const a = analyzeFeasibility(initial(), [req], [price]);
  assert.equal(a.assessment, 'within'); assert.equal(a.estimated_total.min, 2800);
  assert.equal(a.components[0].basis, 'estimated'); assert.equal(a.estimated_total.max, 2800);
});
test('ceilings never masquerade as prices and unknown never yields feasible', () => {
  const a = analyzeFeasibility(initial()); assert.equal(a.assessment, 'unknown');
  assert.equal(a.estimated_total.max, null); assert.equal(a.remaining_after_estimate, null);
});
test('missing prices, unit mismatch, missing labor and shipping remain unknown', () => {
  for (const [r, ps] of [[req, []], [{ ...req, labor: null }, [price]], [{ ...req, shipping: null }, [price]], [req, [{ ...price, unit: 'piece' }]]] as [ComponentRequirements, MaterialPrice[]][]) {
    assert.equal(analyzeFeasibility(initial(), [r], ps).assessment, 'unknown');
  }
});
test('owned materials cost zero while labor and shipping remain included', () => {
  const a = analyzeFeasibility(initial(), [{ ...req, materials: [{ ...req.materials[0], owned: true }] }]);
  assert.equal(a.estimated_total.min, 300);
});
test('owned component retains historic expenses without another purchase', () => {
  const a = analyzeFeasibility(recordSpend(initial(10000, true), 'component:coat', 500));
  assert.equal(a.components[0].basis, 'confirmed'); assert.equal(a.actual_expenses, 500);
  assert.equal(a.estimated_total.min, 500);
});
test('confirmed price overrides estimates without double counting actual expenses', () => {
  const s = recordSpend(editPlannedCost(initial(), 'component:coat', 4000), 'component:coat', 2000);
  const a = analyzeFeasibility(s, [req], [price]); assert.equal(a.estimated_total.min, 4000); assert.equal(a.components[0].basis, 'confirmed');
});
test('actual expenses above confirmed price are included', () => {
  const s = recordSpend(editPlannedCost(initial(), 'component:coat', 4000), 'component:coat', 12000);
  const a = analyzeFeasibility(s); assert.equal(a.assessment, 'exceeds'); assert.equal(a.estimated_total.min, 12000);
  assert.equal(a.components[0].over_ceiling, true); assert.equal(a.options.length, 4);
  assert.ok(a.options.every(o => o.consequence));
});
test('proposal rejection leaves the exact input unchanged; budget changes recalculate', () => {
  const s = initial(), copy = structuredClone(s); analyzeFeasibility(s, [req], [price]); assert.deepEqual(s, copy);
  assert.notEqual(analyzeFeasibility(initial(2000), [req], [price]).assessment, analyzeFeasibility(s, [req], [price]).assessment);
});
test('component sync preserves confirmed prices, actual expenses and unrelated allocation', () => {
  const s = recordSpend(editPlannedCost(initial(), 'component:coat', 3000), 'component:coat', 500);
  const after = syncComponents(s, [{ id: 'coat', label: 'Coat', type: 'top', owned: false }, { id: 'hat', label: 'Hat', type: 'accessories', owned: false }]);
  assert.deepEqual(after.slots['component:coat'], s.slots['component:coat']);
});
test('fractional material quantities round up to centavos', () => {
  assert.equal(analyzeFeasibility(initial(), [{ ...req, materials: [{ ...req.materials[0], quantity: 0.001 }] }], [{ ...price, average: 1 }]).estimated_total.min, 301);
});
test('invalid price catalog, duplicates, date, currency, quantity and overflow rejected', () => {
  for (const p of [{ ...price, average: -1 }, { ...price, updated: '2026-02-30' }, { ...price, currency: 'USD' }, { ...price, source: '' }]) assert.throws(() => analyzeFeasibility(initial(), [req], [p]));
  assert.throws(() => analyzeFeasibility(initial(), [req], [price, price]));
  assert.throws(() => analyzeFeasibility(initial(), [req, req], [price]));
  assert.throws(() => analyzeFeasibility(initial(), [{ ...req, slot_id: 'absent' }], [price]));
  for (const quantity of [0, -1, Infinity, NaN]) assert.throws(() => analyzeFeasibility(initial(), [{ ...req, materials: [{ ...req.materials[0], quantity }] }], [price]));
  assert.throws(() => analyzeFeasibility(initial(), [req], [{ ...price, average: Number.MAX_SAFE_INTEGER }]));
});
test('past deadline warns without inventing labor duration', () => {
  const s = initial(); s.resources.deadline = '2026-01-01'; assert.ok(analyzeFeasibility(s, [], [], '2026-11-10').risks.some(r => r.includes('passed')));
});
const input = { assessment: 'unknown', skill: 'beginner', component_count: 1, incomplete_count: 1, overspent: false };
const env = { FORGEMIND_PLANNING_AI_ENABLED: 'true', FORGEMIND_VLM_ENABLED: 'true', FORGEMIND_VLM_API_KEY: 'TEST-ONLY-NOT-A-KEY' };
test('declined/revoked consent and unavailable configuration never invoke transport', async () => {
  let calls = 0; const transport = async () => { calls++; throw Error('must not run'); };
  assert.equal((await explainPlanning('decline', input, false, { env, transport })).status, 'consent_required');
  assert.equal((await explainPlanning('disabled', input, true, { env: {}, transport })).status, 'unavailable'); assert.equal(calls, 0);
});
test('structured provider reasoning uses allowlisted summary and returns measured tokens, unknown cost', async () => {
  const result = await explainPlanning('structured', input, true, { env, transport: async (_url, init) => {
    const payload = JSON.parse(init.body); assert.deepEqual(JSON.parse(payload.contents[0].parts[0].text), input);
    assert.equal(payload.generationConfig.responseMimeType, 'application/json');
    return { status: 200, headers: { get: () => null }, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ reasons: ['Costs need review.'], alternatives: ['Reuse owned fabric.'] }) }] } }], usageMetadata: { totalTokenCount: 123 } }) };
  } });
  assert.equal(result.status, 'available'); if (result.status === 'available') { assert.equal(result.usage.total_tokens, 123); assert.equal(result.usage.estimated_cost, null); }
});
test('malformed reasoning and fabricated numerical claims are rejected', () => {
  for (const value of [null, {}, { reasons: ['Save 50 pesos'], alternatives: [] }, { reasons: [], alternatives: [], overwrite: true }]) assert.throws(() => validateExplanation(value));
});
test('timeout returns safely for nonresponsive transport', async () => {
  assert.equal((await explainPlanning('timeout', input, true, { env, timeoutMs: 5, transport: () => new Promise(() => {}) })).status, 'timeout');
});
test('rate limit bounds repeated paid requests', async () => {
  const options = { env, transport: async () => { throw Error('provider down'); } };
  for (let i = 0; i < 3; i++) assert.equal((await explainPlanning('limited', input, true, options)).status, 'unavailable');
  assert.equal((await explainPlanning('limited', input, true, options)).status, 'rate_limited');
});
