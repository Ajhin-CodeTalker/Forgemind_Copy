// Test-only real PostgreSQL / production-auth HTTP server. All writes are in
// pg_temp behind one outer ROLLBACK. No public account or permission changes.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{createRequire}=require('module');
const backend=path.resolve('../forgemind-backend'),br=createRequire(path.join(backend,'package.json'));
br('dotenv').config({path:path.join(backend,'.env'),quiet:true});
const {load,mock}=require('./load-production.cjs');
const {config}=load(path.join(backend,'src/config.ts'));
const out=path.resolve('../docs/evidence/c1a-2026-11-14');
async function fingerprints(c){const result={};const tables=(await c.query("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename")).rows;for(const {tablename}of tables){const rows=(await c.query('SELECT to_jsonb(t)::text AS row FROM public."'+tablename.replaceAll('"','""')+'" t ORDER BY to_jsonb(t)::text')).rows;result[tablename]=crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');}return result;}
(async()=>{
 if(config.nodeEnv!=='development'||!['127.0.0.1','localhost','::1'].includes(config.db.host)||!config.db.database.endsWith('_dev'))throw Error('local_dev_required');
 const pool=new (br('pg').Pool)({...config.db,ssl:false}),client=await pool.connect();let server,closing=false;const before=await fingerprints(client);
 await client.query('BEGIN');
 for(const table of ['users','sessions','marketplace_user_status','projects','planning_plans','planning_ledger','project_tombstones']){
  await client.query('CREATE TEMP TABLE "'+table+'" (LIKE public."'+table+'" INCLUDING DEFAULTS INCLUDING CONSTRAINTS) ON COMMIT DROP');
 }
 // The production repository uses row locking; temporary tables still exercise
 // PostgreSQL BIGINT/JSONB and real versioned writes, without public triggers.
 const owner=crypto.randomUUID(),other=crypto.randomUUID();const password=crypto.randomBytes(24).toString('base64url');
 const {hashPassword}=load(path.join(backend,'src/auth/crypto.ts'));const hash=await hashPassword(password);
 await client.query("INSERT INTO users(user_id,email,display_name,password_hash,is_cosplayer,is_organizer,data_consent_given,base_body_selection) VALUES($1,'c1a-owner@example.test','C1-A synthetic owner',$2,true,false,true,'female'),($3,'c1a-other@example.test','C1-A synthetic other',$2,true,false,true,'female')",[owner,hash,other]);
 let queue=Promise.resolve();const serial=fn=>{const job=queue.then(fn);queue=job.catch(()=>{});return job};
 const query=(sql,args)=>serial(async()=>(await client.query(sql,args)).rows);
 const transaction=fn=>serial(async()=>{await client.query('SAVEPOINT operation');try{const value=await fn(client);await client.query('RELEASE SAVEPOINT operation');return value;}catch(e){await client.query('ROLLBACK TO SAVEPOINT operation');await client.query('RELEASE SAVEPOINT operation');throw e;}});
 mock(path.join(backend,'src/db.ts'),{query,withTransaction:transaction,pool});
 const express=br('express'),app=express();app.use(express.json());
 app.use('/auth',load(path.join(backend,'src/auth/router.ts')).authRouter);
 const {createPlanningRouter}=load(path.join(backend,'src/planning/router.ts'));
 const {createPlanningRepository}=load(path.join(backend,'src/planning/repository.ts'));
 app.use('/planning',createPlanningRouter({store:createPlanningRepository(transaction)}));
 app.get('/health',(_req,res)=>res.json({status:'ok',db:'ok',aiProvider:'unknown'}));
 // Test diagnostics expose only safe counts/totals, never tokens/hashes/passwords.
 app.get('/c1a-proof',async(_req,res)=>{const rows=await query('SELECT after_state,version FROM planning_ledger ORDER BY version');res.json({plans:(await query('SELECT count(*)::int AS n FROM planning_plans'))[0].n,versions:rows.map(r=>Number(r.version)),totals:rows.map(r=>({budget:r.after_state.budget_total,spent:Object.values(r.after_state.slots).reduce((n,s)=>n+s.spent,0)}))});});
 app.use((_req,res)=>res.status(503).json({error:'isolated_nonplanning_service'}));
 app.use((err,_req,res,_next)=>{console.error('Test HTTP error',err.code??err.message);res.status(500).json({error:'test_server_error'});});
 server=app.listen(0,'127.0.0.1',async()=>{
  const base='http://127.0.0.1:'+server.address().port;
  // Real /auth/login bcrypt + SQL session issuance. Synthetic credentials stay
  // in memory; IPC transfers the grant without printing or writing it to disk.
  const login=await fetch(base+'/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'c1a-owner@example.test',password})});
  const grant=await login.json();if(login.status!==200||!grant.session_token)throw Error('synthetic_login_failed');
  process.send?.({base,user:grant.user,token:grant.session_token});
  fs.writeFileSync(path.join(out,'authenticated-server.json'),JSON.stringify({base,temporary_tables:true,real_auth_login_status:login.status,public_tables_before:before},null,2));
  console.log('C1A_READY '+base);
 });
 const close=async()=>{if(closing)return;closing=true;if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}await queue;const proof=(await client.query('SELECT after_state,version FROM planning_ledger ORDER BY version')).rows;await client.query('ROLLBACK');const after=await fingerprints(client);fs.writeFileSync(path.join(out,'database-preservation.json'),JSON.stringify({outer_rollback:true,public_tables_checked:Object.keys(before).length,unchanged:Object.keys(before).every(t=>before[t]===after[t]),changed:Object.keys(before).filter(t=>before[t]!==after[t]),synthetic_ledger:proof.map(r=>({version:Number(r.version),budget:r.after_state.budget_total,spent:Object.values(r.after_state.slots).reduce((n,s)=>n+s.spent,0)}))},null,2));client.release();await pool.end();process.exit(0);};
 process.on('SIGINT',close);process.on('SIGTERM',close);process.stdin.on('data',data=>{if(data.toString().includes('stop'))void close()});
})().catch(e=>{console.error('C1-A test server failed:',e.code??e.message,e.table??'',e.column??'');process.exit(1)});
