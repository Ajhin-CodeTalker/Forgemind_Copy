import test from 'node:test';
import assert from 'node:assert/strict';
import { groqApiKey, groqCredentialSource } from '../src/ai/groqCredentials';
import { costumeAvailability } from '../src/ai/costumeAvailability';
import { createProvider } from '../src/ai/providerFactory';
import { geminiCostumeProvider } from '../src/ai/costumeAnalysis';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const enabled = { FORGEMIND_AI_PROVIDER: 'groq', FORGEMIND_GROQ_ENABLED: 'true' };
for (const [label, credentials, source] of [
  ['missing', {}, null],
  ['blank', { GROQ_API_KEY: ' ', FORGEMIND_GROQ_UPDATED_API_KEY: ' ' }, null],
  ['updated', { FORGEMIND_GROQ_UPDATED_API_KEY: 'SYNTHETIC-NEW' }, 'FORGEMIND_GROQ_UPDATED_API_KEY'],
  ['old precedence', { GROQ_API_KEY: 'SYNTHETIC-OLD', FORGEMIND_GROQ_UPDATED_API_KEY: 'SYNTHETIC-NEW' }, 'GROQ_API_KEY'],
  ['blank old fallback', { GROQ_API_KEY: ' ', FORGEMIND_GROQ_UPDATED_API_KEY: 'SYNTHETIC-NEW' }, 'FORGEMIND_GROQ_UPDATED_API_KEY'],
] as const) test(`C3-A credential ${label}`, () => {
  assert.equal(groqCredentialSource(credentials), source);
  assert.equal(Boolean(groqApiKey(credentials)), source !== null);
  assert.equal(costumeAvailability({ ...enabled, ...credentials }).state, source === 'GROQ_API_KEY' ? 'available' : source ? 'billing_blocked' : 'provider_not_configured');
});

for (const [label, env, state] of [
  ['unregistered', { FORGEMIND_AI_PROVIDER: 'other' }, 'provider_not_registered'],
  ['disabled', { ...enabled, FORGEMIND_GROQ_ENABLED: 'false' }, 'disabled'],
  ['production', { ...enabled, NODE_ENV: 'production' }, 'disabled'],
  ['text model', { ...enabled, GROQ_API_KEY: 'SYNTHETIC', FORGEMIND_GROQ_VISION_MODEL: 'openai/gpt-oss-120b' }, 'unsupported_capability'],
  ['unverified model', { ...enabled, GROQ_API_KEY: 'SYNTHETIC', FORGEMIND_GROQ_VISION_MODEL: 'unknown' }, 'unsupported_capability'],
  ['owner confirmed free development', { ...enabled, GROQ_API_KEY: 'SYNTHETIC' }, 'available'],
] as const) test(`C3-A availability ${label} is safe before send`, () => {
  const value = costumeAvailability(env);
  assert.equal(value.state, state); assert.equal(value.canAnalyze, state === 'available');
  assert.equal(JSON.stringify(value).includes('SYNTHETIC'), false);
});

test('C3-A alias reaches protected application transport without a fetch', async () => {
  const original = globalThis.fetch; let calls = 0;
  globalThis.fetch = async () => { calls++; throw Error('Forbidden network'); };
  try {
    const result = await geminiCostumeProvider({ env: { ...enabled, FORGEMIND_GROQ_UPDATED_API_KEY: 'SYNTHETIC' } }).analyze(
      { image: { mime: 'image/png', base64: 'SYNTHETIC' }, context: { skill: 'beginner', tools: [] } }, new AbortController().signal);
    assert.equal(result.reason, 'dispatch_blocked'); assert.equal(calls, 0);
  } finally { globalThis.fetch = original; }
});

test('C3-A unsupported vision never invokes even an injected transport', async () => {
  let calls = 0;
  const provider = createProvider({ env: { ...enabled, GROQ_API_KEY: 'SYNTHETIC', FORGEMIND_GROQ_VISION_MODEL: 'openai/gpt-oss-120b' }, purpose: 'offline-test', image: true, transport: async () => { calls++; throw Error('Forbidden'); } });
  const result = await provider.generateStructured({} as any);
  assert.equal(result.ok, false); assert.equal(calls, 0);
});

test('C3-A separate Flask categorization outage returns controlled 503 using mocks only', async () => {
  let route: any, output: any, status = 200, calls = 0;
  const module = { exports: {} };
  const multer = Object.assign(() => ({ single: () => (req: any, res: any, next: any) => next() }), { memoryStorage: () => ({}), MulterError: class extends Error {} });
  class Form { append() {} getHeaders() { return {}; } }
  const stubs: Record<string, unknown> = {
    express: { Router: () => ({ post: (_path: string, callback: any) => { route = callback; } }) },
    multer, 'form-data': Form, '../auth/session': { requireSession: async () => ({ user_id: 'synthetic' }) },
    '../config': { config: { flaskAiUrl: 'http://mock-flask.invalid' } },
    '../marketplace/photoLimits': { MAX_PHOTO_BYTES: 1024, MAGIC_BYTES: { jpeg: [255,216,255], png: [137,80,78,71], webp: [82,73,70,70] } },
  };
  const source = ts.transpileModule(fs.readFileSync('src/ai/categorizationRouter.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
  vm.runInNewContext(source, { module, exports: module.exports, require: (name: string) => { if (!(name in stubs)) throw Error('Denied import'); return stubs[name]; },
    AbortController, setTimeout, clearTimeout, console: { error() {} },
    fetch: async (url: string) => { assert.equal(url, 'http://mock-flask.invalid/api/ai/categorize-photo'); calls++; throw Error('Synthetic connection refused'); },
  });
  const response = { status(code: number) { status = code; return this; }, json(value: unknown) { output = value; } };
  await route({ file: { buffer: Buffer.from([255,216,255,0]), originalname: 'synthetic.jpg' } }, response);
  for (let i = 0; !output && i < 10; i++) await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls, 1); assert.equal(status, 503); assert.equal(output.error, 'ai_service_unavailable');
});
