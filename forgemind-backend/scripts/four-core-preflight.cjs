// Read-only, sanitized preflight: prints no credentials, user data or image content.
const {Pool}=require('pg');require('dotenv').config({quiet:true});
(async()=>{
 const e=process.env;
 if(e.NODE_ENV!=='development'||!['localhost','127.0.0.1','::1'].includes(e.DB_HOST)||!/_dev$/.test(e.DB_NAME))throw Error('local_development_target_required');
 const pool=new Pool({host:e.DB_HOST,port:Number(e.DB_PORT||5432),database:e.DB_NAME,user:e.DB_USER,password:e.DB_PASSWORD,connectionTimeoutMillis:3000,options:'-c default_transaction_read_only=on'});
 try{console.log(JSON.stringify({local_development_verified:true,database:e.DB_NAME,gemini_key_configured:!!e.FORGEMIND_VLM_API_KEY,gemini_enabled:e.FORGEMIND_VLM_ENABLED==='true',
  schema:(await pool.query("SELECT to_regclass('public.project_briefs') IS NOT NULL AS connected_projects,to_regclass('public.materials_catalog') IS NOT NULL AS materials_catalog")).rows[0],
  migrations:(await pool.query('SELECT name FROM pgmigrations ORDER BY id')).rows.map(r=>r.name),
  catalog:(await pool.query('SELECT (SELECT count(*)::int FROM materials_catalog_reviewers) AS reviewers,(SELECT count(*)::int FROM materials_catalog WHERE status=\'draft\') AS drafts,(SELECT count(*)::int FROM materials_catalog WHERE status=\'approved\') AS approved')).rows[0],
  conflicts:(await pool.query(`SELECT (SELECT count(*)::int FROM projects p JOIN variants v USING(variant_id) WHERE p.character_id<>v.character_id) AS characters,(SELECT count(*)::int FROM planning_plans b JOIN projects p USING(project_id) WHERE b.owner_user_id<>p.user_id) AS owners,(SELECT count(*)::int FROM (SELECT project_id FROM planning_plans WHERE project_id IS NOT NULL GROUP BY project_id HAVING count(*)>1) q) AS budgets`)).rows[0]},null,2));}finally{await pool.end();}
})().catch(e=>{console.error(/^[a-z_]+$/.test(e.message)?e.message:'preflight_failed');process.exitCode=1;});
