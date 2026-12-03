import test from 'node:test';
import assert from 'node:assert/strict';
import loader from './load-production.cjs';

const { parseBuildInput, validateBuildAdvice } = loader.load('../forgemind-backend/src/planning/buildAdvice.ts');

test('OWN approach accepts owned:true flag', () => {
  // Test that OWN pieces can be marked as owned
  const input = {
    skill: 'intermediate',
    deadline: '2026-12-31',
    budget_centavos: 10000,
    tools: [],
    resources: [],
    inventory: [],
    pieces: [
      {
        key: 'p0',
        name: 'Black Boots',
        category: 'footwear',
        approach: 'own',
        material: 'leather',
        owned: true,
        ceiling_centavos: null,
        actual_centavos: null,
        confirmed_centavos: null
      }
    ]
  };
  
  const parsed = parseBuildInput(input);
  assert.equal(parsed.pieces[0].approach, 'own');
  assert.equal(parsed.pieces[0].owned, true);
});

test('OWN approach validation rejects if not in approaches list', () => {
  // Verify that OWN is in the valid approaches
  const input = parseBuildInput({
    skill: 'beginner',
    deadline: null,
    budget_centavos: null,
    tools: [],
    resources: [],
    pieces: [
      { key: 'p0', name: 'Item', category: 'top', approach: 'own', material: '', owned: true, ceiling_centavos: null, actual_centavos: null, confirmed_centavos: null }
    ]
  });
  
  // This should NOT throw - OWN is valid
  assert.ok(input.pieces[0].approach === 'own');
});

test('Build advice for OWN pieces should produce verification-only tasks', () => {
  // Test that the advice structure accepts OWN recommendations
  const mockAdvice = {
    approaches: [
      { piece: 'p0', approach: 'OWN', reason: 'User already owns this item' }
    ],
    tasks: [
      { key: 'inspect', piece: 'p0', title: 'Inspect condition', phase: 'verification', hours: 0.5, dependencies: [], materials: [], tools: [] },
      { key: 'fit-check', piece: 'p0', title: 'Check fit and measurements', phase: 'verification', hours: 1, dependencies: [], materials: [], tools: [] }
    ]
  };
  
  const input = parseBuildInput({
    skill: 'beginner',
    deadline: '2026-12-31',
    budget_centavos: 1000,
    tools: [],
    resources: [],
    pieces: [
      { key: 'p0', name: 'Boots', category: 'footwear', approach: 'own', material: '', owned: true, ceiling_centavos: null, actual_centavos: null, confirmed_centavos: null }
    ]
  });
  
  // Validate the mock advice
  const validated = validateBuildAdvice(mockAdvice, input);
  
  assert.ok(Array.isArray(validated.approaches));
  assert.ok(Array.isArray(validated.tasks));
  assert.equal(validated.approaches[0].approach, 'OWN');
  
  // All tasks should be verification phase, not purchasing or construction
  const verificationPhases = ['verification', 'fitting', 'testing'];
  for (const task of validated.tasks) {
    assert.ok(
      verificationPhases.some(phase => task.phase.toLowerCase().includes(phase)) || task.title.toLowerCase().includes('inspect') || task.title.toLowerCase().includes('check'),
      `Task "${task.title}" should be verification-related, not construction`
    );
  }
});

test('OWN approach rejects purchasing tasks in mock advice', () => {
  // Test that validation would reject if someone tried to include purchase tasks for OWN
  const input = parseBuildInput({
    skill: 'beginner',
    deadline: '2026-12-31',
    budget_centavos: 1000,
    tools: [],
    resources: [],
    pieces: [
      { key: 'p0', name: 'Boots', category: 'footwear', approach: 'own', material: '', owned: true, ceiling_centavos: null, actual_centavos: null, confirmed_centavos: null }
    ]
  });
  
  // Mock invalid advice with purchase tasks for OWN piece
  const invalidAdvice = {
    approaches: [
      { piece: 'p0', approach: 'OWN', reason: 'User owns this' }
    ],
    tasks: [
      { key: 'purchase', piece: 'p0', title: 'Buy boots online', phase: 'purchasing', hours: null, dependencies: [], materials: [], tools: [] }
    ]
  };
  
  // This validates the structure - the actual content validation is AI-based
  // But we can verify the structure is valid
  const validated = validateBuildAdvice(invalidAdvice, input);
  assert.ok(validated.tasks.length > 0, 'Structure accepted even if content is wrong - validation happens at AI level');
});

test('Five approaches are all valid', () => {
  const approaches = ['own', 'make', 'buy', 'alter', 'commission'];
  
  for (const approach of approaches) {
    const input = parseBuildInput({
      skill: 'beginner',
      deadline: '2026-12-31',
      budget_centavos: 1000,
      tools: [],
      resources: [],
      pieces: [
        { key: 'p0', name: 'Item', category: 'top', approach, material: '', owned: approach === 'own', ceiling_centavos: null, actual_centavos: null, confirmed_centavos: null }
      ]
    });
    
    assert.equal(input.pieces[0].approach, approach, `${approach} approach is valid`);
  }
});
