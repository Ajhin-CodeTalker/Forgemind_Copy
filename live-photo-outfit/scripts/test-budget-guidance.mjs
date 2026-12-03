import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import { BudgetGuidance, MAX_CARDS } from '../src/utils/budgetGuidance.ts';
import { toCentavos, toPesos, planInput, ownedSlots } from '../src/utils/budgetAdapter.ts';

// Fake HTTP uses the existing backend engine, read only: allocation is not reimplemented here.
const enginePath = new URL('../../forgemind-backend/src/planning/engine/index.ts', import.meta.url);
const compiled = ts.transpileModule(readFileSync(enginePath, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
const engineModule = { exports: {} };
vm.runInNewContext(compiled, { exports: engineModule.exports, module: engineModule, require: createRequire(enginePath), structuredClone, Date, BigInt });
const engine = engineModule.exports;
const memory = () => ({ values: new Map(), async getItem(k) { return this.values.get(k) ?? null; }, async setItem(k, v) { this.values.set(k, v); } });
const project = (budget = 1234.56) => ({ stated_budget: budget, stated_skill_level: 'beginner', target_completion_date: '2026-12-01' });
function fakeNetwork() {
  const plans = new Map(), calls = [];
  let fail = false;
  const request = async (path, method = 'GET', body) => {
    calls.push({ path, method, body });
    if (fail) throw new Error('planning unavailable');
    if (path.startsWith('/linked/')) return [...plans.values()].find(p => p.state.resources.local_project_id === decodeURIComponent(path.slice('/linked/'.length))) ?? null;
    if (path === '/') {
      const id = `00000000-0000-0000-0000-${String(plans.size + 1).padStart(12, '0')}`;
      const state = engine.buildProjectState(engine.money(body.budget_total, body.currency), { ...body.resources, owned: body.owned }, body.owned);
      state.ledger_version = 1;
      const plan = { plan: { id }, version: 1, state };
      plans.set(id, plan); return structuredClone(plan);
    }
    const [, id, action] = path.split('/');
    const current = plans.get(id);
    if (!current) throw new Error('plan not found');
    if (action === 'rebalance') return { version: current.version, proposal: engine.proposeRebalance(current.state) };
    if (method === 'GET') return structuredClone(current);
    if (body.expected_version !== current.version) throw new Error('version conflict');
    let state;
    if (action === 'spend') state = engine.recordSpend(current.state, body.slot_id, body.amount);
    else if (body.kind === 'raise_total') state = engine.applyRaiseTotal(current.state);
    else if (body.kind === 'accept_overspend') state = engine.acceptOverspend(current.state, body.slot_id);
    else state = engine.proposeRebalance(current.state).options[0].state;
    const next = { plan: current.plan, version: current.version + 1, state: { ...state, ledger_version: current.version + 1 } };
    plans.set(id, next); return structuredClone(next);
  };
  return { request, calls, plans, fail: () => { fail = true; } };
}
const prepare = (controller, budget = 1234.56, review = null) => controller.propose({ path: '/', body: planInput(project(budget), review), title: 'Create' });

test('pesos and centavos round trip, including odd amounts and safe integer rejection', () => {
  for (const pesos of [0, 0.01, 0.29, 1234.56, 9999999999.99]) assert.equal(toPesos(toCentavos(pesos)), pesos);
  assert.equal(toCentavos(1234.56), 123456);
  assert.throws(() => toCentavos(1.005));
  for (const bad of [-1, NaN, Infinity, Number.MAX_SAFE_INTEGER]) assert.throws(() => toCentavos(bad));
  assert.throws(() => toPesos(1.5));
});
test('skills and deadlines map to engine accepted values', () => {
  for (const skill of ['beginner', 'intermediate', 'advanced', 'expert']) {
    const input = planInput({ ...project(), stated_skill_level: skill }, null);
    assert.equal(input.resources.skill, skill === 'expert' ? 'advanced' : skill);
    assert.doesNotThrow(() => engine.buildProjectState(engine.money(input.budget_total), { ...input.resources, owned: [] }));
  }
  assert.equal(planInput({ ...project(), target_completion_date: null }, null).resources.deadline, null);
  assert.throws(() => planInput({ ...project(), target_completion_date: '2026-02-30' }, null));
});
test('nothing saves until confirm; cancel also saves nothing; repeated confirm is ignored', async () => {
  const storage = memory(), net = fakeNetwork(), c = new BudgetGuidance(storage, net.request, 'a', 'p');
  await c.load(); prepare(c);
  assert.equal(net.calls.filter(c => c.method === 'POST').length, 0); assert.equal(storage.values.size, 0);
  c.cancel(); await c.confirm(); assert.equal(net.calls.filter(c => c.method === 'POST').length, 0);
  prepare(c); await Promise.all([c.confirm(), c.confirm()]);
  assert.equal(net.calls.filter(c => c.method === 'POST').length, 1); assert.equal(storage.values.size, 1);
  assert.equal(net.calls.find(c => c.method === 'POST').body.project_id, null);
});
test('two projects with different budgets receive different real-engine ceilings and isolated links', async () => {
  const storage = memory(), net = fakeNetwork();
  const a = new BudgetGuidance(storage, net.request, 'A@EXAMPLE.TEST', 'one');
  const b = new BudgetGuidance(storage, net.request, 'a@example.test', 'two');
  prepare(a, 1000); prepare(b, 2000); await a.confirm(); await b.confirm();
  assert.notEqual(a.current.state.slots.wig.cap, b.current.state.slots.wig.cap);
  const reloaded = new BudgetGuidance(storage, net.request, 'a@example.test', 'one'); await reloaded.load();
  assert.deepEqual(reloaded.current, a.current);
  // A different authenticated owner receives a different server-side plan scope.
  const other = new BudgetGuidance(storage, fakeNetwork().request, 'other', 'one'); await other.load(); assert.equal(other.current, null);
});
test('only confirmed unambiguous Own slots are used; owned slots change ceilings', async () => {
  const own = { confirmed: true, components: [{ value: { type: 'wig', plan: 'own' } }] };
  assert.deepEqual(ownedSlots(own).owned, ['wig']);
  assert.deepEqual(ownedSlots({ ...own, confirmed: false }).owned, []);
  assert.deepEqual(ownedSlots({ confirmed: true, components: [...own.components, { value: { type: 'accessory', plan: 'own' } }] }).owned, []);
  assert.deepEqual(ownedSlots({ confirmed: true, components: [...own.components, { value: { type: 'wig', plan: 'buy' } }] }).owned, []);
  const net = fakeNetwork(), a = new BudgetGuidance(memory(), net.request, 'a', 'a'), b = new BudgetGuidance(memory(), net.request, 'a', 'b');
  prepare(a); prepare(b, 1234.56, own); await a.confirm(); await b.confirm();
  assert.equal(b.current.state.slots.wig.cap, 0); assert.notEqual(a.current.state.slots.top.cap, b.current.state.slots.top.cap);
});
test('failed creation or mutation shows error and preserves prior state and storage', async () => {
  const storage = memory(), net = fakeNetwork(), c = new BudgetGuidance(storage, net.request, 'a', 'p');
  prepare(c); await c.confirm(); const previous = structuredClone(c.current), saved = [...storage.values];
  net.fail(); c.propose({ path: `/${c.current.plan.id}/accept`, body: { kind: 'raise_total', expected_version: 1 }, title: 'Raise' });
  await c.confirm(); assert.match(c.error, /planning unavailable/); assert.equal(c.needsReload, true); assert.deepEqual(c.current, previous); assert.deepEqual([...storage.values], saved);
  const empty = new BudgetGuidance(memory(), net.request, 'a', 'new'); prepare(empty); await empty.confirm(); assert.equal(empty.current, null); assert.match(empty.error, /planning unavailable/);
});
test('real overspend options and each decision wait for confirmation and load new state', async () => {
  for (const kind of ['rebalance', 'raise_total', 'accept_overspend']) {
    const net = fakeNetwork(), c = new BudgetGuidance(memory(), net.request, 'a', kind); prepare(c); await c.confirm();
    c.propose({ path: `/${c.current.plan.id}/spend`, body: { slot_id: 'wig', amount: c.current.state.slots.wig.cap + 100, expected_version: 1 }, title: 'Spend' }); await c.confirm();
    const proposal = await c.proposal(); assert.equal(proposal.proposal.options.length, 4);
    assert.equal(proposal.proposal.options.find(o => o.kind === 'cheaper_material').estimate, null);
    const before = structuredClone(c.current), writes = net.calls.filter(c => c.method === 'POST').length;
    c.propose({ path: `/${c.current.plan.id}/accept`, body: { kind, slot_id: 'wig', expected_version: 2 }, title: kind });
    assert.deepEqual(c.current, before); assert.equal(net.calls.filter(c => c.method === 'POST').length, writes);
    await c.confirm(); assert.equal(c.current.version, 3);
    if (kind === 'raise_total') assert.equal(c.current.state.budget_total, before.state.budget_total + 100);
    if (kind === 'accept_overspend') assert.equal(c.current.state.slots.wig.accepted_overspend, true);
    if (kind === 'rebalance') { assert.notEqual(c.current.state.slots.wig.status, 'over'); assert.ok(c.current.state.slots.wig.cap >= c.current.state.slots.wig.spent); }
  }
});
test('storage failure retains server plan and supports link retry without another creation', async () => {
  const storage = memory(), save = storage.setItem.bind(storage), net = fakeNetwork();
  storage.setItem = async () => { throw new Error('disk full'); };
  const c = new BudgetGuidance(storage, net.request, 'a', 'p'); prepare(c); await c.confirm();
  assert.ok(c.current); assert.match(c.error, /local link/); storage.setItem = save;
  c.propose({ path: 'local-link', body: {}, title: 'Link' }); await c.confirm(); assert.equal(storage.values.size, 1); assert.equal(net.calls.length, 1);
});
test('unreadable response is an error and does not replace the prior plan', async () => {
  const c = new BudgetGuidance(memory(), async () => ({ bad: true }), 'a', 'p'); prepare(c); await c.confirm();
  assert.equal(c.current, null); assert.match(c.error, /unreadable plan/);
});
test('service reuses stored Bearer authentication and relays backend error text in plain words', async () => {
  const source = readFileSync(new URL('../src/services/BudgetGuidanceService.ts', import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  const serviceModule = { exports: {} }, storage = memory();
  await storage.setItem('@forgemind:session_token', 'fake-session-for-test');
  let captured;
  const dependencies = {
    '@react-native-async-storage/async-storage': storage,
    '../config/api': { API_BASE_URL: 'http://localhost:3000', REQUEST_TIMEOUT_MS: 1000 },
    './http': { fetchWithTimeout: async (url, init) => { captured = { url, init }; return { ok: false, status: 409, json: async () => ({ error: 'version_conflict' }) }; } },
    '../utils/budgetGuidance': { BudgetGuidance },
  };
  vm.runInNewContext(code, { exports: serviceModule.exports, module: serviceModule, require: name => dependencies[name], Error });
  const c = serviceModule.exports.createBudgetGuidance('a', 'p'); prepare(c); await c.confirm();
  assert.equal(c.current, null); assert.match(c.error, /version conflict\. Reload the plan before trying again\./);
  assert.equal(captured.url, 'http://localhost:3000/planning/');
  assert.equal(captured.init.headers.Authorization, 'Bearer fake-session-for-test');
  assert.equal(JSON.parse(captured.init.body).budget_total, 123456);
});
test('screen uses a shared card limit and modal confirmation for writes', () => {
  assert.equal(MAX_CARDS, 2);
  const source = readFileSync(new URL('../src/components/BudgetGuidancePanel.tsx', import.meta.url), 'utf8');
  assert.match(source, /parts\.slice\(0, showParts \? parts.length : MAX_CARDS\)/);
  assert.match(source, /options\.slice\(0, showOptions \? options.length : MAX_CARDS\)/);
  assert.match(source, /onConfirm=\{\(\) => \{ void confirm\(\); \}\}/);
  assert.doesNotMatch(source, /Alert\.alert/);
  const navigation = readFileSync(new URL('../src/navigation/ProjectStackNavigator.tsx', import.meta.url), 'utf8');
  assert.match(navigation, /navigation\.navigate\('ProjectPlanning', \{ projectId: route.params.projectId \}\)/);
  assert.match(navigation, /name="ProjectPlanning" component=\{ProjectPlanningScreen\}/);
});
