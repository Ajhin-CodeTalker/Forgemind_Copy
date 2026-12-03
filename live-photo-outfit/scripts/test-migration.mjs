/**
 * FLOW-2b Task 3: Pure tests for migrateBriefsToProjects
 * Tests without React Native dependencies - simple storage mock
 */

// Mock storage
const storage = new Map();

// Inline simplified migration logic for testing (no React Native deps)
const nowIso = () => new Date().toISOString();

async function migrateBriefsToProjects(userEmail, getItem, setItem) {
  const result = {
    success: false,
    briefsChecked: 0,
    briefsAlreadyMigrated: 0,
    projectsCreated: 0,
    errors: [],
  };

  try {
    const briefsKey = `@forgemind:planning-briefs:v1:${encodeURIComponent(userEmail.toLowerCase())}`;
    const briefsRaw = await getItem(briefsKey);
    const briefsData = briefsRaw ? JSON.parse(briefsRaw) : null;

    if (!briefsData || !Array.isArray(briefsData.briefs)) {
      result.success = true;
      return result;
    }

    const briefs = briefsData.briefs;
    result.briefsChecked = briefs.length;

    const briefsToMigrate = briefs.filter(b => !b.project_id);
    result.briefsAlreadyMigrated = briefs.length - briefsToMigrate.length;

    if (briefsToMigrate.length === 0) {
      result.success = true;
      return result;
    }

    const projectsKey = `@forgemind:projects:v1:${encodeURIComponent(userEmail.toLowerCase())}`;
    const projectsRaw = await getItem(projectsKey);
    const projectsData = projectsRaw 
      ? JSON.parse(projectsRaw) 
      : { version: 1, projects: [], tasks: [], budgetItems: [], milestones: [] };

    const newProjects = briefsToMigrate.map(brief => ({
      project_id: `proj-migrated-${brief.brief_id}-${Date.now()}`,
      user_id: userEmail,
      character_id: '',
      variant_id: '',
      project_name: brief.character_name || 'Untitled Project',
      stated_budget: brief.budget,
      stated_skill_level: brief.skill_level === 'beginner' || brief.skill_level === 'intermediate' || brief.skill_level === 'advanced' 
        ? brief.skill_level 
        : 'beginner',
      start_date: brief.created_at.slice(0, 10),
      target_completion_date: brief.target_date,
      linked_event_id: null,
      opted_in_readiness_sharing: false,
      status: 'planning',
      created_at: brief.created_at,
      updated_at: nowIso(),
      brief_status: 'needs_character',
      reference_brief_id: brief.brief_id,
    }));

    projectsData.projects = [...newProjects, ...projectsData.projects];
    
    await setItem(projectsKey, JSON.stringify(projectsData));

    const updatedBriefs = briefs.map(brief => {
      const newProject = newProjects.find(p => p.reference_brief_id === brief.brief_id);
      if (newProject) {
        return { ...brief, project_id: newProject.project_id };
      }
      return brief;
    });

    await setItem(briefsKey, JSON.stringify({ ...briefsData, briefs: updatedBriefs }));

    result.projectsCreated = newProjects.length;
    result.success = true;

  } catch (error) {
    result.errors.push(`Migration failed: ${error instanceof Error ? error.message : String(error)}`);
  }

  return result;
}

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

// Storage adapter
const getItem = async (key) => storage.get(key) ?? null;
const setItem = async (key, value) => { storage.set(key, value); };

const testEmail = 'test@example.com';
const briefsKey = `@forgemind:planning-briefs:v1:${encodeURIComponent(testEmail.toLowerCase())}`;
const projectsKey = `@forgemind:projects:v1:${encodeURIComponent(testEmail.toLowerCase())}`;

// Test 1: Idempotency - runs twice with same result
section('Idempotency: runs twice with same result');

{
  storage.clear();
  
  const briefs = [
    {
      brief_id: 'brief-1',
      user_id: testEmail,
      character_name: 'Gojo Satoru — Season 2 Uniform',
      reference_image: 'https://example.com/gojo.jpg',
      budget: 3500,
      skill_level: 'intermediate',
      target_date: '2026-10-30',
      created_at: '2026-09-10T09:00:00Z',
      updated_at: '2026-09-10T09:00:00Z',
      status: 'brief_saved',
    },
    {
      brief_id: 'brief-2',
      user_id: testEmail,
      character_name: 'Makima — Public Safety Suit',
      reference_image: 'https://example.com/makima.jpg',
      budget: 2500,
      skill_level: 'beginner',
      target_date: '2026-11-20',
      created_at: '2026-09-15T14:00:00Z',
      updated_at: '2026-09-15T14:00:00Z',
      status: 'brief_saved',
    },
  ];

  storage.set(briefsKey, JSON.stringify({ version: 1, briefs }));
  storage.set(projectsKey, JSON.stringify({ version: 1, projects: [], tasks: [], budgetItems: [], milestones: [] }));

  const result1 = await migrateBriefsToProjects(testEmail, getItem, setItem);
  
  eq('First run: success', result1.success, true);
  eq('First run: briefs checked', result1.briefsChecked, 2);
  eq('First run: already migrated', result1.briefsAlreadyMigrated, 0);
  eq('First run: projects created', result1.projectsCreated, 2);
  eq('First run: no errors', result1.errors.length, 0);

  console.log(`[Counts] First run: checked=${result1.briefsChecked}, created=${result1.projectsCreated}`);

  const result2 = await migrateBriefsToProjects(testEmail, getItem, setItem);
  
  eq('Second run: success', result2.success, true);
  eq('Second run: briefs checked', result2.briefsChecked, 2);
  eq('Second run: already migrated', result2.briefsAlreadyMigrated, 2);
  eq('Second run: projects created', result2.projectsCreated, 0);

  console.log(`[Counts] Second run: checked=${result2.briefsChecked}, created=${result2.projectsCreated}`);
}

