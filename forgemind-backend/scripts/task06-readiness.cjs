// Read-only preflight. No migration runner, schema changes, backup creation or restore.
const fs = require('fs'), crypto = require('crypto'), { Pool } = require('pg');
const report = { status: 'BLOCKED', migration_applied_by_this_script: false, sql: {}, database: null, backup: null };
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
for (const direction of ['up', 'down']) report.sql[direction] = hash(fs.readFileSync(`migrations/sql/031_connected_projects.${direction}.sql`));
const expected = { up: '0ec8672898f002e68fd379cdd9b26382179865862d3f404dfd6667e24bafee37', down: 'af58a9f527af42caa0da9a3cb91fe6cdbeef7bc60cacd723bd74781c131f8aed' };
report.sql_matches_task04a = JSON.stringify(report.sql) === JSON.stringify(expected);
try {
  const proof = JSON.parse(fs.readFileSync('../forgemind-mobile/docs/evidence/task04a-backup-proof.json', 'utf8'));
  const bytes = fs.readFileSync(proof.backup.file);
  report.backup = { verified: hash(bytes) === proof.backup.sha256, bytes: bytes.length, restore_test: 'Historical Task 04A; not rerun' };
} catch { report.backup = { verified: false, reason: 'Prior archive inaccessible or missing; no fresh restore verified' }; }
(async () => {
  let pool, client;
  try {
    const d = require('dotenv').parse(fs.readFileSync('.env'));
    if (d.NODE_ENV !== 'development' || !['127.0.0.1', 'localhost'].includes(d.DB_HOST) || !/_dev$/.test(d.DB_NAME)) throw Error('unsafe_target');
    pool = new Pool({ host: d.DB_HOST, port: Number(d.DB_PORT || 5432), database: d.DB_NAME, user: d.DB_USER, password: d.DB_PASSWORD,
      connectionTimeoutMillis: 3000, options: '-c default_transaction_read_only=on -c statement_timeout=5000' });
    client = await pool.connect(); await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const exists = (await client.query("SELECT to_regclass('public.project_briefs') IS NOT NULL AS connected_tables_present")).rows[0];
    const counts = (await client.query('SELECT (SELECT count(*)::int FROM projects) AS projects,(SELECT count(*)::int FROM tasks) AS tasks,(SELECT count(*)::int FROM planning_plans) AS plans')).rows[0];
    const conflicts = (await client.query(`SELECT
      (SELECT count(*)::int FROM (SELECT project_id FROM planning_plans WHERE project_id IS NOT NULL GROUP BY project_id HAVING count(*)>1) d) AS duplicate_budget_links,
      (SELECT count(*)::int FROM planning_plans b JOIN projects p USING(project_id) WHERE b.owner_user_id<>p.user_id) AS foreign_budget_links,
      (SELECT count(*)::int FROM projects p JOIN variants v USING(variant_id) WHERE p.character_id<>v.character_id) AS mismatched_catalog_pairs,
      (SELECT count(*)::int FROM (SELECT p.owner_user_id,l.after_state->'resources'->>'local_project_id' AS alias FROM planning_plans p JOIN planning_ledger l ON l.plan_id=p.id AND l.version=1 WHERE l.after_state->'resources'->>'local_project_id' IS NOT NULL GROUP BY p.owner_user_id,l.after_state->'resources'->>'local_project_id' HAVING count(*)>1) a) AS ambiguous_local_correlations`)).rows[0];
    const migrations = (await client.query('SELECT count(*)::int AS applied FROM pgmigrations')).rows[0];
    report.database = { ...exists, ...counts, ...migrations, conflicts };
    await client.query('ROLLBACK');
    report.status = report.sql_matches_task04a && report.backup.verified && Object.values(conflicts).every(x => x === 0) ? 'REVIEW_REQUIRED' : 'BLOCKED';
  } catch (e) { report.database = { status: 'BLOCKED', code: /^[A-Z0-9_]+$/.test(e.code || '') ? e.code : 'preflight_unavailable' }; }
  finally {
    if (client) { await client.query('ROLLBACK').catch(() => {}); client.release(); }
    if (pool) await pool.end();
    fs.writeFileSync('../forgemind-mobile/docs/evidence/task06-readiness.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  }
})();
