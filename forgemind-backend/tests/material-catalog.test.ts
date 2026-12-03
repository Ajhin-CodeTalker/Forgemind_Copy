import assert from 'node:assert/strict';
import {Pool} from 'pg';
import express from 'express';
import {once} from 'node:events';
import {config} from '../src/config';
import {createMaterialCatalogStore,createMaterialCatalogRouter} from '../src/learning/materialCatalog';
import type {Transaction} from '../src/planning/repository';
import type {requireSession} from '../src/auth/session';
const migration=require('../migrations/032_materials_review');
async function main(){
 if(config.nodeEnv!=='development'||!['localhost','127.0.0.1','::1'].includes(config.db.host)||!/_dev$/.test(config.db.database))throw Error('local_development_required');
 const pool=new Pool({...config.db,ssl:false,connectionTimeoutMillis:3000}),client=await pool.connect();
 const owner='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
 let server:ReturnType<express.Express['listen']>|undefined,passed=0;
 const check=async(name:string,fn:()=>Promise<void>)=>{await fn();passed++;console.log(`PASS ${name}`);};
 try{
  await client.query('BEGIN');await client.query('CREATE TEMP TABLE users(user_id uuid PRIMARY KEY)');await client.query('INSERT INTO users VALUES($1),($2)',[owner,other]);
  const sql:string[]=[];migration.up({sql:(s:string)=>sql.push(s)});
  for(const s of sql)await client.query(s.replace(/CREATE TABLE /g,'CREATE TEMP TABLE ').replace(/CREATE FUNCTION materials_history_immutable/g,'CREATE FUNCTION pg_temp.materials_history_immutable').replace(/EXECUTE FUNCTION materials_history_immutable/g,'EXECUTE FUNCTION pg_temp.materials_history_immutable'));
  const transaction:Transaction=async fn=>{await client.query('SAVEPOINT operation');try{const result=await fn(client);await client.query('RELEASE SAVEPOINT operation');return result;}catch(e){await client.query('ROLLBACK TO SAVEPOINT operation');await client.query('RELEASE SAVEPOINT operation');throw e;}};
  const store=createMaterialCatalogStore(transaction);
  await check('all seed materials are DRAFT; normal users see zero approved records',async()=>{assert.deepEqual((await store.list(owner,false)).entries,[]);assert.equal((await store.list(owner,false)).can_review,false);});
  await check('review permissions cannot be self-declared',async()=>{await assert.rejects(store.list(other,true),(e:any)=>e.status===403);await assert.rejects(store.revise(other,'eva-foam',1,'approve',null,'test'),(e:any)=>e.status===403);});
  await client.query('INSERT INTO materials_catalog_reviewers(user_id) VALUES($1)',[owner]);
  const draft=(await store.list(owner,true)).entries.find(e=>e.material_id==='eva-foam')!;
  await check('authorized approval exposes only approved catalog records and persists reviewer history',async()=>{await store.revise(owner,draft.material_id,1,'approve',null,'Synthetic review');assert.equal((await store.list(other,false)).entries.length,1);assert.equal((await store.history(owner,draft.material_id))[0].next_status,'approved');});
  await check('stale approvals conflict and unknown material fields/prices are rejected',async()=>{await assert.rejects(store.revise(owner,draft.material_id,1,'approve',null,'stale'),(e:any)=>e.status===409);await assert.rejects(store.revise(owner,draft.material_id,2,'edit',{...draft.record,price:42},'fake'),(e:any)=>e.status===400);});
  await check('editing approved material revokes approval until a fresh review',async()=>{await store.revise(owner,draft.material_id,2,'edit',{...draft.record,name:'Edited test foam'},'corrected');assert.equal((await store.list(other,false)).entries.length,0);await store.revise(owner,draft.material_id,3,'approve',null,'Reviewed correction');});
  await check('rejection removes recommendation eligibility and history is immutable',async()=>{await store.revise(owner,draft.material_id,4,'reject',null,'Rejected test');assert.equal((await store.list(other,false)).entries.length,0);await assert.rejects(transaction(async c=>{await c.query('DELETE FROM materials_catalog_history');}));assert.equal((await store.history(owner,draft.material_id)).length,4);});
  const app=express();app.use(express.json());
  const auth=(async(req:any,res:any)=>{if(!req.headers.authorization){res.sendStatus(401);return null;}return{user_id:req.headers.authorization};}) as typeof requireSession;
  app.use('/materials',createMaterialCatalogRouter({store,requireUser:auth}));server=app.listen(0,'127.0.0.1');await once(server,'listening');const address=server.address();assert.ok(address&&typeof address==='object');
  const call=(path:string,method='GET',body?:unknown,account:string|null=other)=>fetch(`http://127.0.0.1:${address.port}/materials${path}`,{method,headers:{'Content-Type':'application/json',...(account?{authorization:account}:{})},...(body?{body:JSON.stringify(body)}:{})});
  await check('HTTP auth and reviewer guards precede catalog access',async()=>{assert.equal((await call('/catalog','GET',undefined,null)).status,401);assert.equal((await call('/catalog?review=true')).status,403);assert.equal((await call('/catalog/eva-foam/review','POST',{expected_version:5,action:'approve',reason:'unauthorized'})).status,403);});
  await check('live HTTP material recommendation excludes every draft and rejected entry',async()=>{const r=await call('','POST',{imageKind:'illustration',pieces:[{id:'armor',slot:'accessory',cues:['rigid']}]});assert.equal(r.status,200);const body=await r.json() as any;assert.equal(body.catalog_status,'approved_records_only');assert.deepEqual(body.pieces[0].suggestions,[]);});
  console.log(`Passed: ${passed}; Failed: 0; PostgreSQL and HTTP; outer ROLLBACK`);
 }finally{if(server){server.closeAllConnections();await new Promise<void>(resolve=>server!.close(()=>resolve()));}await client.query('ROLLBACK');client.release();await pool.end();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
