import assert from 'node:assert/strict';
import type { Request, Response } from 'express';
import { createHealthHandler, isVlmKeyConfigured } from '../src/health.ts';
import { isVlmEnabled } from '../src/ai/geminiAdapter.ts';
import { costumeAvailability } from '../src/ai/costumeAvailability.ts';
import { assistantAvailability } from '../src/planning/assistant.ts';
let passed = 0;
for (const [label, value, expected] of [['missing', undefined, false], ['blank', '  ', false], ['present', 'synthetic-presence-marker', true]] as const) {
  // Synthetic presence marker only; never read or mutate the real environment key.
  assert.equal(isVlmKeyConfigured({ FORGEMIND_VLM_API_KEY: value }), expected);
  for (const db of ['ready', 'invalid-password', 'unreachable'] as const) {
   for (const flag of [undefined, 'false', 'True', 'true']) {
    let status = 200, output: unknown, queries = 0;
    const log: string[] = [];
    const handler = createHealthHandler({ env:{},dbPasswordInvalid: () => db === 'invalid-password',
      checkDatabase: async () => { queries++; if (db === 'unreachable') throw new Error('PRIVATE_DATABASE_DETAILS'); },
      keyConfigured: () => isVlmKeyConfigured({ FORGEMIND_VLM_API_KEY: value }),
      vlmEnabled: () => isVlmEnabled({ FORGEMIND_VLM_API_KEY: value, FORGEMIND_VLM_ENABLED: flag }),
      logDatabaseFailure: reason => { log.push(reason); },
    });
    const response = {
      setHeader: (name: string, v: string) => { assert.equal(name, 'Cache-Control'); assert.equal(v, 'no-store'); },
      status: (code: number) => { status = code; return response; }, json: (data: unknown) => { output = data; return response; },
    };
    await handler({} as Request, response as unknown as Response);
    assert.equal(status, db === 'ready' ? 200 : 503);
    assert.equal(queries, db === 'invalid-password' ? 0 : 1);
    assert.deepEqual(output, { status: db === 'ready' ? 'ok' : 'error', db: db === 'ready' ? 'ok' : 'unavailable', vlmKeyConfigured: expected, vlmEnabled: flag === 'true' && expected,aiProvider:'gemini',photoProvider:'gemini',aiCostumeAnalysis:costumeAvailability({}),aiAssistant:assistantAvailability({}) });
    assert.ok(!JSON.stringify({ output, log }).includes('PRIVATE'));
    assert.ok(!JSON.stringify(output).includes('synthetic-presence-marker'));
    passed++; console.log(`PASS ${label} key with ${db} database and flag ${flag}`);
   }
  }
}
console.log(`Passed: ${passed}`);