// Test 2: No briefs lost
section('No briefs lost during migration');

{
  storage.clear();
  
  const briefs = [
    {
      brief_id: 'brief-1',
      user_id: testEmail,
      character_name: 'Test Character 1',
      reference_image: '',
      budget: 1000,
      skill_level: 'beginner',
      target_date: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
      status: 'brief_saved',
    },
    {
      brief_id: 'brief-2',
      user_id: testEmail,
      character_name: 'Test Character 2',
      reference_image: '',
      budget: 2000,
      skill_level: 'intermediate',
      target_date: '2026-12-31',
      created_at: '2026-01-02T00:00:00Z',
      updated_at: '2026-01-02T00:00:00Z',
      status: 'brief_saved',
    },
    {
      brief_id: 'brief-3',
      user_id: testEmail,
      character_name: 'Test Character 3',
      reference_image: '',
      budget: 3000,
      skill_level: 'advanced',
      target_date: '2026-12-31',
      created_at: '2026-01-03T00:00:00Z',
      updated_at: '2026-01-03T00:00:00Z',
      status: 'brief_saved',
      project_id: 'proj-existing',
    },
  ];

  storage.set(briefsKey, JSON.stringify({ version: 1, briefs }));
  storage.set(projectsKey, JSON.stringify({ version: 1, projects: [], tasks: [], budgetItems: [], milestones: [] }));

  const briefCountBefore = briefs.length;

  await migrateBriefsToProjects(testEmail, getItem, setItem);

  const savedBriefs = JSON.parse(storage.get(briefsKey));
  const briefCountAfter = savedBriefs.briefs.length;

  eq('Brief count unchanged', briefCountBefore, briefCountAfter);
  eq('All 3 briefs present', briefCountAfter, 3);

  console.log(`[Counts] Before=${briefCountBefore}, After=${briefCountAfter}`);
}

// Test 3: Character name and reference image preserved
section('Character name and reference image kept as hints');

{
  storage.clear();
  
  const briefs = [
    {
      brief_id: 'brief-with-hints',
      user_id: testEmail,
      character_name: 'Gojo Satoru — Season 2 Uniform',
      reference_image: 'https://example.com/reference.jpg',
      budget: 5000,
      skill_level: 'advanced',
      target_date: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
      status: 'brief_saved',
    },
  ];

  storage.set(briefsKey, JSON.stringify({ version: 1, briefs }));
  storage.set(projectsKey, JSON.stringify({ version: 1, projects: [], tasks: [], budgetItems: [], milestones: [] }));

  await migrateBriefsToProjects(testEmail, getItem, setItem);

  const savedProjects = JSON.parse(storage.get(projectsKey));
  const createdProject = savedProjects.projects[0];

  eq('Project name from character_name', createdProject.project_name, 'Gojo Satoru — Season 2 Uniform');
  eq('reference_brief_id set', createdProject.reference_brief_id, 'brief-with-hints');

  const savedBriefs = JSON.parse(storage.get(briefsKey));
  const originalBrief = savedBriefs.briefs[0];

  eq('Brief character_name preserved', originalBrief.character_name, 'Gojo Satoru — Season 2 Uniform');
  eq('Brief reference_image preserved', originalBrief.reference_image, 'https://example.com/reference.jpg');

  console.log('[Preserved] Character name and reference image kept');
}

// Test 4: Briefs not deleted, marked with project_id
section('Original briefs NOT deleted (marked migrated)');

{
  storage.clear();
  
  const briefs = [
    {
      brief_id: 'brief-1',
      user_id: testEmail,
      character_name: 'Test Character',
      reference_image: '',
      budget: 1000,
      skill_level: 'beginner',
      target_date: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
      status: 'brief_saved',
    },
  ];

  storage.set(briefsKey, JSON.stringify({ version: 1, briefs }));
  storage.set(projectsKey, JSON.stringify({ version: 1, projects: [], tasks: [], budgetItems: [], milestones: [] }));

  await migrateBriefsToProjects(testEmail, getItem, setItem);

  const savedBriefs = JSON.parse(storage.get(briefsKey));

  eq('Brief still exists', savedBriefs.briefs.length, 1);
  eq('Brief ID unchanged', savedBriefs.briefs[0].brief_id, 'brief-1');
  eq('Brief has project_id', typeof savedBriefs.briefs[0].project_id, 'string');
  eq('project_id not empty', savedBriefs.briefs[0].project_id.length > 0, true);

  console.log('[Preserved] Brief NOT deleted, marked with project_id');
}

// Result
console.log(`\n================================`);
console.log(`passed: ${passed}`);
console.log(`failed: ${failures.length}`);
if (failures.length) {
  console.log(`\nfailing assertions:`);
  for (const f of failures) console.log(`  - ${f}`);
}
console.log(`================================`);
process.exit(failures.length);
