import assert from 'node:assert/strict';import {Pool} from 'pg';import express from 'express';import {once} from 'node:events';
import {config} from '../src/config';import {createConnectedContextStore,createConnectedContextRouter} from '../src/planning/connectedContext';
import {createProjectDeletionStore} from '../src/planning/projectDeletion';import {createPlanningRepository,type Transaction} from '../src/planning/repository';
import {buildComponentState,money} from '../src/planning/engine';import {addExpense} from '../src/planning/expenses';import type {requireSession} from '../src/auth/session';
async function main(){
 if(config.nodeEnv!=='development'||!['localhost','127.0.0.1','::1'].includes(config.db.host)||!/_dev$/.test(config.db.database))throw Error('local_development_required');
 const pool=new Pool({...config.db,ssl:false,connectionTimeoutMillis:3000}),client=await pool.connect();let passed=0;
 const check=async(name:string,fn:()=>Promise<void>)=>{await fn();passed++;console.log(`PASS ${name}`);};
 try {await client.query('BEGIN');if(!(await client.query("SELECT to_regclass('public.project_tombstones') IS NOT NULL AS present")).rows[0].present){const sql:string[]=[];require('../migrations/035_project_deletion').up({sql:(s:string)=>sql.push(s)});for(const s of sql)await client.query(s);}
 const transaction:Transaction=async fn=>{await client.query('SAVEPOINT operation');try{const result=await fn(client);await client.query('RELEASE SAVEPOINT operation');return result;}catch(e){await client.query('ROLLBACK TO SAVEPOINT operation');await client.query('RELEASE SAVEPOINT operation');throw e;}};
 const users=(await client.query('SELECT user_id FROM users ORDER BY user_id LIMIT 2')).rows;assert.equal(users.length,2);const owner=users[0].user_id,other=users[1].user_id;
 const context=createConnectedContextStore(transaction),deletions=createProjectDeletionStore(transaction),plans=createPlanningRepository(transaction),alias=`delete-fixture-${Date.now()}`;
 const input={project:{alias,name:'Deletion fixture',skill:'beginner',budget_centavos:100000,start:'2026-11-13',deadline:null},brief:{alias:`brief-${alias}`,character_name:'Fictional fixture',tools:[],resources:[],preferences:[],character:{}},components:[{alias:'coat',value:{name:'Coat',type:'top',plan:'own',colors:['#0000ff'],style:'',notes:'',material:''},corrections:[]}],tasks:[{alias:'inspect',title:'Inspect coat',order:1,status:'completed',component:'coat',generated:true,materials:[],tools:[],hours:null,due:null,history:[],metadata:{},dependencies:[]}]};
 const target=await context.save(owner,input,null),untouched=await context.save(owner,{...input,project:{...input.project,alias:`other-${alias}`},brief:{...input.brief,alias:`other-brief-${alias}`}},null);
 const state=buildComponentState(money(100000),{skill:'beginner',deadline:null,owned:[],local_project_id:alias},[{id:'coat',label:'Coat',type:'top',owned:true}]);const plan=await plans.create(owner,state,target.project_id,'Synthetic test');await plans.append(owner,plan.plan.id,1,'spend','Expense fixture',s=>addExpense(s,'component:coat',1234,'Repair'));
 const app=express();app.use(express.json());const auth=(async(req:any,res:any)=>{if(!req.headers.authorization){res.sendStatus(401);return null;}return{user_id:req.headers.authorization};}) as typeof requireSession;
 app.use('/context',createConnectedContextRouter({store:context,requireUser:auth,deletions}));const server=app.listen(0,'127.0.0.1');await once(server,'listening');const address=server.address();assert.ok(address&&typeof address==='object');
 const call=(method:string,path:string,body?:unknown,user:string|null=owner)=>fetch(`http://127.0.0.1:${address.port}/context${path}`,{method,headers:{'Content-Type':'application/json',...(user?{authorization:user}:{})},...(body?{body:JSON.stringify(body)}:{})});
 try {
 await check('authentication, cancellation and ownership prevent deletion',async()=>{assert.equal((await call('DELETE',`/${alias}`,{confirm:true,owner_user_id:owner},null)).status,401);assert.equal((await call('DELETE',`/${alias}`,{confirm:false,owner_user_id:owner})).status,400);assert.equal((await call('DELETE',`/${alias}`,{confirm:true,owner_user_id:other},other)).status,404);assert.ok(await context.get(owner,alias));});
 await check('account-switch deletion list and legacy canonical ownership are guarded',async()=>{
 assert.equal((await call('GET','/deleted/list?owner_user_id='+other)).status,409);
 const legacy=(await client.query("INSERT INTO projects(user_id,project_name,stated_skill_level,start_date) VALUES($1,'Synthetic legacy deletion','beginner','2026-11-13') RETURNING project_id",[owner])).rows[0].project_id;
 assert.equal((await call('DELETE','/legacy-'+alias,{confirm:true,owner_user_id:other,project_id:legacy},other)).status,404);
 assert.equal((await call('DELETE','/legacy-'+alias,{confirm:true,owner_user_id:owner,project_id:legacy})).status,204);
 assert.ok((await client.query('SELECT deleted_at FROM projects WHERE project_id=$1',[legacy])).rows[0].deleted_at);
 });
 await check('nonexistent canonical project is not silently deleted',async()=>{assert.equal((await call('DELETE','/missing',{confirm:true,owner_user_id:owner})).status,404);});
 await check('confirmed deletion hides project with expenses, completed tasks and confirmed components',async()=>{assert.equal((await call('DELETE',`/${alias}`,{confirm:true,owner_user_id:owner})).status,204);assert.equal(await context.get(owner,alias),null);await assert.rejects(plans.get(owner,plan.plan.id),(e:any)=>e.status===404);assert.equal(await plans.findLocal(owner,alias),null);});
 await check('immutable history and financial records survive but are not exposed',async()=>{assert.equal((await client.query('SELECT count(*)::int AS n FROM planning_ledger WHERE plan_id=$1',[plan.plan.id])).rows[0].n,2);assert.equal((await client.query('SELECT count(*)::int AS n FROM tasks WHERE project_id=$1 AND status=\'completed\'',[target.project_id])).rows[0].n,1);assert.equal((await client.query('SELECT count(*)::int AS n FROM project_context_history WHERE project_id=$1',[target.project_id])).rows[0].n,1);});
 await check('retry, fresh repository and delayed synchronization cannot resurrect deletion',async()=>{assert.equal((await call('DELETE',`/${alias}`,{confirm:true,owner_user_id:owner})).status,204);assert.equal(await createConnectedContextStore(transaction).get(owner,alias),null);await assert.rejects(context.save(owner,input,target.revision),(e:any)=>e.status===410);await assert.rejects(plans.create(owner,state,null,'delayed'),(e:any)=>e.status===410);assert.ok((await deletions.list(owner)).includes(alias));assert.ok(!(await deletions.list(other)).includes(alias));});
 await check('unrelated project, shared catalogs and ownership remain intact',async()=>{assert.equal((await context.get(owner,`other-${alias}`))!.project_id,untouched.project_id);assert.equal((await client.query('SELECT count(*)::int AS n FROM materials_catalog')).rows[0].n,11);});
 await check('local-only project deletion blocks its delayed first upload',async()=>{const localAlias=`local-${alias}`;await deletions.remove(owner,localAlias,true);await assert.rejects(context.save(owner,{...input,project:{...input.project,alias:localAlias}},null),(e:any)=>e.status===410);});
 await check('failure in archive transaction rolls back every deletion effect',async()=>{
  const failTx:Transaction=fn=>transaction(c=>fn({query:async(sql:any,args:any)=>{if(typeof sql==='string'&&sql.startsWith('UPDATE planning_plans'))throw Error('synthetic_failure');return c.query(sql,args);}} as any));
  await assert.rejects(createProjectDeletionStore(failTx).remove(owner,`other-${alias}`,false));assert.ok(await context.get(owner,`other-${alias}`));assert.ok(!(await deletions.list(owner)).includes(`other-${alias}`));
 });
 console.log(`Passed: ${passed}; Failed: 0; PostgreSQL/HTTP; all fixture writes ROLLED BACK`);
 }finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}
 }finally{await client.query('ROLLBACK');client.release();await pool.end();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
