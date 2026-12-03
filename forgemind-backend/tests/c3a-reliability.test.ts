import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { once } from 'node:events';
import express from 'express';
import { PNG } from 'pngjs';
import { geminiCostumeProvider } from '../src/ai/costumeAnalysis';
import { createCostumeRouter } from '../src/ai/costumeRouter';

const input = { image: { mime: 'image/png', base64: 'SYNTHETIC' }, context: { skill: 'beginner', tools: [] } };
const fixture = JSON.parse(fs.readFileSync('../forgemind-mobile/scripts/fixtures/task07-synthetic.json', 'utf8'));

test('C3-A: Slice 1 refusal survives both adapters without any fetch', async () => {
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw Error('Unexpected external request'); };
  try {
    for (const env of [
      { FORGEMIND_VLM_ENABLED: 'true', FORGEMIND_VLM_API_KEY: 'SYNTHETIC' },
      { FORGEMIND_AI_PROVIDER: 'groq', FORGEMIND_GROQ_ENABLED: 'true', FORGEMIND_GROQ_UPDATED_API_KEY: 'SYNTHETIC' },
    ]) {
      const result = await geminiCostumeProvider({ env, callState: { calls: 0, busy: false } }).analyze(input, new AbortController().signal);
      assert.equal(result.reason, 'dispatch_blocked');
      assert.equal(result.status, 'unavailable');
    }
    assert.equal(calls, 0);
  } finally { globalThis.fetch = original; }
});

test('C3-A: missing configuration and throttling retain distinct reasons', async () => {
  assert.equal((await geminiCostumeProvider({ env: {} }).analyze(input, new AbortController().signal)).reason, 'provider_disabled');
  const result = await geminiCostumeProvider({ env: { FORGEMIND_AI_PROVIDER: 'groq', FORGEMIND_GROQ_ENABLED: 'true', GROQ_API_KEY: 'SYNTHETIC' }, callState: { calls: 0, busy: true }, transport: async () => { throw Error('Must not dispatch'); } }).analyze(input, new AbortController().signal);
  assert.equal(result.reason, 'rate_limited');
});

test('C3-A: loopback HTTP preserves failure contracts, timeout, duplicate guard and successful output', async () => {
  const app = express();
  const auth = async (req: any, res: any) => {
    if (req.headers.authorization !== 'Bearer SYNTHETIC') { res.sendStatus(401); return null; }
    return { user_id: 'synthetic' };
  };
  const cases: Record<string, number> = { dispatch_blocked: 503, authentication_failed: 503, not_configured: 503, model_unavailable: 503, provider_unavailable: 503, rate_limited: 429, timeout: 504, invalid_response: 502, request_too_large: 413, refused: 422 };
  for (const code of Object.keys(cases)) app.use('/' + code, createCostumeRouter({ requireUser: auth, provider: { analyze: async () => ({ status: 'fallback_to_manual', reason: code }) } }));
  app.use('/valid', createCostumeRouter({ requireUser: auth, provider: { analyze: async () => ({ status: 'available', provider: 'groq', model: 'synthetic', analysis: fixture }) } }));
  app.use('/malformed', createCostumeRouter({ requireUser: auth, provider: { analyze: async () => ({ status: 'available', analysis: {} as any }) } }));
  app.use('/throw', createCostumeRouter({ requireUser: auth, provider: { analyze: async () => { throw Error('PRIVATE DIAGNOSTIC'); } } }));
  let resolve!: (value: any) => void, calls = 0;
  const pending = new Promise<any>(r => { resolve = r; });
  app.use('/pending', createCostumeRouter({ requireUser: auth, timeoutMs: 30, provider: { analyze: async () => { calls++; return pending; } } }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address(); assert.ok(address && typeof address === 'object');
  const post = (prefix: string, authorized = true) => {
    const data = new FormData();
    data.append('image', new Blob([new Uint8Array(PNG.sync.write({ width: 64, height: 64, data: Buffer.alloc(64 * 64 * 4, 255) }))], { type: 'image/png' }), 'synthetic.png');
    data.append('consent', 'true'); data.append('characterArtOnly', 'true'); data.append('context', JSON.stringify(input.context));
    return fetch(`http://127.0.0.1:${address.port}/${prefix}/costume-analysis`, { method: 'POST', headers: authorized ? { Authorization: 'Bearer SYNTHETIC' } : {}, body: data });
  };
  try {
    assert.equal((await post('valid', false)).status, 401);
    for (const [code, status] of Object.entries(cases)) {
      const response = await post(code); assert.equal(response.status, status); assert.deepEqual(await response.json(), { status: code });
    }
    const success = await post('valid'); assert.equal(success.status, 200);
    assert.deepEqual((await success.json() as any).analysis, fixture);
    assert.equal((await post('malformed')).status, 502);
    const thrown = await post('throw'); assert.equal(thrown.status, 503); assert.ok(!(await thrown.text()).includes('PRIVATE'));
    assert.equal((await post('pending')).status, 504);
    const duplicate = await post('pending'); assert.equal(duplicate.status, 409); assert.deepEqual(await duplicate.json(), { status: 'analysis_in_progress' }); assert.equal(calls, 1);
    resolve({ status: 'available', analysis: fixture }); await new Promise(r => setImmediate(r));
    assert.equal((await post('pending')).status, 200); assert.equal(calls, 2);
  } finally { resolve({ status: 'unavailable' }); server.close(); server.closeAllConnections(); }
});
