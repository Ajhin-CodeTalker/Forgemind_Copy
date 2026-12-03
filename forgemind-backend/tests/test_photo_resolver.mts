import assert from 'node:assert/strict';
import { projectPhoto, validatePhotoResponse, photoCandidates, PHOTO_LAYER_ORDER } from '../src/ai/photoResponse.ts';
import { resolveOutfit } from '../src/ai/outfitResolver.ts';
import { mapVlmAttributes } from '../src/ai/vlmMapper.ts';
import { parseVlmAttributes } from '../src/types/vlmAttributes.ts';
const piece = (patch = {}) => ({ slot: 'top', pieceName: 'shirt', type: 'shirt', length: 'unknown', sleeve: 'short-sleeve', neckline: 'unknown', fit: 'unknown', colorWords: ['Red'], modelConfidence: 'high', ...patch });
function project(pieces: unknown[], body: 'Male' | 'Female' = 'Male') {
  const parsed = parseVlmAttributes(JSON.stringify({ version: 1, pieces })); assert.ok(parsed.ok);
  const mapped = mapVlmAttributes(parsed.attributes);
  const response = projectPhoto(mapped, resolveOutfit(mapped.extracted, body.toLowerCase()), body);
  assert.ok(validatePhotoResponse(response)); return response;
}
let passed = 0;
function test(name: string, fn: () => void) { fn(); passed++; console.log(`PASS ${name}`); }
test('dropped box leaves demo projection identical to absent box', () => {
  assert.deepEqual(project([piece({ box: { x: 250, y: 250, width: 500, height: 500 } })]), project([piece()]));
});
for (const [label, tier, placed] of [['high','A',true], ['medium','A',true], ['low','C',false]] as const) test(`${label} confidence policy`, () => {
  const r = project([piece({ modelConfidence: label })]); assert.equal(r.slots.top?.tier, tier); assert.equal(r.slots.top?.placed, placed);
  if (label === 'low') { assert.ok(r.slots.top?.candidates?.length); assert.ok(r.slots.top!.candidates!.length <= 3); }
  if (label === 'medium') assert.ok(r.notes.some(n => n.includes('medium confidence')));
});
test('nearest catalog fallback tier C for known but unsupported wig style when no ready wig exists', () => {
  const r = project([piece({ slot: 'wig', pieceName: 'spiky', type: 'spiky', sleeve: 'unknown' })]);
  assert.equal(r.slots.wig, null); assert.ok(r.notes.some(n => n.includes('no supported non-blocked')));
});
test('tier C chooses actual ready library piece for incompatible top evidence', () => {
  const r = project([piece({ type: 'long-sleeve' })]); assert.equal(r.slots.top?.source, 'fallback'); assert.equal(r.slots.top?.tier, 'C');
  assert.ok(r.slots.top?.file); assert.ok(r.notes.some(n => n.includes('nearest') && n.includes('tier C')));
});
test('tight capri generator only maps to tier B', () => {
  const r = project([piece({ slot: 'bottom', pieceName: 'capri', type: 'capri', length: 'capri', sleeve: 'unknown' })]);
  assert.equal(r.slots.bottom?.tier, 'B'); assert.equal(r.slots.bottom?.generator, 'body-region'); assert.equal(r.slots.bottom?.params?.shape, 'fitted');
});
for (const body of ['Male', 'Female'] as const) test(`outer blocked for ${body}; no fake coat or duplicated cape`, () => {
  assert.deepEqual(photoCandidates('outer', body, ['cape', 'coat']), []);
  const r = project([], body); assert.equal(r.slots.outer, null); assert.equal(r.slots.accessory, null);
  assert.ok(r.notes.some(n => n.includes('cape and flared coat are blocked')));
});
test('female blocked top has no non-blocked alternative and remains null', () => {
  const r = project([piece()], 'Female'); assert.equal(r.slots.top, null);
});
test('blocked gloves never placed or faked', () => {
  const r = project([piece({ slot: 'gloves', pieceName: 'gloves', type: 'gloves', sleeve: 'unknown' })]); assert.equal(r.slots.gloves, null);
});
test('unknown sentinel never crashes; tier D note and no fabricated item', () => {
  const r = project([piece({ slot: 'unknown', pieceName: 'unknown', type: 'unknown', sleeve: 'unknown' })]);
  assert.ok(Object.values(r.slots).every(s => s === null)); assert.ok(r.notes.some(n => n.includes('Tier D') && n.includes('not placed')));
});
for (const patch of [{ slot: 'outer' }, { slot: 'book' }, { type: 'cloak' }, { colorWords: ['#broken'] }, { fit: 'tight' }]) test(`strict existing validator wins for ${JSON.stringify(patch)}`, () => {
  assert.equal(parseVlmAttributes(JSON.stringify({ version: 1, pieces: [piece(patch)] })).ok, false);
});
test('unknown color sentinel is omitted and noted without weakening strict validation', () => {
  const r = project([piece({ colorWords: ['unknown'] })]); assert.equal(r.slots.top?.color, undefined);
  assert.ok(r.notes.some(n => n.includes('color omitted')));
});
test('unsupported dress schema leaves hidden empty and outer null', () => {
  const r = project([]); assert.deepEqual(r.hidden, []); assert.equal(r.slots.dress, null); assert.equal(r.slots.outer, null);
  assert.ok(PHOTO_LAYER_ORDER.indexOf('top') < PHOTO_LAYER_ORDER.indexOf('outer'));
});
for (const patch of [{ file: 'unknown.glb' }, { color: '#broken' }, { source: 'fallback', tier: 'A' }, { placed: true, confidence: 0.1 }, { candidates: ['unknown-piece'] }]) test(`response validation rejects ${JSON.stringify(patch)}`, () => {
  const r = project([piece()]); Object.assign(r.slots.top!, patch); assert.equal(validatePhotoResponse(r), false);
});
test('response rejects unknown slots', () => {
  const r = project([]); (r.slots as any).book = null; assert.equal(validatePhotoResponse(r), false);
});
test('response rejects blocked files and body mismatch', () => {
  const r = project([piece()]); r.body = 'Female'; assert.equal(validatePhotoResponse(r), false);
});
console.log(`Passed: ${passed}`);
