import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPieceAnswer,applyToolsAnswer,validateAssistantDraft} from '../src/utils/assistantDrafts';
import {nextQuestion,rememberedAnswers,reviewEntries,draftLabel} from '../src/utils/assistantConversation';
const questions:any[]=[{id:'wig',text:'Wig material?',kind:'wig_material',target:'w',previous:''},{id:'coat',text:'Coat material?',kind:'piece_material',target:'c',previous:''}];
const entry:any={id:1,question:questions[0],answer:'Synthetic',accepted:true,draft:{kind:'wig_material',target:'w',previous:'',value:'Synthetic'},provider:'rules',message:'Draft',state:'draft'};
test('open-panel memory advances one question; clearing entries resets memory without storage',()=>{assert.equal(nextQuestion(questions,[])?.id,'wig');assert.equal(nextQuestion(questions,[entry])?.id,'coat');assert.deepEqual(rememberedAnswers([entry],questions),[{question_id:'wig',answer:'Synthetic'}]);assert.equal(reviewEntries([entry]).length,1);assert.equal(nextQuestion(questions,[{...entry,state:'discarded'}])?.id,'wig');assert.equal(nextQuestion(questions,[])?.id,'wig');});
test('Unknown is reviewed but does not create a saved draft; edited answers replace context',()=>{const unknown={...entry,draft:null,answer:'Unknown'};assert.equal(draftLabel(unknown),'Unknown');assert.equal(reviewEntries([unknown]).length,1);assert.equal(nextQuestion(questions,[unknown])?.id,'coat');assert.deepEqual(rememberedAnswers([entry,{...entry,answer:'Real hair'}],questions),[{question_id:'wig',answer:'Real hair'}]);});
test('material and approach Apply/Undo preserve IDs, unrelated fields and source data',()=>{
 const review:any={confirmed:true,components:[{id:'w',userCorrections:[],value:{type:'wig',material:'',plan:'buy',name:'Wig'}},{id:'c',userCorrections:[],value:{type:'top',material:'',plan:'buy',name:'Coat'}}]};const before=JSON.stringify(review);
 const mat:any={kind:'piece_material',target:'c',previous:'',value:'Cotton'},approach:any={kind:'piece_approach',target:'c',previous:'buy',value:'make'};
 const applied=applyPieceAnswer(applyPieceAnswer(review,mat,false,'now'),approach,false,'now');assert.equal(applied.components[1].value.material,'Cotton');assert.equal(applied.components[1].value.plan,'make');assert.equal(applied.components[1].id,'c');assert.equal(JSON.stringify(review),before);
 const undone=applyPieceAnswer(applyPieceAnswer(applied,approach,true,'later'),mat,true,'later');assert.deepEqual(undone.components[1].value,review.components[1].value);assert.throws(()=>applyPieceAnswer(applied,mat,false,'later'));assert.throws(()=>applyPieceAnswer({...review,confirmed:false},mat,false,'now'));
});
test('tools Apply/Undo rejects wrong brief, stale drafts, invalid schemas and financial fields',()=>{
 const brief:any={brief_id:'b',available_tools:[],budget:5000};const draft:any={kind:'project_tools',target:'b',previous:'[]',value:'["Scissors","Comb"]'};const applied=applyToolsAnswer(brief,draft,false);assert.equal(draftLabel({...entry,draft}),'Scissors, Comb');assert.deepEqual(applied.available_tools,['Scissors','Comb']);assert.equal(applied.budget,5000);assert.deepEqual(applyToolsAnswer(applied,draft,true).available_tools,[]);assert.throws(()=>applyToolsAnswer(applied,draft,false));assert.throws(()=>applyToolsAnswer({...brief,brief_id:'other'},draft,false));
 for(const invalid of [{...draft,kind:'price'},{...draft,price:20},{...draft,value:'[5]'},{kind:'piece_material',target:'c',previous:'',value:'PHP 500'}])assert.throws(()=>validateAssistantDraft(invalid as any));
});
