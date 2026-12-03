import test from 'node:test';
import assert from 'node:assert/strict';
import loader from './load-production.cjs';
const { componentField, isSuggested, componentDraft, editPiece, removePiece } = loader.load('src/utils/componentEditing.ts');
const { validateReview, ReferenceReviewRepository } = loader.load('src/utils/referenceReviews.ts');
const piece = { id:'wig-123-keep', source:'user', originalAI:null, userCorrections:[], value:{type:'wig',name:'wig',material:'',notes:'',colors:[],style:'',plan:'buy'} };
const review = {version:1,briefId:'brief-keep',referenceImage:'',result:null,confirmed:true,components:[piece],deletedComponents:[]};
test('legacy empty markers are display-only and zero is not missing',()=>{
  for(const value of ['', 'unknown','Not specified','No description added.']) assert.equal(componentField(value),'');
  assert.equal(componentField('0'),'0');assert.equal(componentField('Cotton'),'Cotton');assert.equal(componentField('unknown weave, user note'),'unknown weave, user note');
});
test('editing preserves IDs, unrelated values and original review; requires confirmation again',()=>{
  const next=editPiece(review,piece.id,{material:'Synthetic'});validateReview(next,review.briefId);
  assert.equal(next.confirmed,false);assert.equal(next.components[0].id,piece.id);assert.equal(next.components[0].value.name,'wig');assert.equal(review.components[0].value.material,'');
  assert.equal(next.components[0].userCorrections[0].previous.material,'');assert.equal(next.components[0].userApproved,true);
});
test('material correction preserves explicit quantity/thickness; clearing cannot discard measurements',()=>{
  const old={...review,components:[{...piece,value:{...piece.value,material:'Cotton',resourceRequirements:{material:'Cotton',thickness_mm:2,quantity:3,unit:'m'}}}]};
  const next=editPiece(old,piece.id,{material:'Synthetic'});validateReview(next,review.briefId);
  assert.deepEqual(next.components[0].value.resourceRequirements,{material:'Synthetic',thickness_mm:2,quantity:3,unit:'m'});
  assert.throws(()=>editPiece(old,piece.id,{material:''}),/measurements/);
});
test('reject/delete retains full piece history and never mutates original list',()=>{
  const next=removePiece(review,piece.id);validateReview(next,review.briefId);
  assert.equal(next.components.length,0);assert.deepEqual(next.deletedComponents,[piece]);assert.equal(review.components.length,1);assert.equal(next.confirmed,false);
});
test('AI proposal stays Suggested until approved or edited; old confirmed AI is still approved when list reopens',()=>{
  const ai={...piece,originalAI:{type:'wig'},source:'auto'};const draft={...review,confirmed:false,components:[ai]};
  assert.equal(isSuggested(draft,ai),true);
  const approved=editPiece(draft,ai.id,{});assert.equal(isSuggested(approved,approved.components[0]),false);
  const reopened=componentDraft({...draft,confirmed:true});assert.equal(isSuggested(reopened,reopened.components[0]),false);
  assert.equal(isSuggested({...review,confirmed:false},piece),false);
});
test('missing piece is an error and old records reopen/save without changing values',async()=>{
  assert.throws(()=>editPiece(review,'missing',{notes:'x'}));assert.throws(()=>removePiece(review,'missing'));
  const store=new Map();const repo=new ReferenceReviewRepository({getItem:async k=>store.get(k)??null,setItem:async(k,v)=>{store.set(k,v);}});
  await repo.save('old@example.test',review,null);assert.deepEqual(await repo.load('old@example.test',review.briefId),review);
  const edited=editPiece(review,piece.id,{notes:'User note'});await repo.save('old@example.test',edited,review);
  await assert.rejects(repo.save('old@example.test',review,review),/changed/);
  assert.equal((await repo.load('old@example.test',review.briefId)).components[0].id,piece.id);
});
