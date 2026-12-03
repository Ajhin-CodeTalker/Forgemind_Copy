import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import loader from './load-production.cjs';
const {load}=loader;
const fixture=JSON.parse(fs.readFileSync('scripts/fixtures/task07-synthetic.json','utf8'));
const {validateCostumeAnalysis}=load('src/utils/costumeAnalysis.ts');
const {appendCostumeProposal}=load('src/utils/costumeReview.ts');
const {ReferenceReviewRepository,newReview,newComponent,correctComponent,reviewTargets}=load('src/utils/referenceReviews.ts');
test('client and server validation contracts remain byte-identical',()=>assert.equal(fs.readFileSync('src/utils/costumeAnalysis.ts','utf8'),fs.readFileSync('../forgemind-backend/src/types/costumeAnalysis.ts','utf8')));
test('client rejects malformed, missing, overlong, extra-ID and financial material output',()=>{
 assert.equal(validateCostumeAnalysis(fixture).components.length,2);
 for(const x of [null,{}, {...fixture,components:[]},{...fixture,extra:'x'},{...fixture,overall_description:'x'.repeat(1601)},{...fixture,components:[{...fixture.components[0],id:'provider-id'}]},{...fixture,components:[{...fixture.components[0],estimated_cost:1}]}])assert.throws(()=>validateCostumeAnalysis(x));
});
test('explicit add-only draft preserves confirmed values, IDs, deleted history and repeated categories; material alternatives append corrections',()=>{
 const base=newReview('brief','old-image',null);base.confirmed=true;base.components=[newComponent('top')];base.deletedComponents=[newComponent('accessory')];const before=structuredClone(base);
 const next=appendCostumeProposal(base,'brief','new-image',fixture,[0,1],'2026-11-10T00:00:00Z');
 assert.deepEqual(base,before);assert.deepEqual(next.components[0],base.components[0]);assert.deepEqual(next.deletedComponents,base.deletedComponents);assert.equal(next.confirmed,false);assert.equal(next.components.length,3);assert.equal(new Set(next.components.map(c=>c.id)).size,3);assert.deepEqual(next.previousReferenceImages,['old-image']);assert.equal(reviewTargets(next).slots.top.present,false);
 const edited=correctComponent(next.components[1],{...next.components[1].value,name:'Renamed coat',material:'Cotton blend'});assert.equal(edited.userCorrections.length,1);assert.deepEqual(edited.costumeAI,fixture.components[0]);assert.equal(edited.originalAI,null);
});
test('analysis history and source metadata persist in the existing account/brief repository; stale writes refuse and errors retain prior state',async()=>{
 const values=new Map(),store={getItem:async k=>values.get(k)??null,setItem:async(k,v)=>values.set(k,v)},repo=new ReferenceReviewRepository(store);
 const draft=appendCostumeProposal(null,'brief','image',fixture,[0],'2026-11-10T00:00:00Z');await repo.save('alice',draft,null);
 const saved=await repo.load('alice','brief');assert.deepEqual(saved,draft);assert.equal(await repo.load('bob','brief'),null);
 await assert.rejects(repo.save('alice',{...draft,confirmed:true},null),/changed/);await repo.save('alice',{...draft,confirmed:true},saved);
 const confirmed=await repo.load('alice','brief');assert.equal(confirmed.confirmed,true);
 const retry=appendCostumeProposal(confirmed,'brief','image',fixture,[1],'2026-11-10T00:00:01Z');assert.equal(retry.costumeAnalysisHistory.length,2);assert.deepEqual(retry.components[0],confirmed.components[0]);
 store.setItem=async()=>{throw Error('disk full');};await assert.rejects(repo.save('alice',retry,confirmed),/disk full/);assert.deepEqual(await repo.load('alice','brief'),confirmed);
});
test('empty/excluded and duplicate selection cannot create an empty or duplicate acceptance',()=>{
 for(const indices of [[],[0,0],[99]])assert.throws(()=>appendCostumeProposal(null,'brief','image',fixture,indices,'2026-11-10T00:00:00Z'));
});
test('changed references exclude old confirmed requirements without deleting their source records',()=>{
 const {assembleProjectContext}=load('src/utils/sharedProjectContext.ts');
 const review=newReview('brief','old',null);review.confirmed=true;review.components=[newComponent('top')];
 const context=assembleProjectContext({account:'alice',project:{user_id:'alice',project_id:'project',reference_brief_id:'brief'},brief:{brief_id:'brief',project_id:'project',reference_image:'new'},review,inventory:[],tasks:[],localBudget:[],inventoryLoaded:true});
 assert.equal(context.confirmed_components.length,0);assert.equal(context.review.components[0].id,review.components[0].id);assert.ok(context.warnings.some(x=>x.includes('Reference changed')));
});
test('confirmed resource candidates exclude foreign commitments and preserve unknown fit/quantity',()=>{
 const {matchComponentResources}=load('src/utils/componentResources.ts');
 const piece={...newComponent('top'),costumeAI:fixture.components[0]};piece.value.material='Cotton twill';
 const item=(id,availability_status,committed_to_project_id=null)=>({attire_id:id,auto_categorized_type:'fabric',original_input_text:'Cotton twill remnant',availability_status,committed_to_project_id});
 const [result]=matchComponentResources([piece],[item('available','free'),item('foreign','reserved','other'),item('ours','reserved','p')],'p',['Sewing kit']);
 assert.deepEqual(result.candidates.map(c=>c.item_id),['available','ours']);assert.equal(result.quantity_sufficient,null);assert.equal(result.fit_confirmed,false);assert.equal(result.tools[0].available,true);
});
for(const platform of ['android','ios','web'])test(`${platform}: hosted client refuses missing consent, aborted request and invalid image before send; valid request is authenticated and independently validated`,async()=>{
 let sends=0,records=[];const module={exports:{}};
 class Form {append(...args){records.push(args)}}
 const mocks={
  '@react-native-async-storage/async-storage':{getItem:async()=> 'OFFLINE'},'react-native':{Platform:{OS:platform}},
  './OutfitPhotoService':{sendHostedReference:async(path,_data,signal,validate,_stage,token)=>{if(signal.aborted)throw Error('canceled');sends++;assert.equal(token,'OFFLINE');assert.equal(path,'/api/outfit/costume-analysis');return validate({status:'available',provider:'gemini',model:'gemini-3.5-flash',analysis:fixture});}},
  '../utils/costumeAnalysis':{validateCostumeAnalysis},'../utils/referenceImage':load('src/utils/referenceImage.ts'),
  '../utils/planningBriefs':{MAX_REFERENCE_BYTES:1048576},'../utils/outfitPhoto':load('src/utils/outfitPhoto.ts'),
 };
 const code=ts.transpileModule(fs.readFileSync('src/services/CostumeAnalysisService.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 vm.runInNewContext(code,{module,exports:module.exports,require:n=>{if(!(n in mocks))throw Error(n);return mocks[n]},FormData:Form,AbortController,fetch:async()=>({blob:async()=>new Blob(['SYNTHETIC'])}),Blob,atob});
 const input={image:'data:image/png;base64,iVBORw0KGgoAAA==',skill:'beginner',tools:[],signal:new AbortController().signal};
 await assert.rejects(module.exports.requestCostumeAnalysis({...input,consent:{consent:false,characterArtOnly:true}}),/Consent/);
 const canceled=new AbortController();canceled.abort();await assert.rejects(module.exports.requestCostumeAnalysis({...input,consent:{consent:true,characterArtOnly:true},signal:canceled.signal}),/canceled/);
 await assert.rejects(module.exports.requestCostumeAnalysis({...input,image:'file:///private.heic',consent:{consent:true,characterArtOnly:true}}));assert.equal(sends,0);
 const output=await module.exports.requestCostumeAnalysis({...input,consent:{consent:true,characterArtOnly:true}});assert.equal(output.analysis.components.length,2);assert.equal(output.provider,'gemini');assert.equal(output.model,'gemini-3.5-flash');assert.equal(sends,1);assert.ok(records.some(x=>x[0]==='consent'&&x[1]==='true'));
});
