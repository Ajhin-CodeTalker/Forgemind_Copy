// Read-only Task 04 preflight. Never prints connection credentials or user rows.
const fs = require('fs');
const { Pool } = require('pg');
const d = require('dotenv').parse(fs.readFileSync('.env'));
if (d.NODE_ENV !== 'development' || !['127.0.0.1','localhost'].includes(d.DB_HOST) || !/(?:_dev|_test)$/.test(d.DB_NAME)) throw Error('Local development database required');
const pool = new Pool({host:d.DB_HOST,port:Number(d.DB_PORT||5432),database:d.DB_NAME,user:d.DB_USER,password:d.DB_PASSWORD,connectionTimeoutMillis:3000});
(async()=>{
 const client=await pool.connect();
 try {
  await client.query('BEGIN READ ONLY');
  const tables=(await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE' ORDER BY table_name")).rows;
  const columns=(await client.query("SELECT table_name,column_name,data_type,is_nullable,column_default FROM information_schema.columns WHERE table_schema='public' AND table_name=ANY($1) ORDER BY table_name,ordinal_position",[['projects','tasks','planning_plans','planning_ledger','outfit_corrections']])).rows;
  const constraints=(await client.query("SELECT c.relname AS table_name, con.conname, pg_get_constraintdef(con.oid) AS definition FROM pg_constraint con JOIN pg_class c ON c.oid=con.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname=ANY($1) ORDER BY c.relname,con.conname",[['projects','tasks','planning_plans']])).rows;
  await client.query('ROLLBACK');
  const routes=[];
  for(const [method,path] of [['GET','/health'],['GET','/planning/linked/task04-readonly-probe'],['GET','/planning/11111111-1111-4111-8111-111111111111'],['POST','/planning']]){
   const response=await fetch('http://localhost:3000'+path,{method,headers:{'Content-Type':'application/json'},...(method==='POST'?{body:'{}'}:{})});
   const body=await response.json().catch(()=>({}));
   routes.push({method,path,status:response.status,...(typeof body.error==='string'?{error:body.error}:{})});
  }
  const report={read_only:true,environment:'loopback development database',tables,columns,constraints,ordinary_backend:routes};
  fs.writeFileSync('../forgemind-mobile/docs/evidence/task04-schema-preflight.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify({project_catalog_columns:columns.filter(x=>x.table_name==='projects'&&['character_id','variant_id'].includes(x.column_name)),brief_like_tables:tables.filter(x=>/brief|proposal|component/.test(x.table_name)),ordinary_backend:routes},null,2));
 } finally {client.release();await pool.end();}
})().catch(e=>{console.error(e.code||'preflight failed');process.exitCode=1});
