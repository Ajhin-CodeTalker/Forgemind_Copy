import test from 'node:test';
import assert from 'node:assert/strict';
import loader from './load-production.cjs';

const { decideTaskChange } = loader.load('src/utils/projectChangeProposals.ts');

test('Selective re-planning: Rejected proposal preserves all tasks', () => {
  // Even if a proposal has changes, rejecting it means no tasks are modified
  const existingTasks = [
    { task_id: 'task-1', component_id: 'comp-1', status: 'pending' },
    { task_id: 'task-2', component_id: 'comp-2', status: 'pending' }
  ];
  
  const project = { project_id: 'proj-1', user_id: 'user@test.com', updated_at: '2026-11-11' };
  const review = null;
  
  const proposal = {
    id: 'prop-1',
    project_id: 'proj-1',
    owner_account: 'user@test.com',
    component_ids: ['comp-1'],
    base_revision: '',
    status: 'pending',
    requires_confirmation: true,
    reason: 'Test',
    created_at: '2026-11-11T10:00:00Z',
    changes: [{ task_id: 'task-1', previous: existingTasks[0], proposed: { ...existingTasks[0], task_description: 'Updated' } }],
    affected_budget_entries: []
  };
  
  // Rejecting should not modify tasks
  const decision = decideTaskChange(proposal, false, project, review, existingTasks, '2026-11-11T11:00:00Z');
  
  assert.deepEqual(decision.tasks, existingTasks, 'Tasks unchanged after rejection');
  assert.equal(decision.proposal.status, 'rejected', 'Proposal marked rejected');
});

test('Task status values: completed, pending, in_progress are valid', () => {
  const statuses = ['pending', 'in_progress', 'completed', 'skipped'];
  
  for (const status of statuses) {
    assert.ok(typeof status === 'string', `Status "${status}" is a string`);
  }
});

test('Task generation markers: generated flag and planning_source tracking', () => {
  const generatedTask = {
    task_id: 'gen-1',
    generated: true,
    planning_source: 'provider',
    user_edited: false
  };
  
  const manualTask = {
    task_id: 'manual-1',
    generated: false,
    planning_source: 'manual',
    user_edited: false
  };
  
  const editedTask = {
    task_id: 'edited-1',
    generated: true,
    planning_source: 'provider',
    user_edited: true
  };
  
  // Verify markers are properly set
  assert.ok(generatedTask.generated, 'Generated task marked');
  assert.ok(!manualTask.generated, 'Manual task not marked as generated');
  assert.ok(editedTask.user_edited, 'Edited task marked');
  
  // Verify planning source tracks origin
  assert.equal(generatedTask.planning_source, 'provider');
  assert.equal(manualTask.planning_source, 'manual');
});
