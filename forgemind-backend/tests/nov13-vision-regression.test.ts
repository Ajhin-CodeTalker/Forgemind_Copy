import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GroqProvider} from '../src/ai/providers/groqProvider';
import {validateCostumeAnalysis} from '../src/types/costumeAnalysis';
import {checkPhotoImage} from '../src/ai/photoRouter';
const fixture=JSON.parse(fs.readFileSync('../forgemind-mobile/scripts/fixtures/task07-synthetic.json','utf8'));
test('a consumed call window recovers rather than disabling vision for the process lifetime',async()=>{
 const provider=new GroqProvider({apiKey:'OFFLINE',model:'qwen/qwen3.8-27b',callState:{calls:10,busy:false,windowStartedAt:Date.now()-61000} as any,
 transport:async()=>({status:200,headers:{get:()=>null},json:async()=>({choices:[{finish_reason:'stop',message:{content:'{"answer":"ok"}'}}]})})});
 const result=await provider.generateStructured({operation:'costume_analysis',prompt:'TEST',input:{},schema:{type:'OBJECT',properties:{answer:{type:'STRING'}},required:['answer']},validate:v=>v,maxOutputTokens:128});assert.equal(result.ok,true);
});
test('visible pieces do not require invented construction materials; low confidence can retain uncertainty',()=>{
 const value=structuredClone(fixture);value.components[0].materials=[];assert.equal(validateCostumeAnalysis(value).components.length,2);
 const uncertain=structuredClone(value);uncertain.components[0].confidence='low';uncertain.components[0].observed_details=[];uncertain.components[0].uncertainties=['Only a small partly hidden edge is visible.'];assert.equal(validateCostumeAnalysis(uncertain).components.length,2);
});
test('costume breakdown can decode a low-resolution illustration without relaxing legacy photo matching',()=>{
 const {PNG}=require('pngjs'),file={mimetype:'image/png',buffer:PNG.sync.write({width:64,height:64,data:Buffer.alloc(64*64*4,255)})};
 assert.deepEqual(checkPhotoImage(file),{error:'bad_dimensions'});assert.deepEqual(checkPhotoImage(file,{minSide:64}),{mime:'image/png'});
 assert.deepEqual(checkPhotoImage({...file,buffer:Buffer.from('bad')},{minSide:64}),{error:'unsupported_type'});
});
