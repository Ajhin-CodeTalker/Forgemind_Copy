// Isolated UI fixtures only. No real login, backend writes or inference calls.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const phase = 'core-ui';
const evidenceDir = 'docs/evidence/project-menu-session'+(process.argv.includes('--from-list')?'-list':'-dashboard');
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
 await page.goto('http://localhost:8891/projects',{waitUntil:'domcontentloaded',timeout:120000});
 const del=page.getByRole('button',{name:'Project actions for '+title,exact:true});await del.waitFor({timeout:120000});await del.click();await page.getByTestId('project-actions-menu').getByRole('button',{name:'Delete Project',exact:true}).click();await page.getByTestId('project-actions-menu').waitFor({state:'hidden'});
 await page.getByText('Delete Project?',{exact:true}).waitFor();check('My Projects opens reusable confirmation');
 check('Confirmation names selected project',(await page.locator('body').innerText()).includes(title));
 await page.getByRole('button',{name:'Cancel',exact:true}).click();check('Cancel preserves project and sends no deletion',await del.count()===1&&!requests.some(r=>r.method==='DELETE'));

 for(const dark of [false,true]){
 await page.evaluate(dark=>localStorage.setItem('@forgemind:theme_mode',JSON.stringify({mode:dark?'dark':'light'})),dark);await page.reload({waitUntil:'domcontentloaded'});await del.waitFor();
 for(const width of [320,390,802,1366]){
 await page.setViewportSize({width,height:844});await del.click();const menu=page.getByTestId('project-actions-menu');await menu.waitFor();const box=await menu.boundingBox();
 check('Menu fits viewport '+width+' '+(dark?'dark':'light'),box&&box.x>=0&&box.x+box.width<=width&&box.y>=0&&box.y+box.height<=844);
 check('Menu click leaves project list active',await page.getByRole('textbox',{name:'Search projects'}).count()===1);
 await page.screenshot({path:evidenceDir+'/menu-'+width+'-'+(dark?'dark':'light')+'.png'});
 await page.getByRole('button',{name:'Close project actions'}).click();await menu.waitFor({state:'hidden'});
 }
 }
 await page.setViewportSize({width:390,height:844});
 await page.setViewportSize({width:390,height:500});await del.click();const compact=page.getByTestId('project-actions-menu');await compact.waitFor();const compactBox=await compact.boundingBox();check('Menu remains within short scrolling viewport',compactBox&&compactBox.y>=0&&compactBox.y+compactBox.height<=500);await page.keyboard.press('Escape');await compact.waitFor({state:'hidden'});check('Escape dismisses contextual menu');await page.setViewportSize({width:390,height:844});
 failDeletion=true;await del.click();await page.getByTestId('project-actions-menu').getByRole('button',{name:'Delete Project',exact:true}).click();await page.getByTestId('project-actions-menu').waitFor({state:'hidden'});await page.getByRole('button',{name:'Delete Project',exact:true}).click();
 await page.getByText(/Project deletion could not be confirmed/).first().waitFor();check('Server failure retains project and supports retry',await del.count()===1);
 await page.getByRole('button',{name:'Cancel',exact:true}).click();failDeletion=false;
 if(!process.argv.includes('--from-list')){await del.click();await page.getByRole('button',{name:'Open Project',exact:true}).click();await page.getByRole('button',{name:'Open planning',exact:true}).waitFor();check('Menu Open navigates to project dashboard');}

 await page.getByRole('button',{name:'Project actions for '+title,exact:true}).click();await page.getByTestId('project-actions-menu').getByRole('button',{name:'Delete Project',exact:true}).click();await page.getByTestId('project-actions-menu').waitFor({state:'hidden'});await page.getByText('Delete Project?',{exact:true}).waitFor();
 await page.screenshot({path:evidenceDir+'/confirmation.png'});await page.getByRole('button',{name:'Delete Project',exact:true}).evaluate(button=>{button.click();button.click();});
 await page.getByRole('textbox',{name:'Search projects'}).waitFor();check('Deletion returns to My Projects');
 check('Each confirmed attempt sends exactly one server request',requests.filter(r=>r.method==='DELETE').length===2);
 check('Deleted project disappears',await del.count()===0);await page.getByText('Project deleted: '+title,{exact:true}).waitFor();check('Success message identifies deleted project');
 await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('textbox',{name:'Search projects'}).waitFor();check('Reload does not resurrect project',await del.count()===0);
 check('Reference review removed',await page.evaluate(({account,brief})=>localStorage.getItem('@forgemind:reference:v1:'+encodeURIComponent(account)+':'+brief.brief_id)===null,{account,brief}));
 check('No browser runtime errors',errors.length===0);
 }finally{fs.writeFileSync(evidenceDir+'/results.json',JSON.stringify({isolated_fixture:true,results,errors,requests},null,2));await page.screenshot({path:evidenceDir+'/last-screen.png'});await browser.close();}
 console.log(JSON.stringify({passed:results.length,errors}));
})().catch(e=>{console.error(e);process.exitCode=1});
