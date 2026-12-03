const { assertLocalDatabase } = require('./local-database-guard.cjs');
/** Track only IDs returned by this run, never delete by name or owner. */
function inventoryVerificationScope(pool, makeCleanupPool) {
  assertLocalDatabase();
  const items = new Set(), listings = new Set();
  const originalQuery = pool.query.bind(pool);
  const originalFetch = globalThis.fetch;
  const remember = row => {
    if (row?.attire_id) items.add(row.attire_id);
    if (row?.listing_id) listings.add(row.listing_id);
  };
  pool.query = async (sql, params) => {
    if (typeof sql !== 'string') return originalQuery(sql, params);
    const insert = /^\s*INSERT\s+INTO\s+(owned_attire|listings)\b/i.test(sql);
    const result = await originalQuery(insert && !/\bRETURNING\b/i.test(sql) ? sql.replace(/;\s*$/, '') + ' RETURNING *' : sql, params);
    if (insert) result.rows.forEach(remember);
    return result;
  };
  globalThis.fetch = async (url, init) => {
    const target = new URL(String(url));
    if (!['localhost', '127.0.0.1'].includes(target.hostname)) throw Error('Verification requires a local service.');
    let before = [];
    let clientIds = [];
    if (init?.method === 'POST' && target.pathname === '/inventory/import') {
      clientIds = JSON.parse(init.body).items.map(i => i.client_id);
      before = (await originalQuery('SELECT attire_id FROM owned_attire WHERE client_id=ANY($1::text[])', [clientIds])).rows.map(r => r.attire_id);
    }
    const response = await originalFetch(url, init);
    if (init?.method === 'POST' && target.pathname === '/inventory' && response.ok) remember(await response.clone().json());
    if (clientIds.length && response.ok) {
      (await originalQuery('SELECT attire_id FROM owned_attire WHERE client_id=ANY($1::text[])', [clientIds])).rows.filter(r => !before.includes(r.attire_id)).forEach(remember);
    }
    return response;
  };
  return async () => {
    globalThis.fetch = originalFetch;
    pool.query = originalQuery;
    // Some legacy scripts end their pool themselves. Cleanup uses a fresh guarded pool.
    const e = process.env;
    const cleanupPool = makeCleanupPool ? makeCleanupPool() : new (require('pg').Pool)({ host: e.DB_HOST, port: e.DB_PORT, database: e.DB_NAME, user: e.DB_USER, password: e.DB_PASSWORD, connectionTimeoutMillis: 3000 });
    const client = await cleanupPool.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM listings WHERE listing_id=ANY($1::uuid[])', [[...listings]]);
      await client.query('DELETE FROM inventory_item_history WHERE item_id=ANY($1::uuid[])', [[...items]]);
      await client.query('DELETE FROM owned_attire WHERE attire_id=ANY($1::uuid[])', [[...items]]);
      await client.query('COMMIT');
    } catch (err) { await client.query('ROLLBACK'); throw err; }
    finally { client.release(); await cleanupPool.end(); }
  };
}
module.exports = { inventoryVerificationScope };
