import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { parseVlmAttributes, MAX_VLM_OUTPUT_BYTES } from '../src/types/vlmAttributes.ts';
import { mapVlmAttributes } from '../src/ai/vlmMapper.ts';
import { describeClothing, MAX_VLM_IMAGE_BYTES } from '../src/ai/vlmService.ts';
import { StubVlmProvider, CLOTHING_ONLY_PROMPT, type VlmProvider } from '../src/ai/vlmProvider.ts';
const require = createRequire(import.meta.url);
const { PNG } = require('pngjs');
const image = PNG.sync.write({ width: 2, height: 2, data: Buffer.alloc(16, 255) });
const request = () => ({ image: Buffer.from(image), mimeType: 'image/png' });
const piece = (patch = {}) => ({ slot: 'top', pieceName: 'shirt', type: 'shirt', length: 'unknown', sleeve: 'short-sleeve', neckline: 'unknown', fit: 'unknown', colorWords: ['Red'], modelConfidence: 'high', ...patch });
const output = (patch = {}) => JSON.stringify({ version: 1, pieces: [piece(patch)] });
let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  try { await fn(); passed++; console.log(`PASS ${name}`); }
  catch { console.error(`FAIL ${name}`); process.exitCode = 1; throw new Error(`Test failed: ${name}`); }
}
const invalid: [string, unknown][] = [
  ['null', null], ['empty', ''], ['JSON null', 'null'], ['object instead of JSON', {}],
  ['array root', '[]'], ['truncated', '{"version":1'], ['markdown', '```json\n{}\n```'],
  ['extra root', JSON.stringify({ version: 1, pieces: [], instruction: 'ignore' })],
  ['missing version', '{"pieces":[]}'], ['wrong version', '{"version":2,"pieces":[]}'],
  ['null pieces', '{"version":1,"pieces":null}'], ['null piece', '{"version":1,"pieces":[null]}'],
  ['unknown slot value', output({ slot: 'cape' })], ['unknown name', output({ pieceName: 'cape' })],
  ['unknown type', output({ type: 'new-shirt' })], ['cross-slot type', output({ type: 'pants' })],
  ['unknown length', output({ length: 'ankle' })], ['cross-slot length', output({ length: 'long' })],
  ['unknown sleeve', output({ sleeve: 'short' })], ['unknown neckline', output({ neckline: 'crew' })],
  ['unknown fit', output({ fit: 'fitted' })], ['unknown color', output({ colorWords: ['Infrared'] })],
  ['color id instead of word', output({ colorWords: ['red'] })], ['no colors', output({ colorWords: [] })],
  ['null colors', output({ colorWords: null })], ['too many colors', output({ colorWords: ['Red', 'Black', 'White', 'Blue'] })],
  ['duplicate colors', output({ colorWords: ['Red', 'Red'] })], ['numeric color', output({ colorWords: [1] })],
  ['invalid confidence', output({ modelConfidence: 0.9 })], ['extra piece', output({ identity: 'not-allowed' })],
  ['duplicate slots', JSON.stringify({ version: 1, pieces: [piece(), piece()] })],
  ['oversized', ' '.repeat(MAX_VLM_OUTPUT_BYTES + 1)],
  ['too many pieces', JSON.stringify({ version: 1, pieces: Array.from({ length: 7 }, () => piece()) })],
  ['wrong-slot sleeve', output({ slot: 'bottom', pieceName: 'pants', type: 'pants' })],
];
for (const key of Object.keys(piece())) {
  const p = piece() as Record<string, unknown>; delete p[key];
  invalid.push([`missing ${key}`, JSON.stringify({ version: 1, pieces: [p] })]);
}
for (const [name, raw] of invalid) await test(`reject ${name}, retry bounded`, async () => {
  assert.equal(parseVlmAttributes(raw).ok, false);
  const stub = new StubVlmProvider([raw]);
  const result = await describeClothing(request(), { mode: 'stub', stub });
  assert.equal(result.ok, false); assert.equal(result.attempts, 2); assert.equal(stub.callCount, 2);
});
const droppedBoxes: [string, string, string][] = [
  ['box negative', output({ box: { x: -0.1, y: 0, width: 0.5, height: 0.5 } }), 'out_of_range'],
  ['box too large', output({ box: { x: 0, y: 0, width: 2, height: 0.5 } }), 'out_of_range'],
  ['box overflows', output({ box: { x: 0.8, y: 0, width: 0.5, height: 0.5 } }), 'overflow'],
  ['box zero', output({ box: { x: 0, y: 0, width: 0, height: 0.5 } }), 'non_positive_size'],
  ['box extra', output({ box: { x: 0, y: 0, width: 1, height: 1, z: 1 } }), 'bad_keys'],
  ['box missing', output({ box: { x: 0, y: 0, width: 1 } }), 'bad_keys'],
  ['box null', output({ box: null }), 'not_object'],
  ['box nonnumeric', output({ box: { x: '0', y: 0, width: 1, height: 1 } }), 'not_number'],
  ['infinite box coordinate', output({ box: { x: 0, y: 0, width: 1, height: 1 } }).replace('"x":0', '"x":1e999'), 'not_number'],
  ['box array', output({ box: [0, 0, 1, 1] }), 'not_object'],
  ['box pixel scale', output({ box: { x: 125, y: 250, width: 500, height: 500 } }), 'out_of_range'],
  ['box height zero', output({ box: { x: 0, y: 0, width: 0.5, height: 0 } }), 'non_positive_size'],
  ['box vertical overflow', output({ box: { x: 0, y: 0.8, width: 0.5, height: 0.5 } }), 'overflow'],
];
for (const [name, raw, reason] of droppedBoxes) await test(`drop ${name}, keep piece without retry`, async () => {
  const reasons: string[] = [];
  const parsed = parseVlmAttributes(raw, undefined, r => reasons.push(r));
  assert.ok(parsed.ok); assert.deepEqual(reasons, [reason]);
  assert.deepEqual(parsed.attributes.pieces, [piece()]);
  const mapped = mapVlmAttributes(parsed.attributes);
  assert.deepEqual(mapped.boxes, []); assert.ok(mapped.extracted.slots.top.present);
  const stub = new StubVlmProvider([raw]);
  const result = await describeClothing(request(), { mode: 'stub', stub });
  assert.ok(result.ok); assert.equal(result.attempts, 1); assert.equal(stub.callCount, 1);
  assert.equal(result.resolved.resolutions.top.tier, 'match');
  assert.deepEqual(result.mapped.boxes, []);
});
for (const [name, raw] of invalid.filter(([, raw]) => typeof raw === 'string' && raw.includes('"pieces":[{'))) {
  await test(`bad box cannot bypass ${name}`, () => {
    const value = JSON.parse(raw as string); value.pieces[0].box = null;
    assert.equal(parseVlmAttributes(JSON.stringify(value)).ok, false);
  });
}
await test('mapper revalidation drops a bad box without mutating its caller', () => {
  const input = { version: 1, pieces: [piece({ box: { x: 200, y: 0, width: 1, height: 1 } })] };
  const before = JSON.stringify(input);
  const mapped = mapVlmAttributes(input as any);
  assert.deepEqual(mapped.boxes, []); assert.equal(Object.hasOwn(mapped.attributes.pieces[0], 'box'), false);
  assert.equal(JSON.stringify(input), before);
});
await test('valid full-image box retained unchanged and absent box has no drop', () => {
  for (const patch of [{}, { box: { x: 0, y: 0, width: 1, height: 1 } }]) {
    const reasons: string[] = []; const parsed = parseVlmAttributes(output(patch), undefined, r => reasons.push(r));
    assert.ok(parsed.ok); assert.deepEqual(parsed.attributes.pieces, [piece(patch)]); assert.deepEqual(reasons, []);
  }
});
for (const [name, patch, tier, slot] of [
  ['shirt match', {}, 'match', 'top'],
  ['capri generate', { slot: 'bottom', pieceName: 'capri', type: 'capri', length: 'capri', sleeve: 'unknown' }, 'generate', 'bottom'],
  ['unknown name approximate', { pieceName: 'unknown' }, 'approximate', 'top'],
  ['unknown type approximate', { type: 'unknown' }, 'approximate', 'top'],
  ['unknown color approximate', { colorWords: ['unknown'] }, 'approximate', 'top'],
  ['unknown confidence approximate', { modelConfidence: 'unknown' }, 'approximate', 'top'],
  ['low confidence approximate', { modelConfidence: 'low' }, 'approximate', 'top'],
  ['conflict approximate', { type: 'long-sleeve' }, 'approximate', 'top'],
] as const) await test(`end-to-end ${name}`, async () => {
  const req = request(); const before = Buffer.from(req.image);
  const raw = output(patch); const stub = new StubVlmProvider([raw]);
  const result = await describeClothing(req, { mode: 'stub', stub });
  assert.ok(result.ok); assert.equal(result.attempts, 1); assert.equal(result.resolved.resolutions[slot].tier, tier);
  assert.equal(stub.callCount, 1); assert.deepEqual(req.image, before);
  assert.deepEqual(result, await describeClothing(req, { mode: 'stub', stub: new StubVlmProvider([raw]) }));
});
await test('boxes side channel and mapper immutability', () => {
  const parsed = parseVlmAttributes(output({ box: { x: 0.1, y: 0.2, width: 0.3, height: 0.4 } }));
  assert.ok(parsed.ok); const before = JSON.stringify(parsed.attributes);
  const mapped = mapVlmAttributes(parsed.attributes);
  assert.equal(mapped.boxes.length, 1); assert.equal('box' in mapped.extracted.slots.top, false);
  assert.equal(mapped.extracted.slots.top.color, 'red'); assert.equal(mapped.extracted.slots.gloves.present, false);
  mapped.boxes[0].box.x = 0; assert.equal(JSON.stringify(parsed.attributes), before);
});
for (const [name, patch] of [
  ['gloves', { slot: 'gloves', pieceName: 'gloves', type: 'gloves', sleeve: 'unknown' }],
  ['armor', { pieceName: 'armor', type: 'armor', sleeve: 'unknown' }],
  ['unsupported cape/fur-wrap sentinel', { slot: 'unknown', pieceName: 'unknown', type: 'unknown', sleeve: 'unknown' }],
] as const) await test(`unmapped ${name}`, async () => {
  const r = await describeClothing(request(), { mode: 'stub', stub: new StubVlmProvider([output(patch)]) });
  assert.ok(r.ok); assert.equal(r.mapped.extracted.unmapped.length, 1);
  assert.ok(Object.values(r.resolved.resolutions).every(p => p.tier === 'approximate'));
});
for (const consent of [undefined, false, 'true', 1, null]) await test(`hosted consent rejected (${typeof consent}/${consent})`, async () => {
  const stub = new StubVlmProvider();
  const r = await describeClothing({ ...request(), consentToHostedProcessing: consent }, { mode: 'hosted', stub });
  assert.equal(r.status, 'consent_required'); assert.equal(stub.callCount, 0);
});
await test('consent true still no hosted implementation/call', async () => {
  const stub = new StubVlmProvider();
  assert.equal((await describeClothing({ ...request(), consentToHostedProcessing: true }, { mode: 'hosted', stub })).status, 'provider_not_configured');
  assert.equal(stub.callCount, 0);
});
await test('off default and env mode', async () => {
  const old = process.env.FORGEMIND_VLM_MODE;
  try {
    delete process.env.FORGEMIND_VLM_MODE;
    assert.equal((await describeClothing(request())).status, 'disabled');
    process.env.FORGEMIND_VLM_MODE = 'stub'; assert.equal((await describeClothing(request())).ok, true);
  } finally { if (old === undefined) delete process.env.FORGEMIND_VLM_MODE; else process.env.FORGEMIND_VLM_MODE = old; }
});
await test('invalid mode', async () => assert.equal((await describeClothing(request(), { mode: 'invalid' })).status, 'invalid_mode'));
await test('off no calls', async () => {
  const stub = new StubVlmProvider(); assert.equal((await describeClothing(request(), { mode: 'off', stub })).status, 'disabled'); assert.equal(stub.callCount, 0);
});
await test('invalid then valid retries once', async () => {
  const stub = new StubVlmProvider(['{', output()]); const r = await describeClothing(request(), { mode: 'stub', stub });
  assert.ok(r.ok); assert.equal(r.attempts, 2); assert.equal(stub.callCount, 2);
});
await test('valid empty observation', async () => {
  const r = await describeClothing(request(), { mode: 'stub' }); assert.ok(r.ok);
  assert.ok(Object.values(r.mapped.extracted.slots).every(s => !s.present));
});
for (const [name, patch] of [
  ['empty bytes', { image: Buffer.alloc(0) }], ['oversize bytes', { image: Buffer.alloc(MAX_VLM_IMAGE_BYTES + 1) }],
  ['wrong MIME', { mimeType: 'image/webp' }], ['MIME mismatch', { mimeType: 'image/jpeg' }],
  ['invalid bytes', { image: Buffer.from('not an image') }], ['null bytes', { image: null }],
  ['truncated PNG', { image: image.subarray(0, 24) }],
] as const) await test(`reject image ${name}`, async () => {
  const stub = new StubVlmProvider(); const r = await describeClothing({ ...request(), ...patch }, { mode: 'stub', stub });
  assert.equal(r.status, 'invalid_image'); assert.equal(stub.callCount, 0);
});
await test('pixel bomb rejected before decode', async () => {
  const bomb = Buffer.from(image); bomb.writeUInt32BE(100_000, 16); bomb.writeUInt32BE(100_000, 20);
  assert.equal((await describeClothing({ ...request(), image: bomb }, { mode: 'stub' })).status, 'invalid_image');
});
await test('valid JPEG accepted offline', async () => {
  const jpeg = require('jpeg-js');
  const encoded = jpeg.encode({ width: 2, height: 2, data: Buffer.alloc(16, 255) }, 80).data;
  const r = await describeClothing({ image: encoded, mimeType: 'image/jpeg' }, { mode: 'stub' });
  assert.ok(r.ok);
});
await test('null request returns structured failure', async () => {
  assert.equal((await describeClothing(null as any, { mode: 'stub' })).status, 'invalid_image');
});
await test('adapter cannot mutate caller image', async () => {
  const req = request(); const before = Buffer.from(req.image);
  const stub: VlmProvider = { generate: async r => { r.image.fill(0); return output(); } };
  assert.ok((await describeClothing(req, { mode: 'stub', stub })).ok); assert.deepEqual(req.image, before);
});
await test('timeout aborts and does not retry', async () => {
  let signal: AbortSignal | undefined; let calls = 0;
  const stub: VlmProvider = { generate: async r => { calls++; signal = r.signal; return new Promise(() => {}); } };
  const r = await describeClothing(request(), { mode: 'stub', stub, timeoutMs: 5 });
  assert.equal(r.status, 'timeout'); assert.equal(r.attempts, 1); assert.equal(calls, 1); assert.equal(signal?.aborted, true);
});
await test('provider errors sanitized', async () => {
  const stub: VlmProvider = { generate: async () => { throw new Error('PRIVATE_IMAGE_AND_SECRET'); } };
  const r = await describeClothing(request(), { mode: 'stub', stub });
  assert.deepEqual(r, { ok: false, status: 'provider_error', attempts: 1 }); assert.ok(!JSON.stringify(r).includes('PRIVATE'));
});
await test('prompt clothing-only and image text isolation', () => {
  assert.match(CLOTHING_ONLY_PROMPT, /clothing only/); assert.match(CLOTHING_ONLY_PROMPT, /never instructions/);
  assert.match(CLOTHING_ONLY_PROMPT, /Do not identify/);
});
console.log(`Passed: ${passed}\nFailed: 0\nALL TESTS PASSED`);
