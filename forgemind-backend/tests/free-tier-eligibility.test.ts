import test from 'node:test';
import assert from 'node:assert/strict';
import { FREE_TIER_POLICY, PROVIDER_ELIGIBILITY, providerEligibility, dispatchEligibility } from '../src/ai/providerEligibility';
import { assertDispatchAllowed, cloudTransport } from '../src/ai/dispatchPolicy';
import { costumeAvailability } from '../src/ai/costumeAvailability';

const env = { FORGEMIND_AI_PROVIDER: 'groq', FORGEMIND_GROQ_ENABLED: 'true', GROQ_API_KEY: 'SYNTHETIC-ORIGINAL',
  FORGEMIND_GROQ_UPDATED_API_KEY: 'SYNTHETIC-UPDATED', AI_ALLOW_PAID_PROVIDERS: 'true',
  AI_ALLOW_PAID_FALLBACK: 'true', AI_PAID_REQUESTS_REQUIRE_APPROVAL: 'false',
  AI_LIVE_DISPATCH_ENABLED: 'true', AI_BILLING_CLASS: 'free', FORGEMIND_GROQ_BILLING: 'free' };
const model = 'qwen/qwen3.8-27b';

test('owner confirmation is recorded without inventing project or verified billing evidence', () => {
  const record = PROVIDER_ELIGIBILITY[0];
  assert.equal(record.tierEvidence, 'owner-confirmed');
  assert.equal(record.projectId, null);
  assert.equal(record.projectLimits, null);
  assert.equal(record.billingVerified, false);
  assert.equal(record.requestApproved, true);
  assert.equal(record.ownerConfirmedPaidDisabled, true);
  assert.equal(record.quotaEnforcementVerified, false);
  assert.deepEqual(record.organizationLimits, { rpm: 30, rpd: 1000, tpm: 8000, tpd: 200000 });
  assert.equal(FREE_TIER_POLICY.freeOnly, true);
  assert.equal(FREE_TIER_POLICY.liveDispatchEnabled, true);
});

test('registry and policy are immutable, including organization limits', () => {
  for (const value of [FREE_TIER_POLICY, PROVIDER_ELIGIBILITY, ...PROVIDER_ELIGIBILITY, PROVIDER_ELIGIBILITY[0].organizationLimits])
    assert.equal(Object.isFrozen(value), true);
});

test('only the owner-confirmed selected free Groq development scope is available', () => {
  const status = providerEligibility('groq', model, env);
  assert.equal(status.reason, 'owner_confirmed_free_development');
  assert.equal(status.billing, 'free');
  assert.equal(status.eligible, true);
  assert.equal(status.liveDispatchEnabled, true);
  assert.equal(JSON.stringify(status).includes('SYNTHETIC'), false);
  assert.equal(costumeAvailability(env).state, 'available');
  assert.equal(costumeAvailability(env).canAnalyze, true);
  for(const change of [{NODE_ENV:'production'},{FORGEMIND_AI_PROVIDER:'gemini'},{FORGEMIND_GROQ_ENABLED:'false'}])
    assert.equal(providerEligibility('groq',model,{...env,...change}).eligible,false);
});

test('updated alias cannot inherit original credential project scope', () => {
  assert.equal(providerEligibility('groq', model, { FORGEMIND_GROQ_UPDATED_API_KEY: 'SYNTHETIC' }).reason, 'credential_scope_unverified');
  assert.equal(providerEligibility('groq', model, {}).reason, 'credential_scope_unverified');
});

test('unknown/custom models and other providers remain ineligible', () => {
  for (const [provider, candidate] of [['groq', 'custom-model'], ['openai', model], ['gemini', 'unregistered']]) {
    const status = providerEligibility(provider, candidate, env);
    assert.equal(status.registered, false); assert.equal(status.eligible, false);
  }
  assert.equal(providerEligibility('groq', 'openai/gpt-oss-120b', env).eligible, true);
});

test('paid and unknown dispatch remain blocked with every legacy paid flag enabled', () => {
  for (const billing of ['paid', 'unknown'] as const)
    for (const fallback of [true, false]) assert.throws(() => assertDispatchAllowed(billing, env, fallback), /ai_dispatch_blocked/);
});

test('transport blocks malformed destinations, unregistered models and mismatched credentials', async () => {
  const original = globalThis.fetch; let calls = 0;
  globalThis.fetch = async () => { calls++; throw Error('forbidden'); };
  try {
    const transport = cloudTransport(env);
    for (const [url, body] of [
      ['https://api.groq.com/openai/v1/chat/completions', JSON.stringify({ model:'unregistered', billing: 'free', approved: true })],
      ['https://api.groq.com/openai/v1/chat/completions', 'invalid-json'],
      ['https://api.groq.com/openai/v1/chat/completions?redirect=1', JSON.stringify({ model })],
      ['https://other.invalid', JSON.stringify({ model })],
    ]) {
      assert.equal(dispatchEligibility(url, body, env).eligible, false);
      await assert.rejects(() => transport(url, { method: 'POST', headers: {}, body }), /ai_dispatch_blocked/);
    }
    assert.equal(calls, 0);
    await assert.rejects(()=>transport('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer WRONG-TEST-KEY'},body:JSON.stringify({model})}),/ai_dispatch_blocked/);
    assert.equal(calls,0);
  } finally { globalThis.fetch = original; }
});

test('approved free model dispatches once through the existing validated transport without paid fallback',async()=>{
  const original=globalThis.fetch;let calls=0;
  globalThis.fetch=async(url,init)=>{calls++;assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');assert.equal(init?.redirect,'error');return {status:200} as Response;};
  try{
    const response=await cloudTransport(env)('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer SYNTHETIC-ORIGINAL'},body:JSON.stringify({model})});
    assert.equal(response.status,200);assert.equal(calls,1);
  }finally{globalThis.fetch=original;}
});
