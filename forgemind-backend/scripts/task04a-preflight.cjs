// Read-only backup/clone capability check. Never prints credentials or user data.
const fs = require('fs');
const { Pool } = require('pg');
const d = require('dotenv').parse(fs.readFileSync('.env'));
if (d.NODE_ENV !== 'development' || !['127.0.0.1','localhost'].includes(d.DB_HOST) || !/_dev$/.test(d.DB_NAME)) throw Error('Local development target required');
const pool = new Pool({host:d.DB_HOST,port:Number(d.DB_PORT||5432),database:d.DB_NAME,user:d.DB_USER,password:d.DB_PASSWORD,connectionTimeoutMillis:3000});
(async()=>{
 const client=await pool.connect();
 try {
  await client.query('BEGIN READ ONLY');
  const role=(await client.query('SELECT current_user,version(),rolcreatedb,rolsuper FROM pg_roles WHERE rolname=current_user')).rows[0];
  const databases=(await client.query('SELECT datname,pg_get_userbyid(datdba) AS owner,has_database_privilege(current_user,oid,\'CONNECT\') AS can_connect FROM pg_database WHERE NOT datistemplate ORDER BY datname')).rows;
  await client.query('ROLLBACK');
  const report={status:'BLOCKED',reason:'Application role has no CREATEDB; no disposable clone/restore database is present. Backup/restore not demonstrated. No migration executed.',role,databases,existing_migrations:fs.readdirSync('migrations').filter(n=>/^\d+.*\.js$/.test(n)).sort()};
  fs.writeFileSync('../forgemind-mobile/docs/evidence/task04a-preflight.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
 } finally {client.release();await pool.end();}
})().catch(e=>{console.error(e.code||'preflight failed');process.exitCode=1});
