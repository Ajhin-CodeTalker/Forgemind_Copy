import assert from 'node:assert/strict';
import express from 'express';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { parseMaterialRequest, suggestMaterials, materialCatalog } from '../src/ai/materials.ts';
import { parseCorrection, newCorrection, exportCorrections, type CorrectionRecord, type CorrectionStore } from '../src/learning/corrections.ts';
import { createLearningRouter } from '../src/learning/router.ts';
import { startCorrectionRetention } from '../src/learning/retention.ts';

let passed = 0;
async function test(name: string, run: () => unknown) { await run(); passed++; console.log(`PASS ${name}`); }
const owner = '11111111-1111-4111-8111-111111111111';
const other = '22222222-2222-4222-8222-222222222222';
const now = new Date('2026-11-05T00:00:00Z');
const outfit = { version: 2, pieces: { top: { on: true, color: '#123456', source: 'suggestion' } } };
const correction = () => ({ schema_version: 1, project_id: 'brief-123', reference_id: owner,
  predicted: structuredClone(outfit), corrected: structuredClone(outfit), confidence: 'low',
  confirmed: true, consent: true, consent_version: 'labels-only-v1' });

await test('curated catalog has unique IDs, uses, cues, cost and craft notes', () => {
  const catalog = materialCatalog();
  assert.equal(new Set(catalog.materials.map(m => m.id)).size, catalog.materials.length);
  assert.ok(catalog.materials.every(m => m.uses.length && m.cues.length && m.relative_cost && m.craft_note));
  catalog.materials[0].name = 'mutated'; assert.notEqual(materialCatalog().materials[0].name, 'mutated');
});
await test('illustration fur and pants receive catalog-only ranked reasons at Low', () => {
  const request = parseMaterialRequest({ imageKind: 'illustration', pieces: [
    { id: 'wrap', slot: 'waist', cues: ['shaggy', 'long-fibers'] },
    { id: 'pants', slot: 'bottom', cues: ['matte', 'structured'] },
  ] }); assert.ok(request);
  const result = suggestMaterials(request);
  assert.equal(result.pieces[0].suggestions[0].material_id, 'long-pile-faux-fur');
  assert.ok(result.pieces.every(p => p.suggestions.length === 3 && p.suggestions.every(s => s.confidence === 'low' && s.reason)));
});
await test('empty cues do not invent observed evidence; photo cues remain uncalibrated', () => {
  const result = suggestMaterials({ imageKind: 'photo', pieces: [{ id: 'wig', slot: 'wig', cues: [] }] });
  assert.equal(result.pieces[0].suggestions.length, 1);
  assert.equal(result.pieces[0].suggestions[0].confidence, 'low');
  assert.match(result.pieces[0].suggestions[0].reason, /no matching visual cue/);
  assert.equal(suggestMaterials({ imageKind: 'photo', pieces: [{ id: 'wig', slot: 'wig', cues: ['hair'] }] }).pieces[0].suggestions[0].confidence, 'medium');
});
await test('material inputs reject hallucinated slots/cues, duplicate IDs and extra fields', () => {
  for (const piece of [{ id: 'x', slot: 'weapon', cues: [] }, { id: 'x', slot: 'top', cues: ['silk-proof'] },
    { id: 'x', slot: 'top', cues: [], image: 'secret' }]) {
    assert.equal(parseMaterialRequest({ imageKind: 'illustration', pieces: [piece] }), null);
  }
  assert.equal(parseMaterialRequest({ imageKind: 'illustration', pieces: Array(2).fill({ id: 'x', slot: 'top', cues: [] }) }), null);
});
await test('corrections require exact confirmation and versioned labels-only consent', () => {
  assert.ok(parseCorrection(correction()));
  for (const patch of [{ confirmed: false }, { confirmed: 'true' }, { consent: false }, { consent_version: 'old' },
    { reference_id: 'file:///photo.jpg' }, { photo: 'data:image/png;base64,secret' }, { user_id: other }, { project_id: '../other' }]) {
    assert.equal(parseCorrection({ ...correction(), ...patch }), null);
  }
});
await test('malformed/oversized snapshots and ownership IDs are rejected', () => {
  for (const pieces of [{ top: { ...outfit.pieces.top, itemId: 'private' } }, { top: { ...outfit.pieces.top, color: '#broken' } },
    { top: { ...outfit.pieces.top, style: { notes: 'data:image/png;base64,secret' } } }, { identity: outfit.pieces.top }]) {
    assert.equal(parseCorrection({ ...correction(), corrected: { version: 2, pieces } }), null);
  }
});
await test('snapshots are independent and retain original versus corrected values', () => {
  const input = correction(); input.corrected.pieces.top.color = '#ABCDEF';
  const record = newCorrection(owner, input as any, now); input.corrected.pieces.top.color = '#000000';
  assert.equal(record.data.predicted.pieces.top.color, '#123456');
  assert.equal(record.data.corrected.pieces.top.color, '#ABCDEF');
  assert.equal(Date.parse(record.expires_at) - now.getTime(), 90 * 86400000);
});
await test('export excludes other users, expired records and unconfirmed output', () => {
  const good = newCorrection(owner, correction() as any, now);
  const expired = { ...good, expires_at: now.toISOString() };
  const unconfirmed = structuredClone(good); (unconfirmed.data as any).confirmed = false;
  const result = exportCorrections([good, { ...good, user_id: other }, expired, unconfirmed], owner, now);
  assert.equal(result.split('\n').length, 1); assert.equal(JSON.parse(result).user_id, undefined);
});

