import test from 'node:test';
import assert from 'node:assert/strict';
import { structuredPlanning, explainPlanning } from '../src/ai/planningReasoning';
import { applicationTransport } from '../src/ai/applicationProvider';

const env = { FORGEMIND_AI_PROVIDER:'groq', FORGEMIND_GROQ_ENABLED:'true', GROQ_API_KEY:'TEST-ONLY', FORGEMIND_PLANNING_AI_ENABLED:'true' };
const contract = { prompt:'Synthetic test', schema:{type:'OBJECT',properties:{ok:{type:'BOOLEAN'}},required:['ok']}, validate:(value:unknown) => value as {ok:boolean} };
test('Groq planning works without any Gemini key or enable flag', async () => {
  let calls=0;
  const result=await structuredPlanning('groq-independent',{},true,contract,{env,transport:async(url,init)=>{
    calls++; assert.ok(url.startsWith('https://api.groq.com/'));
    const body=JSON.parse(init.body); assert.equal(body.reasoning_effort,'low'); assert.equal(body.include_reasoning,false);
    return {status:200,headers:{get:()=>null},json:async()=>({choices:[{finish_reason:'stop',message:{content:'{"ok":true}'}}]})};
  }});
  assert.equal(result.status,'available');assert.deepEqual(result.data,{ok:true});assert.equal(calls,1);
});
test('budget explanations use the selected Groq provider independently',async()=>{
  const result=await explainPlanning('groq-budget',{assessment:'unknown',skill:'beginner',component_count:1,incomplete_count:1,overspent:false},true,{env,transport:async()=>({status:200,headers:{get:()=>null},json:async()=>({choices:[{finish_reason:'stop',message:{content:'{"reasons":["Price is unknown"],"alternatives":["Confirm a quote"]}'}}]})})});
  assert.equal(result.status,'available');
});
test('missing selected credentials, disabled and invalid providers cannot send',()=>{
  const fake=async()=>{throw Error('must not send');};
  assert.equal(applicationTransport({...env,GROQ_API_KEY:''},fake),undefined);
  assert.equal(applicationTransport({...env,FORGEMIND_GROQ_ENABLED:'false'},fake),undefined);
  assert.equal(applicationTransport({...env,FORGEMIND_AI_PROVIDER:'bad'},fake),undefined);
  assert.equal(applicationTransport({...env,NODE_ENV:'production'},fake),undefined);
});
test('declining consent makes no Groq request',async()=>{
  let calls=0;const result=await structuredPlanning('groq-declined',{},false,contract,{env,transport:async()=>{calls++;throw Error('must not send');}});
  assert.equal(result.status,'consent_required');assert.equal(calls,0);
});
