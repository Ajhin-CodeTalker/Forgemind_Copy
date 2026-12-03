// Isolated UI fixtures only. No real login, backend writes or inference calls.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const phase = process.argv[2] || 'before';
const account = 'task04b-ui@example.test';
const title = 'Moonlit lavender adventurer costume with handmade embroidered accessories';
const project = { project_id: 'proj-task04b-ui', user_id: account, project_name: title, character_id: 'char-gojo', variant_id: '', stated_budget: 1234567.89, stated_skill_level: 'beginner', status: 'planning', brief_status: 'look_confirmed', reference_brief_id: 'brief-task04b-ui', target_completion_date: '2026-12-20', start_date: '2026-11-10', created_at: '2026-11-10', updated_at: '2026-11-10', opted_in_readiness_sharing: false };
const brief = { version: 1, brief_id: project.reference_brief_id, project_id: project.project_id, character_name: 'Original moonlit adventurer', reference_image: '', reference_mode: 'manual', skill_level: 'beginner', budget: project.stated_budget, target_date: project.target_completion_date, available_tools: ['Sewing kit'], available_resources: ['Black boots'], preferences: ['Comfortable sleeves'], created_at: '2026-11-10T00:00:00.000Z', updated_at: '2026-11-10T00:00:00.000Z' };
const component = { id: 'piece-ui', originalAI: null, source: 'user', userCorrections: [], value: { type: 'top', name: 'Lavender embroidered long-sleeved coat', colors: ['#800080'], style: '', material: 'Cotton', notes: 'Comfortable sleeves', plan: 'make' } };
(async () => {
 fs.mkdirSync('docs/evidence/task04c', { recursive: true });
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

 const navigation=[], layouts=[];
 const origin='http://localhost:8081', dashboard='/projects/'+project.project_id, planning=dashboard+'/planning';
 const checkUrl=async path=>{await page.waitForURL(u=>u.origin===origin&&u.pathname+u.search===path);assert.equal(new URL(page.url()).origin,origin);};
 const step=async(action,work,path)=>{const before=page.url();await work();await checkUrl(path);navigation.push({width:page.viewportSize().width,action,before,after:page.url(),pass:true});};
 const capture=async screen=>{
  await page.waitForTimeout(300);
  const result=await page.evaluate(()=>({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return !e.closest('[aria-hidden="true"]')&&r.width&&getComputedStyle(e).display!=='none'&&(r.right>innerWidth+1||r.left< -1);}).slice(0,10).map(e=>({text:e.textContent.slice(0,60),width:e.getBoundingClientRect().width}))}));
  layouts.push({screen,width:page.viewportSize().width,...result});
  await page.screenshot({path:'docs/evidence/task04c/'+screen+'-'+page.viewportSize().width+'.png'});
  assert.equal(result.documentWidth,result.viewport);assert.equal(result.overflow.length,0);
 };
 try {
  for(const width of [320,360,375,390,768,1366]) {
   await page.setViewportSize({width,height:900});
   await page.goto(origin,{waitUntil:'domcontentloaded',timeout:120000});
   await page.getByText(title,{exact:true}).first().waitFor({timeout:60000});
   await step('Home to dashboard',()=>page.getByText(title,{exact:true}).first().click(),dashboard);
   await capture('dashboard');
   await step('Dashboard to Planning',()=>page.getByRole('button',{name:'Open planning',exact:true}).click(),planning);
   await capture('planning');
   await step('Planning browser Back',()=>page.goBack(),dashboard);
   await step('Planning browser Forward',()=>page.goForward(),planning);
   await step('Return to dashboard',()=>page.goBack(),dashboard);
   const briefing='/briefing?projectId='+project.project_id;
   await step('Dashboard to briefing',()=>page.getByRole('button',{name:'Edit project brief',exact:true}).click(),briefing);
   await page.getByLabel('Character and outfit name',{exact:true}).waitFor(); await capture('briefing');
   await step('Briefing browser Back',()=>page.goBack(),dashboard);
   await step('Briefing browser Forward',()=>page.goForward(),briefing);
   await step('Briefing Back again',()=>page.goBack(),dashboard);
   await step('Dashboard to Characters tab',()=>page.getByLabel('Characters',{exact:true}).click(),'/characters');
   await step('Characters browser Back',()=>page.goBack(),dashboard);
   await step('Characters browser Forward',()=>page.goForward(),'/characters');
   await step('Characters Back again',()=>page.goBack(),dashboard);
   await step('Dashboard to Marketplace tab',()=>page.getByLabel('Marketplace',{exact:true}).click(),'/marketplace');
   await step('Marketplace browser Back',()=>page.goBack(),dashboard);
   await step('Marketplace browser Forward',()=>page.goForward(),'/marketplace');
   await step('Marketplace Back again',()=>page.goBack(),dashboard);
   await step('Open briefing for save',()=>page.getByRole('button',{name:'Edit project brief',exact:true}).click(),briefing);
   await page.getByLabel('Character and outfit name',{exact:true}).waitFor();
   await step('Brief save returns to existing dashboard',()=>page.getByRole('button',{name:'Save project brief',exact:true}).click(),dashboard);
   await step('Single visible Back after save returns Home',()=>page.getByRole('link',{name:'Go back',exact:true}).click(),'/');
   await step('Direct project URL',()=>page.goto(origin+dashboard,{waitUntil:'domcontentloaded'}),dashboard);
   await page.getByRole('button',{name:'Edit project brief',exact:true}).waitFor();
   await step('Refresh project URL',()=>page.reload({waitUntil:'domcontentloaded'}),dashboard);
   await page.getByRole('button',{name:'Edit project brief',exact:true}).waitFor();await capture('refreshed-project');
   await step('Direct planning URL',()=>page.goto(origin+planning,{waitUntil:'domcontentloaded'}),planning);
   await page.getByText('Project information and task proposals',{exact:true}).waitFor();
   console.log('PASS navigation width '+width);
  }
  await page.goto(origin+'/projects/proj-not-owned',{waitUntil:'domcontentloaded'});
  await page.getByText('Project not found',{exact:true}).waitFor();
  navigation.push({action:'unknown project URL is unavailable, not another project',after:page.url(),pass:true});
  assert.equal(errors.length,0);
 } catch(e) {
  navigation.push({action:'execution failure',after:page.url(),message:e.message,pass:false});throw e;
 } finally {
  fs.writeFileSync('docs/evidence/task04c/browser-navigation.json',JSON.stringify({status:navigation.some(r=>!r.pass)||errors.length?'FAIL':'PASS',fixture:true,navigation,layouts,errors,interceptedRequests:requests},null,2));
  await browser.close();
 }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
