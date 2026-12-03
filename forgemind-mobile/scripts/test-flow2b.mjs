/**
 * FLOW-2b Task 6: Pure tests for character selection, save idempotency, and status transitions
 * Tests REAL setProjectCharacter and setReferenceBrief from projectUpdates.ts module
 */

import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const buildDir = path.join(root, '.purity-build');

// Create require to access compiled code
const require = createRequire(import.meta.url);

// Import REAL functions from compiled projectUpdates module
let setProjectCharacter, setReferenceBrief, createProject;
try {
  const module = require(path.join(buildDir, 'utils', 'projectUpdates.js'));
  setProjectCharacter = module.setProjectCharacter;
  setReferenceBrief = module.setReferenceBrief;
  createProject = module.createProject;
} catch (error) {
  console.error('ERROR: projectUpdates module not compiled.');
  console.error('Run: npx tsc -p src/utils/__tests__/tsconfig.pure.json');
  console.error(error.message);
  process.exit(2);
}

console.log('[REAL FUNCTION TEST] Using functions from projectUpdates.ts module');
console.log('[IMPORT] createProject: src/utils/projectUpdates.ts');
console.log('[IMPORT] setProjectCharacter: src/utils/projectUpdates.ts:73-102');
console.log('[IMPORT] setReferenceBrief: src/utils/projectUpdates.ts:110-125');
console.log('');

// Test helpers
let passed = 0;
const failures = [];

const eq = (label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    passed++;
    console.log(`PASS  ${label}`);
  } else {
    failures.push(label);
    console.log(`FAIL  ${label}`);
    console.log(`        expected ${JSON.stringify(expected)}`);
    console.log(`        actual   ${JSON.stringify(actual)}`);
  }
};

const section = (title) => console.log(`\n--- ${title} ---`);

const testEmail = 'test@example.com';

// Test 1: Choosing character sets correct status and IDs
section('Test 1: Choosing character sets character_id, variant_id, brief_status=character_chosen');

{
  const projects = [
    {
      project_id: 'proj-1',
      user_id: testEmail,
      project_name: 'Test Project',
      brief_status: 'needs_character',
      skill_level: 'beginner',
      budget: 1000,
      target_date: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    },
  ];

  const updated = setProjectCharacter(projects, 'proj-1', 'char-123', 'var-456');

  eq('character_id set', updated[0].character_id, 'char-123');
  eq('variant_id set', updated[0].variant_id, 'var-456');
  eq('brief_status changed to character_chosen', updated[0].brief_status, 'character_chosen');
  eq('updated_at changed', updated[0].updated_at !== projects[0].updated_at, true);
  eq('other fields unchanged', updated[0].project_name, 'Test Project');
  eq('user_id unchanged', updated[0].user_id, testEmail);

  console.log(`[Status] needs_character → character_chosen`);
}

// Test 2: Save-to-project is idempotent
section('Test 2: Save-to-project is idempotent (double save = same result)');

{
  const projects = [
    {
      project_id: 'proj-2',
      user_id: testEmail,
      project_name: 'Test Project 2',
      brief_status: 'character_chosen',
      character_id: 'char-999',
      variant_id: 'var-888',
      skill_level: 'beginner',
      budget: 2000,
      target_date: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T10:00:00Z',
    },
  ];

  const firstSave = setReferenceBrief(projects, 'proj-2', 'brief-777', testEmail);
  const secondSave = setReferenceBrief(firstSave, 'proj-2', 'brief-777', testEmail);

  eq('reference_brief_id set on first save', firstSave[0].reference_brief_id, 'brief-777');
  eq('brief_status changed to look_confirmed', firstSave[0].brief_status, 'look_confirmed');
  eq('reference_brief_id same on second save', secondSave[0].reference_brief_id, 'brief-777');
  eq('brief_status still look_confirmed', secondSave[0].brief_status, 'look_confirmed');
  eq('character_id unchanged', secondSave[0].character_id, 'char-999');
  eq('variant_id unchanged', secondSave[0].variant_id, 'var-888');

  console.log(`[Idempotency] Double save: reference_brief_id and brief_status stable`);
}

// Test 3: Status NEVER goes backward (MUST FAIL until guard is added)
section('Test 3: Status NEVER goes backward (look_confirmed must not become character_chosen)');

