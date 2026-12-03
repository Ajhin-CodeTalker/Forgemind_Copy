import test from 'node:test';
import assert from 'node:assert/strict';
import { getCacheKey, getCachedAnswer, setCachedAnswer, isFixtureMode, getFixtureAnswer } from '../src/ai/answerCache';

test('Answer cache keys are deterministic', () => {
  const key1 = getCacheKey('build', 'how to sew', 'img123');
  const key2 = getCacheKey('build', 'how to sew', 'img123');
  const key3 = getCacheKey('build', 'other', 'img123');

  assert.equal(key1, key2);
  assert.notEqual(key1, key3);
});

test('Answer cache stores and retrieves values', () => {
  const key = getCacheKey('budget', 'prompt');
  const data = { cost: 50 };

  setCachedAnswer(key, data);
  assert.deepEqual(getCachedAnswer(key), data);
  assert.equal(getCachedAnswer('nonexistent'), null);
});

test('Fixture mode detects environment variable', () => {
  assert.equal(isFixtureMode({}), false);
  assert.equal(isFixtureMode({ FORGEMIND_AI_MODE: 'fixture' }), true);
});

test('Fixture mode returns mock data', () => {
  const answer = getFixtureAnswer('budget');
  assert.ok(answer.total_estimate !== undefined);
});
