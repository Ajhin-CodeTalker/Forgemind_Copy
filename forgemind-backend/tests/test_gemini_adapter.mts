import assert from 'node:assert/strict';
import { generateContent, GEMINI_CONFIG, GEMINI_MAX_CALLS, isVlmEnabled, configuredGeminiTransport, type GeminiTransport } from '../src/ai/geminiAdapter.ts';

// All requests use an injected in-memory transport; never access the environment key or fetch.
let passed = 0;
async function sequence(statuses: number[], retryAfter: string | null = null) {
  let calls = 0, cancelled = 0, errorBodyReads = 0;
  const waits: number[] = [];
  const transport: GeminiTransport = async (url, init) => {
    assert.ok(url.endsWith(`/models/${encodeURIComponent(GEMINI_CONFIG.model)}:generateContent`));
    assert.equal(init.method, 'POST');
    const status = statuses[calls++];
    assert.ok(status !== undefined, 'unexpected extra attempt');
    return { status, headers: { get: () => retryAfter },
      body: { cancel: async () => { cancelled++; } },
      json: async () => {
        if (status >= 400) { errorBodyReads++; throw new Error('error body must stay unread'); }
        return { candidates: [] };
      },
    };
  };
  const result = await generateContent({ contents: [] }, {
    apiKey: 'mock-only', transport, callState: { calls: 0, busy: false }, sleep: async ms => { waits.push(ms); },
    now: () => Date.parse('2026-11-05T00:00:00Z'),
  });
  assert.equal(errorBodyReads, 0);
  return { result, calls, waits, cancelled };
}
async function test(name: string, fn: () => Promise<void>) {
  await fn(); passed++; console.log(`PASS ${name}`);
}
await test('503 then 503 then success uses 2s and 4s backoff', async () => {
  const r = await sequence([503, 503, 200]);
  assert.equal(r.result.ok, true); assert.equal(r.calls, 3);
  assert.deepEqual(r.waits, [2000, 4000]); assert.equal(r.cancelled, 2);
});
await test('503 exhaustion returns sanitized service-busy after exactly two retries', async () => {
  const r = await sequence([503, 503, 503]);
  assert.deepEqual(r.result, { ok: false, code: 'service_busy', message: 'Model service is busy. Please try again later.', attempts: 3 });
  assert.equal(r.calls, 3); assert.deepEqual(r.waits, [2000, 4000]); assert.equal(r.cancelled, 3);
});
await test('429 retries and honors Retry-After seconds', async () => {
  const r = await sequence([429, 200], '7'); assert.equal(r.result.ok, true); assert.deepEqual(r.waits, [7000]);
});
await test('Retry-After HTTP date', async () => {
  const r = await sequence([503, 200], 'Thu, 05 Nov 2026 00:00:09 GMT'); assert.deepEqual(r.waits, [9000]);
});
await test('invalid or shorter Retry-After preserves exponential minimum', async () => {
  for (const header of ['invalid', '0', 'Thu, 05 Nov 2026 00:00:00 GMT']) {
    assert.deepEqual((await sequence([503, 503, 200], header)).waits, [2000, 4000]);
  }
});
await test('other 4xx and 5xx never retry', async () => {
  for (const status of [400, 401, 403, 404, 408, 422, 500, 502, 504]) {
    const r = await sequence([status]); assert.equal(r.result.ok, false); assert.equal(r.calls, 1); assert.deepEqual(r.waits, []);
  }
});
await test('network exception is sanitized and never retried', async () => {
  let calls = 0;
  const result = await generateContent({}, { apiKey: 'mock-only', transport: async () => {
    calls++; throw new Error('PRIVATE_RESPONSE_BODY');
  } });
  assert.equal(calls, 1); assert.equal(result.ok, false); assert.ok(!JSON.stringify(result).includes('PRIVATE'));
});
await test('transport requires exact true and nonblank key', async () => {
  for (const flag of [undefined, '', 'false', 'True', 'TRUE', ' true ', '1']) {
    const env = { FORGEMIND_VLM_ENABLED: flag, FORGEMIND_VLM_API_KEY: 'synthetic' };
    assert.equal(isVlmEnabled(env), false); assert.equal(configuredGeminiTransport(env), undefined);
  }
  for (const key of [undefined, '', '   ']) {
    const env = { FORGEMIND_VLM_ENABLED: 'true', FORGEMIND_VLM_API_KEY: key };
    assert.equal(isVlmEnabled(env), false); assert.equal(configuredGeminiTransport(env), undefined);
  }
  assert.equal(typeof configuredGeminiTransport({ FORGEMIND_VLM_ENABLED: 'true', FORGEMIND_VLM_API_KEY: 'synthetic' }), 'function');
});
await test('process cap counts every attempt and stops at ten', async () => {
  const state = { calls: 0, busy: false }; let calls = 0;
  const transport: GeminiTransport = async () => { calls++; return { status: 200, headers: { get: () => null }, json: async () => ({}) }; };
  for (let i = 0; i < GEMINI_MAX_CALLS; i++) assert.equal((await generateContent({}, { apiKey: 'mock', transport, callState: state })).ok, true);
  const result = await generateContent({}, { apiKey: 'mock', transport, callState: state });
  assert.equal(result.ok, false); if (!result.ok) assert.equal(result.code, 'service_busy');
  assert.equal(calls, 10); assert.equal(state.busy, false);
});
await test('retry cannot exceed remaining process budget', async () => {
  const state = { calls: GEMINI_MAX_CALLS - 1, busy: false }; let calls = 0;
  const result = await generateContent({}, { apiKey: 'mock', callState: state, sleep: async () => {}, transport: async () => {
    calls++; return { status: 503, headers: { get: () => null }, json: async () => { throw new Error('must not read'); } };
  } });
  assert.equal(result.ok, false); if (!result.ok) assert.equal(result.code, 'service_busy'); assert.equal(calls, 1);
});
await test('concurrent call returns service_busy and lock releases', async () => {
  const state = { calls: 0, busy: false }; let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  const transport: GeminiTransport = async () => { await pending; return { status: 200, headers: { get: () => null }, json: async () => ({}) }; };
  const first = generateContent({}, { apiKey: 'mock', transport, callState: state });
  const second = await generateContent({}, { apiKey: 'mock', transport, callState: state });
  assert.equal(second.ok, false); if (!second.ok) assert.equal(second.code, 'service_busy');
  assert.equal(state.calls, 1); release(); await first; assert.equal(state.busy, false);
});
await test('exceptions containing a synthetic key are sanitized without logging', async () => {
  const secret = 'synthetic-' + 'secret-marker'; const logs: unknown[] = [];
  const original = [console.log, console.info, console.warn, console.error];
  try {
    console.log = console.info = console.warn = console.error = (...args: unknown[]) => { logs.push(args); };
    const result = await generateContent({}, { apiKey: secret, callState: { calls: 0, busy: false }, transport: async () => { throw new Error(secret); } });
    assert.equal(JSON.stringify(result).includes(secret), false); assert.deepEqual(logs, []);
  } finally { [console.log, console.info, console.warn, console.error] = original; }
});
console.log(`Passed: ${passed}`);
