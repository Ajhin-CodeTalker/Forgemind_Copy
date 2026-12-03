import test from 'node:test';
import assert from 'node:assert/strict';
import { config, validateConfig, applyRaiseTotal, acceptOverspend, money, allocate, estimatePieceCost, totalEstimates, proposeCaps, buildProjectState, recordSpend, editPlannedCost, proposeRebalance, buildAiContext, guardAiNumbers, validateState, type CostRange } from '../src/planning/engine';

// TEST FIXTURES ONLY. Invented values, not market observations or production defaults.
const price: CostRange = { min: 100, max: 200, currency: 'PHP', unit: 'meter', date: '2026-11-07', source: 'TEST FIXTURE: invented' };
const piece = { id: 'coat', materials: [{ id: 'fabric', quantity: 2, unit: 'meter' }], tools: ['scissors', 'scissors'], shipping: { ...price, unit: 'shipment' } };
const initial = () => buildProjectState(money(300000), { skill: 'beginner', deadline: null, owned: [] });
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
for (const [name, prices, owned, expected] of [
  ['missing price', {}, [], 'unknown'], ['known range', { fabric: price }, [], 'estimated'], ['owned without prices', {}, ['coat'], 'owned'],
] as const) test(`estimate: ${name}`, () => {
  const estimate = estimatePieceCost(piece, ['fabric'], prices, owned);
  assert.equal(estimate.status, expected);
  if (estimate.status === 'owned') { assert.equal(estimate.range.max, 0); assert.equal(estimate.shipping, null); }
  if (estimate.status === 'estimated') { assert.equal(estimate.range.min, 200); assert.equal(estimate.range.max, 400); assert.deepEqual(estimate.tools, ['scissors']); }
});
test('unknown excluded visibly, shipping separate and tools deduplicated', () => {
  const unknown = estimatePieceCost({ id: 'unknown', materials: [] }, [], {}, []);
  const known = estimatePieceCost(piece, ['fabric'], { fabric: price }, []);
  assert.deepEqual(totalEstimates({ unknown, known }), { currency: 'PHP', min: 300, max: 600, excluded: ['unknown'], tools: ['scissors'] });
});
for (const [total, weights, expected] of [[1, [1, 1, 1], [1, 0, 0]], [5, [1, 1, 1], [2, 2, 1]], [0, [0, 0], [0, 0]], [Number.MAX_SAFE_INTEGER, [1, 1], [4503599627370496, 4503599627370495]]] as const) test(`exact allocation ${total}`, () => assert.deepEqual(allocate(total, [...weights]), expected));
for (const value of [-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) test(`money rejects ${value}`, () => assert.throws(() => money(value), /safe integer/));
test('unsupported currency rejected', () => assert.throws(() => money(1, 'USD'), /currency/));
for (const [field, value] of [['slotWeights', {}], ['slotWeights', { wig: -1 }], ['contingencyPercent', 101], ['overspendWarningPercent', 1.1], ['rebalanceMode', 'random'], ['currencies', ['USD']], ['aiFields', ['photos']], ['aiFields', ['slots', 'slots']]] as const) test(`invalid config ${field} ${JSON.stringify(value)}`, () => assert.throws(() => validateConfig({ ...config, [field]: value }), /config/));
test('null config rejected', () => assert.throws(() => validateConfig(null), /config/));
test('invalid skill config rejected', () => assert.throws(() => validateConfig({ ...config, resourceSkills: [] }), /resourceSkills/));
test('default wig cap near 50000 using configured weights and reserve', () => {
  const s = initial(); const available = s.budget_total - s.contingency;
  assert.equal(s.slots.wig.cap, Math.floor(available * config.slotWeights.wig / sum(Object.values(config.slotWeights))));
  assert.equal(s.slots.wig.cap, 50000); validateState(s);
});
test('odd total exact caps, zero owned cap and fixed locks', () => {
  const r = proposeCaps(money(300001), Object.keys(config.slotWeights), config.slotWeights, {}, ['gloves'], { wig: 50000 });
  assert.equal(sum(Object.values(r.caps)) + r.contingency, 300001); assert.equal(r.caps.gloves, 0); assert.equal(r.caps.wig, 50000);
});
test('material ranges adjust caps', () => {
  const a = proposeCaps(money(300000), ['wig', 'top']);
  const b = proposeCaps(money(300000), ['wig', 'top'], config.slotWeights, { wig: { ...price, min: 1000, max: 2000 }, top: price });
  assert.ok(b.caps.wig > a.caps.wig); assert.equal(sum(Object.values(b.caps)) + b.contingency, 300000);
});
test('conflicting owned lock and impossible locks fail clearly', () => {
  assert.throws(() => proposeCaps(money(100), ['wig'], config.slotWeights, {}, ['wig'], { wig: 1 }), /conflicts/);
  assert.throws(() => proposeCaps(money(100), ['wig'], config.slotWeights, {}, [], { wig: 101 }), /exceed/);
});
test('overspend provides four options, immutable updates and protected slots', () => {
  const before = initial(); before.slots.top.locked = true;
  const s = recordSpend(before, 'wig', 65000, true);
  assert.equal(before.slots.wig.spent, 0); assert.equal(s.slots.wig.status, 'over'); assert.equal(s.ledger_version, 1);
  const result = proposeRebalance(s); assert.equal(result.possible, true); assert.equal(result.options.length, 4);
  const after = result.options[0].state!; assert.deepEqual(after.slots.wig, s.slots.wig); assert.deepEqual(after.slots.top, s.slots.top); validateState(after);
  assert.equal(after.contingency, s.contingency + 15000);
  assert.deepEqual(proposeRebalance(after).options[0].state, after);
});
test('impossible rebalance explicit and never reduces spent floor', () => {
  const s = initial(); Object.values(s.slots).forEach(slot => slot.locked = true);
  const result = proposeRebalance(recordSpend(s, 'wig', 65000, true));
  assert.equal(result.possible, false); assert.equal(result.shortfall, 15000); assert.equal(result.options[0].state, null);
});
test('planned cost marks over and editable slot gets increased cap', () => {
  const s = editPlannedCost(initial(), 'wig', 65000); assert.equal(s.slots.wig.status, 'over');
  const after = proposeRebalance(s).options[0].state!; assert.equal(after.slots.wig.cap, 65000); validateState(after);
});
test('priority protects higher priority donors; capacity saturation stays exact', () => {
  const s = initial(); s.slots.top.priority = 10; s.slots.bottom.priority = 1;
  const small = proposeRebalance(recordSpend(s, 'wig', 65000, true)).options[0].state!;
  assert.ok((s.slots.top.cap - small.slots.top.cap) / s.slots.top.cap < (s.slots.bottom.cap - small.slots.bottom.cap) / s.slots.bottom.cap);
  const before = recordSpend(s, 'wig', 200000, true); const r = proposeRebalance(before);
  assert.ok(r.possible); validateState(r.options[0].state!);
});
test('warning follows configured threshold', () => {
  const s = initial(); const amount = s.slots.wig.cap * config.overspendWarningPercent / 100;
  assert.equal(editPlannedCost(s, 'wig', amount).slots.wig.status, 'warning');
});
test('AI context deterministic, strips names photos and owned objects', () => {
  const s = initial(); Object.assign(s, { name: 'PRIVATE', photo: 'PRIVATE' });
  Object.assign(s.slots.wig, { name: 'PRIVATE', photo: 'PRIVATE' }); s.resources.owned = ['PRIVATE'];
  const a = buildAiContext(s); assert.equal(JSON.stringify(a).includes('PRIVATE'), false); assert.deepEqual(a, buildAiContext(s));
  assert.deepEqual(Object.keys(buildAiContext(s, ['currency'])), ['currency']);
  assert.throws(() => buildAiContext(s, ['photo' as never]), /not allowed/);
});
test('resource free text and impossible dates cannot cross AI boundary', () => {
  const s = initial(); s.resources.skill = 'PRIVATE NAME'; assert.throws(() => buildAiContext(s), /skill/);
  s.resources.skill = config.resourceSkills[0]; s.resources.deadline = '2026-02-30'; assert.throws(() => buildAiContext(s), /deadline/);
});
test('number guard handles decimals and scientific notation', () => {
  assert.ok(guardAiNumbers('50,000.00 centavos', initial()).valid);
  assert.equal(guardAiNumbers('1e0', initial()).valid, false);
});
for (const [text, valid] of [['Budget 300,000 centavos.', true], ['Spend 987654 centavos.', false], ['Budget 3000 PHP.', false], ['No numbers here.', true], ['Spend -50000.', false], ['50,000 cap.', true]] as const) test(`number guard: ${text}`, () => assert.equal(guardAiNumbers(text, initial()).valid, valid));
test('bad unit, reversed range and fractional quantities rejected', () => {
  assert.throws(() => estimatePieceCost(piece, ['fabric'], { fabric: { ...price, unit: 'kg' } }, []), /unit/);
  assert.throws(() => estimatePieceCost(piece, ['fabric'], { fabric: { ...price, max: 1 } }, []), /range/);
  assert.throws(() => estimatePieceCost({ ...piece, materials: [{ id: 'fabric', quantity: 0.5, unit: 'meter' }] }, ['fabric'], { fabric: price }, []), /integer/);
});

// PLAN-2 policy and option appliers (written before implementation).
test('unknown donor policy floors and exact impossible shortfall', () => {
  const s = recordSpend(initial(), 'wig', 65000, true);
  const proposal = proposeRebalance(s);
  assert.ok(proposal.possible);
  const after = proposal.options[0].state!;
  for (const [id, slot] of Object.entries(s.slots)) if (!slot.bought) {
    const maximum = Number(BigInt(slot.cap) * BigInt(config.maxDonorReductionPercent) / 100n);
    assert.ok(after.slots[id].cap >= slot.cap - maximum);
  }
  validateState(after);
  const policy = { ...config, unknownCostDonation: 'none' as const };
  const impossible = proposeRebalance(s, policy);
  assert.equal(impossible.possible, false); assert.equal(impossible.shortfall, 15000);
  assert.deepEqual(s, recordSpend(initial(), 'wig', 65000, true));
});
test('donor percent config validated', () => {
  for (const n of [-1, 101, 1.1]) assert.throws(() => validateConfig({ ...config, maxDonorReductionPercent: n }));
  assert.throws(() => validateConfig({ ...config, unknownCostDonation: 'all' }));
});
test('raise total exact, immutable, protected and idempotent', () => {
  const s = recordSpend(initial(), 'wig', 65000, true); s.slots.top.locked = true;
  const before = structuredClone(s); const next = applyRaiseTotal(s);
  assert.equal(next.budget_total, 315000); assert.equal(next.reserved_overrun, 15000);
  assert.deepEqual(next.slots.wig, s.slots.wig); assert.deepEqual(next.slots.top, s.slots.top);
  validateState(next); assert.deepEqual(s, before); assert.deepEqual(applyRaiseTotal(next), next);
  const editable = applyRaiseTotal(editPlannedCost(initial(), 'wig', 65000));
  assert.equal(editable.slots.wig.cap, 65000); assert.equal(editable.budget_total, 315000); validateState(editable);
});
test('accept overspend flag validates, stays immutable and reaches AI context', () => {
  const s = recordSpend(initial(), 'wig', 65000, true); const before = structuredClone(s);
  const next = acceptOverspend(s, 'wig');
  assert.equal(next.slots.wig.accepted_overspend, true); assert.deepEqual(s, before);
  assert.deepEqual(acceptOverspend(next, 'wig'), next); validateState(next);
  assert.equal(buildAiContext(next).slots!.wig.accepted_overspend, true);
  assert.equal(buildAiContext(next, ['slots']).slots!.wig.accepted_overspend, undefined);
  assert.throws(() => acceptOverspend(next, 'invalid'));
  assert.throws(() => validateState({ ...next, slots: { ...next.slots, wig: { ...next.slots.wig, accepted_overspend: 'yes' as any } } }));
});

test('known-cost donors retain max spent and planned even with unknown donation disabled', () => {
  const s = recordSpend(initial(), 'wig', 65000, true);
  for (const slot of Object.values(s.slots)) if (!slot.bought) { slot.planned = slot.cap - 5000; slot.spent = slot.cap - 2000; }
  const result = proposeRebalance(s, { ...config, unknownCostDonation: 'none' });
  assert.equal(result.possible, false); assert.equal(result.shortfall, 1000);
  s.slots.top.spent -= 1000;
  const possible = proposeRebalance(s, { ...config, unknownCostDonation: 'none' });
  assert.ok(possible.possible); validateState(possible.options[0].state!);
  for (const [id, slot] of Object.entries(s.slots)) if (!slot.bought) assert.ok(possible.options[0].state!.slots[id].cap >= Math.max(slot.spent, slot.planned!));
});
test('unknown donor rounding and restrictive percentage produce exact shortfall', () => {
  const s = recordSpend(initial(), 'wig', 65001, true);
  const policy = { ...config, maxDonorReductionPercent: 1 };
  const capacity = Object.values(s.slots).filter(slot => !slot.bought).reduce((n, slot) => n + Number(BigInt(slot.cap) / 100n), 0);
  const result = proposeRebalance(s, policy);
  assert.equal(result.possible, false); assert.equal(result.shortfall, 15001 - capacity);
  assert.deepEqual(proposeRebalance(s, { ...policy, maxDonorReductionPercent: 0 }).shortfall, 15001);
});
test('raise total covers mixed editable and protected overruns including existing reserve exactly', () => {
  let s = recordSpend(initial(), 'wig', 65001, true); s.slots.top.locked = true;
  s = editPlannedCost(s, 'top', s.slots.top.cap + 2001);
  s = editPlannedCost(s, 'bottom', s.slots.bottom.cap + 3001);
  s.reserved_overrun = 1000;
  const before = structuredClone(s); const next = applyRaiseTotal(s);
  assert.equal(next.budget_total, 319003); assert.equal(next.reserved_overrun, 17002);
  assert.deepEqual(next.slots.wig, s.slots.wig); assert.deepEqual(next.slots.top, s.slots.top);
  validateState(next); assert.deepEqual(s, before); assert.deepEqual(applyRaiseTotal(next), next);
});
