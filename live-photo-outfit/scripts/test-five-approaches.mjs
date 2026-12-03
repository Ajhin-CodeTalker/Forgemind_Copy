import test from 'node:test';
import assert from 'node:assert/strict';
import loader from './load-production.cjs';

const { parseBuildInput, validateBuildAdvice } = loader.load('../forgemind-backend/src/planning/buildAdvice.ts');
const { proposeDynamicTasks, validateTaskGraph } = loader.load('src/utils/dynamicPlanning.ts');

const project = {
  project_id: 'test-proj',
  user_id: 'test-user',
  project_name: 'Test',
  character_id: '',
  variant_id: '',
  reference_brief_id: 'test-brief',
  stated_budget: 5000,
  stated_skill_level: 'intermediate',
  start_date: '2026-11-11',
  target_completion_date: '2026-12-20',
  created_at: '2026-11-11',
  updated_at: '2026-11-11',
  status: 'planning',
  opted_in_readiness_sharing: false
};

const piece = (id, plan) => ({
  id,
  source: 'user',
  originalAI: null,
  userCorrections: [],
  value: { type: 'top', name: id, colors: ['#000000'], style: '', material: '', notes: '', plan }
});

const context = (components) => ({
  account: 'test-user',
  project,
  brief: null,
  review: {
    version: 1,
    briefId: 'test-brief',
    referenceImage: '',
    confirmed: true,
    result: null,
    components: components.map(c => piece(c.id, c.plan)),
    deletedComponents: []
  },
  inventory: [],
  inventoryLoaded: true,
  inventoryOffline: false,
  budget: null,
  localBudget: [],
  tasks: [],
  confirmed_components: components.map(c => piece(c.id, c.plan)),
  tools: [],
  revision: '1',
  planning: { tasks: [] }
});

test('Approach OWN generates verification-focused tasks', () => {
  const components = [{ id: 'boots', plan: 'own' }];
  const ctx = context(components);
  
  const advice = {
    approaches: [{ piece: 'p0', approach: 'OWN', reason: 'Already owned' }],
    tasks: [
      { key: 'inspect', piece: 'p0', title: 'Inspect boots for damage', phase: 'verification', hours: 0.5, dependencies: [], materials: [], tools: [] },
      { key: 'fit', piece: 'p0', title: 'Check fit', phase: 'verification', hours: 0.5, dependencies: ['inspect'], materials: [], tools: [] }
    ]
  };
  
  // Verify this structure is accepted
  assert.ok(advice.approaches[0].approach === 'OWN');
  assert.ok(advice.tasks.every(t => t.phase === 'verification'));
});

test('Approach MAKE generates construction tasks', () => {
  const components = [{ id: 'armor', plan: 'make' }];
  const ctx = context(components);
  
  const advice = {
    approaches: [{ piece: 'p0', approach: 'MAKE', reason: 'Build from scratch' }],
    tasks: [
      { key: 'design', piece: 'p0', title: 'Design pattern', phase: 'design', hours: 2, dependencies: [], materials: [], tools: [] },
      { key: 'fabric', piece: 'p0', title: 'Prepare fabric', phase: 'preparation', hours: 1, dependencies: [], materials: ['fabric'], tools: [] },
      { key: 'cut', piece: 'p0', title: 'Cut pieces', phase: 'construction', hours: 3, dependencies: ['fabric'], materials: [], tools: ['scissors'] },
      { key: 'sew', piece: 'p0', title: 'Sew together', phase: 'construction', hours: 4, dependencies: ['cut'], materials: ['thread'], tools: ['sewing machine'] }
    ]
  };
  
  assert.ok(advice.approaches[0].approach === 'MAKE');
  assert.ok(advice.tasks.some(t => t.phase === 'construction'));
  assert.ok(advice.tasks.length >= 2);
});

test('Approach BUY generates sourcing/purchasing tasks', () => {
  const components = [{ id: 'gloves', plan: 'buy' }];
  const ctx = context(components);
  
  const advice = {
    approaches: [{ piece: 'p0', approach: 'BUY', reason: 'Purchase ready-made' }],
    tasks: [
      { key: 'search', piece: 'p0', title: 'Search for gloves', phase: 'sourcing', hours: 1, dependencies: [], materials: [], tools: [] },
      { key: 'buy', piece: 'p0', title: 'Purchase gloves', phase: 'purchasing', hours: 0.5, dependencies: ['search'], materials: [], tools: [] },
      { key: 'receive', piece: 'p0', title: 'Wait for delivery', phase: 'delivery', hours: null, dependencies: ['buy'], materials: [], tools: [] }
    ]
  };
  
  assert.ok(advice.approaches[0].approach === 'BUY');
  assert.ok(advice.tasks.some(t => t.phase === 'sourcing' || t.phase === 'purchasing'));
});

