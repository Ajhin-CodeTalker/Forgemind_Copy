// Isolated UI fixtures only. No real login, backend writes or inference calls.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const phase = 'core-ui';
const evidenceDir='docs/evidence/menu-session-image-flow';
const image='data:image/png;base64,'+fs.readFileSync('../forgemind-backend/docs/evidence/nov13-vision/simple.png').toString('base64');
const analysis=JSON.parse(fs.readFileSync('scripts/fixtures/task07-synthetic.json','utf8'));
let inferenceCalls=0;
const account = 'task04b-ui@example.test';
const title = 'Moonlit lavender adventurer costume with handmade embroidered accessories';
const project = { project_id: 'proj-task04b-ui', user_id: account, project_name: title, character_id: 'char-gojo', variant_id: '', stated_budget: 1234567.89, stated_skill_level: 'beginner', status: 'planning', brief_status: 'look_confirmed', reference_brief_id: 'brief-task04b-ui', target_completion_date: '2026-12-20', start_date: '2026-11-10', created_at: '2026-11-10', updated_at: '2026-11-10', opted_in_readiness_sharing: false };
const brief = { version: 1, brief_id: project.reference_brief_id, project_id: project.project_id, character_name: 'Original moonlit adventurer', reference_image: '', reference_mode: 'manual', skill_level: 'beginner', budget: project.stated_budget, target_date: project.target_completion_date, available_tools: ['Sewing kit'], available_resources: ['Black boots'], preferences: ['Comfortable sleeves'], created_at: '2026-11-10T00:00:00.000Z', updated_at: '2026-11-10T00:00:00.000Z' };
const component = { id: 'piece-ui', originalAI: null, source: 'user', userCorrections: [], value: { type: 'top', name: 'Lavender embroidered long-sleeved coat', colors: ['#800080'], style: '', material: 'Cotton', notes: 'Comfortable sleeves', plan: 'make' } };
(async () => {
 fs.mkdirSync(evidenceDir, { recursive: true });
 const browser = await chromium.launch({ headless: true });
 const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
 let failDeletion=false;const page = await context.newPage(); const errors = [], requests = [], results = [];
 page.on('pageerror', e => errors.push(e.message));
 await page.route('**/*', route => {
  const url = new URL(route.request().url());
  if(route.request().method()==='DELETE'&&url.pathname.includes('/project-context/')){requests.push({method:'DELETE',path:url.pathname});return route.fulfill(failDeletion?{status:503,contentType:'application/json',body:'{}'}:{status:204});}
  if(url.pathname==='/api/outfit/costume-analysis'){inferenceCalls++;return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:'available',provider:'groq',model:'qwen/qwen3.8-27b',analysis})});}
  if (url.pathname === '/health') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'ok', db: 'ok', aiProvider: 'groq' }) });
  if (url.port === '8891' && route.request().method() === 'GET' || ['data:', 'blob:'].includes(url.protocol)) return route.continue();
  requests.push({ path: url.pathname, method: route.request().method() });
  return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { message: 'Isolated UI fixture: backend unavailable' } }) });
 });
 await page.addInitScript(({ account, project, brief, component, image }) => {
  if (location.hostname !== 'localhost') return;
  if (localStorage.getItem('task04b-seeded')) return;
  localStorage.setItem('task04b-seeded', '1');
  localStorage.setItem('@forgemind:data_consent', JSON.stringify({ accepted: true, timestamp: '2026-11-10' }));
  localStorage.setItem('@forgemind:session_token','ISOLATED-UI-FIXTURE');
  localStorage.setItem('@forgemind:active_session', JSON.stringify({ email: account, user_id: '11111111-1111-4111-8111-111111111111', display_name: 'UI review fixture', is_cosplayer: true, is_organizer: false, base_body_selection: 'female', verification_status: 'not_submitted', password_hash: '' }));
  localStorage.setItem(`@forgemind:projects:v1:${encodeURIComponent(account)}`, JSON.stringify({ version: 1, projects: [project], tasks: [], budgetItems: [], milestones: [] }));
  const key = `@forgemind:planning-briefs:v1:${account}`;
  localStorage.setItem(key, JSON.stringify({ version: 1, briefs: [{ ...brief, status: 'look_confirmed', reference_key: `${key}:image:${brief.brief_id}` }] }));
  localStorage.setItem(`${key}:image:${brief.brief_id}`, image);
  localStorage.setItem(`@forgemind:reference:v1:${encodeURIComponent(account)}:${brief.brief_id}`, JSON.stringify({ version: 1, briefId: brief.brief_id, referenceImage: '', confirmed: true, result: null, components: [component], deletedComponents: [] }));
 }, { account, project, brief, component, image });


 const check=(name,ok=true)=>{assert.ok(ok,name);results.push({name,pass:true});console.log('PASS '+name);};

 try{
 await page.goto('http://localhost:8891/projects',{waitUntil:'domcontentloaded',timeout:120000});await page.getByRole('button',{name:'Open project '+title,exact:true}).click();await page.getByRole('button',{name:'Open planning',exact:true}).click();await page.getByRole('tab',{name:'Attire & materials',exact:true}).click();
 const analyze=page.getByRole('button',{name:'Analyze attire',exact:true});await analyze.click();await page.getByText('Send this image for analysis?',{exact:true}).waitFor();
 check('Consent names actual configured destination',(await page.locator('body').innerText()).includes('Groq'));
 check('Art-only acknowledgment required',await page.getByRole('button',{name:'Send costume reference',exact:true}).isDisabled());
 await page.getByRole('button',{name:'Decline',exact:true}).click();check('Decline sends no image',inferenceCalls===0);
 await analyze.click();await page.getByRole('checkbox',{name:'This is drawn character art. It is not a photo of a real person.',exact:true}).click();await page.getByRole('button',{name:'Send costume reference',exact:true}).click();
 await page.getByText('Analyzed by Groq ? qwen/qwen3.8-27b',{exact:true}).waitFor();check('Actual returned provider and model displayed');check('Exactly one consented fixture request',inferenceCalls===1);
 check('AI output requires separate draft review',await page.getByRole('button',{name:'Review adding proposed pieces',exact:true}).count()===1);
 const saved=await page.evaluate(({account,brief})=>JSON.parse(localStorage.getItem('@forgemind:reference:v1:'+encodeURIComponent(account)+':'+brief.brief_id)),{account,brief});check('Inference leaves confirmed existing pieces unchanged',saved.confirmed===true&&saved.components.length===1);
 await page.screenshot({path:evidenceDir+'/proposal.png'});check('No browser runtime errors',errors.length===0);
 }finally{fs.writeFileSync(evidenceDir+'/results.json',JSON.stringify({isolated_fixture:true,inferenceCalls,results,errors},null,2));await page.screenshot({path:evidenceDir+'/last-screen.png'});await browser.close();}
 console.log(JSON.stringify({passed:results.length,errors}));
})().catch(e=>{console.error(e);process.exitCode=1});
