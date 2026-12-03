import test from 'node:test';
import assert from 'node:assert/strict';
import loader from './load-production.cjs';
const { load } = loader;
const { assembleProjectContext } = load('src/utils/sharedProjectContext.ts');
const { projectWorkflow } = load('src/utils/projectWorkflow.ts');
const { prepareProjectRecommendations } = load('src/utils/projectRecommendations.ts');
const { decideTaskChange } = load('src/utils/projectChangeProposals.ts');
const { validateTaskGraph } = load('src/utils/dynamicPlanning.ts');
const { buildComponentState, money } = load('../forgemind-backend/src/planning/engine/index.ts');
const now = '2026-11-15T00:00:00.000Z';
const project = { project_id: 'workflow-test', user_id: 'workflow@example.test', project_name: 'TEST ONLY original design', reference_brief_id: 'brief-test', stated_budget: 3000, stated_skill_level: 'beginner', target_completion_date: '2026-12-20', start_date: '2026-11-15', created_at: now, updated_at: now };
const brief = { brief_id: 'brief-test', project_id: project.project_id, character_name: 'TEST ONLY original design', reference_image: '', reference_mode: 'manual', budget: 3000, skill_level: 'beginner', target_date: '2026-12-20', created_at: now, updated_at: now };
const piece = (id, plan) => ({ id, source: 'user', originalAI: null, userCorrections: [], value: { type: 'top', name: id, colors: ['#FFFFFF'], style: '', material: '', notes: '', plan } });
const review = { version: 1, briefId: brief.brief_id, referenceImage: '', confirmed: true, result: null, components: [piece('coat', 'make'), piece('shirt', 'own')], deletedComponents: [] };
const budget = { plan: { id: 'test-only' }, version: 1, state: buildComponentState(money(300000), { skill: 'beginner', deadline: project.target_completion_date, owned: [] }, review.components.map(c => ({ id: c.id, label: c.value.name, type: c.value.type, owned: c.value.plan === 'own' }))) };
const task = (id, extras = {}) => ({ task_id: id, project_id: project.project_id, task_description: id, task_order: 1, status: 'pending', generated: false, created_at: now, updated_at: now, ...extras });
function context(overrides = {}) { return assembleProjectContext({ account: project.user_id, project, brief, review, inventory: [], inventoryLoaded: true, inventoryOffline: false, budget, localBudget: [], tasks: [], consent: null, event: null, ...overrides }); }

test('guide routes missing brief, unconfirmed pieces and inventory loading to the required next action', () => {
  assert.equal(projectWorkflow(context({ brief: null })).next, 'brief');
  assert.equal(projectWorkflow(context({ review: { ...review, confirmed: false } })).next, 'review');
  assert.equal(projectWorkflow(context({ inventoryLoaded: false })).next, 'context');
  assert.equal(projectWorkflow(context({ budget: null })).next, 'budget');
  assert.equal(projectWorkflow(context()).next, 'build');
});

test('changed or damaged reference cannot appear confirmed in the guide', () => {
  for (const change of [{ reference_image: 'data:image/png;base64,changed' }, { reference_issue: { kind: 'missing', reference_key: 'original', brief_id: brief.brief_id } }]) {
    const c = context({ brief: { ...brief, ...change } });
    assert.equal(c.confirmed_components.length, 0);
    assert.equal(projectWorkflow(c).next, 'review');
    assert.equal(prepareProjectRecommendations(c, now), null);
  }
});

test('all four cores share confirmed components and exact budget values; local proposal remains uncommitted', () => {
  const c = context(), before = JSON.stringify(c);
  const prepared = prepareProjectRecommendations(c, now);
  assert.equal(prepared.character.mode, 'known_target_preserved');
  assert.equal(prepared.resources.length, 2);
  assert.equal(c.budget.plan.state.budget_total, 300000);
  assert.equal(c.budget.plan.state.slots['component:shirt'].cap, 0);
  assert.ok(prepared.initial_plan.changes.some(change => /mock-up/.test(change.proposed.task_description)));
  assert.ok(prepared.initial_plan.changes.some(change => /Test-wear/.test(change.proposed.task_description)));
  assert.equal(JSON.stringify(c), before);
  const rejected = decideTaskChange(prepared.initial_plan, false, project, review, [], now);
  assert.deepEqual(rejected.tasks, []);
  const accepted = decideTaskChange(prepared.initial_plan, true, project, review, [], now);
  validateTaskGraph(accepted.tasks);
  assert.equal(projectWorkflow(context({ tasks: accepted.tasks })).next, null);
});

test('manual task does not suppress the automatically prepared complete initial plan', () => {
  const manual = task('my-note');
  const prepared = prepareProjectRecommendations(context({ tasks: [manual] }), now);
  assert.ok(prepared.initial_plan);
  const accepted = decideTaskChange(prepared.initial_plan, true, project, review, [manual], now);
  assert.deepEqual(accepted.tasks.find(t => t.task_id === manual.task_id), manual);
  assert.ok(accepted.tasks.some(t => t.component_id === 'coat'));
  assert.ok(accepted.tasks.some(t => t.component_id === 'shirt'));
});

test('partial plan only proposes missing components and respects explicit rejection', () => {
  const existing = task('coat-manual', { component_id: 'coat' });
  const prepared = prepareProjectRecommendations(context({ tasks: [existing] }), now);
  assert.deepEqual(prepared.initial_plan.component_ids, ['shirt']);
  const accepted = decideTaskChange(prepared.initial_plan, true, project, review, [existing], now);
  assert.deepEqual(accepted.tasks.find(t => t.task_id === existing.task_id), existing);
  const rejectedProject = { ...project, change_history: [{ component_ids: ['shirt'], status: 'rejected' }] };
  assert.equal(prepareProjectRecommendations(context({ project: rejectedProject, tasks: [existing] }), now).initial_plan, null);
});

test('budget and inventory changes flag affected tasks while preserving protected work', () => {
  const prepared = prepareProjectRecommendations(context(), now);
  const accepted = decideTaskChange(prepared.initial_plan, true, project, review, [], now);
  const changed = context({ tasks: accepted.tasks, project: { ...project, stated_budget: 3500 } });
  assert.equal(projectWorkflow(changed).next, 'build');
  assert.deepEqual(projectWorkflow(changed).changedComponents.sort(), ['coat', 'shirt']);
  const protectedTasks = accepted.tasks.map(t => ({ ...t, locked: true }));
  assert.deepEqual(projectWorkflow(context({ tasks: protectedTasks, project: changed.project })).changedComponents, []);
  const inventory = [{ attire_id: 'shirt-new', user_id: project.user_id, availability_status: 'free', auto_categorized_type: 'top', auto_categorized_color: 'white', version: 1 }];
  assert.ok(projectWorkflow(context({ tasks: accepted.tasks, inventory })).changedComponents.length);
});

test('budget read failures never claim that financial setup is complete; cached inventory remains visible', () => {
  const c = context({ sourceErrors: ['Budget unavailable: connection failed'], inventoryOffline: true });
  const flow = projectWorkflow(c);
  assert.equal(flow.next, 'budget');
  assert.equal(flow.steps.find(s => s.id === 'budget').status, 'needs_review');
  assert.match(flow.inventoryNote, /cached/);
  assert.equal(flow.steps.find(s => s.id === 'preview').status, 'optional');
  assert.equal(flow.steps.find(s => s.id === 'attire').status, 'optional');
});
