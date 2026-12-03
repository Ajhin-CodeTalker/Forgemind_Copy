import test from 'node:test';
import assert from 'node:assert/strict';
import { createProvider } from '../src/ai/providerFactory';

test('answer cache works across provider calls', async () => {
  const env = {
    FORGEMIND_AI_PROVIDER: 'groq',
    FORGEMIND_GROQ_ENABLED: 'true',
    GROQ_API_KEY: 'SYNTHETIC-KEY',
    FORGEMIND_GROQ_TEXT_MODEL: 'text-model-123',
    FORGEMIND_GROQ_VISION_MODEL: 'qwen/qwen3.8-27b'
  };

  let transportCalls = 0;
  const transport = async (_url: string, _init: any) => {
    transportCalls++;
    return {
      status: 200,
      headers: { get: () => null },
      json: async () => ({
        choices: [{
          finish_reason: 'stop',
          message: { content: JSON.stringify({ answer: 'cached test answer' }) }
        }],
        usage: { total_tokens: 10 }
      })
    };
  };

  const provider = createProvider({ env, purpose: 'offline-test', transport });
  const request: any = {
    operation: 'costume_analysis',
    core: 'budget',
    prompt: 'Test cache prompt',
    input: { test: true },
    schema: { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] },
    validate: (v: any) => v,
    maxOutputTokens: 100
  };

  // First call should hit transport
  const res1 = await provider.generateStructured(request);
  assert.equal(res1.ok, true);
  assert.equal(transportCalls, 1);

  // Second call with same inputs should hit cache (transportCalls stays 1)
  const res2 = await provider.generateStructured(request);
  assert.equal(res2.ok, true);
  assert.equal(transportCalls, 1);
  assert.deepEqual(res2.value, res1.value);
});
