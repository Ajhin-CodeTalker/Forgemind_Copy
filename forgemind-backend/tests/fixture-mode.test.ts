import test from 'node:test';
import assert from 'node:assert/strict';
import { createProvider } from '../src/ai/providerFactory';

test('fixture mode returns mock answers', async () => {
  // Groq fixture mode
  const env = {
    FORGEMIND_AI_MODE: 'fixture',
    FORGEMIND_AI_PROVIDER: 'groq',
    FORGEMIND_GROQ_ENABLED: 'true',
    GROQ_API_KEY: 'test-key',
    FORGEMIND_GROQ_TEXT_MODEL: 'text-model-123',
    FORGEMIND_GROQ_VISION_MODEL: 'qwen/qwen3.8-27b'
  };

  const fixtureRequest: any = {
    operation: 'costume_analysis',
    prompt: 'Test prompt',
    input: { skill: 'beginner', tools: [] },
    schema: { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] },
    validate: (v: unknown) => v,
    maxOutputTokens: 16384,
    image: undefined
  };

  const provider = createProvider({ env, purpose: 'offline-test' });
  const result = await provider.generateStructured(fixtureRequest);
  assert.ok(result.ok, 'fixture should succeed');
  assert.equal(result.meta.provider, 'Groq', 'provider name should be Groq');
  assert.ok(result.value, 'fixture should have a value');

  // Gemini fixture mode
  const geminiEnv = {
    FORGEMIND_AI_MODE: 'fixture',
    FORGEMIND_AI_PROVIDER: 'gemini',
    FORGEMIND_VLM_ENABLED: 'true',
    FORGEMIND_VLM_API_KEY: 'test-key'
  };

  const geminiProvider = createProvider({ env: geminiEnv, purpose: 'offline-test' });
  const geminiRequest = {
    ...fixtureRequest,
    operation: 'costume_analysis',
  };
  const geminiResult = await geminiProvider.generateStructured(geminiRequest);
  assert.ok(geminiResult.ok, 'fixture should succeed with Gemini');
  assert.equal(geminiResult.meta.provider, 'Gemini', 'provider name should be Gemini');
  assert.ok(geminiResult.value, 'fixture should have a value');
});

test('normal mode throws offline_transport_required', async () => {
  const env = {
    FORGEMIND_AI_PROVIDER: 'groq',
    FORGEMIND_GROQ_ENABLED: 'true',
    GROQ_API_KEY: 'test-key',
    FORGEMIND_GROQ_TEXT_MODEL: 'text-model-123'
  };

  assert.throws(
    () => createProvider({ env, purpose: 'offline-test' }),
    /offline_transport_required/
  );
});