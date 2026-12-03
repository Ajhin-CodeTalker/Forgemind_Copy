import test from 'node:test';
import assert from 'node:assert/strict';
import { createProvider } from '../src/ai/providerFactory';
import { isFixtureMode, getCacheKey, getCachedAnswer, setCachedAnswer } from '../src/ai/answerCache';
import {
  getBudgetAnswer, getCharacterAnswer, getAttireAnswer, getBuildAnswer
} from '../src/ai/mockAnswers';
import { AIAnswer } from '../src/ai/answerShapes';

test('all 4 cores work in fixture mode', async () => {
  // Test all 4 cores with Groq fixture mode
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
    input: { skill: 'beginner', tools: [] },
    schema: { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] },
    validate: (v: any) => v,
    maxOutputTokens: 100
  };

  const characterRequest = {
    operation: 'costume_analysis' as const,
    core: 'character' as const,
    prompt: 'Test character analysis',
    input: { skill: 'beginner', tools: [] },
    schema: { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] },
    validate: (v: any) => v,
    maxOutputTokens: 100
  };

  const attireRequest = {
    operation: 'costume_analysis' as const,
    core: 'attire' as const,
    prompt: 'Test costume analysis',
    input: { skill: 'beginner', tools: [] },
    schema: { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] },
    validate: (v: any) => v,
    maxOutputTokens: 100
  };

  const buildRequest = {
    operation: 'build_proposal' as const,
    core: 'build' as const,
    prompt: 'Test build proposal',
    input: { skill: 'beginner', tools: [] },
    schema: { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] },
    validate: (v: any) => v,
    maxOutputTokens: 100
  };

  // Test Groq fixture mode for all 4 cores
  const groqProvider = createProvider({ env: groqEnv, purpose: 'offline-test' });

  const budgetResult = await groqProvider.generateStructured(budgetRequest);
  assert.ok(budgetResult.ok, 'Groq fixture should succeed for budget core');
  assert.ok(budgetResult.value, 'budget should have value');
  assert.equal(typeof budgetResult.meta.provider, 'string', 'provider should be string');

  const characterResult = await groqProvider.generateStructured(characterRequest);
  assert.ok(characterResult.ok, 'Groq fixture should succeed for character core');
  assert.ok(characterResult.value, 'character should have value');
  assert.equal(typeof characterResult.meta.provider, 'string', 'provider should be string');

  const attireResult = await groqProvider.generateStructured(attireRequest);
  assert.ok(attireResult.ok, 'Groq fixture should succeed for attire core');
  assert.ok(attireResult.value, 'attire should have value');
  assert.equal(typeof attireResult.meta.provider, 'string', 'provider should be string');

  const buildResult = await groqProvider.generateStructured(buildRequest);
  assert.ok(buildResult.ok, 'Groq fixture should succeed for build core');
  assert.ok(buildResult.value, 'build should have value');
  assert.equal(typeof buildResult.meta.provider, 'string', 'provider should be string');
});

test('cache works across all 4 cores', () => {
  // Test cache keys are unique per core and prompt
  const budgetKey1 = getCacheKey('budget', 'prompt-A');
  const budgetKey2 = getCacheKey('budget', 'prompt-B');
  const characterKey = getCacheKey('character', 'prompt-A');
  const attireKey = getCacheKey('attire', 'prompt-A');
  const buildKey = getCacheKey('build', 'prompt-A');

  // Same core, different prompts = different keys
  assert.notEqual(budgetKey1, budgetKey2, 'different prompts should have different keys');

  // Different cores = different keys (even with same prompt)
  assert.notEqual(budgetKey1, characterKey, 'different cores should have different keys');
  assert.notEqual(budgetKey1, attireKey, 'different cores should have different keys');
  assert.notEqual(budgetKey1, buildKey, 'different cores should have different keys');

  // Store and retrieve
  const testData = { answer: 'test-value' };
  setCachedAnswer(budgetKey1, testData);
  assert.deepEqual(getCachedAnswer(budgetKey1), testData);
  assert.equal(getCachedAnswer('nonexistent'), null);
});

test('isFixtureMode detection works correctly', () => {
  assert.equal(isFixtureMode({}), false);
  assert.equal(isFixtureMode({ FORGEMIND_AI_MODE: 'fixture' }), true);
  assert.equal(isFixtureMode({ FORGEMIND_AI_MODE: 'other' }), false);
  assert.equal(isFixtureMode({ FORGEMIND_AI_MODE: '' }), false);
  assert.equal(isFixtureMode({ FORGEMIND_AI_MODE: 'fixture-mode' }), false);
});

test('mock answers have correct AIAnswer shape', () => {
  const budget = getBudgetAnswer();
  assert.ok(budget.status === 'available');
  assert.ok(budget.core === 'budget');
  assert.ok(typeof budget.provider === 'string');
  assert.ok(typeof budget.model === 'string');
  assert.ok(typeof budget.attempts === 'number');
  assert.ok(typeof budget.elapsedMs === 'number');
  assert.ok(typeof budget.totalTokens === 'number' || budget.totalTokens === null);
  assert.ok(typeof budget.estimatedCost === 'number' || budget.estimatedCost === null);
  assert.ok(typeof budget.costStatus === 'string');
  assert.ok(budget.data !== undefined);

  const character = getCharacterAnswer();
  assert.ok(character.core === 'character');
  assert.ok(character.data?.name !== undefined);
  assert.ok(character.data?.traits?.length > 0);

  const attire = getAttireAnswer();
  assert.ok(attire.core === 'attire');
  assert.ok(attire.data?.analysis?.schema_version === 1);

  const build = getBuildAnswer();
  assert.ok(build.core === 'build');
  assert.ok(Array.isArray(build.data?.steps));
  assert.ok(typeof build.data?.estimatedDuration === 'number');
});