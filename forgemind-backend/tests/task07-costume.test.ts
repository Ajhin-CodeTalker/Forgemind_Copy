import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import express from 'express';
import { once } from 'node:events';
import { validateCostumeAnalysis } from '../src/types/costumeAnalysis';
import { geminiCostumeProvider, COSTUME_ANALYSIS_PROMPT } from '../src/ai/costumeAnalysis';
import { createCostumeRouter } from '../src/ai/costumeRouter';
const {PNG}=require('pngjs');
const fixture=JSON.parse(fs.readFileSync('../forgemind-mobile/scripts/fixtures/task07-synthetic.json','utf8'));
const env={FORGEMIND_VLM_ENABLED:'true',FORGEMIND_VLM_API_KEY:'OFFLINE-TEST-ONLY'};
test('complete arbitrary/repeated pieces validate without assigning model IDs or financial facts',()=>{
 assert.equal(validateCostumeAnalysis(fixture).components.length,2);
 for(const edit of [(x:any)=>x.components[0].id='invented',(x:any)=>x.components[0].estimated_cost=20,(x:any)=>x.components[0].materials[0].source_status='verified',(x:any)=>delete x.overall_description,(x:any)=>x.components[0].observed_details=[],(x:any)=>x.components[0].confidence='certain',(x:any)=>x.components=Array(25).fill(x.components[0])]){const x=structuredClone(fixture);edit(x);assert.throws(()=>validateCostumeAnalysis(x));}
});
test('no costume and uncertain outcomes do not invent a compulsory outfit',()=>{
 assert.equal(validateCostumeAnalysis({...fixture,analysis_status:'no_costume',components:[]}).components.length,0);
 assert.throws(()=>validateCostumeAnalysis({...fixture,components:[]}));
});
test('existing Gemini adapter receives the dedicated system instruction, schema, bounded image and minimal context',async()=>{
 let payload:any;
 const provider=geminiCostumeProvider({env,callState:{calls:0,busy:false},transport:async(_url,init)=>{payload=JSON.parse(init.body);return{status:200,headers:{get:()=>null},json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(fixture)}]}}]})};}});
 const result=await provider.analyze({image:{mime:'image/png',base64:'OFFLINE'},context:{skill:'beginner',tools:[]}},new AbortController().signal);
 assert.equal(result.status,'available');assert.equal(payload.systemInstruction.parts[0].text,COSTUME_ANALYSIS_PROMPT);assert.ok(payload.generationConfig.responseSchema);assert.equal(payload.contents[0].parts[1].inline_data.data,'OFFLINE');
});
test('disabled provider does not contact network; blocked, truncated, malformed and hallucinated financial responses fail',async()=>{
 assert.equal((await geminiCostumeProvider({env:{}}).analyze({image:{mime:'image/png',base64:''},context:{skill:'unknown',tools:[]}},new AbortController().signal)).status,'unavailable');
 for(const [finish,text]of [['SAFETY',JSON.stringify(fixture)],['MAX_TOKENS',JSON.stringify(fixture)],['STOP','not-json'],['STOP','{"error":"real_person"}'],['STOP',JSON.stringify({...fixture,components:[{...fixture.components[0],estimated_cost:100}]})]]){
 const p=geminiCostumeProvider({env,callState:{calls:0,busy:false},transport:async()=>({status:200,headers:{get:()=>null},json:async()=>({candidates:[{finishReason:finish,content:{parts:[{text}]}}]})})});assert.equal((await p.analyze({image:{mime:'image/png',base64:''},context:{skill:'unknown',tools:[]}},new AbortController().signal)).status,'invalid_response');}
});
test('HTTP route enforces authentication/consent/attestation/decoding/context/rate/timeout before returning validated proposals',async()=>{
 let calls=0;const app=express();
 const requireUser=async(req:any,res:any)=>{if(req.headers.authorization!=='Bearer OFFLINE'){res.sendStatus(401);return null;}return {user_id:'offline-owner'};};
 app.use('/api/outfit',createCostumeRouter({requireUser,provider:{analyze:async()=>{calls++;return{status:'available',analysis:fixture};}}}));
 app.use('/slow',createCostumeRouter({requireUser,timeoutMs:5,provider:{analyze:()=>new Promise(()=>{})}}));
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');const address=server.address();assert.ok(address&&typeof address==='object');
 const post=async(opt:{auth?:boolean;consent?:string;art?:string;bytes?:Buffer;context?:string;prefix?:string}={})=>{
  const data=new FormData();data.append('consent',opt.consent??'true');data.append('characterArtOnly',opt.art??'true');data.append('context',opt.context??JSON.stringify({skill:'beginner',tools:[]}));
  data.append('image',new Blob([new Uint8Array(opt.bytes??PNG.sync.write({width:256,height:256,data:Buffer.alloc(256*256*4,255)}))],{type:'image/png'}),'synthetic.png');
  return fetch(`http://127.0.0.1:${address.port}${opt.prefix??'/api/outfit'}/costume-analysis`,{method:'POST',body:data,headers:opt.auth===false?{}:{Authorization:'Bearer OFFLINE'}});
 };
 try{
  assert.equal((await post({auth:false})).status,401);assert.equal((await post({consent:'false'})).status,400);assert.equal((await post({art:'false'})).status,400);
  assert.equal((await post({bytes:Buffer.from('bad')})).status,400);assert.equal((await post({context:'{"account":"PRIVATE"}'})).status,400);assert.equal(calls,0);
  for(let i=0;i<3;i++){const r=await post();assert.equal(r.status,200);const body=await r.json() as any;assert.equal(body.analysis.components.length,2);assert.equal(body.usage.estimated_cost,null);}
  assert.equal((await post()).status,429);assert.equal(calls,3);assert.equal((await post({prefix:'/slow'})).status,504);
 }finally{server.close();server.closeAllConnections();}
});
