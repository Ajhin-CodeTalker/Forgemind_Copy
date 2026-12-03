// Isolated browser acceptance: synthetic storage, intercepted APIs, no real account or DB.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { load } = require('./load-production.cjs');
const { buildComponentState, money } = load('../forgemind-backend/src/planning/engine/index.ts');
const origin = process.env.CORE_FLOW_WEB_URL || 'http://localhost:8081';
const output = 'docs/evidence/core-flow-2026-11-15';
const account = 'isolated-core-flow@example.test';
const now = '2026-11-15T00:00:00.000Z';
const project = { project_id: 'isolated-core-flow', user_id: account, project_name: 'TEST ONLY four-core flow', character_id: '', variant_id: '', stated_budget: 3000, stated_skill_level: 'beginner', status: 'planning', reference_brief_id: 'isolated-brief', target_completion_date: '2026-12-20', start_date: '2026-11-15', created_at: now, updated_at: now, opted_in_readiness_sharing: false };
const brief = { brief_id: project.reference_brief_id, project_id: project.project_id, character_name: 'TEST ONLY original design', reference_image: '', reference_mode: 'manual', skill_level: 'beginner', budget: 3000, target_date: project.target_completion_date, available_tools: ['Sewing kit'], available_resources: [], preferences: [], created_at: now, updated_at: now };
const component = { id: 'coat', originalAI: null, source: 'user', userCorrections: [], value: { type: 'top', name: 'TEST ONLY white coat', colors: ['#FFFFFF'], style: '', material: '', notes: '', plan: 'make' } };
const budget = { plan: { id: '11111111-1111-4111-8111-111111111111' }, version: 1, state: buildComponentState(money(300000), { skill: 'beginner', deadline: project.target_completion_date, owned: [] }, [{ id: 'coat', label: component.value.name, type: 'top', owned: false }]) };
budget.state.ledger_version = 1;
(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const results = [], errors = [], intercepted = [];
  const check = (name, success = true) => { assert.ok(success, name); results.push(name); console.log('PASS ' + name); };
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin && route.request().method() === 'GET' || ['data:', 'blob:'].includes(url.protocol)) return route.continue();
    intercepted.push({ path: url.pathname, method: route.request().method() });
    let body, status = 200;
    if (url.pathname === '/health') body = { status: 'ok', db: 'ok', aiProvider: 'unknown' };
    else if (url.pathname.includes('/planning/linked/') || url.pathname === '/planning/' + budget.plan.id || url.pathname === '/planning/preview') body = budget;
    else if (url.pathname.includes('/inventory')) body = { items: [] };
    else { status = 503; body = { error: { message: 'Isolated fixture: this service is unavailable' } }; }
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.addInitScript(({ account, project, brief, component, now }) => {
    if (localStorage.getItem('isolated-flow-seeded')) return;
    localStorage.setItem('isolated-flow-seeded', '1');
    localStorage.setItem('@forgemind:data_consent', JSON.stringify({ accepted: true, timestamp: now }));
    localStorage.setItem('@forgemind:session_token', 'ISOLATED-FIXTURE-NOT-A-REAL-SESSION');
    localStorage.setItem('@forgemind:active_session', JSON.stringify({ email: account, user_id: '22222222-2222-4222-8222-222222222222', display_name: 'Isolated fixture', is_cosplayer: true, is_organizer: false, base_body_selection: 'female', verification_status: 'not_submitted', password_hash: '' }));
    const manual = { task_id: 'manual-note', project_id: project.project_id, task_description: 'TEST ONLY keep my manual note', task_order: 1, status: 'pending', generated: false, created_at: now, updated_at: now };
    localStorage.setItem('@forgemind:projects:v1:' + encodeURIComponent(account), JSON.stringify({ version: 1, projects: [project], tasks: [manual], budgetItems: [], milestones: [] }));
    const key = '@forgemind:planning-briefs:v1:' + account;
    localStorage.setItem(key, JSON.stringify({ version: 1, briefs: [{ ...brief, status: 'look_confirmed', reference_key: key + ':image:' + brief.brief_id }] }));
    localStorage.setItem(key + ':image:' + brief.brief_id, '');
    localStorage.setItem('@forgemind:reference:v1:' + encodeURIComponent(account) + ':' + brief.brief_id, JSON.stringify({ version: 1, briefId: brief.brief_id, referenceImage: '', confirmed: true, result: null, components: [component], deletedComponents: [] }));
  }, { account, project, brief, component, now });
  try {
    await page.goto(origin + '/projects', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.getByRole('button', { name: 'Open project ' + project.project_name, exact: true }).click({ timeout: 120000 });
    await page.getByRole('heading', { name: 'Your project guide', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Continue: Review approaches and save a task plan', exact: true }).waitFor();
    check('Dashboard guide finds saved brief, confirmed components and budget');
    await page.getByRole('button', { name: 'Open planning', exact: true }).click();
    await page.getByRole('tab', { name: 'Project guide', exact: true }).waitFor();
    await page.getByRole('heading', { name: 'Your project guide', exact: true }).waitFor();
    check('Planning opens the connected guide by default');
    await page.getByRole('button', { name: 'Continue: Review approaches and save a task plan', exact: true }).click();
    await page.getByRole('button', { name: 'Review automatically prepared initial plan', exact: true }).click();
    await page.getByRole('button', { name: 'Accept task changes', exact: true }).click();
    const saved = await page.evaluate(account => JSON.parse(localStorage.getItem('@forgemind:projects:v1:' + encodeURIComponent(account))), account);
    check('Initial component tasks are saved even when a manual task already exists', saved.tasks.some(t => t.generated && t.component_id === 'coat'));
    check('Manual work survives acceptance', saved.tasks.some(t => t.task_id === 'manual-note' && !t.generated));
    check('No live or stubbed AI proposal was sent', !intercepted.some(r => /build-proposal|costume-analysis|analyze-costume/.test(r.path)));
    await page.getByRole('tab', { name: 'Project guide', exact: true }).click();
    await page.getByRole('button', { name: 'Review your saved task plan', exact: true }).waitFor();
    check('Guide updates from accepted records');
    for (const width of [320, 390, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      await page.getByRole('button', { name: 'Review your saved task plan', exact: true }).waitFor();
      check('Guide wraps without horizontal overflow at ' + width, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.setViewportSize({ width: 390, height: 900 });
    await page.getByRole('button', { name: 'Review your saved task plan', exact: true }).waitFor();
    await page.screenshot({ path: output + '/project-guide.png', fullPage: true });
    await page.getByRole('button', { name: 'All project steps (7)', exact: true }).click();
    await page.getByRole('button', { name: 'Open: Choose a character or keep your own design', exact: true }).click();
    await page.getByLabel('Search character recommendations').fill('not-a-catalog-character');
    await page.getByText(/No catalog match/).waitFor(); check('Core 2 retains manual target when library has no match');
    await page.getByRole('tab', { name: 'Attire & materials', exact: true }).click();
    await page.getByRole('button', { name: 'Manual entry and component review', exact: true }).waitFor(); check('Core 3 exposes manual review without provider availability');
    await page.getByRole('tab', { name: 'Budget', exact: true }).click();
    await page.getByText('Budget guidance', { exact: true }).waitFor(); check('Core 1 remains reachable after task planning');
    await page.getByRole('tab', { name: 'Project guide', exact: true }).click();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Review your saved task plan', exact: true }).waitFor({ timeout: 60000 }); check('Guide and saved progress recover after reload');
    check('No browser runtime errors', errors.length === 0);
  } finally {
    fs.writeFileSync(output + '/browser-results.json', JSON.stringify({ isolated_fixture: true, real_database: false, results, errors, intercepted }, null, 2));
    fs.writeFileSync(output + '/last-screen.txt', await page.locator('body').innerText());
    await page.screenshot({ path: output + '/last-screen.png', fullPage: true });
    await browser.close();
  }
  console.log(`${results.length} isolated browser checks passed.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