{
  // Start with look_confirmed status
  let projects = [
    {
      project_id: 'proj-3',
      user_id: testEmail,
      project_name: 'Test Project 3',
      brief_status: 'look_confirmed',
      character_id: 'char-111',
      variant_id: 'var-222',
      reference_brief_id: 'brief-333',
      skill_level: 'intermediate',
      budget: 3000,
      target_date: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T10:00:00Z',
    },
  ];

  eq('Initial status', projects[0].brief_status, 'look_confirmed');
  console.log(`[Step 1] Initial: look_confirmed`);

  // Attempt to re-choose character (should NOT downgrade status)
  const afterCharacterChange = setProjectCharacter(projects, 'proj-3', 'char-444', 'var-555');
  
  // NEW REQUIREMENT: Status must NOT go backward
  eq('Status MUST stay look_confirmed', afterCharacterChange[0].brief_status, 'look_confirmed');
  eq('Character updated', afterCharacterChange[0].character_id, 'char-444');
  eq('Variant updated', afterCharacterChange[0].variant_id, 'var-555');
  
  console.log(`[GUARD] Status stayed at look_confirmed despite character change`);

  // Test forward progression
  projects = [
    {
      project_id: 'proj-4',
      user_id: testEmail,
      project_name: 'Test Project 4',
      brief_status: 'needs_character',
      skill_level: 'beginner',
      budget: 1000,
      target_date: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    },
  ];

  // Forward: needs_character → character_chosen
  projects = setProjectCharacter(projects, 'proj-4', 'char-aaa', 'var-bbb');
  eq('Forward: needs_character → character_chosen', projects[0].brief_status, 'character_chosen');

  // Forward: character_chosen → look_confirmed
  projects = setReferenceBrief(projects, 'proj-4', 'brief-ccc', testEmail);
  eq('Forward: character_chosen → look_confirmed', projects[0].brief_status, 'look_confirmed');

  console.log(`[OK] Forward progression: needs_character → character_chosen → look_confirmed works`);
}

// Test 4: Only matching project is updated
section('Test 4: Only matching project_id is updated');

{
  const projects = [
    {
      project_id: 'proj-a',
      user_id: testEmail,
      project_name: 'Project A',
      brief_status: 'needs_character',
      skill_level: 'beginner',
      budget: 1000,
      target_date: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    },
    {
      project_id: 'proj-b',
      user_id: testEmail,
      project_name: 'Project B',
      brief_status: 'needs_character',
      skill_level: 'intermediate',
      budget: 2000,
      target_date: '2026-12-31',
      created_at: '2026-01-02T00:00:00Z',
      updated_at: '2026-01-02T00:00:00Z',
    },
  ];

  const updated = setProjectCharacter(projects, 'proj-a', 'char-aaa', 'var-bbb');

  eq('Project A updated', updated[0].brief_status, 'character_chosen');
  eq('Project A has character_id', updated[0].character_id, 'char-aaa');
  eq('Project B unchanged', updated[1].brief_status, 'needs_character');
  eq('Project B has no character_id', updated[1].character_id, undefined);

  console.log(`[Isolation] Only target project updated`);
}

// Test 5: Reference brief save only affects matching user
section('Test 5: setReferenceBrief only updates project with matching user_id');

{
  const otherEmail = 'other@example.com';
  const projects = [
    {
      project_id: 'proj-owner',
      user_id: testEmail,
      project_name: 'Owner Project',
      brief_status: 'character_chosen',
      character_id: 'char-123',
      variant_id: 'var-456',
      skill_level: 'beginner',
      budget: 1000,
      target_date: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    },
    {
      project_id: 'proj-other',
      user_id: otherEmail,
      project_name: 'Other User Project',
      brief_status: 'character_chosen',
      character_id: 'char-789',
      variant_id: 'var-012',
      skill_level: 'intermediate',
      budget: 2000,
      target_date: '2026-12-31',
      created_at: '2026-01-02T00:00:00Z',
      updated_at: '2026-01-02T00:00:00Z',
    },
  ];

  const updated = setReferenceBrief(projects, 'proj-owner', 'brief-999', testEmail);

  eq('Owner project updated', updated[0].brief_status, 'look_confirmed');
  eq('Owner reference_brief_id set', updated[0].reference_brief_id, 'brief-999');
  eq('Other user project unchanged', updated[1].brief_status, 'character_chosen');
  eq('Other user has no reference_brief_id', updated[1].reference_brief_id, undefined);

  console.log(`[User isolation] setReferenceBrief checks user_id`);

  // Try to update other user's project - should not work
  const attemptOther = setReferenceBrief(projects, 'proj-other', 'brief-888', testEmail);
  eq('Other user project still unchanged', attemptOther[1].brief_status, 'character_chosen');
  eq('Other user reference_brief_id not set', attemptOther[1].reference_brief_id, undefined);

  console.log(`[Security] Cannot update other user's project`);
}

// Test 6: createProject sets linked_event_id to null
section('Test 6: createProject never auto-links an event');

{
  const input = {
    project_name: 'New Project',
    stated_budget: 3000,
    stated_skill_level: 'beginner',
    start_date: '2026-11-08',
    target_completion_date: '2026-12-31',
    opted_in_readiness_sharing: false,
    brief_status: 'needs_character',
  };

  const project = createProject(input, testEmail);

  eq('linked_event_id is null', project.linked_event_id, null);
  eq('project_name set', project.project_name, 'New Project');
  eq('user_id set', project.user_id, testEmail);
  eq('status is planning', project.status, 'planning');
  eq('brief_status set', project.brief_status, 'needs_character');

  console.log(`[New projects] linked_event_id: null (no auto-linking)`);
}

// Result
console.log(`\n================================`);
console.log(`[FLOW-2b Task 6] passed: ${passed}`);
console.log(`[FLOW-2b Task 6] failed: ${failures.length}`);
if (failures.length) {
  console.log(`\nfailing assertions:`);
  for (const f of failures) console.log(`  - ${f}`);
}
console.log(`================================`);
console.log(`\n[STATUS GUARD] Test 3 enforces: status never goes backward`);
console.log(`[GUARD] look_confirmed must not become character_chosen`);

process.exit(failures.length);
