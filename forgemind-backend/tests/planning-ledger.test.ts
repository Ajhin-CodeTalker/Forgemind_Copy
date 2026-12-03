import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import express from 'express';
import { Pool } from 'pg';
import { config as appConfig } from '../src/config';
import { buildProjectState, money, recordSpend, editPlannedCost, proposeRebalance, applyRaiseTotal, acceptOverspend, validateState } from '../src/planning/engine';
import { createPlanningRepository, PlanningError, type Transaction } from '../src/planning/repository';
import { createPlanningRouter } from '../src/planning/router';
import type { requireSession } from '../src/auth/session';

const migration = require('../migrations/030_planning_ledger.js');
const a = '11111111-1111-4111-8111-111111111111', b = '22222222-2222-4222-8222-222222222222';
const project = '33333333-3333-4333-8333-333333333333';
const initial = () => buildProjectState(money(300000), { skill: 'beginner', deadline: null, owned: [] }, [], { top: 60000 });
let passed = 0;
async function test(name: string, fn: () => Promise<void>) { await fn(); passed++; console.log(`PASS ${name}`); }
async function main() {
  // Refuse any connection or migration SQL against an unconfirmed development target.
  if (!['127.0.0.1', 'localhost', '::1'].includes(appConfig.db.host) || appConfig.nodeEnv !== 'development' || !/(?:_dev|_test)$/.test(appConfig.db.database)) {
    throw new Error('UNVERIFIED: local development/test database not confirmed');
  }
  const pool = new Pool({ ...appConfig.db, ssl: false, connectionTimeoutMillis: 3000 });
  const client = await pool.connect();
  let server: ReturnType<typeof createServer> | undefined;
  try {
    console.log(`LOCAL DEVELOPMENT ONLY: ${appConfig.db.host}/${appConfig.db.database}; temporary tables; outer ROLLBACK`);
    await client.query('BEGIN');
    await client.query('CREATE TEMP TABLE users (user_id UUID PRIMARY KEY) ON COMMIT DROP');
    await client.query('CREATE TEMP TABLE projects (project_id UUID PRIMARY KEY, user_id UUID NOT NULL) ON COMMIT DROP');
    await client.query('INSERT INTO users VALUES ($1),($2)', [a, b]);
    await client.query('INSERT INTO projects VALUES ($1,$2)', [project, a]);
    let up = '', down = '';
    migration.up({ sql(s: string) { up = s; } }); migration.down({ sql(s: string) { down = s; } });
    // Every new table and index resolves in pg_temp; real tables are untouched.
    await client.query(up.replace(/CREATE TABLE /g, 'CREATE TEMP TABLE '));
    await test('migration down reverses only new tables and up recreates them', async () => {
      await client.query(down.replace(/DROP TABLE IF EXISTS /g, 'DROP TABLE IF EXISTS pg_temp.'));
      assert.equal((await client.query("SELECT to_regclass('pg_temp.planning_plans') AS name")).rows[0].name, null);
      await client.query(up.replace(/CREATE TABLE /g, 'CREATE TEMP TABLE '));
    });
    // Queue test transactions on the single rollback-only client; each error rolls back its savepoint.
    let queue: Promise<unknown> = Promise.resolve();
    const transaction: Transaction = fn => {
      const run = queue.then(async () => {
        await client.query('SAVEPOINT operation');
        try { const value = await fn(client); await client.query('RELEASE SAVEPOINT operation'); return value; }
        catch (error) { await client.query('ROLLBACK TO SAVEPOINT operation'); await client.query('RELEASE SAVEPOINT operation'); throw error; }
      });
      queue = run.catch(() => undefined); return run;
    };
    const store = createPlanningRepository(transaction);
    let current = await store.create(a, initial(), project, 'Test create'); const id = current.plan.id;
    await test('create stores validated JSON snapshot and BIGINT summaries', async () => {
      assert.equal(current.version, 1); assert.equal(current.history[0].before_state, null);
      assert.equal(current.plan.project_id, project); assert.equal(current.state.slots.wig.cap, 50000);
      const row = (await client.query('SELECT budget_total,pg_typeof(budget_total)::text AS type FROM planning_plans WHERE id=$1', [id])).rows[0];
      assert.equal(row.type, 'bigint'); assert.equal(row.budget_total, '300000'); validateState(current.state);
    });
    await test('project linking checks owner and writes nothing on failure', async () => {
      await assert.rejects(store.create(b, initial(), project, 'wrong owner'), (e: any) => e.status === 404);
      assert.equal((await client.query('SELECT count(*) FROM planning_plans')).rows[0].count, '1');
    });
    await test('spend detects wig 650 against 500 and proposal is read only', async () => {
      current = await store.append(a, id, 1, 'spend', 'Bought wig', s => recordSpend(s, 'wig', 65000, true));
      assert.equal(current.state.slots.wig.status, 'over'); assert.equal(current.version, 2);
      assert.ok(proposeRebalance(current.state).possible);
      assert.equal((await store.get(a, id)).history.length, 2);
    });
    await test('rebalance preserves bought/locked slots; undo restores state and retains history', async () => {
      const before = structuredClone(current.state);
      current = await store.append(a, id, 2, 'rebalance_accept', 'Rebalance', s => proposeRebalance(s).options[0].state!);
      assert.deepEqual(current.state.slots.wig, before.slots.wig); assert.deepEqual(current.state.slots.top, before.slots.top);
      validateState(current.state);
      current = await store.undo(a, id, 3, 3, 'Undo rebalance');
      assert.deepEqual(current.state, { ...before, ledger_version: 4 });
      assert.equal(current.history.length, 4); assert.equal(current.history[2].kind, 'rebalance_accept');
    });
    await test('raise total exact and accepted overspend persisted', async () => {
      current = await store.append(a, id, 4, 'raise_total', 'Raise', applyRaiseTotal);
      assert.equal(current.state.budget_total, 315000); validateState(current.state);
      current = await store.append(a, id, 5, 'accept_overspend', 'Accept', s => acceptOverspend(s, 'wig'));
      assert.equal((await store.get(a, id)).state.slots.wig.accepted_overspend, true);
    });
    await test('plan edit and undo of spend restore prior business state', async () => {
      current = await store.append(a, id, 6, 'plan_edit', 'Planned top', s => editPlannedCost(s, 'top', 70000));
      current = await store.undo(a, id, 7, 2, 'Undo original spend');
      assert.deepEqual(current.state, { ...initial(), ledger_version: 8 }); assert.equal(current.history.length, 8);
    });
    await test('concurrent callers using same version yield one success and one conflict', async () => {
      const results = await Promise.allSettled([1, 2].map(n => store.append(a, id, 8, 'spend', 'Race', s => recordSpend(s, 'wig', n))));
      assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
      const rejected = results.find(r => r.status === 'rejected') as PromiseRejectedResult;
      assert.equal(rejected.reason.code, 'version_conflict');
      current = await store.get(a, id); assert.equal(current.history.length, 9);
    });
    await test('owner isolation on repository reads mutations undo and delete', async () => {
      for (const action of [() => store.get(b, id), () => store.append(b, id, 9, 'spend', 'Attack', s => recordSpend(s, 'wig', 1)), () => store.undo(b, id, 9, 2, 'Attack'), () => store.remove(b, id, 9, true)]) {
        await assert.rejects(action(), (e: any) => e.status === 404);
      }
      assert.equal((await store.get(a, id)).version, 9);
    });
    await test('invalid compute rolls back; create undo and stale delete refused', async () => {
      await assert.rejects(store.append(a, id, 9, 'spend', 'Invalid', s => ({ ...s, budget_total: 1 })));
      await assert.rejects(store.undo(a, id, 9, 1, 'Invalid'), (e: any) => e.code === 'cannot_undo_create');
      await assert.rejects(store.remove(a, id, 8, true), (e: any) => e.status === 409);
      await assert.rejects(store.remove(a, id, 9, false), (e: any) => e.status === 400);
      assert.equal((await store.get(a, id)).version, 9);
    });
    await test('database constraint failure rolls back append with no ledger changes', async () => {
      await assert.rejects(store.append(a, id, 9, 'invalid_kind' as any, 'Constraint failure', s => recordSpend(s, 'wig', 100)));
      const loaded = await store.get(a, id); assert.equal(loaded.version, 9); assert.equal(loaded.history.length, 9);
    });
    await test('latest ledger state is validated on load', async () => {
      await client.query('SAVEPOINT corrupt_fixture');
      try {
        // Fixture corruption only. Application repository has no ledger UPDATE/DELETE paths.
        await client.query(`UPDATE planning_ledger SET after_state=jsonb_set(after_state,'{budget_total}','1') WHERE plan_id=$1 AND version=9`, [id]);
        await assert.rejects(store.get(a, id), /caps plus contingency/);
      } finally { await client.query('ROLLBACK TO SAVEPOINT corrupt_fixture'); await client.query('RELEASE SAVEPOINT corrupt_fixture'); }
    });
    const auth: typeof requireSession = async (req, res) => {
      const owner = req.get('authorization');
      if (![a, b].includes(owner ?? '')) { res.status(401).json({ error: 'invalid_session' }); return null; }
      return { user_id: owner } as Awaited<ReturnType<typeof requireSession>>;
    };
    const app = express(); app.use(express.json()); app.use('/planning', createPlanningRouter({ store, requireUser: auth }));
    app.use('/planning-failure', createPlanningRouter({ store: { ...store, get: async () => { throw new Error('PRIVATE database internals'); } }, requireUser: auth }));
    server = createServer(app); server.listen(0, '127.0.0.1'); await once(server, 'listening');
    const base = `http://127.0.0.1:${(server.address() as any).port}/planning`;
    async function api(method: string, path: string, body?: unknown, owner: string = a) {
      const response = await fetch(base + path, { method, headers: { authorization: owner, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
      return { status: response.status, body: response.status === 204 ? null : await response.json() as any };
    }
    let routeId = '', version = 0;
    const body = { budget_total: 300000, currency: 'PHP', resources: { skill: 'beginner', deadline: null }, locks: { top: 60000 } };
    await test('API requires authentication on every endpoint', async () => {
      for (const [method, path] of [['POST', ''], ['GET', `/${id}`], ['GET', `/${id}/history`], ['GET', `/${id}/rebalance`], ['POST', `/${id}/spend`], ['POST', `/${id}/plan_edit`], ['POST', `/${id}/accept`], ['POST', `/${id}/undo`], ['DELETE', `/${id}`]]) {
        assert.equal((await api(method, path, undefined, 'missing')).status, 401);
      }
    });
    await test('API create and spend options flow', async () => {
      const created = await api('POST', '', body); assert.equal(created.status, 201); routeId = created.body.plan.id;
      const spent = await api('POST', `/${routeId}/spend`, { expected_version: 1, slot_id: 'wig', amount: 65000, bought: true });
      assert.equal(spent.status, 200); version = spent.body.version; assert.equal(spent.body.state.slots.wig.status, 'over');
      const proposal = await api('GET', `/${routeId}/rebalance`); assert.equal(proposal.status, 200); assert.equal(proposal.body.version, 2); assert.ok(proposal.body.proposal.possible);
      assert.equal((await api('GET', `/${routeId}/history`)).body.history.length, 2);
    });
    await test('API accepts each option using server state and undo keeps history', async () => {
      for (const kind of ['rebalance', 'raise_total', 'accept_overspend']) {
        const before = (await api('GET', `/${routeId}`)).body.state;
        const accepted = await api('POST', `/${routeId}/accept`, { expected_version: version, kind, slot_id: 'wig', state: { budget_total: 1, slots: {} } });
        assert.equal(accepted.status, 200); version++;
        if (kind === 'rebalance') { assert.deepEqual(accepted.body.state.slots.wig, before.slots.wig); assert.deepEqual(accepted.body.state.slots.top, before.slots.top); }
        if (kind === 'raise_total') assert.equal(accepted.body.state.budget_total, 315000);
        if (kind === 'accept_overspend') assert.equal(accepted.body.state.slots.wig.accepted_overspend, true);
        validateState(accepted.body.state);
        const undone = await api('POST', `/${routeId}/undo`, { expected_version: version, target_version: version });
        assert.equal(undone.status, 200); version++;
        assert.deepEqual(undone.body.state, { ...before, ledger_version: version });
        assert.equal(undone.body.history.length, version);
      }
    });
    await test('API plan edit and stale version conflict write nothing', async () => {
      const edited = await api('POST', `/${routeId}/plan_edit`, { expected_version: version, slot_id: 'top', amount: 65000 });
      assert.equal(edited.status, 200); version++;
      assert.equal((await api('POST', `/${routeId}/spend`, { expected_version: version - 1, slot_id: 'wig', amount: 1 })).status, 409);
      assert.equal((await api('GET', `/${routeId}`)).body.version, version);
    });
    await test('API owner isolation covers every protected plan route', async () => {
      for (const [method, path, data] of [
        ['GET', '', undefined], ['GET', '/history', undefined], ['GET', '/rebalance', undefined],
        ['POST', '/spend', { expected_version: version, slot_id: 'wig', amount: 1 }],
        ['POST', '/plan_edit', { expected_version: version, slot_id: 'wig', amount: 1 }],
        ['POST', '/accept', { expected_version: version, kind: 'rebalance' }],
        ['POST', '/undo', { expected_version: version, target_version: 2 }],
        ['DELETE', '', { expected_version: version, confirm: true }],
      ] as const) assert.equal((await api(method, `/${routeId}${path}`, data, b)).status, 404);
      assert.equal((await api('GET', `/${routeId}`)).body.version, version);
    });
    await test('API rejects invalid amounts versions slots flags and create inputs', async () => {
      for (const patch of [{ amount: -1 }, { amount: 1.1 }, { amount: '100' }, { amount: Number.MAX_SAFE_INTEGER + 1 }, { slot_id: '__proto__' }, { slot_id: 'cape' }, { bought: 'yes' }, { expected_version: 0 }, { expected_version: '1' }]) {
        assert.equal((await api('POST', `/${routeId}/spend`, { expected_version: version, slot_id: 'wig', amount: 1, ...patch })).status, 400);
      }
      for (const patch of [{ currency: 'USD' }, { budget_total: 1.1 }, { owned: ['cape'] }, { resources: null }, { resources: { skill: 'beginner', deadline: '2026-02-30' } }, { locks: { cape: 1 } }, { project_id: 'invalid' }]) assert.equal((await api('POST', '', { ...body, ...patch })).status, 400);
      assert.equal((await api('POST', '', { ...body, project_id: project }, b)).status, 404);
      assert.equal((await api('POST', `/${routeId}/accept`, { expected_version: version, kind: 'client_state' })).status, 400);
      assert.equal((await api('POST', `/${routeId}/undo`, { expected_version: version, target_version: 1 })).status, 400);
      assert.equal((await api('GET', '/invalid')).status, 400);
      assert.equal((await api('GET', `/${routeId}`)).body.version, version);
    });
    await test('API impossible proposal cannot be accepted', async () => {
      const created = await api('POST', '', { ...body, locks: Object.fromEntries(Object.entries(initial().slots).map(([key, value]) => [key, value.cap])) });
      const lockedId = created.body.plan.id;
      await api('POST', `/${lockedId}/spend`, { expected_version: 1, slot_id: 'wig', amount: 65000, bought: true });
      const proposal = await api('GET', `/${lockedId}/rebalance`);
      assert.equal(proposal.body.proposal.possible, false); assert.equal(proposal.body.proposal.shortfall, 15000);
      assert.equal((await api('POST', `/${lockedId}/accept`, { expected_version: 2, kind: 'rebalance' })).status, 409);
      assert.equal((await api('GET', `/${lockedId}/history`)).body.history.length, 2);
    });
    await test('expense CRUD persists across repository reload, retains history and isolates owners', async () => {
      const created=await api('POST','',body), planId=created.body.plan.id;
      const added=await api('POST',`/${planId}/add_expense`,{expected_version:1,slot_id:'wig',amount:12345,reason:'Synthetic expense'});
      assert.equal(added.status,200);const expenseId=added.body.state.expenses[0].id;
      assert.equal((await api('POST',`/${planId}/edit_expense`,{expected_version:2,expense_id:expenseId,amount:10001},b)).status,404);
      assert.equal((await api('POST',`/${planId}/edit_expense`,{expected_version:1,expense_id:expenseId,amount:10001})).status,409);
      assert.equal((await api('POST',`/${planId}/edit_expense`,{expected_version:2,expense_id:expenseId,amount:10001})).status,200);
      const freshStore=createPlanningRepository(transaction);
      assert.equal((await freshStore.get(a,planId)).state.slots.wig.spent,10001);
      assert.equal((await api('POST',`/${planId}/delete_expense`,{expected_version:3,expense_id:expenseId})).status,200);
      const persisted=await freshStore.get(a,planId);
      assert.equal(persisted.state.slots.wig.spent,0);assert.equal(persisted.state.expenses![0].deleted,true);
      assert.equal(persisted.history[1].after_state.expenses![0].amount,12345);assert.equal(persisted.history.length,4);
      assert.equal((await api('POST',`/${planId}/delete_expense`,{expected_version:4,expense_id:expenseId})).status,400);
    });
    await test('API confirmed delete removes plan and all ledger rows', async () => {
      assert.equal((await api('DELETE', `/${routeId}`, { expected_version: version, confirm: 'true' })).status, 400);
      assert.equal((await api('DELETE', `/${routeId}`, { expected_version: version - 1, confirm: true })).status, 409);
      assert.equal((await api('DELETE', `/${routeId}`, { expected_version: version, confirm: true })).status, 204);
      assert.equal((await api('GET', `/${routeId}`)).status, 404);
      assert.equal((await client.query('SELECT count(*) FROM planning_ledger WHERE plan_id=$1', [routeId])).rows[0].count, '0');
    });
    await test('API store failures return sanitized JSON without internals', async () => {
      const response = await fetch(base.replace('/planning', '/planning-failure') + `/${id}`, { headers: { authorization: a } });
      assert.equal(response.status, 503); assert.deepEqual(await response.json(), { error: 'planning_unavailable' });
    });
    await test('repository delete removes all versions', async () => {
      await store.remove(a, id, 9, true);
      assert.equal((await client.query('SELECT count(*) FROM planning_ledger WHERE plan_id=$1', [id])).rows[0].count, '0');
    });
    console.log(`Passed: ${passed}; Failed: 0; temporary migration up/down verified; all changes rolled back`);
  } finally {
    if (server) await new Promise<void>(resolve => server!.close(() => resolve()));
    await client.query('ROLLBACK'); client.release(); await pool.end();
  }
}
main().catch(error => { console.error(error instanceof PlanningError ? error.code : error.message); process.exitCode = 1; });
