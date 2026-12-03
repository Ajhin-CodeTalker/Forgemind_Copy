import test from 'node:test';
import assert from 'node:assert/strict';
import { structuredPlanning } from '../src/ai/planningReasoning';
import { parseBuildInput, validateBuildAdvice } from '../src/planning/buildAdvice';
const env={FORGEMIND_PLANNING_AI_ENABLED:'true',FORGEMIND_VLM_ENABLED:'true',FORGEMIND_VLM_API_KEY:'TEST-ONLY-NOT-A-KEY'};
const input=parseBuildInput({skill:'beginner',deadline:null,budget_centavos:null,tools:[],resources:[],pieces:[{key:'p0',name:'Synthetic coat',category:'top',approach:'make',material:'',owned:false}]});
// Explicit test double. No production recommendation or live-provider acceptance claim.
const data={approaches:[{piece:'p0',approach:'MAKE',reason:'TEST ONLY'}],tasks:[{key:'test',piece:'p0',title:'TEST ONLY task',phase:'test',hours:null,dependencies:[],materials:[],tools:[]}]};
const contract={prompt:'TEST ONLY',schema:{type:'OBJECT'},validate:(value:unknown)=>validateBuildAdvice(value,input)};
const transport=(text:string)=>async()=>({status:200,headers:{get:()=>null},json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]})});
test('build provider boundary respects declined/revoked consent and disabled configuration',async()=>{
 let calls=0;const fake=async()=>{calls++;throw Error('must not call');};
 assert.equal((await structuredPlanning('decline-build',input,false,contract,{env,transport:fake})).status,'consent_required');
 assert.equal((await structuredPlanning('off-build',input,true,contract,{env:{},transport:fake})).status,'unavailable');assert.equal(calls,0);
});
test('structured build output is independently validated before returning proposal data',async()=>{
 const result=await structuredPlanning('valid-build',input,true,contract,{env,transport:transport(JSON.stringify(data))});
 assert.equal(result.status,'available');assert.equal(result.data?.tasks[0].piece,'p0');assert.equal(result.attempts,1);
});
test('invalid JSON and valid JSON with invalid task references are rejected',async()=>{
 assert.equal((await structuredPlanning('bad-json-build',input,true,contract,{env,transport:transport('not-json')})).status,'invalid_response');
 const invalid={...data,tasks:[{...data.tasks[0],dependencies:['missing']}]};
 assert.equal((await structuredPlanning('bad-graph-build',input,true,contract,{env,transport:transport(JSON.stringify(invalid))})).status,'invalid_response');
});
test('build requests are rate limited per authenticated owner',async()=>{
 for(let i=0;i<3;i++)assert.equal((await structuredPlanning('limited-build',input,true,contract,{env,transport:transport(JSON.stringify(data))})).status,'available');
 assert.equal((await structuredPlanning('limited-build',input,true,contract,{env,transport:transport(JSON.stringify(data))})).status,'rate_limited');
});
test('build provider timeout returns no fabricated proposal',async()=>{
 const result=await structuredPlanning('timeout-build',input,true,contract,{env,timeoutMs:5,transport:()=>new Promise(()=>{})});assert.equal(result.status,'timeout');assert.equal(result.data,undefined);
});