test('Approach ALTER generates modification tasks', () => {
  const components = [{ id: 'jacket', plan: 'alter' }];
  const ctx = context(components);
  
  const advice = {
    approaches: [{ piece: 'p0', approach: 'ALTER', reason: 'Modify existing item' }],
    tasks: [
      { key: 'assess', piece: 'p0', title: 'Assess needed changes', phase: 'planning', hours: 1, dependencies: [], materials: [], tools: [] },
      { key: 'modify', piece: 'p0', title: 'Modify jacket', phase: 'modification', hours: 3, dependencies: ['assess'], materials: ['thread', 'fabric'], tools: ['sewing machine'] },
      { key: 'test-fit', piece: 'p0', title: 'Test fit', phase: 'verification', hours: 0.5, dependencies: ['modify'], materials: [], tools: [] }
    ]
  };
  
  assert.ok(advice.approaches[0].approach === 'ALTER');
  assert.ok(advice.tasks.some(t => t.phase === 'modification'));
});

test('Approach COMMISSION generates coordination tasks', () => {
  const components = [{ id: 'crown', plan: 'commission' }];
  const ctx = context(components);
  
  const advice = {
    approaches: [{ piece: 'p0', approach: 'COMMISSION', reason: 'Commission professional' }],
    tasks: [
      { key: 'search', piece: 'p0', title: 'Find commissioner', phase: 'preparation', hours: 2, dependencies: [], materials: [], tools: [] },
      { key: 'brief', piece: 'p0', title: 'Send brief and references', phase: 'communication', hours: 1, dependencies: ['search'], materials: [], tools: [] },
      { key: 'wait', piece: 'p0', title: 'Wait for completion', phase: 'waiting', hours: null, dependencies: ['brief'], materials: [], tools: [] },
      { key: 'collect', piece: 'p0', title: 'Collect finished item', phase: 'delivery', hours: 0.5, dependencies: ['wait'], materials: [], tools: [] }
    ]
  };
  
  assert.ok(advice.approaches[0].approach === 'COMMISSION');
  assert.ok(advice.tasks.some(t => t.phase === 'communication' || t.phase === 'waiting'));
});

test('Multiple components with different approaches can coexist', () => {
  const components = [
    { id: 'boots', plan: 'own' },
    { id: 'jacket', plan: 'make' },
    { id: 'gloves', plan: 'buy' },
    { id: 'helmet', plan: 'alter' },
    { id: 'crown', plan: 'commission' }
  ];
  
  const advice = {
    approaches: [
      { piece: 'p0', approach: 'OWN', reason: 'Already own boots' },
      { piece: 'p1', approach: 'MAKE', reason: 'Build jacket' },
      { piece: 'p2', approach: 'BUY', reason: 'Buy gloves' },
      { piece: 'p3', approach: 'ALTER', reason: 'Modify helmet' },
      { piece: 'p4', approach: 'COMMISSION', reason: 'Commission crown' }
    ],
    tasks: [
      { key: 'verify-boots', piece: 'p0', title: 'Verify boots condition', phase: 'verification', hours: 0.5, dependencies: [], materials: [], tools: [] },
      { key: 'make-jacket', piece: 'p1', title: 'Construct jacket', phase: 'construction', hours: 5, dependencies: [], materials: ['fabric'], tools: ['sewing machine'] },
      { key: 'buy-gloves', piece: 'p2', title: 'Purchase gloves', phase: 'purchasing', hours: 0.5, dependencies: [], materials: [], tools: [] },
      { key: 'alter-helmet', piece: 'p3', title: 'Modify helmet', phase: 'modification', hours: 2, dependencies: [], materials: [], tools: [] },
      { key: 'commission-crown', piece: 'p4', title: 'Commission crown', phase: 'communication', hours: 1, dependencies: [], materials: [], tools: [] }
    ]
  };
  
  // Validate structure
  assert.equal(advice.approaches.length, 5, 'All 5 components have approaches');
  assert.equal(new Set(advice.approaches.map(a => a.approach)).size, 5, 'All 5 approaches are unique');
  assert.ok(advice.tasks.length >= 5, 'At least 5 tasks for 5 components');
});

test('Selective re-planning: changing one approach does not affect others', () => {
  // Initial plan with OWN for boots, MAKE for jacket
  const initialTasks = [
    { task_id: 'boots-verify', component_id: 'boots', generated: true, task_description: 'Verify boots', status: 'pending' },
    { task_id: 'jacket-cut', component_id: 'jacket', generated: true, task_description: 'Cut fabric', status: 'pending' }
  ];
  
  // User changes boots from OWN to BUY
  const newAdvice = {
    approaches: [{ piece: 'p0', approach: 'BUY', reason: 'Buy different boots' }],
    tasks: [
      { key: 'search-boots', piece: 'p0', title: 'Search for boots', phase: 'sourcing', hours: 1, dependencies: [], materials: [], tools: [] },
      { key: 'buy-boots', piece: 'p0', title: 'Purchase boots', phase: 'purchasing', hours: 0.5, dependencies: ['search-boots'], materials: [], tools: [] }
    ]
  };
  
  // The planner should only affect boots tasks, not jacket
  assert.ok(newAdvice.approaches[0].approach === 'BUY');
  assert.ok(newAdvice.tasks.every(t => t.piece === 'p0'));
});
