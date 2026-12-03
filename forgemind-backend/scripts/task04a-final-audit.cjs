// Read-only final verification; archive contents and credentials are never printed.
const fs=require('fs'),crypto=require('crypto'),{execFileSync}=require('child_process');
const {manifest,connect}=require('./task04a-backup.cjs');
const {normalize}=require('./task04a-prove-backup.cjs');
const proof=require('../../forgemind-mobile/docs/evidence/task04a-backup-proof.json');
const checks=[];
const check=(name,pass)=>{if(!pass)throw Error(name);checks.push({name,status:'PASS'});console.log('PASS '+name)};
async function metadata(c){
 const indexes=(await c.query("SELECT schemaname,tablename,indexname,indexdef FROM pg_indexes WHERE schemaname='public' ORDER BY tablename,indexname")).rows;
 const routines=(await c.query("SELECT p.proname,pg_get_function_identity_arguments(p.oid) AS arguments,pg_get_functiondef(p.oid) AS definition FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.prokind='f' ORDER BY p.proname,arguments")).rows;
 const triggers=(await c.query("SELECT c.relname,t.tgname,pg_get_triggerdef(t.oid) AS definition FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND NOT t.tgisinternal ORDER BY c.relname,t.tgname")).rows;
 const views=(await c.query("SELECT viewname,definition FROM pg_views WHERE schemaname='public' ORDER BY viewname")).rows;
 const sequences=[];
 for(const r of (await c.query("SELECT sequencename,start_value,min_value,max_value,increment_by,cycle,cache_size FROM pg_sequences WHERE schemaname='public' ORDER BY sequencename")).rows){
  const state=(await c.query('SELECT last_value::text,is_called FROM public."'+r.sequencename.replaceAll('"','""')+'"')).rows[0];sequences.push({...r,...state});
 }
 return {indexes,routines,triggers,views,sequences};
}
(async()=>{
 const pools=['forgemind_dev','forgemind_task04a_clone_20261109','forgemind_task04a_restore_20261109'].map(connect);
 try{
  const all=await Promise.all(pools.map(async p=>{const c=await p.connect();try{await c.query('BEGIN READ ONLY');const result={manifest:await manifest(c),metadata:await metadata(c)};await c.query('ROLLBACK');return result;}finally{c.release()}}));
  check('development logical schema and all table content signatures still match baseline',JSON.stringify(normalize(all[0].manifest))===JSON.stringify(normalize(proof.baseline)));
  check('clone and restore retain exact original rows columns and constraints',JSON.stringify(all[1].manifest)===JSON.stringify(proof.baseline)&&JSON.stringify(all[2].manifest)===JSON.stringify(proof.baseline));
  check('clone and restore indexes routines triggers views and sequence states match',JSON.stringify(all[1].metadata)===JSON.stringify(all[2].metadata));
  const sql=s=>normalize({schema:[],constraints:[{definition:s}]}).constraints[0].definition;
  const canonical=m=>Object.fromEntries(Object.entries({...m,sequences:[]}).map(([key,rows])=>[key,rows.map(r=>Object.fromEntries(Object.entries(r).map(([name,value])=>[name,['indexdef','definition'].includes(name)?sql(value):value])))]));
  check('source indexes routines triggers and views preserved with explicit cast normalization',JSON.stringify(canonical(all[0].metadata))===JSON.stringify(canonical(all[1].metadata)));
  check('clone backup archive still matches verified SHA256',crypto.createHash('sha256').update(fs.readFileSync(proof.backup.file)).digest('hex')===proof.backup.sha256);
  const role=(await pools[0].query('SELECT current_user,rolcreatedb,rolsuper FROM pg_roles WHERE rolname=current_user')).rows[0];
  check('no CREATEDB or superuser privileges granted',!role.rolcreatedb&&!role.rolsuper);
  const owners=(await pools[0].query("SELECT tableowner,count(*)::int AS tables FROM pg_tables WHERE schemaname='public' GROUP BY tableowner ORDER BY tableowner")).rows;
  const counts=Object.fromEntries(Object.entries(all[1].metadata).map(([k,v])=>[k,v.length]));
  const acl=execFileSync('icacls.exe',[proof.backup.file],{encoding:'utf8'});
  fs.writeFileSync('../forgemind-mobile/docs/evidence/task04a-final-audit.json',JSON.stringify({status:'PASS',checks,role,source_table_owners:owners,additional_schema_counts:counts,archive_acl:acl},null,2));
 }finally{await Promise.all(pools.map(p=>p.end()));}
})().catch(e=>{console.error(e.code||e.message);process.exitCode=1});
