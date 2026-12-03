const { assertLocalDatabase } = require('./local-database-guard.cjs');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
assertLocalDatabase();
const result = JSON.parse(fs.readFileSync(path.join(__dirname, '../docs/FLOW-1-cleanup-result.json')));
const e = process.env;
const pool = new (require('pg').Pool)({ host: e.DB_HOST, port: e.DB_PORT, database: e.DB_NAME, user: e.DB_USER, password: e.DB_PASSWORD, connectionTimeoutMillis: 3000 });
(async () => {
  for (const [table, key] of [['listings', 'listing_id'], ['owned_attire', 'attire_id']]) {
    const rows = (await pool.query(`SELECT * FROM ${table} ORDER BY ${key}`)).rows;
    const digest = createHash('sha256').update(JSON.stringify(rows)).digest('hex');
    if (digest !== result.unchangedHashes[table] || rows.length !== result.after[table]) throw Error(`${table}: retained data changed`);
    console.log(`${table}: ${rows.length} rows; retained rows unchanged`);
  }
  console.log('Known offer-linked test listings remain intentionally; see TEST-DATA-CLEANUP.md.');
})().catch(err => { console.error(err.message); process.exitCode = 1; }).finally(() => pool.end());
