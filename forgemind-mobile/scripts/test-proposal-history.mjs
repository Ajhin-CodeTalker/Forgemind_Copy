import test from 'node:test';
import assert from 'node:assert/strict';
import loader from './load-production.cjs';

const storage = new Map();
// The production web adapter needs a browser; keep these tests in memory.
globalThis.window = { localStorage: {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
} };

const { saveProposalDecision, getProposalHistory, clearProposalHistory } = loader.load('src/utils/proposalHistory.ts');

test('Proposal history saves and retrieves decisions', async () => {
  const projectId = 'test-proj-123';
  const accountId = 'test@example.com';
  
  // Clear any existing history
  await clearProposalHistory(projectId, accountId);
  
  // Create a mock proposal
  const proposal = {
    id: 'prop-1',
    project_id: projectId,
    component_ids: ['comp-coat', 'comp-boots'],
    status: 'accepted',
    reason: 'Test proposal'
  };
  
  // Save a decision
  await saveProposalDecision(projectId, accountId, proposal, 'accepted');
  
  // Retrieve history
  const history = await getProposalHistory(projectId, accountId);
  
  assert.ok(Array.isArray(history), 'History is an array');
  assert.ok(history.length > 0, 'History has entries');
  assert.equal(history[0].project_id, projectId, 'Project ID matches');
  assert.equal(history[0].account_id, accountId, 'Account ID matches');
  assert.equal(history[0].decision, 'accepted', 'Decision is recorded');
  
  // Clean up
  await clearProposalHistory(projectId, accountId);
});

test('Proposal history preserves account isolation', async () => {
  const projectId = 'test-proj-456';
  const account1 = 'user1@example.com';
  const account2 = 'user2@example.com';
  
  const proposal1 = { id: 'prop-1', project_id: projectId, component_ids: ['comp1'], status: 'accepted', reason: 'User1 decision' };
  const proposal2 = { id: 'prop-2', project_id: projectId, component_ids: ['comp2'], status: 'accepted', reason: 'User2 decision' };
  
  await saveProposalDecision(projectId, account1, proposal1, 'accepted');
  await saveProposalDecision(projectId, account2, proposal2, 'accepted');
  
  const history1 = await getProposalHistory(projectId, account1);
  const history2 = await getProposalHistory(projectId, account2);
  
  assert.equal(history1.length, 1, 'User 1 has 1 decision');
  assert.equal(history2.length, 1, 'User 2 has 1 decision');
  assert.notEqual(history1[0].proposal_id, history2[0].proposal_id, 'Different proposals');
  
  // Clean up
  await clearProposalHistory(projectId, account1);
  await clearProposalHistory(projectId, account2);
});

test('Proposal history limits to 10 entries', async () => {
  const projectId = 'test-proj-789';
  const accountId = 'test-limit@example.com';
  
  await clearProposalHistory(projectId, accountId);
  
  // Add 15 decisions
  for (let i = 0; i < 15; i++) {
    const proposal = {
      id: `prop-${i}`,
      project_id: projectId,
      component_ids: [`comp-${i}`],
      status: 'accepted',
      reason: `Decision ${i}`
    };
    await saveProposalDecision(projectId, accountId, proposal, i % 2 === 0 ? 'accepted' : 'rejected');
  }
  
  const history = await getProposalHistory(projectId, accountId);
  assert.equal(history.length, 10, 'History limited to 10 entries');
  
  // Most recent should be first
  assert.equal(history[0].summary, 'Decision 14', 'Most recent decision is first');
  
  // Clean up
  await clearProposalHistory(projectId, accountId);
});

test('Proposal history handles empty state', async () => {
  const projectId = 'test-proj-empty';
  const accountId = 'test-empty@example.com';
  
  const history = await getProposalHistory(projectId, accountId);
  assert.ok(Array.isArray(history), 'Empty history is array');
  assert.equal(history.length, 0, 'Empty history is empty');
});
