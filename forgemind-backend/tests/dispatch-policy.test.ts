import test from 'node:test';
import assert from 'node:assert/strict';
import { dispatchPolicy, assertDispatchAllowed, cloudTransport } from '../src/ai/dispatchPolicy';
import { applicationTransport } from '../src/ai/applicationProvider';
import { configuredGeminiTransport } from '../src/ai/geminiAdapter';
import { createProvider } from '../src/ai/providerFactory';
import { GeminiProvider } from '../src/ai/providers/geminiProvider';
import { GroqProvider } from '../src/ai/providers/groqProvider';
import { structuredPlanning } from '../src/ai/planningReasoning';

const init = {method:'POST' as const,headers:{},body:'{}'};
const request = {operation:'build_proposal' as const,prompt:'synthetic',input:{},schema:{type:'object',properties:{answer:{type:'string'}},required:['answer']},validate:(v:unknown)=>v,maxOutputTokens:64};
test('strict defaults and malformed flags fail closed',()=>{
  assert.deepEqual(dispatchPolicy({}),{allowPaid:false,allowPaidFallback:false,requireApproval:true});
  for(const value of ['TRUE','1','yes','',' true ',undefined]) {
    assert.throws(()=>assertDispatchAllowed('paid',{AI_ALLOW_PAID_PROVIDERS:value}),/ai_dispatch_blocked/);
    assert.equal(dispatchPolicy({AI_PAID_REQUESTS_REQUIRE_APPROVAL:value}).requireApproval,true);
  }
});
test('unknown billing cannot be enabled by flags; paid approval and fallback stay independent',()=>{
  const env={AI_ALLOW_PAID_PROVIDERS:'true',AI_PAID_REQUESTS_REQUIRE_APPROVAL:'false'};
  assert.throws(()=>assertDispatchAllowed('unknown',env),/ai_dispatch_blocked/);
  assert.throws(()=>assertDispatchAllowed('paid',{...env,AI_PAID_REQUESTS_REQUIRE_APPROVAL:'true'}),/ai_dispatch_blocked/);
  assert.throws(()=>assertDispatchAllowed('paid',env,true),/ai_dispatch_blocked/);
  assert.doesNotThrow(()=>assertDispatchAllowed('free',{}));
  assert.throws(()=>assertDispatchAllowed('paid',{...env,AI_ALLOW_PAID_FALLBACK:'true'},true),/ai_dispatch_blocked/);
});
test('all live construction paths block before fetch, even with configured credentials and permissive flags',async()=>{
  const original=globalThis.fetch;let calls=0;
  globalThis.fetch=async()=>{calls++;throw Error('network sentinel');};
  try {
    const flags={AI_ALLOW_PAID_PROVIDERS:'true',AI_ALLOW_PAID_FALLBACK:'true',AI_PAID_REQUESTS_REQUIRE_APPROVAL:'false'};
    const gemini={...flags,FORGEMIND_VLM_ENABLED:'true',FORGEMIND_VLM_API_KEY:'SYNTHETIC'};
    const groq={...flags,FORGEMIND_AI_PROVIDER:'groq',FORGEMIND_GROQ_ENABLED:'true',FORGEMIND_GROQ_UPDATED_API_KEY:'SYNTHETIC', FORGEMIND_GROQ_BILLING: 'free'};
    for(const transport of [cloudTransport({}),configuredGeminiTransport(gemini)!,applicationTransport(gemini)!,applicationTransport(groq)!]) {
      for(let retry=0;retry<3;retry++)await assert.rejects(()=>transport('https://example.invalid',init),/ai_dispatch_blocked/);
    }
    for(const p of [createProvider({env:gemini,purpose:'application'}),createProvider({env:groq,purpose:'application'}),new GeminiProvider({apiKey:'SYNTHETIC',callState:{calls:0,busy:false}}),new GroqProvider({apiKey:'SYNTHETIC',model:'synthetic',callState:{calls:0,busy:false}})]) {
      const result=await p.generateStructured(request);assert.equal(result.ok,false);
      assert.ok(!JSON.stringify(result).includes('SYNTHETIC'));
    }
    for(const env of [gemini,groq] as const) {
      const name = (env as any).FORGEMIND_VLM_ENABLED ? 'gemini' : 'groq';
      const result=await structuredPlanning('dispatch-'+name,{},true,{prompt:request.prompt,schema:request.schema,validate:request.validate},{env:{...env,FORGEMIND_PLANNING_AI_ENABLED:'true'}});
      assert.notEqual(result.status,'available');
    }
    assert.equal(calls,0);
  } finally {globalThis.fetch=original;}
});
test('offline purpose requires an injected transport for either provider',()=>{
  for(const env of [{},{FORGEMIND_AI_PROVIDER:'groq',FORGEMIND_GROQ_ENABLED:'true'}])assert.throws(()=>createProvider({env,purpose:'offline-test'}),/offline_transport_required/);
});
test('injected mock output still passes the existing validation path',async()=>{
  let calls=0;
  const p=createProvider({env:{FORGEMIND_VLM_API_KEY:'SYNTHETIC'},purpose:'offline-test',callState:{calls:0,busy:false},transport:async()=>{
    calls++;return {status:200,headers:{get:()=>null},json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text:'{"answer":"mock only"}'}]}}]})};
  }});
  assert.equal((await p.generateStructured(request)).ok,true);assert.equal(calls,1);
});
