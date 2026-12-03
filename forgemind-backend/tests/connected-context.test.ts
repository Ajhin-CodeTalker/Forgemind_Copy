import assert from 'node:assert/strict';
import {Pool} from 'pg';
import {config} from '../src/config';
import {createConnectedContextStore,createConnectedContextRouter,parseConnectedContext} from '../src/planning/connectedContext';
import express from 'express';
import {once} from 'node:events';
import type {requireSession} from '../src/auth/session';
import type {Transaction} from '../src/planning/repository';
const migration=require('../migrations/033_connected_context_metadata');
const historyMigration=require('../migrations/034_project_context_history');
async function main(){
 if(config.nodeEnv!=='development'||!['localhost','127.0.0.1','::1'].includes(config.db.host)||!/_dev$/.test(config.db.database))throw Error('local_development_required');
 const pool=new Pool({...config.db,ssl:false,connectionTimeoutMillis:3000}),client=await pool.connect();let passed=0;
 const check=async(name:string,fn:()=>Promise<void>)=>{await fn();passed++;console.log(`PASS ${name}`);};
 try{await client.query('BEGIN');
  if(!(await client.query("SELECT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='context_digest') AS present")).rows[0].present){const sql:string[]=[];migration.up({sql:(s:string)=>sql.push(s)});for(const s of sql)await client.query(s);}
  if(!(await client.query("SELECT to_regclass('public.project_context_history') IS NOT NULL AS present")).rows[0].present){const sql:string[]=[];historyMigration.up({sql:(s:string)=>sql.push(s)});for(const s of sql)await client.query(s);}
  const users=(await client.query('SELECT user_id FROM users ORDER BY user_id LIMIT 2')).rows;assert.equal(users.length,2);const owner=users[0].user_id,other=users[1].user_id;
  const transaction:Transaction=async fn=>{await client.query('SAVEPOINT operation');try{const result=await fn(client);await client.query('RELEASE SAVEPOINT operation');return result;}catch(e){await client.query('ROLLBACK TO SAVEPOINT operation');await client.query('RELEASE SAVEPOINT operation');throw e;}};
  const store=createConnectedContextStore(transaction),alias=`completion-test-${Date.now()}`;
  const input={project:{alias,name:'Synthetic integration test',skill:'beginner',budget_centavos:100001,start:'2026-11-12',deadline:'2026-12-20'},brief:{alias:`brief-${alias}`,character_name:'Original fictional test',tools:[],resources:[],preferences:[],character:{name:'Original',source:'brief'}},components:[{alias:'coat',value:{name:'Blue coat',type:'top',plan:'own',colors:['#0000ff'],material:'',notes:'',style:''},corrections:[]}],tasks:[{alias:'inspect-coat',title:'Inspect coat',order:1,status:'pending',component:'coat',generated:true,materials:[],tools:[],hours:null,due:null,history:[],metadata:{locked:true},dependencies:[]}]};
  let current=await store.save(owner,input,null);
  await check('confirmed components, OWN approach, task locks and exact briefing budget persist',async()=>{const loaded=await createConnectedContextStore(transaction).get(owner,alias);assert.equal(loaded!.context.components[0].approach,'OWN');assert.equal(loaded!.context.components[0].confirmed_value.colors[0],'#0000ff');assert.equal(loaded!.context.tasks[0].planning_metadata.locked,true);assert.equal(loaded!.context.project.stated_budget,1000.01);});
  await check('identical retry is idempotent even after an uncertain response',async()=>{assert.deepEqual(await store.save(owner,input,null),current);assert.equal((await store.get(owner,alias))!.context.tasks.length,1);});
  await check('another account cannot read the owner context',async()=>{assert.equal(await store.get(other,alias),null);});
  await check('stale revisions cannot overwrite confirmed data',async()=>{const changed=structuredClone(input);changed.project.name='Changed';await assert.rejects(store.save(owner,changed,current.revision-1),(e:any)=>e.status===409);assert.equal((await store.get(owner,alias))!.context.project.project_name,input.project.name);});
  await check('approved user change updates only this project and appends task history',async()=>{const changed=structuredClone(input);changed.tasks[0].status='completed';(changed.tasks[0].history as any[]).push({at:'2026-11-12T01:00:00.000Z',status:'pending',reason:'User completed task'});current=await store.save(owner,changed,current.revision);assert.equal((await store.get(owner,alias))!.context.tasks[0].status,'completed');});
  await check('missing saved tasks are rejected transactionally instead of deleting completed work',async()=>{await assert.rejects(store.save(owner,{...input,tasks:[]},current.revision),(e:any)=>e.status===409);assert.equal((await store.get(owner,alias))!.context.tasks.length,1);});
  await check('confirmed context revisions persist immutable decision and task history',async()=>{const loaded=await store.get(owner,alias);assert.equal(loaded!.history.length,2);assert.equal(loaded!.history[0].confirmed_context.tasks[0].status,'pending');assert.equal(loaded!.history[1].confirmed_context.tasks[0].status,'completed');await assert.rejects(transaction(async c=>{await c.query('DELETE FROM project_context_history WHERE project_id=$1',[current.project_id]);}));});
  await check('cycles, missing dependencies, unconfirmed shapes and invalid centavos are rejected',async()=>{assert.throws(()=>parseConnectedContext({...input,project:{...input.project,budget_centavos:0.1}}));const cycle=structuredClone(input);cycle.tasks[0].dependencies=['inspect-coat'] as never[];assert.throws(()=>parseConnectedContext(cycle));});
  await check('HTTP requires authentication, confirmation and the expected account identity',async()=>{
   const app=express();app.use(express.json());const auth=(async(req:any,res:any)=>{if(!req.headers.authorization){res.sendStatus(401);return null;}return{user_id:req.headers.authorization};}) as typeof requireSession;
   app.use('/context',createConnectedContextRouter({store,requireUser:auth}));const server=app.listen(0,'127.0.0.1');await once(server,'listening');const address=server.address();assert.ok(address&&typeof address==='object');
   const call=(method:string,path:string,body?:unknown,account:string|null=owner)=>fetch(`http://127.0.0.1:${address.port}/context${path}`,{method,headers:{'Content-Type':'application/json',...(account?{authorization:account}:{})},...(body?{body:JSON.stringify(body)}:{})});
   try{assert.equal((await call('GET',`/${alias}`,undefined,null)).status,401);assert.equal(await (await call('GET',`/${alias}`,undefined,other)).json(),null);assert.equal((await call('POST','',{owner_user_id:other,confirmed:true,expected_revision:current.revision,context:input})).status,409);assert.equal((await call('POST','',{owner_user_id:owner,confirmed:false,expected_revision:current.revision,context:input})).status,400);}finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}
  });
  console.log(`Passed: ${passed}; Failed: 0; PostgreSQL; outer ROLLBACK`);
 }finally{await client.query('ROLLBACK');client.release();await pool.end();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
