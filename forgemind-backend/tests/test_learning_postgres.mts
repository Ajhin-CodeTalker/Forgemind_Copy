import localDatabaseGuard from '../scripts/local-database-guard.cjs';
localDatabaseGuard.assertLocalDatabase();
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pool, type query } from '../src/db.ts';
import { createPostgresCorrections } from '../src/learning/postgresCorrections.ts';
import { newCorrection } from '../src/learning/corrections.ts';
const require = createRequire(import.meta.url);
const migration = require('../migrations/029_outfit_corrections.js');
const client = await pool.connect();
try {
  await client.query('BEGIN');
  // Session-local shadow tables: no writes to real users or correction records.
  await client.query('CREATE TEMP TABLE users (user_id UUID PRIMARY KEY) ON COMMIT DROP');
  let sql = '';
  migration.up({ sql(value: string) { sql = value; } });
  await client.query(sql.replace('CREATE TABLE outfit_corrections', 'CREATE TEMP TABLE outfit_corrections'));
  const a = '11111111-1111-4111-8111-111111111111', b = '22222222-2222-4222-8222-222222222222';
  await client.query('INSERT INTO users (user_id) VALUES ($1), ($2)', [a, b]);
  const store = createPostgresCorrections((async (text, params) => (await client.query(text, params)).rows) as typeof query);
  const clock = new Date('2026-11-05T00:00:00Z');
  const input = { schema_version: 1, project_id: 'test-brief', reference_id: a, predicted: { version: 2, pieces: {} },
    corrected: { version: 2, pieces: {} }, confidence: 'unknown', confirmed: true, consent: true, consent_version: 'labels-only-v1' };
  const row = newCorrection(a, input as any, clock);
  await store.insert(row);
  assert.deepEqual(await store.list(a, clock.toISOString()), [row]);
  assert.deepEqual(await store.list(b, clock.toISOString()), []);
  assert.equal(await store.remove(b, row.id), 0);
  assert.deepEqual(await store.list(a, row.expires_at), []);
  assert.equal(await store.purgeExpired(row.expires_at), 1);
  await store.insert(newCorrection(a, input as any, clock));
  await store.insert(newCorrection(b, input as any, clock));
  assert.equal(await store.remove(a), 1);
  assert.equal((await store.list(b, clock.toISOString())).length, 1);
  await client.query('DELETE FROM users WHERE user_id = $1', [b]);
  assert.deepEqual(await store.list(b, clock.toISOString()), []);
  console.log('PASS migration SQL, PostgreSQL JSON/date round-trip, owner isolation, expiry, deletion and user cascade in rollback-only temporary tables');
} finally {
  await client.query('ROLLBACK'); client.release(); await pool.end();
}
