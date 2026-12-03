import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { routeRequest } from '../src/ai/providerRouter';
import { AI_OFF, answerQuestion, buildQuestions, createAssistantRouter, createFeedbackStore, parseFeedback, rankQuestions, validateRanking } from '../src/planning/assistant';
const saved={history:[{confirmed_context:{project:{budget_centavos:10000,deadline:null},components:[{alias:'wig1',value:{type:'wig',name:'Wig',material:''}}],tasks:[{alias:'task1',title:'Style wig',status:'pending',metadata:{}}]}}],budget:{after_state:{budget_total:10000,slots:{wig:{spent:2000,planned:3000}}}}};
test('rules use saved facts, missing data stays Unknown, choices include wig and task',()=>{
 const result=buildQuestions(saved);assert.equal(result.questions.length,2);assert.ok(result.facts.some(f=>f.includes('remaining PHP 80.00')));assert.ok(result.facts.some(f=>f.includes('Unknown: target date')));assert.equal(buildQuestions(null).questions.length,0);
 assert.equal(answerQuestion(result.questions,'wig:wig1','synthetic').draft?.value,'Synthetic');assert.equal(answerQuestion(result.questions,'task:task1','tapos').draft?.value,'completed');assert.equal(answerQuestion(result.questions,'wig:wig1','guess nylon 500 pesos').draft,null);assert.equal(answerQuestion(result.questions,'invented','Done').draft,null);
});
const env={FORGEMIND_AI_PROVIDER:'groq',FORGEMIND_GROQ_ENABLED:'true',FORGEMIND_GROQ_BILLING:'free',FORGEMIND_PLANNING_AI_ENABLED:'true',GROQ_API_KEY:'OFFLINE-FAKE-NOT-A-SECRET'};
test('no provider call without Yes naming the ready provider; off stays rules',async()=>{
 let calls=0;const route:any=async()=>{calls++;throw Error('fake failure');};const questions=buildQuestions(saved).questions;
 await rankQuestions(questions,false,'groq',{env,route});await rankQuestions(questions,true,'gemini',{env,route});assert.equal(calls,0);
 assert.equal((await rankQuestions(questions,true,'groq',{env:{},route})).message,AI_OFF);assert.equal(calls,0);
 assert.equal((await rankQuestions(questions,true,'groq',{env,route})).provider,'rules');assert.equal(calls,1);
});
test('fake provider uses pinned existing router and cannot invent materials, prices or quantities',async()=>{
 const questions=buildQuestions(saved).questions;let calls=0;
 const route:any=async(r:any,options:any)=>{calls++;assert.equal(options.consentProvider,'groq');assert.deepEqual(Object.keys(r.input[0]),['id','kind']);return{ok:true,value:r.validate({question_ids:['task:task1'],reason:'progress'}),meta:{provider:'groq'}};};
 assert.equal((await rankQuestions(questions,true,'groq',{env,route})).provider,'groq');assert.equal(calls,1);
 for(const value of [{question_ids:['unknown'],reason:'progress'},{question_ids:[],reason:'nylon'},{question_ids:[],reason:'review',price:500}])assert.throws(()=>validateRanking(value,questions));
});
test('feedback OFF returns before validating or saving; allowlist refuses conversation',()=>{
 assert.equal(parseFeedback({enabled:false,conversation:'private'}),null);assert.equal(parseFeedback({}),null);
 assert.throws(()=>parseFeedback({enabled:true,result:{kind:'unknown',target:'',previous:'',value:'',conversation:'private'},provider:'rules',answer:'Done',thumbs:1}));
});
test('existing router rejects a provider change before creating a transport',async()=>{
 const request:any={operation:'build_proposal',input:{},schema:{},prompt:'test',validate:(v:unknown)=>v,maxOutputTokens:1};
 await assert.rejects(()=>routeRequest(request,{env,consentProvider:'gemini'}),/provider_consent_changed/);
});
test('feedback routes save only opted-in fields, delete by session owner, rules stay usable',async()=>{
 const rows:any[]=[];const sql:any[]=[];
 const feedback=createFeedbackStore(async(fn:any)=>fn({query:async(text:string,params:any[])=>{sql.push({text,params});if(text.startsWith('INSERT'))rows.push(params);else rows.splice(0);return{rows:[]};}}));
 const app=express();app.use(express.json());app.use('/assistant',createAssistantRouter({requireUser:(async()=>({user_id:'owner',is_cosplayer:true})) as any,projects:{get:async(owner:string)=>{assert.equal(owner,'owner');return saved;}} as any,feedback}));
 const server=app.listen(0,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));const base=`http://127.0.0.1:${(server.address() as any).port}/assistant`;
 try{
 const response=await fetch(base+'/fixture');assert.equal(response.status,200);assert.equal((await response.json() as any).questions.length,2);
 await fetch(base+'/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled:false})});assert.equal(sql.length,0);
 const body={enabled:true,result:{kind:'task_status',target:'task1',previous:'pending',value:'completed',reason:'Wrong'},answer:'tapos',provider:'rules',thumbs:-1,conversation:'must not persist'};
 assert.equal((await fetch(base+'/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})).status,204);assert.equal(rows.length,1);assert.equal(rows[0][0],'owner');assert.equal(JSON.stringify(rows).includes('must not persist'),false);
 assert.equal((await fetch(base+'/feedback',{method:'DELETE'})).status,204);assert.equal(rows.length,0);assert.deepEqual(sql.at(-1).params,['owner']);
 }finally{server.close();}
});
