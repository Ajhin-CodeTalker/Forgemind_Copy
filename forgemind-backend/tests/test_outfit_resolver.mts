import assert from 'node:assert/strict';
import { resolveOutfit, OUTFIT_SLOTS } from '../src/ai/outfitResolver.ts';
import { parseOutfitFile, validateOutfitFile } from '../src/types/outfitFile.ts';
import catalog from '../src/data/outfitPieces.json' with { type: 'json' };

const observed = (slot = 'top', keywords: unknown = ['shirt'], extra = {}) => ({
  version: '1.0.0', unmapped: [], slots: { [slot]: { present: true, color: 'red', keywords, confidence: 'high', ...extra } },
});
const prior = { version: 2, pieces: { cape: { on: true, color: '#000000', source: 'suggestion' },
  top: { on: true, color: '#000000', source: 'suggestion', style: { garment: 'saved-cape' } } } };
type Row = { name: string; input: unknown; slot?: string; body?: unknown; tier?: string; on?: boolean; id?: string | null; color?: string };
const rows: Row[] = [
  { name: 'shirt library match', input: observed(), tier: 'match', id: 'top-tshirt', color: '#EF4444' },
  { name: 't-shirt match', input: observed('top', ['t-shirt']), tier: 'match' },
  { name: 'long sleeve match', input: observed('top', ['long-sleeve']), tier: 'match', id: 'top-longsleeve' },
  { name: 'tank match', input: observed('top', ['tank-top']), tier: 'match', id: 'top-tank' },
  { name: 'compatible keywords', input: observed('top', ['shirt', 'short-sleeve']), tier: 'match' },
  { name: 'pants match', input: observed('bottom', ['pants']), slot: 'bottom', tier: 'match' },
  { name: 'female pants match', input: observed('bottom', ['pants']), slot: 'bottom', body: 'female', tier: 'match' },
  { name: 'shorts match', input: observed('bottom', ['shorts']), slot: 'bottom', tier: 'match' },
  { name: 'skirt match', input: observed('bottom', ['skirt']), slot: 'bottom', tier: 'match' },
  { name: 'boots match', input: observed('shoes', ['boots']), slot: 'shoes', tier: 'match' },
  { name: 'capri generator', input: observed('bottom', ['capri']), slot: 'bottom', tier: 'generate', id: 'body-region' },
  { name: 'female capri generator', input: observed('bottom', ['capri']), slot: 'bottom', body: 'female', tier: 'generate' },
  { name: 'blocked female top', input: observed(), body: 'female', tier: 'approximate' },
  { name: 'blocked gloves', input: observed('gloves', ['gloves']), slot: 'gloves', tier: 'approximate' },
  { name: 'unsupported armor', input: observed('top', ['armor']), tier: 'approximate' },
  { name: 'unknown keyword', input: observed('top', ['spacesuit']), tier: 'approximate' },
  { name: 'unknown mixed keyword', input: observed('top', ['shirt', 'spacesuit']), tier: 'approximate' },
  { name: 'conflicting sleeve', input: observed('top', ['shirt', 'long-sleeve']), tier: 'approximate' },
  { name: 'conflicting bottoms', input: observed('bottom', ['pants', 'skirt']), slot: 'bottom', tier: 'approximate' },
  { name: 'empty keywords', input: observed('top', []), tier: 'approximate' },
  { name: 'null keywords', input: observed('top', null), tier: 'approximate' },
  { name: 'nonstring keyword', input: observed('top', [4]), tier: 'approximate' },
  { name: 'unknown color', input: observed('top', ['shirt'], { color: 'ultraviolet' }), tier: 'approximate', color: '#808080' },
  { name: 'null color', input: observed('top', ['shirt'], { color: null }), tier: 'approximate' },
  { name: 'low confidence', input: observed('top', ['shirt'], { confidence: 'low' }), tier: 'approximate' },
  { name: 'unknown confidence', input: observed('top', ['shirt'], { confidence: 'certain' }), tier: 'approximate' },
  { name: 'medium confidence', input: observed('top', ['shirt'], { confidence: 'medium' }), tier: 'match' },
  { name: 'absent beats saved outfit', input: observed('top', ['shirt'], { present: false }), tier: 'approximate', on: false },
  { name: 'missing slot drops saved top', input: observed('bottom', ['pants']), tier: 'approximate', on: false },
  { name: 'invalid presence', input: observed('top', ['shirt'], { present: 'true' }), tier: 'approximate', on: false },
  { name: 'unknown body', input: observed(), body: 'other', tier: 'approximate' },
  { name: 'object body never coerced', input: observed(), body: { toString: null }, tier: 'approximate' },
  { name: 'object confidence never coerced', input: observed('top', ['shirt'], { confidence: { toString: null } }), tier: 'approximate' },
  { name: 'future version', input: { ...observed(), version: '9' }, tier: 'approximate' },
  { name: 'unmapped cape', input: { ...observed(), unmapped: ['cape'] }, tier: 'approximate' },
  { name: 'null input', input: null, tier: 'approximate', on: false },
  { name: 'array input', input: [], tier: 'approximate', on: false },
  { name: 'empty input', input: {}, tier: 'approximate', on: false },
  { name: 'null slots', input: { slots: null }, tier: 'approximate', on: false },
  { name: 'null slot', input: { ...observed(), slots: { top: null } }, tier: 'approximate', on: false },
  { name: 'wig unsupported remains approximate', input: observed('wig', ['spiky']), slot: 'wig', tier: 'approximate' },
];
let passed = 0;
for (const row of rows) {
  const before = JSON.stringify(row.input);
  const result = resolveOutfit(row.input, row.body ?? 'male', prior);
  const slot = row.slot ?? 'top';
  assert.equal(result.resolutions[slot].tier, row.tier, row.name);
  assert.equal(result.outfit.pieces[slot].on, row.on ?? true, row.name);
  if (row.id !== undefined) assert.equal(result.resolutions[slot].pieceId, row.id, row.name);
  if (row.color) assert.equal(result.outfit.pieces[slot].color, row.color, row.name);
  assert.equal(result.outfit.pieces.cape.on, false, 'saved cape must always drop');
  assert.equal(JSON.stringify(row.input), before, 'input is immutable');
  assert.deepEqual(result, resolveOutfit(row.input, row.body ?? 'male', prior), 'determinism');
  assert.equal(validateOutfitFile(result.outfit).valid, true, row.name);
  assert.deepEqual(parseOutfitFile(JSON.stringify(result.outfit)), result.outfit);
  for (const key of OUTFIT_SLOTS) assert.ok(result.outfit.pieces[key]);
  for (const [key, resolution] of Object.entries(result.resolutions)) {
    if (resolution.tier === 'match') assert.ok(catalog.pieces.some(e => e.id === resolution.pieceId && e.gender === (row.body ?? 'male') && e.slot === key && e.status === 'ready' && e.file === resolution.file));
  }
  console.log(`PASS ${row.name}`); passed++;
}
const validationRows = [null, [], {}, { version: 1, pieces: {} }, { version: 2, pieces: [] },
  { version: 2, pieces: { top: null } },
  ...[{ on: 'yes' }, { color: 'red' }, { source: 'AI' }, { source: ['user'] }, { style: [] }, { style: { sleeve: 3 } }, { itemId: 3 }, { colorTip: 'red' }]
    .map(patch => ({ version: 2, pieces: { top: { on: true, color: '#EF4444', source: 'suggestion', ...patch } } })),
];
for (const [index, value] of validationRows.entries()) {
  assert.equal(validateOutfitFile(value).valid, false, `invalid JSON contract case ${index}`);
  assert.throws(() => parseOutfitFile(JSON.stringify(value)));
  console.log(`PASS reject malformed contract ${index + 1}`); passed++;
}
assert.throws(() => parseOutfitFile('{'));
assert.equal(prior.pieces.top.style.garment, 'saved-cape');
console.log(`Passed: ${passed}\nFailed: 0\nALL TESTS PASSED`);
