// Only restores to the two explicitly authorized, initially empty databases.
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const {execFileSync}=require('child_process'),{Pool}=require('pg');
const d=require('dotenv').parse(fs.readFileSync('.env'));
const targets=['forgemind_task04a_clone_20261109','forgemind_task04a_restore_20261109'];
const out='../forgemind-mobile/docs/evidence/task04a-resume-backup.json';
const evidence={status:'RUNNING',checks:[]};
function check(name,value){if(!value)throw Error(name);evidence.checks.push({name,status:'PASS'});console.log('PASS '+name);}
function connect(database){
 if(d.NODE_ENV!=='development'||d.DB_HOST!=='127.0.0.1'||d.DB_NAME!=='forgemind_dev'||d.DB_USER!=='forgemind_app'||![d.DB_NAME,...targets].includes(database))throw Error('Unexpected database target; refusing connection');
 return new Pool({host:d.DB_HOST,port:Number(d.DB_PORT||5432),database,user:d.DB_USER,password:d.DB_PASSWORD,connectionTimeoutMillis:5000,max:1,...(database===d.DB_NAME?{options:'-c default_transaction_read_only=on'}:{})});
}
const quote=n=>'"'+n.replaceAll('"','""')+'"';
async function manifest(client){
 const tables=(await client.query("SELECT schemaname,tablename FROM pg_tables WHERE schemaname NOT IN ('pg_catalog','information_schema') ORDER BY schemaname,tablename")).rows;
 const rows=[];
 for(const t of tables){const name=quote(t.schemaname)+'.'+quote(t.tablename);const r=await client.query(`SELECT count(*)::text AS count,md5(coalesce(string_agg(row_to_json(t)::text,E'\\n' ORDER BY row_to_json(t)::text),'')) AS digest FROM ${name} t`);rows.push({table:t.schemaname+'.'+t.tablename,...r.rows[0]});}
 const schema=(await client.query("SELECT table_schema,table_name,column_name,ordinal_position,data_type,is_nullable,column_default FROM information_schema.columns WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY table_schema,table_name,ordinal_position")).rows;
 const constraints=(await client.query("SELECT c.relname,con.conname,pg_get_constraintdef(con.oid) AS definition FROM pg_constraint con JOIN pg_class c ON c.oid=con.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' ORDER BY c.relname,con.conname")).rows;
 return {rows,schema,constraints};
}
async function main(){
 check('source is expected loopback development database',d.NODE_ENV==='development'&&d.DB_HOST==='127.0.0.1'&&d.DB_NAME==='forgemind_dev'&&d.DB_USER==='forgemind_app');
 const source=connect(d.DB_NAME),clones=targets.map(connect);let client;
 try{
  evidence.version=(await source.query('SELECT version() AS version')).rows[0].version;
  const roles=(await source.query('SELECT current_user,rolcreatedb,rolsuper FROM pg_roles WHERE rolname=current_user')).rows[0];evidence.role=roles;
  for(let i=0;i<targets.length;i++){
   const db=(await source.query('SELECT pg_get_userbyid(datdba) AS owner,has_database_privilege(current_user,oid,\'CONNECT\') AS connect FROM pg_database WHERE datname=$1',[targets[i]])).rows[0];
   check(targets[i]+' owner and CONNECT',db?.owner===d.DB_USER&&db.connect);
   const rights=(await clones[i].query("SELECT has_schema_privilege(current_user,'public','CREATE') AS create_schema,(SELECT count(*)::int FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname NOT IN ('pg_catalog','information_schema') AND n.nspname NOT LIKE 'pg_toast%' AND c.relkind IN ('r','p','S','v','m','f')) AS objects")).rows[0];
   check(targets[i]+' is empty and schema writable',rights.create_schema&&rights.objects===0);
  }
  const bin='C:/Program Files/PostgreSQL/18/bin';
  const run=(name,args,readOnly=false)=>{try{return execFileSync(path.join(bin,name+'.exe'),args,{env:{...process.env,PGPASSWORD:d.DB_PASSWORD,...(readOnly?{PGOPTIONS:'-c default_transaction_read_only=on'}:{})},encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16*1024*1024});}catch(e){throw Error(name+' failed; exit '+e.status+' (credentials and raw output withheld)');}};
  const args=db=>['-w','-h',d.DB_HOST,'-p',String(d.DB_PORT||5432),'-U',d.DB_USER,'-d',db];
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'forgemind-task04a-'));
  evidence.archive_directory=dir;evidence.tools={dump:run('pg_dump',['--version']).trim(),restore:run('pg_restore',['--version']).trim()};
  client=await source.connect();await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
  const snapshot=(await client.query('SELECT pg_export_snapshot() AS id')).rows[0].id;
  const original=path.join(dir,'development-baseline.dump'),backup=path.join(dir,'clone-backup.dump');
  run('pg_dump',[...args(d.DB_NAME),'--format=custom','--snapshot='+snapshot,'--file='+original],true);
  const sourceManifest=await manifest(client);await client.query('COMMIT');client.release();client=null;
  check('read-only development snapshot archived',fs.statSync(original).size>0);
  const restore=(archive,db)=>{check('restore target is explicitly disposable',targets.includes(db));run('pg_restore',[...args(db),'--exit-on-error','--single-transaction','--no-owner','--no-acl',archive]);};
  restore(original,targets[0]);
  const cloneManifest=await manifest(clones[0]);check('clone schema constraints and every table count/content match source snapshot',JSON.stringify(cloneManifest)===JSON.stringify(sourceManifest));
  run('pg_dump',[...args(targets[0]),'--format=custom','--file='+backup],true);
  const toc=run('pg_restore',['--list',backup]);check('clone backup archive has table and data entries',toc.includes('TABLE DATA')&&toc.includes('projects'));
  restore(backup,targets[1]);const restored=await manifest(clones[1]);
  check('restore matches clone schema constraints and every table count/content',JSON.stringify(restored)===JSON.stringify(cloneManifest));
  evidence.archives=[original,backup].map(file=>({file,bytes:fs.statSync(file).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}));
  evidence.baseline=cloneManifest;evidence.status='PASS';
 }finally{if(client){await client.query('ROLLBACK').catch(()=>{});client.release();}await Promise.all([source,...clones].map(p=>p.end()));}
}
if(require.main===module)main().catch(e=>{evidence.status='BLOCKED';evidence.error=e.message;console.error(e.message);process.exitCode=1;}).finally(()=>fs.writeFileSync(out,JSON.stringify(evidence,null,2)));
module.exports={manifest,connect};