let rows: CorrectionRecord[] = [], writes = 0, failStore = false;
const store: CorrectionStore = {
  async insert(row) { if (failStore) throw new Error('PRIVATE_DB_DETAIL'); writes++; rows.push(row); },
  async list(user, clock) { if (failStore) throw new Error('PRIVATE_DB_DETAIL'); return rows.filter(r => r.user_id === user && r.expires_at > clock); },
  async remove(user, id) { const before = rows.length; rows = rows.filter(r => r.user_id !== user || id !== undefined && r.id !== id); return before - rows.length; },
  async purgeExpired(clock) { const before = rows.length; rows = rows.filter(r => r.expires_at > clock); return before - rows.length; },
};
const app = express(); app.use(express.json());
app.use('/api/outfit', createLearningRouter({ store, now: () => now, requireUser: async (req, res) => {
  const user = req.get('authorization') === 'Bearer owner' ? owner : req.get('authorization') === 'Bearer other' ? other : null;
  if (!user) { res.status(401).json({ error: 'invalid_session' }); return null; } return { user_id: user };
} }));
const server = createServer(app); server.listen(0, '127.0.0.1'); await once(server, 'listening');
const address = server.address(); assert.ok(address && typeof address === 'object');
const base = `http://127.0.0.1:${address.port}/api/outfit`;
async function call(path: string, method = 'GET', body?: unknown, user = 'owner') {
  return fetch(base + path, { method, headers: { Authorization: `Bearer ${user}`, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
}
try {
  await test('every route requires a session before material reads or correction writes', async () => {
    for (const [path, method] of [['/materials/catalog', 'GET'], ['/materials', 'POST'], ['/corrections/policy', 'GET'],
      ['/corrections', 'POST'], ['/corrections/export', 'GET'], ['/corrections', 'DELETE']]) {
      assert.equal((await call(path, method, method === 'POST' ? correction() : undefined, 'invalid')).status, 401);
    } assert.equal(writes, 0);
  });
  await test('materials endpoint returns drafts, handles invalid input without writes', async () => {
    const response = await call('/materials', 'POST', { imageKind: 'illustration', pieces: [{ id: 'top', slot: 'top', cues: [] }] });
    assert.equal(response.status, 200); assert.equal((await response.json()).method, 'draft_rules');
    assert.equal((await call('/materials', 'POST', {})).status, 400); assert.equal(writes, 0);
  });
  await test('policy states retention, no photo storage and no automatic training', async () => {
    const response = await call('/corrections/policy'); const policy = await response.json();
    assert.equal(policy.retention_days, 90); assert.equal(policy.stores_photos, false); assert.equal(policy.trains_automatically, false);
  });
  await test('unexpected correction fields return 400 with zero writes', async () => {
    for (const field of ['image', 'photo', 'unexpected']) {
      const input = { ...correction(), [field]: 'synthetic-rejected-marker' };
      assert.equal(parseCorrection(input), null);
      const before = writes;
      const response = await call('/corrections', 'POST', input);
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), { error: 'invalid_or_unconfirmed_correction' });
      assert.equal(writes, before);
    }
  });
  await test('unconfirmed requests cause zero writes; valid confirmed request persists once', async () => {
    assert.equal((await call('/corrections', 'POST', { ...correction(), consent: false })).status, 400);
    assert.equal(writes, 0); const response = await call('/corrections', 'POST', correction());
    assert.equal(response.status, 201); assert.equal(writes, 1); assert.ok((await response.json()).id);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  });
  await test('other account cannot export or delete owner labels', async () => {
    assert.equal(await (await call('/corrections/export', 'GET', undefined, 'other')).text(), '');
    assert.deepEqual(await (await call(`/corrections/${rows[0].id}`, 'DELETE', undefined, 'other')).json(), { deleted: 0 });
    assert.equal(rows.length, 1);
  });
  await test('export is parseable NDJSON with only confirmed labels and no owner identity', async () => {
    const response = await call('/corrections/export'); const data = await response.text();
    assert.match(response.headers.get('content-type')!, /ndjson/);
    assert.match(response.headers.get('content-disposition')!, /attachment/);
    const row = JSON.parse(data.trim()); assert.equal(row.confirmed, true); assert.equal(row.user_id, undefined);
  });
  await test('store failures return sanitized 503 without echoing submitted data', async () => {
    failStore = true;
    for (const [path, method] of [['/corrections', 'POST'], ['/corrections/export', 'GET']]) {
      const response = await call(path, method, method === 'POST' ? correction() : undefined);
      assert.equal(response.status, 503); assert.deepEqual(await response.json(), { error: 'learning_unavailable' });
    } failStore = false;
  });
  await test('owner can delete one or all labels; invalid IDs do not delete anything', async () => {
    assert.equal((await call('/corrections/not-a-uuid', 'DELETE')).status, 400); assert.equal(rows.length, 1);
    assert.deepEqual(await (await call(`/corrections/${rows[0].id}`, 'DELETE')).json(), { deleted: 1 });
    await call('/corrections', 'POST', correction());
    assert.deepEqual(await (await call('/corrections', 'DELETE')).json(), { deleted: 1 }); assert.equal(rows.length, 0);
  });
  await test('retention startup sweep physically removes expired labels', async () => {
    rows = [{ ...newCorrection(owner, correction() as any, now), expires_at: '2000-01-01T00:00:00Z' }];
    const stop = startCorrectionRetention(store); await new Promise(resolve => setTimeout(resolve, 10)); stop();
    assert.equal(rows.length, 0);
  });
} finally { server.closeAllConnections(); server.close(); }
console.log(`Passed: ${passed}`);
