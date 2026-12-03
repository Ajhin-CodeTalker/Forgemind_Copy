// No broad pattern is deletion evidence. Review exact signatures and references.
const { assertLocalDatabase } = require('./local-database-guard.cjs');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');
assertLocalDatabase();
const e = process.env;
const pool = new (require('pg').Pool)({ host: e.DB_HOST, port: e.DB_PORT, database: e.DB_NAME, user: e.DB_USER, password: e.DB_PASSWORD, connectionTimeoutMillis: 3000 });
const hash = rows => createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const qi = s => '"' + s.replaceAll('"', '""') + '"';
async function main() {
  const c = await pool.connect();
  try {
    await c.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
    await c.query('LOCK TABLE listings, owned_attire IN SHARE ROW EXCLUSIVE MODE');
    const listings = (await c.query('SELECT * FROM listings ORDER BY listing_id')).rows;
    const items = (await c.query('SELECT * FROM owned_attire ORDER BY attire_id')).rows;
    // These addresses are explicitly created/used by the audited verification scripts.
    const testOwners = (await c.query("SELECT user_id FROM users WHERE email IN ('tester-a@forgemind.test','tester-b@forgemind.test') OR email LIKE 'verify-chat-%@example.test'")).rows.map(r => r.user_id);
    const candidatesL = listings.filter(r => /^Test/i.test(r.item_title || '') || /Testing/i.test(r.item_description || '') || Number(r.price) === 999.99 || testOwners.includes(r.seller_user_id));
    const provenL = candidatesL.filter(r => r.item_title === 'Test Varchar Fix Item' && r.item_description === 'Testing awaiting_confirmation status' && Number(r.price) === 999.99 || testOwners.includes(r.seller_user_id));
    const linkedTestItems = provenL.filter(l => items.some(i => i.attire_id === l.item_id && i.notes === `Backfilled from listing: ${l.item_title} (${l.listing_id})`)).map(l => l.item_id);
    const candidatesI = items.filter(r => /^Test/i.test(r.original_input_text || '') || r.original_input_text === 'Null Other' || /Testing/i.test(r.notes || '') || Number(r.acquisition_cost) === 999.99 || testOwners.includes(r.user_id) || r.original_input_text == null || linkedTestItems.includes(r.attire_id));
    const provenI = candidatesI.filter(r => linkedTestItems.includes(r.attire_id) || testOwners.includes(r.user_id));
    const fks = (await c.query(`SELECT child.relname AS child, ca.attname AS column, parent.relname AS parent
      FROM pg_constraint k JOIN pg_class child ON child.oid=k.conrelid JOIN pg_class parent ON parent.oid=k.confrelid
      JOIN pg_attribute ca ON ca.attrelid=k.conrelid AND ca.attnum=k.conkey[1]
      WHERE k.contype='f' AND k.confrelid IN ('listings'::regclass,'owned_attire'::regclass)`)).rows;
    const testHistory = [];
    async function references(table, id, deletingListings = []) {
      const refs = [];
      for (const fk of fks.filter(f => f.parent === table)) {
        const rows = (await c.query(`SELECT * FROM ${qi(fk.child)} WHERE ${qi(fk.column)}=$1`, [id])).rows;
        if (table === 'owned_attire' && fk.child === 'inventory_item_history' && provenI.some(i => i.attire_id === id && testOwners.includes(i.user_id))) {
          testHistory.push(...rows); // History attached exclusively to proven test-account items.
          continue;
        }
        const remaining = fk.child === 'listings' ? rows.filter(r => !deletingListings.includes(r.listing_id)) : rows;
        if (remaining.length) refs.push(`${fk.child}.${fk.column}: ${remaining.length}`);
      }
      return refs;
    }
    const skipped = [];
    const deleteL = [];
    for (const row of provenL) {
      const refs = await references('listings', row.listing_id);
      if (refs.length) skipped.push({ table: 'listings', id: row.listing_id, reason: refs.join('; ') });
      else deleteL.push(row);
    }
    const deleteI = [];
    for (const row of provenI) {
      const refs = await references('owned_attire', row.attire_id, deleteL.map(l => l.listing_id));
      if (refs.length || row.reserved_trade_id || row.committed_to_project_id) skipped.push({ table: 'owned_attire', id: row.attire_id, reason: refs.join('; ') || 'reserved/committed' });
      else deleteI.push(row);
    }
    const remainL = listings.filter(r => !deleteL.includes(r));
    const remainI = items.filter(r => !deleteI.includes(r));
    function counts(rows, field) { return Object.entries(rows.reduce((a, r) => { a[r[field]] = (a[r[field]] || 0) + 1; return a; }, {})).sort().map(([id, count]) => ({ owner_id: id, count })); }
    const nonTest = { listings: counts(remainL.filter(r => !testOwners.includes(r.seller_user_id)), 'seller_user_id'), owned_attire: counts(remainI.filter(r => !testOwners.includes(r.user_id)), 'user_id') };
    const apply = process.argv.includes('--apply');
    let backup;
    if (apply) {
      backup = path.join(os.tmpdir(), `flow1-backup-${Date.now()}.json`);
      fs.writeFileSync(backup, JSON.stringify({ database: e.DB_NAME, captured_at: new Date().toISOString(), listings: candidatesL, owned_attire: candidatesI, inventory_item_history: testHistory }, null, 2), { flag: 'wx' });
      if (deleteL.length) await c.query('DELETE FROM listings WHERE listing_id=ANY($1::uuid[])', [deleteL.map(r => r.listing_id)]);
      if (deleteI.length) await c.query('DELETE FROM inventory_item_history WHERE item_id=ANY($1::uuid[])', [deleteI.map(r => r.attire_id)]);
      if (deleteI.length) await c.query('DELETE FROM owned_attire WHERE attire_id=ANY($1::uuid[])', [deleteI.map(r => r.attire_id)]);
      if (hash((await c.query('SELECT * FROM listings ORDER BY listing_id')).rows) !== hash(remainL) || hash((await c.query('SELECT * FROM owned_attire ORDER BY attire_id')).rows) !== hash(remainI)) throw Error('Unchanged-row verification failed; rolling back');
    }
    const ambiguous = [...candidatesL.filter(r => !provenL.includes(r)).map(r => ({ table: 'listings', id: r.listing_id })), ...candidatesI.filter(r => !provenI.includes(r)).map(r => ({ table: 'owned_attire', id: r.attire_id }))];
    const report = { mode: apply ? 'EXECUTED-AND-VERIFIED cleanup' : 'EXECUTED-AND-VERIFIED dry run', guard: { host: e.DB_HOST, NODE_ENV: e.NODE_ENV, database: e.DB_NAME }, backup, before: { listings: listings.length, owned_attire: items.length }, after: { listings: apply ? remainL.length : listings.length, owned_attire: apply ? remainI.length : items.length }, candidates: { listings: candidatesL.map(r => ({ id: r.listing_id, owner_id: r.seller_user_id, created_at: r.created_at })), owned_attire: candidatesI.map(r => ({ id: r.attire_id, owner_id: r.user_id, created_at: r.created_at })) }, deleted: apply ? { listings: deleteL.length, owned_attire: deleteI.length, inventory_item_history: testHistory.filter(r => deleteI.some(i => i.attire_id === r.item_id)).length } : null, eligible: { listings: deleteL.map(r => r.listing_id), owned_attire: deleteI.map(r => r.attire_id) }, skipped, ambiguous, nonTestRetainedOwnerCounts: nonTest, unchangedHashes: { listings: hash(remainL), owned_attire: hash(remainI) } };
    await c.query(apply ? 'COMMIT' : 'ROLLBACK');
    fs.writeFileSync(path.join(__dirname, '../docs', apply ? 'FLOW-1-cleanup-result.json' : 'FLOW-1-cleanup-dry-run.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ mode: report.mode, before: report.before, candidates: { listings: candidatesL.length, owned_attire: candidatesI.length }, eligible: { listings: deleteL.length, owned_attire: deleteI.length }, deleted: report.deleted, skipped: skipped.length, ambiguous: ambiguous.length, backup }));
  } catch (err) { await c.query('ROLLBACK'); throw err; } finally { c.release(); }
}
main().catch(err => { console.error(err.message); process.exitCode = 1; }).finally(() => pool.end());
