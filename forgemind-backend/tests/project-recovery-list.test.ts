import test from 'node:test';import assert from 'node:assert/strict';import {Pool} from 'pg';import {config} from '../src/config';import {createConnectedContextStore} from '../src/planning/connectedContext';
import express from 'express';import {once} from 'node:events';import {connectedContextJson} from '../src/planning/connectedContext';
test('larger context parser remains bounded and does not increase unrelated request limits',async()=>{
 const app=express();app.post('/project-context',connectedContextJson);app.use(express.json());app.post('/project-context',(_req,res)=>res.sendStatus(204));app.post('/unrelated',(_req,res)=>res.sendStatus(204));app.use((error:any,_req:any,res:any,_next:any)=>res.sendStatus(error.status??500));
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');const base=`http://127.0.0.1:${(server.address() as any).port}`;
 try{const call=(path:string,size:number)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:'x'.repeat(size)})});assert.equal((await call('/project-context',150000)).status,204);assert.equal((await call('/unrelated',150000)).status,413);assert.equal((await call('/project-context',2100000)).status,413);}finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}
});
test('recovery listing is owner-scoped, excludes deleted projects and performs no writes',async()=>{
 if(config.nodeEnv!=='development'||!['localhost','127.0.0.1'].includes(config.db.host)||!/_dev$/.test(config.db.database))throw Error('local_development_required');
 const pool=new Pool({...config.db,ssl:false});const client=await pool.connect();
 try{await client.query('BEGIN READ ONLY');const store=createConnectedContextStore(async fn=>fn(client));const owners=(await client.query('SELECT user_id FROM users ORDER BY user_id LIMIT 2')).rows;assert.equal(owners.length,2);
 for(const {user_id} of owners){const result=await store.list(user_id);const expected=(await client.query('SELECT client_project_alias AS alias FROM projects p WHERE user_id=$1 AND deleted_at IS NULL AND client_project_alias IS NOT NULL AND EXISTS(SELECT 1 FROM project_context_history h WHERE h.project_id=p.project_id) ORDER BY project_id LIMIT 501',[user_id])).rows;assert.deepEqual(result,expected);}
 assert.deepEqual(await store.list('00000000-0000-0000-0000-000000000000'),[]);
 }finally{await client.query('ROLLBACK');client.release();await pool.end();}
});
