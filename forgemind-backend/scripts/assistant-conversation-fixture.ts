// Isolated browser/Expo Go fixture. No dotenv, database or provider transport.
import express from 'express';
import { createAssistantRouter, createFeedbackStore, rankQuestions } from '../src/planning/assistant';
const app=express();app.use(express.json());
app.use((_req,res,next)=>{res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');res.setHeader('Access-Control-Allow-Methods','GET,POST,DELETE,OPTIONS');next();});
const saved={history:[{confirmed_context:{project:{budget_centavos:10000,deadline:null},brief:{alias:'brief-task04b-ui',tools:[]},components:[{alias:'piece-ui',value:{type:'wig',name:'Wig',material:'',plan:'make'}},{alias:'coat-ui',value:{type:'top',name:'Coat',material:'',plan:'buy'}}],tasks:[{alias:'task-0-abc',title:'Find supplies 1',status:'pending',metadata:{}}]}}],budget:{after_state:{budget_total:10000,slots:{wig:{spent:2000,planned:3000}}}}};
let rows:unknown[]=[],sqlCalls=0,providerCalls=0;
const contexts=new Map<string,any>([['proj-task04b-ui',saved]]);
// Phone fixtures may sync a disposable project's generated IDs into memory.
app.post('/project-context',(req,res)=>{const body=req.body;if(!body?.context?.project?.alias)return res.status(400).json({error:'fixture_context_required'});const alias=body.context.project.alias;contexts.set(alias,{history:[{confirmed_context:body.context}],budget:null});return res.json({project_id:'11111111-1111-4111-8111-111111111112',revision:(body.expected_revision??0)+1});});
app.get('/project-context/deleted/list',(_req,res)=>res.json({aliases:[]}));
app.get('/project-context',(_req,res)=>res.json({projects:[]}));
const feedback=createFeedbackStore(async(fn:any)=>fn({query:async(sql:string,params:unknown[])=>{sqlCalls++;if(sql.startsWith('INSERT'))rows.push(params);else rows=[];return{rows:[]};}}));
const env={FORGEMIND_AI_PROVIDER:'groq',FORGEMIND_GROQ_ENABLED:'true',FORGEMIND_GROQ_BILLING:'free',FORGEMIND_PLANNING_AI_ENABLED:'true',GROQ_API_KEY:'OFFLINE-FAKE'};
app.get('/health',(_req,res)=>res.json({status:'ok',db:'ok',aiProvider:'groq',aiAssistant:{ready:true,provider:'groq'}}));
app.get('/fixture-counts',(_req,res)=>res.json({rows:rows.length,sqlCalls,providerCalls}));
app.use('/assistant',createAssistantRouter({requireUser:(async()=>({user_id:'fixture-owner',is_cosplayer:true})) as any,projects:{get:async(_owner:string,alias:string)=>contexts.get(alias)??null} as any,feedback,rank:async(q,yes,p)=>rankQuestions(q,yes,p,{env,route:(async(r:any)=>{providerCalls++;return{ok:true,value:r.validate({question_ids:q.map(x=>x.id),reason:'review'}),meta:{provider:'groq'}};}) as any})}));
app.listen(3918,'0.0.0.0',()=>console.log('Assistant fake-only fixture: port 3918. No database or live AI.'));
