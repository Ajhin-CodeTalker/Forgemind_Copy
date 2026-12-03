const assert = require('node:assert/strict');
const { inventoryVerificationScope } = require('../scripts/inventory-verification-scope.cjs');
// Pure fake pools and transport: no database connection or service.
async function run(failCleanup) {
  const statements = [];
  const client = { query: async (sql, params) => {
    statements.push({ sql, params });
    if (failCleanup && sql.startsWith('DELETE FROM listings')) throw Error('simulated cleanup failure');
    return { rows: [] };
  }, release() {} };
  const pool = { query: async sql => ({ rows: sql.includes('listings') ? [{ listing_id: 'listing-created' }] : [{ attire_id: 'item-created' }] }) };
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ attire_id: 'http-created' }), { headers: { 'Content-Type': 'application/json' } });
  const fakeFetch = globalThis.fetch;
  const cleanup = inventoryVerificationScope(pool, () => ({ connect: async () => client, end: async () => {} }));
  try {
    // The caller fails after creating rows. Finally must still clean all returned IDs.
    try {
      await pool.query('INSERT INTO listings DEFAULT VALUES');
      await pool.query('INSERT INTO owned_attire DEFAULT VALUES RETURNING attire_id');
      await fetch('http://localhost:3000/inventory', { method: 'POST' });
      throw Error('simulated assertion failure');
    } finally { await cleanup(); }
  } catch (err) { assert.match(err.message, failCleanup ? /cleanup failure/ : /assertion failure/); }
  assert.equal(globalThis.fetch, fakeFetch);
  globalThis.fetch = savedFetch;
  assert.equal(statements[0].sql, 'BEGIN');
  assert.deepEqual(statements[1].params, [['listing-created']]);
  if (failCleanup) assert.equal(statements.at(-1).sql, 'ROLLBACK');
  else {
    assert.deepEqual(statements.find(s => s.sql.startsWith('DELETE FROM owned_attire')).params, [['item-created', 'http-created']]);
    assert.equal(statements.at(-1).sql, 'COMMIT');
  }
}
(async () => { await run(false); await run(true); console.log('2 cleanup scenarios passed (assertion failure and cleanup rollback; fake pools only)'); })().catch(err => { console.error(err); process.exitCode = 1; });
