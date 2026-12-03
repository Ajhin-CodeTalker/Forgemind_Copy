// Isolated UI fixtures only. No real login, backend writes or inference calls.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const phase = process.argv[2] || 'before';
const evidenceDir = process.env.FORGEMIND_UI_EVIDENCE_DIR || 'docs/evidence/task04b';
const account = 'task04b-ui@example.test';
const title = 'Moonlit lavender adventurer costume with handmade embroidered accessories';
const project = { project_id: 'proj-task04b-ui', user_id: account, project_name: title, character_id: 'char-gojo', variant_id: '', stated_budget: 1234567.89, stated_skill_level: 'beginner', status: 'planning', brief_status: 'look_confirmed', reference_brief_id: 'brief-task04b-ui', target_completion_date: '2026-12-20', start_date: '2026-11-10', created_at: '2026-11-10', updated_at: '2026-11-10', opted_in_readiness_sharing: false };
const brief = { version: 1, brief_id: project.reference_brief_id, project_id: project.project_id, character_name: 'Original moonlit adventurer', reference_image: '', reference_mode: 'manual', skill_level: 'beginner', budget: project.stated_budget, target_date: project.target_completion_date, available_tools: ['Sewing kit'], available_resources: ['Black boots'], preferences: ['Comfortable sleeves'], created_at: '2026-11-10T00:00:00.000Z', updated_at: '2026-11-10T00:00:00.000Z' };
const component = { id: 'piece-ui', originalAI: null, source: 'user', userCorrections: [], value: { type: 'top', name: 'Lavender embroidered long-sleeved coat', colors: ['#800080'], style: '', material: 'Cotton', notes: 'Comfortable sleeves', plan: 'make' } };
(async () => {
 fs.mkdirSync(evidenceDir, { recursive: true });
 const browser = await chromium.launch({ headless: true });
 const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
 const page = await context.newPage(); const errors = [], requests = [], results = [];
 page.on('pageerror', e => errors.push(e.message));
 await page.route('**/*', route => {
  const url = new URL(route.request().url());
  if (url.port === '8081' && route.request().method() === 'GET' || ['data:', 'blob:'].includes(url.protocol)) return route.continue();
  requests.push({ path: url.pathname, method: route.request().method() });
  return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { message: 'Isolated UI fixture: backend unavailable' } }) });
 });
 await page.addInitScript(({ account, project, brief, component }) => {
  if (location.hostname !== 'localhost') return;
  if (localStorage.getItem('task04b-seeded')) return;
  localStorage.setItem('task04b-seeded', '1');
  localStorage.setItem('@forgemind:data_consent', JSON.stringify({ accepted: true, timestamp: '2026-11-10' }));
  localStorage.setItem('@forgemind:active_session', JSON.stringify({ email: account, user_id: '11111111-1111-4111-8111-111111111111', display_name: 'UI review fixture', is_cosplayer: true, is_organizer: false, base_body_selection: 'female', verification_status: 'not_submitted', password_hash: '' }));
  localStorage.setItem(`@forgemind:projects:v1:${encodeURIComponent(account)}`, JSON.stringify({ version: 1, projects: [project], tasks: [], budgetItems: [], milestones: [] }));
  const key = `@forgemind:planning-briefs:v1:${account}`;
  localStorage.setItem(key, JSON.stringify({ version: 1, briefs: [{ ...brief, status: 'look_confirmed', reference_key: `${key}:image:${brief.brief_id}` }] }));
  localStorage.setItem(`${key}:image:${brief.brief_id}`, '');
  localStorage.setItem(`@forgemind:reference:v1:${encodeURIComponent(account)}:${brief.brief_id}`, JSON.stringify({ version: 1, briefId: brief.brief_id, referenceImage: '', confirmed: true, result: null, components: [component], deletedComponents: [] }));
 }, { account, project, brief, component });
 try {
  await page.goto('http://localhost:8081', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.getByText(title, { exact: true }).first().click({ timeout: 60000 });
  for (const width of [320, 360, 375, 390, 768, 1366]) {
   await page.setViewportSize({ width, height: 900 }); await page.waitForTimeout(500);
   await page.screenshot({ path: `${evidenceDir}/${phase}-dashboard-${width}.png`, fullPage: true });
   results.push({ screen: 'dashboard', width, ...(await page.evaluate(() => ({ viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, overflow: [...document.querySelectorAll('*')].filter(e => { const r=e.getBoundingClientRect(); return r.width && (r.right>innerWidth+1 || r.left < -1) && getComputedStyle(e).display!=='none'; }).slice(0,12).map(e=>({text:e.textContent.slice(0,80),width:e.getBoundingClientRect().width})) }))) });
  }
  fs.writeFileSync(`${evidenceDir}/${phase}-dashboard.txt`, await page.locator('body').innerText());
  if (phase === 'after') {
   for (const width of [320,1366]) {
    await page.setViewportSize({ width, height: 900 });
    for (const section of ['Project summary','AI planning tools','Project components','Task overview','Linked Event']) {
     await page.getByText(section, { exact: true }).scrollIntoViewIfNeeded();
     await page.screenshot({ path: `${evidenceDir}/after-section-${section.toLowerCase().replaceAll(' ','-')}-${width}.png` });
    }
   }
   const capture = async screen => {
    for (const width of [320, 360, 375, 390, 768, 1366]) {
     await page.setViewportSize({ width, height: 900 }); await page.waitForTimeout(350);
     const layout = await page.evaluate(() => ({ viewport: innerWidth, documentWidth: document.documentElement.scrollWidth,
      overflow: [...document.querySelectorAll('*')].filter(e => { const r=e.getBoundingClientRect(); return !e.closest('[aria-hidden="true"]') && r.width && (r.right>innerWidth+1 || r.left < -1) && getComputedStyle(e).display!=='none'; }).slice(0,15).map(e=>({text:e.textContent.slice(0,80),width:e.getBoundingClientRect().width})) }));
     results.push({ screen, width, ...layout });
     await page.screenshot({ path: `${evidenceDir}/after-${screen}-${width}.png` });
    }
   };
   await page.getByRole('button', { name: 'Edit project brief', exact: true }).click();
   await page.getByLabel('Character and outfit name', { exact: true }).waitFor();
   assert.equal(await page.getByLabel('Character and outfit name', { exact: true }).inputValue(), brief.character_name);
   await capture('brief');
   await page.getByLabel('Available tools', { exact: true }).fill('Sewing kit\nMeasuring tape');
   await page.getByRole('button', { name: 'Save project brief', exact: true }).click();
   await page.getByRole('button', { name: 'Edit components', exact: true }).waitFor();
   await page.getByRole('button', { name: 'Edit components', exact: true }).click();
   await page.getByRole('tab', { name: 'Check pieces', exact: true }).click();
   await capture('components');
   await page.getByRole('button', { name: 'Edit confirmed pieces', exact: true }).click();
   await page.getByRole('button', { name: 'Continue editing', exact: true }).click();
   await page.getByRole('button', { name: 'Edit component', exact: true }).click();
   await capture('component-editor');
   await page.getByLabel('Description and notes', { exact: true }).fill('Handmade sleeves and lining');
   await page.getByRole('button', { name: 'Save piece', exact: true }).click();
   await page.getByRole('button', { name: 'Add missed piece', exact: true }).click();
   await page.getByLabel('Name', { exact: true }).fill('Removable embroidered belt');
   await page.getByRole('button', { name: 'Save piece', exact: true }).click();
   await page.getByRole('button', { name: 'Edit component', exact: true }).last().click();
   await page.getByRole('button', { name: 'Delete piece', exact: true }).click();
   await capture('remove-confirmation');
   await page.getByRole('button', { name: 'Remove component', exact: true }).click();
   await page.getByRole('button', { name: 'Confirm components', exact: true }).first().click();
   await page.getByRole('dialog').last().getByRole('button', { name: 'Confirm components', exact: true }).click();
   await page.getByRole('tab', { name: 'Check pieces', exact: true }).click();
   const stored = await page.evaluate(({ account, briefId }) => JSON.parse(localStorage.getItem(`@forgemind:reference:v1:${encodeURIComponent(account)}:${briefId}`)), { account, briefId: brief.brief_id });
   assert.equal(stored.confirmed, true); assert.equal(stored.components.length, 1); assert.equal(stored.components[0].id, component.id); assert.equal(stored.components[0].value.notes, 'Handmade sleeves and lining'); assert.equal(stored.deletedComponents.length, 1);
   results.push({ interaction: 'manual components unlock, edit, add, remove, confirm with stable original ID and deletion history', pass: true });
   const back = page.getByRole('link', { name: 'Go back', exact: true });
   if (await back.count()) await back.click();
   await page.getByRole('button', { name: 'Open planning', exact: true }).click();
   await capture('planning');
   for (let n=0;n<5 && !(await page.getByRole('button', { name: 'Start a new project', exact: true }).count());n++) {
    await page.getByRole('link', { name: 'Go back', exact: true }).click();
    await page.waitForTimeout(400);
   }
   await page.getByRole('button', { name: 'Start a new project', exact: true }).click();
   await capture('creation');
   await page.getByLabel('Project name', { exact: true }).fill('Manual UI acceptance costume');
   await page.getByLabel('Budget in Philippine pesos', { exact: true }).fill('5000');
   await page.getByLabel('Target date', { exact: true }).fill('2026-12-25');
   await page.getByRole('button', { name: 'Save brief', exact: true }).click();
   await page.getByRole('button', { name: 'Edit project brief', exact: true }).waitFor();
   results.push({ interaction: 'named image-free project creation and saved overview', pass: true });
   for (const name of ['Characters','My Items','Marketplace','Profile','Home']) { await page.getByText(name, { exact: true }).last().click(); }
   results.push({ interaction: 'five existing navigation tabs remain accessible', pass: true });
   const overviewUrl = page.url();
   await page.getByRole('button', { name: 'Open planning', exact: true }).click();
   const planningUrl = page.url();
   await page.goBack(); await page.waitForTimeout(500);
   results.push({ interaction: 'browser Back returns from Planning to overview', pass: await page.getByRole('button', { name: 'Edit project brief', exact: true }).isVisible(), overviewUrl, planningUrl, returnedUrl: page.url() });
   assert.equal(results.filter(r=>r.screen).length,42);
   assert.ok(results.filter(r=>r.screen).every(r=>r.documentWidth<=r.viewport && r.overflow.length===0),'A tested layout overflows');
   assert.equal(errors.length,0,'Uncaught browser errors');
  }
 } finally {
  fs.writeFileSync(`${evidenceDir}/${phase}-last-screen.txt`, await page.locator('body').innerText());
  await page.screenshot({ path: `${evidenceDir}/${phase}-last-screen.png` });
  const layouts=results.filter(r=>r.screen), expected=phase==='after'?42:6;
  const layoutStatus=layouts.length!==expected?'INCOMPLETE':layouts.some(r=>r.documentWidth>r.viewport||r.overflow.length)?'FAIL':'PASS';
  const navigation=results.find(r=>r.interaction==='browser Back returns from Planning to overview');
  fs.writeFileSync(`${evidenceDir}/${phase}-browser.json`, JSON.stringify({ fixture: true, status: errors.length?'FAIL':layoutStatus!=='PASS'?'INCOMPLETE':navigation?.pass===false?'PARTIAL':'PASS', layout_status:layoutStatus, browser_back_status:navigation?(navigation.pass?'PASS':'FAIL'):'NOT RUN', results, errors, interceptedRequests: requests }, null, 2));
  await browser.close();
 }
})().catch(e => { console.error(e.message); process.exitCode = 1; });
