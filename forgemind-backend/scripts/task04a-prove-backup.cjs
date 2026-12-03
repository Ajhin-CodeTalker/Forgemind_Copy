const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const {manifest,connect}=require('./task04a-backup.cjs');
const d=require('dotenv').parse(fs.readFileSync('.env'));
const previous=require('../../forgemind-mobile/docs/evidence/task04a-resume-backup.json');
const out='../forgemind-mobile/docs/evidence/task04a-backup-proof.json';
const report={checks:[],status:'RUNNING'};
const check=(name,pass)=>{if(!pass)throw Error(name);report.checks.push({name,status:'PASS'});console.log('PASS '+name);};
function normalize(m){return {...m,schema:m.schema.map(({ordinal_position,...c})=>c),constraints:m.constraints.map(c=>({...c,definition:c.definition.replace(/\(ARRAY\[((?:'[^']*'::character varying)(?:, '[^']*'::character varying)*)\]\)::text\[\]/g,(_,list)=>'ARRAY['+list.split(', ').map(v=>'('+v+')::text').join(', ')+']')}))};}
async function main(){
 check('expected source guard',d.NODE_ENV==='development'&&d.DB_NAME==='forgemind_dev'&&d.DB_HOST==='127.0.0.1'&&d.DB_USER==='forgemind_app');
 const source=connect('forgemind_dev'),clone=connect('forgemind_task04a_clone_20261109'),restore=connect('forgemind_task04a_restore_20261109');
 try{
  const [a,b]=await Promise.all([manifest(source),manifest(clone)]);
  check('all source and clone table contents match',JSON.stringify(a.rows)===JSON.stringify(b.rows));
  check('logical schema and constraints match with explicit pg_dump normalization',JSON.stringify(normalize(a))===JSON.stringify(normalize(b)));
  const owner=(await restore.query("SELECT pg_get_userbyid(datdba) AS owner FROM pg_database WHERE datname=current_database()")).rows[0];
  check('restore database remains empty and owned by application role',owner.owner===d.DB_USER&&(await restore.query("SELECT count(*)::int AS n FROM pg_tables WHERE schemaname NOT IN ('pg_catalog','information_schema')")).rows[0].n===0);
  const file=path.join(previous.archive_directory,'clone-backup.dump');
  const run=(tool,args)=>{try{return execFileSync('C:/Program Files/PostgreSQL/18/bin/'+tool+'.exe',args,{env:{...process.env,PGPASSWORD:d.DB_PASSWORD},encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16*1024*1024});}catch(e){throw Error(tool+' failed exit '+e.status+'; raw output withheld');}};
  const args=db=>['-w','-h',d.DB_HOST,'-p',String(d.DB_PORT||5432),'-U',d.DB_USER,'-d',db];
  run('pg_dump',[...args('forgemind_task04a_clone_20261109'),'--format=custom','--file='+file]);
  check('clone archive contains schema and table data',run('pg_restore',['--list',file]).includes('TABLE DATA'));
  run('pg_restore',[...args('forgemind_task04a_restore_20261109'),'--exit-on-error','--single-transaction','--no-owner','--no-acl',file]);
  const c=await manifest(restore);
  check('restored clone table data schema and constraints match exactly',JSON.stringify(b)===JSON.stringify(c));
  report.backup={file,bytes:fs.statSync(file).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')};
  report.baseline=b;report.normalization='Exclude physical dropped-column ordinal gaps; expand only varchar-literal-array to text-array casts as pg_dump/restore does. No constraints removed.';
  report.status='PASS';
 }finally{await Promise.all([source,clone,restore].map(p=>p.end()));}
}
if(require.main===module)main().catch(e=>{report.status='BLOCKED';report.error=e.message;console.error(e.message);process.exitCode=1}).finally(()=>fs.writeFileSync(out,JSON.stringify(report,null,2)));
module.exports={normalize};
