import localDatabaseGuard from '../scripts/local-database-guard.cjs';
localDatabaseGuard.assertLocalDatabase();
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import express from 'express';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { pool } from '../src/db.ts';
import { createLearningRouter } from '../src/learning/router.ts';
import { createPostgresCorrections } from '../src/learning/postgresCorrections.ts';

// Exercise the production HTTP router and PostgreSQL store with a local test
// identity provider. No session is created or credential changed.
const store = createPostgresCorrections();
const app = express();
const server = createServer(app);
let owner: string | undefined;
let insertedId: string | undefined;
try {
  const migration = await pool.query("SELECT name FROM pgmigrations WHERE name = '029_outfit_corrections'");
  assert.equal(migration.rowCount, 1);
  console.log('PASS migration 029 ledger entry exists');
  const users = await pool.query('SELECT user_id FROM users ORDER BY user_id LIMIT 1');
  assert.equal(users.rowCount, 1, 'An existing test owner is required');
  owner = users.rows[0].user_id;
  const sent = { schema_version: 1, project_id: `migration029_${randomUUID()}`, reference_id: randomUUID(),
    predicted: { version: 2, pieces: { top: { on: true, color: '#123456', source: 'suggestion' } } },
    corrected: { version: 2, pieces: { top: { on: true, color: '#ABCDEF', source: 'suggestion' } } },
    confidence: 'low', confirmed: true, consent: true, consent_version: 'labels-only-v1' };
  app.use(express.json());
  app.use('/api/outfit', createLearningRouter({
    requireUser: async () => ({ user_id: owner! }),
    store: { ...store, async insert(record) { insertedId = record.id; await store.insert(record); } },
  }));
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const address = server.address(); assert.ok(address && typeof address === 'object');
  const base = `http://127.0.0.1:${address.port}/api/outfit/corrections`;
  const response = await fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sent) });
  assert.equal(response.status, 201);
  const created = await response.json(); assert.equal(created.id, insertedId);
  console.log('PASS correction saved through production router and PostgreSQL store');
  const result = await pool.query('SELECT user_id, created_at, expires_at, data FROM outfit_corrections WHERE id = $1', [insertedId]);
  assert.equal(result.rowCount, 1);
  assert.deepEqual(result.rows[0].data, sent);
  assert.equal(result.rows[0].user_id, owner);
  assert.equal(result.rows[0].created_at.toISOString(), created.created_at);
  assert.equal(result.rows[0].expires_at.toISOString(), created.expires_at);
  assert.equal(result.rows[0].expires_at - result.rows[0].created_at, 90 * 86400000);
  console.log('PASS all stored input fields match sent fields; owner and timestamps match');
  const removed = await fetch(`${base}/${insertedId}`, { method: 'DELETE' });
  assert.equal(removed.status, 200); assert.deepEqual(await removed.json(), { deleted: 1 });
  assert.equal((await pool.query('SELECT id FROM outfit_corrections WHERE id = $1', [insertedId])).rowCount, 0);
  insertedId = undefined;
  console.log('PASS test row deleted through production router; absence verified');
} catch (error) {
  console.error('FAIL correction verification', { code: (error as { code?: string }).code ?? 'VERIFICATION_FAILED' });
  process.exitCode = 1;
} finally {
  if (insertedId && owner) {
    try {
      await store.remove(owner, insertedId);
      assert.equal((await pool.query('SELECT id FROM outfit_corrections WHERE id = $1', [insertedId])).rowCount, 0);
      console.log('PASS failure cleanup: test row absent');
    } catch { console.error('FAIL test-row cleanup'); process.exitCode = 1; }
  }
  server.closeAllConnections(); server.close(); await pool.end();
}
