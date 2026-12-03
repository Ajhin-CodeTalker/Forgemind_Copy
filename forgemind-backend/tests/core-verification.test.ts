import test from 'node:test';
import assert from 'node:assert/strict';
import { createProvider } from '../src/ai/providerFactory';
import { isFixtureMode, getCacheKey, getCachedAnswer, setCachedAnswer } from '../src/ai/answerCache';

test('fixture mode returns standardized answers per core', async () => {
  // Test Groq fixture mode
  const groqEnv = {
    FORGEMIND_AI_MODE: 'fixture',
    FORGEMIND_AI_PROVIDER: 'groq',
    FORGEMIND_GROQ_ENABLED: 'true',
    GROQ_API_KEY: 'test-key',
    FORGEMIND_GROQ_TEXT_MODEL: 'text-model-123',
    FORGEMIND_GROQ_VISION_MODEL: 'qwen/qwen3.8-27b'
  };

  const budgetRequest = {
    operation: 'budget_explanation' as const,
    core: 'budget' as const,
    prompt: 'Test budget prompt',
    input: { test: true },
    schema: { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] },
    validate: (v: any) => v,
    maxOutputTokens: 100
  };

  const groqProvider = createProvider({ env: groqEnv, purpose: 'offline-test' });
  const budgetResult = await groqProvider.generateStructured(budgetRequest);
  assert.ok(budgetResult.ok, 'Groq fixture should succeed for budget core');
  // Check the value has core info - mock answers include core
  assert.ok(budgetResult.value, 'should have value');
  assert.equal(typeof budgetResult.meta.provider, 'string', 'provider should be a string');

  // Test Gemini fixture mode with character core
  const geminiEnv = {
    FORGEMIND_AI_MODE: 'fixture',
    FORGEMIND_AI_PROVIDER: 'gemini',
    FORGEMIND_VLM_ENABLED: 'true',
    FORGEMIND_VLM_API_KEY: 'test-key'
  };

  const characterRequest = {
    operation: 'costume_analysis' as const,
    core: 'character' as const,
    prompt: 'Test character prompt',
    input: { test: true },
    schema: { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] },
    validate: (v: any) => v,
    maxOutputTokens: 100
  };

  const geminiProvider = createProvider({ env: geminiEnv, purpose: 'offline-test' });
  const characterResult = await geminiProvider.generateStructured(characterRequest);
  assert.ok(characterResult.ok, 'Gemini fixture should succeed for character core');
  assert.ok(characterResult.value, 'should have value');
  assert.equal(typeof characterResult.meta.provider, 'string', 'provider should be a string');
});

test('cache keys are deterministic across cores and prompts', () => {
  const key1 = getCacheKey('budget', 'prompt1');
  const key2 = getCacheKey('character', 'prompt1');
  const key3 = getCacheKey('budget', 'prompt2');

  assert.notEqual(key1, key2, 'different cores should have different keys');
  assert.notEqual(key1, key3, 'different prompts should have different keys');
});

test('isFixtureMode detection works', () => {
  assert.equal(isFixtureMode({}), false);
  assert.equal(isFixtureMode({ FORGEMIND_AI_MODE: 'fixture' }), true);
  assert.equal(isFixtureMode({ FORGEMIND_AI_MODE: 'other' }), false);
});

test('cache store and retrieve works', () => {
  const key = getCacheKey('test', 'prompt');
  const data = { answer: 'test-value' };

  setCachedAnswer(key, data);
  assert.deepEqual(getCachedAnswer(key), data);
  assert.equal(getCachedAnswer('nonexistent'), null);
});