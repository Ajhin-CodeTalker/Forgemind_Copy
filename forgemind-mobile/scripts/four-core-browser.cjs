// Isolated UI fixtures only. No real login, backend writes or inference calls.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const phase = 'core-ui';
const evidenceDir = 'docs/evidence/four-core-completion';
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
  if (url.pathname === '/health') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'ok', db: 'ok', aiProvider: 'gemini' }) });
  if (url.port === '8891' && route.request().method() === 'GET' || ['data:', 'blob:'].includes(url.protocol)) return route.continue();
  requests.push({ path: url.pathname, method: route.request().method() });
  return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { message: 'Isolated UI fixture: backend unavailable' } }) });
 });
 await page.addInitScript(({ account, project, brief, component }) => {
  if (location.hostname !== 'localhost') return;
  if (localStorage.getItem('task04b-seeded')) return;
  localStorage.setItem('task04b-seeded', '1');
  localStorage.setItem('@forgemind:data_consent', JSON.stringify({ accepted: true, timestamp: '2026-11-10' }));
  localStorage.setItem('@forgemind:session_token','ISOLATED-UI-FIXTURE');
  localStorage.setItem('@forgemind:active_session', JSON.stringify({ email: account, user_id: '11111111-1111-4111-8111-111111111111', display_name: 'UI review fixture', is_cosplayer: true, is_organizer: false, base_body_selection: 'female', verification_status: 'not_submitted', password_hash: '' }));
  localStorage.setItem(`@forgemind:projects:v1:${encodeURIComponent(account)}`, JSON.stringify({ version: 1, projects: [project], tasks: [], budgetItems: [], milestones: [] }));
  const key = `@forgemind:planning-briefs:v1:${account}`;
  localStorage.setItem(key, JSON.stringify({ version: 1, briefs: [{ ...brief, status: 'look_confirmed', reference_key: `${key}:image:${brief.brief_id}` }] }));
  localStorage.setItem(`${key}:image:${brief.brief_id}`, '');
  localStorage.setItem(`@forgemind:reference:v1:${encodeURIComponent(account)}:${brief.brief_id}`, JSON.stringify({ version: 1, briefId: brief.brief_id, referenceImage: '', confirmed: true, result: null, components: [component], deletedComponents: [] }));
 }, { account, project, brief, component });


 const check=(name,ok=true)=>{assert.ok(ok,name);results.push({name,pass:true});console.log('PASS '+name);};
 try {
  await page.goto('http://localhost:8891/projects', {waitUntil:'domcontentloaded',timeout:120000});
  const search=page.getByRole('textbox',{name:'Search projects'});
  await search.waitFor({timeout:120000});
  check('Projects deep link resolves to Projects tab',await page.getByRole('tab',{name:'Projects',exact:true}).getAttribute('aria-selected')==='true');
  await search.fill('not-a-real-project');await page.getByText('No matching projects',{exact:true}).waitFor();check('Search filters project records');
  await page.getByRole('button',{name:'Clear project search'}).click();
  await page.getByRole('tab',{name:'Completed projects'}).click();await page.getByText('No matching projects',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Reset filters'}).click();check('Status filter and reset work');
  for(const width of [320,390,802,1366]){
    await page.setViewportSize({width,height:900});
    await page.screenshot({timeout:15000,animations:'disabled',path:evidenceDir+'/projects-'+width+'.png'});
    const tabs=await page.getByRole('tab',{name:/^(Home|Projects|Plan|Marketplace|You)$/}).evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().width));
    check('Five equal bottom tabs at '+width,tabs.length===5&&Math.max(...tabs)-Math.min(...tabs)<2&&Math.min(...tabs)>55);
    check('No document overflow at '+width,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Start a new project',exact:true}).click();await page.getByText('New Project Brief',{exact:true}).waitFor();check('New project action opens brief form');
  await page.getByRole('tab',{name:'Projects',exact:true}).click();
  await page.getByRole('button',{name:'Open project '+title,exact:true}).click();await page.getByRole('button',{name:'Open planning',exact:true}).waitFor();
  check('Project opens correct dashboard',page.url().includes('proj-task04b-ui'));
  await page.getByRole('button',{name:'Open planning',exact:true}).click();await page.getByRole('tab',{name:'Character match',exact:true}).click();
  await page.getByText('Find a character that fits your resources',{exact:true}).waitFor();check('Character function renders catalog recommendations');
  await page.getByLabel('Search character recommendations').fill('not-a-real-character');await page.getByText(/No catalog match/).waitFor();check('Character no-match path offers manual entry');
  await page.getByRole('tab',{name:'Attire & materials',exact:true}).click();await page.getByRole('button',{name:'Manual entry and component review',exact:true}).waitFor();check('Attire function exposes manual review and catalog actions');
  await page.getByRole('button',{name:'Recommend approved catalog materials',exact:true}).click();await page.getByText(/service is unavailable/).waitFor();check('Unavailable material service shows recoverable error');
  await page.getByRole('tab',{name:'Build & tasks',exact:true}).click();await page.getByLabel('New task description').last().fill('Inspect purple coat seam');await page.getByRole('button',{name:'Add manual task',exact:true}).click();
  await page.getByRole('button',{name:/Inspect purple coat seam.*pending/}).click();
  await page.getByRole('button',{name:'Complete task',exact:true}).click();await page.getByRole('button',{name:/Inspect purple coat seam.*completed/}).waitFor();check('Manual task creation and completion update workspace');
  await page.getByRole('button',{name:'Reopen task',exact:true}).click();await page.getByRole('button',{name:'Reject task',exact:true}).click();await page.getByRole('button',{name:'Reject task',exact:true}).last().click();
  await page.getByRole('button',{name:/Inspect purple coat seam.*skipped/}).waitFor();await page.getByRole('button',{name:'Restore task',exact:true}).click();check('Tasks can be reopened, rejected and restored');
  const before=requests.filter(r=>r.path.endsWith('/build-proposal')).length;
  await page.getByRole('button',{name:'Generate approach recommendations and task proposal',exact:true}).click();await page.getByRole('button',{name:'Decline',exact:true}).click();check('Declined build consent sends no proposal',requests.filter(r=>r.path.endsWith('/build-proposal')).length===before);
  await page.getByRole('button',{name:'Prepare local task proposal',exact:true}).click();
  await page.getByRole('button',{name:'Accept task changes',exact:true}).click();
  await page.getByText('Planning Decision History',{exact:true}).waitFor();
  await page.waitForTimeout(250);
  const localPlan=await page.evaluate(({account})=>JSON.parse(localStorage.getItem('@forgemind:projects:v1:'+encodeURIComponent(account))),{account});
  check('Local proposal generates and saves actual component tasks',localPlan.tasks.some(t=>t.generated&&!t.superseded_at));
  check('Local proposal sends no external request',requests.filter(r=>r.path.endsWith('/build-proposal')).length===before);
  await page.route('**/planning/build-proposal', route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:'available',data:{approaches:[{piece:'p0',approach:'MAKE',reason:'SYNTHETIC UI FIXTURE: practice seams with available sewing kit.'}],tasks:[{key:'test-seam',piece:'p0',title:'SYNTHETIC UI FIXTURE: test coat seams',phase:'construction',hours:1,dependencies:[],materials:[],tools:['Sewing kit']}]}})}));
  await page.getByRole('button',{name:'Generate approach recommendations and task proposal',exact:true}).click();await page.getByRole('button',{name:'Allow this request',exact:true}).click();
  await page.getByRole('button',{name:'Review proposed task changes',exact:true}).click();
  await page.getByRole('button',{name:'Accept task changes',exact:true}).click();
  await page.getByRole('button',{name:/SYNTHETIC UI FIXTURE: test coat seams.*pending/}).waitFor();
  check('Synthetic provider proposal can be reviewed, approved and applied through real project context');
  check('Manual task preserved while generated proposal applied',await page.getByRole('button',{name:/Inspect purple coat seam.*pending/}).count()===1);
  const history=await page.evaluate(({account})=>JSON.parse(localStorage.getItem('proposalHistoryDecisions:'+account+':proj-task04b-ui')||'[]'),{account});
  check('Decision history records actual approach',history[0]?.approaches[0]?.approach==='make');
  await page.screenshot({timeout:15000,animations:'disabled',path:evidenceDir+'/build-workspace.png'});
  await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:/Inspect purple coat seam.*pending/}).waitFor({timeout:60000});check('Selected core tool and manual task persist on reload');
  await page.getByRole('tab',{name:'Budget',exact:true}).click();await page.getByText('Budget guidance',{exact:true}).waitFor();check('Budget function remains available after route restoration');
  await page.screenshot({timeout:15000,animations:'disabled',path:evidenceDir+'/budget-workspace.png'});
  for(const width of [320,390,802,1366]){
    await page.setViewportSize({width,height:900});
    for(const label of ['Budget','Character match','Attire & materials','Build & tasks']){
      await page.getByRole('tab',{name:label,exact:true}).click();
      check(label+' no document overflow at '+width,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.screenshot({timeout:15000,animations:'disabled',path:evidenceDir+'/core-'+label.split(' ')[0].toLowerCase()+'-'+width+'.png'});
    }
  }
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>localStorage.setItem('@forgemind:theme_mode',JSON.stringify({mode:'dark'})));
  await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:/Inspect purple coat seam.*pending/}).waitFor();await page.screenshot({timeout:15000,animations:'disabled',path:evidenceDir+'/build-dark.png'});check('Core workspace reloads in dark theme');
  await page.getByRole('tab',{name:'Projects',exact:true}).click();await search.waitFor();check('Return to projects works');
  await page.getByRole('tab',{name:'You',exact:true}).click();check('Profile tab opens',page.url().includes('/you'));
  check('No browser runtime errors',errors.length===0);
 } finally {
  fs.writeFileSync(evidenceDir+'/browser-results.json',JSON.stringify({isolated_fixture:true,results,errors,interceptedRequests:requests},null,2));
  fs.writeFileSync(evidenceDir+'/last-screen.txt',await page.locator('body').innerText());
  await page.screenshot({timeout:15000,animations:'disabled',path:evidenceDir+'/last-screen.png'});
  await browser.close();
 }
 console.log(JSON.stringify({passed:results.length,errors}));
})().catch(e=>{console.error(e);process.exitCode=1});

