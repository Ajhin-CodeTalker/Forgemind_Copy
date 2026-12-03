// Explicit local-only migration entry point. Makes a private backup before writes.
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),assert=require('assert/strict'),{spawnSync}=require('child_process'),{Pool}=require('pg');
require('dotenv').config({quiet:true});
async function main(){
 const e=process.env;if(e.NODE_ENV!=='development'||!['localhost','127.0.0.1','::1'].includes(e.DB_HOST)||!/_dev$/.test(e.DB_NAME))throw Error('local_development_required');
 const pool=new Pool({host:e.DB_HOST,port:Number(e.DB_PORT||5432),database:e.DB_NAME,user:e.DB_USER,password:e.DB_PASSWORD,connectionTimeoutMillis:3000}),client=await pool.connect();
 const stats=async()=> (await client.query(`SELECT
  (SELECT md5(coalesce(string_agg((to_jsonb(p)-ARRAY['client_project_alias','revision','context_digest','deleted_at'])::text,E'\\n' ORDER BY project_id),'')) FROM projects p) AS projects,
  (SELECT md5(coalesce(string_agg((to_jsonb(t)-ARRAY['client_task_alias','component_id','origin','task_type','due_date','required_materials','required_tools','superseded_at','superseded_reason','history','revision','planning_metadata'])::text,E'\\n' ORDER BY task_id),'')) FROM tasks t) AS tasks,
  (SELECT md5(coalesce(string_agg(to_jsonb(l)::text,E'\\n' ORDER BY plan_id,version),'')) FROM planning_ledger l) AS ledger`)).rows[0];
 try{
  const before=await stats();
  const folder=path.join(os.homedir(),'.codex','backups','forgemind');fs.mkdirSync(folder,{recursive:true});
  const file=path.join(folder,`four-core-${Date.now()}.dump`);
  const dump=spawnSync('C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe',['-h',e.DB_HOST,'-p',e.DB_PORT||'5432','-U',e.DB_USER,'-d',e.DB_NAME,'-Fc','--file',file],{env:{...e,PGPASSWORD:e.DB_PASSWORD},encoding:'utf8'});
  if(dump.status!==0)throw Error('backup_failed');
  const bytes=fs.readFileSync(file);assert.ok(bytes.length>0);
  console.log(JSON.stringify({private_backup:file,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')}));
  // Validate the pending connected-project DDL in a rollback-only transaction.
  const present=(await client.query("SELECT to_regclass('public.project_briefs') IS NOT NULL AS present")).rows[0].present;
  if(!present){await client.query('BEGIN');try{const up=fs.readFileSync('migrations/sql/031_connected_projects.up.sql','utf8'),down=fs.readFileSync('migrations/sql/031_connected_projects.down.sql','utf8');await client.query(up);assert.deepEqual(await stats(),before);await client.query(down);assert.deepEqual(await stats(),before);}finally{await client.query('ROLLBACK');}console.log('PASS migration 031 up/down and existing business records preserved; ROLLBACK');}
  const migrated=spawnSync(process.execPath,['scripts/migrate.mjs','up'],{env:e,encoding:'utf8'});
  // SQL migration output contains draft seed data only; credentials stay in env.
  if(migrated.status!==0){console.error(migrated.stdout);throw Error('migration_failed');}
  assert.deepEqual(await stats(),before);
  console.log('PASS pending migrations applied; original projects, tasks and budget ledger unchanged');
  console.log(JSON.stringify((await client.query('SELECT status,count(*)::int FROM materials_catalog GROUP BY status')).rows));
 }finally{client.release();await pool.end();}
}
main().catch(e=>{console.error(/^[a-zA-Z0-9_ .;-]+$/.test(e.message)?e.message:'migration_verification_failed');process.exitCode=1;});
