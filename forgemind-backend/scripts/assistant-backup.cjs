// Backup only. Does not migrate, restore or modify the database.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const env=require('dotenv').parse(fs.readFileSync('.env'));
if(env.NODE_ENV!=='development'||!['127.0.0.1','localhost'].includes(env.DB_HOST)||env.DB_NAME!=='forgemind_dev')throw Error('Unexpected backup target; no action taken.');
const bin='C:/Program Files/PostgreSQL/18/bin';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'forgemind-assistant-backup-'));
const file=path.join(dir,'before-assistant.dump');
try{
 execFileSync(path.join(bin,'pg_dump.exe'),['-w','-h',env.DB_HOST,'-p',env.DB_PORT||'5432','-U',env.DB_USER,'-d',env.DB_NAME,'--format=custom','--file='+file],{env:{...process.env,PGPASSWORD:env.DB_PASSWORD,PGOPTIONS:'-c default_transaction_read_only=on'},stdio:['ignore','pipe','pipe']});
 const entries=execFileSync(path.join(bin,'pg_restore.exe'),['--list',file],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
 if(!fs.statSync(file).size||!entries.includes('TABLE'))throw Error('Archive check failed');
 const evidence={status:'RAN',file,bytes:fs.statSync(file).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),archiveListingChecked:true,restore:'NOT RUN',migration:'NOT RUN'};
 fs.writeFileSync('../docs/reports/floating-assistant-backup.json',JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence));
}catch{console.error('Backup failed. Credentials and raw tool output withheld. Migration NOT RUN.');process.exitCode=1;}
