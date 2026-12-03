const fs = require('fs');
const { Pool } = require('pg');
const d = require('dotenv').parse(fs.readFileSync('.env'));
if(d.NODE_ENV !== 'development' || d.DB_HOST !== '127.0.0.1' || d.DB_NAME !== 'forgemind_dev') throw Error('Local development only');
const pool = new Pool({host:d.DB_HOST,database:d.DB_NAME,user:d.DB_USER,password:d.DB_PASSWORD});
(async()=>{
 const result = await pool.query(`SELECT p.id,p.project_id,p.budget_total,p.contingency,l.version,l.kind,l.reason,l.after_state->'slots' AS slots
 FROM planning_plans p JOIN users u ON u.user_id=p.owner_user_id JOIN planning_ledger l ON l.plan_id=p.id
 WHERE u.email=$1 ORDER BY l.version`, ['task03-1794221000793@forgemind.test']);
 fs.writeFileSync('../forgemind-mobile/docs/evidence/task03-postgres-budget.json',JSON.stringify(result.rows,null,2));
 const projects=await pool.query('SELECT count(*)::int AS count FROM projects WHERE user_id=(SELECT user_id FROM users WHERE email=$1)', ['task03-1794221000793@forgemind.test']);
 const categories=await pool.query('SELECT category_name,is_active FROM permitted_categories ORDER BY category_name');
 fs.writeFileSync('../forgemind-mobile/docs/evidence/task03-db-boundaries.json',JSON.stringify({backend_project_count:projects.rows[0].count,categories:categories.rows},null,2));
 console.log(JSON.stringify(result.rows.map(r=>({id:r.id,version:r.version,kind:r.kind,reason:r.reason,total:r.budget_total}))));
 await pool.end();
})().catch(e=>{console.error(e.code || 'database check failed');process.exitCode=1});
