import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { buildQuestions, conversationQuestions, answerQuestion, createAssistantRouter, parseFeedback } from '../src/planning/assistant';
const saved={history:[{confirmed_context:{project:{deadline:null,budget_centavos:null},brief:{alias:'brief',tools:[]},components:[{alias:'wig',value:{type:'wig',name:'Wig',material:'',plan:'buy'}},{alias:'coat',value:{type:'top',name:'Coat',material:'',plan:'make'}}],tasks:[{alias:'task',title:'Style wig',status:'pending',metadata:{}}]}}]};
test('multi-turn memory skips answered missing fields while values remain unsaved',()=>{
 const original=JSON.stringify(saved),first=conversationQuestions(saved);assert.equal(first.questions[0].kind,'wig_material');
 const answer=answerQuestion(first.questions,'wig:wig','my wig is synthetic');assert.equal(answer.draft?.value,'Synthetic');
 let history=[{question_id:'wig:wig',answer:'my wig is synthetic'}];let next=conversationQuestions(saved,history);assert.equal(next.questions[0].kind,'piece_material');
 assert.equal(answerQuestion(next.questions,'material:coat','Cotton twill').draft?.value,'Cotton twill');history.push({question_id:'material:coat',answer:'Cotton twill'});next=conversationQuestions(saved,history);assert.equal(next.questions[0].kind,'project_tools');
 assert.equal(answerQuestion(next.questions,'tools:brief','Scissors, Comb').draft?.value,'["Scissors","Comb"]');history.push({question_id:'tools:brief',answer:'Scissors, Comb'});next=conversationQuestions(saved,history);assert.equal(next.questions[0].kind,'task_status');
 assert.equal(JSON.stringify(saved),original);assert.equal(conversationQuestions(saved).questions[0].kind,'wig_material');
});
test('Unknown is remembered for this panel, never filled in; bad memory and invented fields fail',()=>{
 const base=buildQuestions(saved);assert.equal(answerQuestion(base.questions,'wig:wig','Unknown').draft,null);assert.equal(conversationQuestions(saved,[{question_id:'wig:wig',answer:'Unknown'}]).questions[0].kind,'piece_material');
 for(const history of [{},Array(81).fill({}),[{question_id:'invented',answer:'Synthetic'}],[{question_id:'wig:wig',answer:'Synthetic',draft:{kind:'price',value:'10'}}]])assert.throws(()=>conversationQuestions(saved,history));
 for(const answer of ['PHP 500 nylon','<script>x</script>','https://example.test'])assert.equal(answerQuestion(base.questions,'material:coat',answer).draft,null);
 assert.equal(answerQuestion(base.questions,'approach:coat','buy').draft?.value,'buy');assert.equal(answerQuestion(base.questions,'approach:coat','invented').draft,null);
});
test('route returns one next question, retains no conversation and feedback OFF writes nothing',async()=>{
 let writes=0;const app=express();app.use(express.json());app.use('/assistant',createAssistantRouter({requireUser:(async()=>({user_id:'owner',is_cosplayer:true})) as any,projects:{get:async()=>saved} as any,feedback:{save:async()=>{writes++;},delete:async()=>{writes++;}}}));
 const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));const url=`http://127.0.0.1:${(server.address() as any).port}/assistant/project`;
 try{const post=async(path:string,body:any)=>fetch(url+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 let reply:any=await(await post('/answer',{question_id:'wig:wig',answer:'Synthetic',answers:[]})).json();assert.equal(reply.next_question.kind,'piece_material');assert.equal(reply.accepted,true);
 reply=await(await post('/answer',{question_id:'material:coat',answer:'Cotton',answers:[{question_id:'wig:wig',answer:'Synthetic'}]})).json();assert.equal(reply.next_question.kind,'project_tools');
 await fetch(url.replace('/project','/feedback'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled:false,conversation:['private']})});assert.equal(writes,0);assert.equal(parseFeedback({enabled:false}),null);
 assert.equal((await(await fetch(url)).json() as any).questions[0].kind,'wig_material');
 }finally{server.close();}
});
test('every displayed rules choice is checked, including Taglish and Unknown',()=>{
 for(const q of buildQuestions(saved).questions)for(const choice of q.choices){const answer=answerQuestion([q],q.id,choice);if(choice==='Unknown')assert.equal(answer.draft,null);else assert.equal(answer.draft?.kind,q.kind, q.kind+': '+choice);}
 const questions=buildQuestions(saved).questions;assert.equal(answerQuestion(questions,'wig:wig','sintetiko').draft?.value,'Synthetic');assert.equal(answerQuestion(questions,'task:task','ginagawa').draft?.value,'in-progress');assert.equal(answerQuestion(questions,'task:task','hindi pa').draft?.value,'pending');
});
