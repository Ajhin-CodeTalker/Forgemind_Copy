// Isolated UI fixtures only. No real login, backend writes or inference calls.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const assert = require('node:assert/strict');
const account = 'task04b-ui@example.test';
const title = 'Moonlit lavender adventurer costume with handmade embroidered accessories';
const project = { project_id: 'proj-task04b-ui', user_id: account, project_name: title, character_id: 'char-gojo', variant_id: '', stated_budget: 1234567.89, stated_skill_level: 'beginner', status: 'planning', brief_status: 'look_confirmed', reference_brief_id: 'brief-task04b-ui', target_completion_date: '2026-12-20', start_date: '2026-11-10', created_at: '2026-11-10', updated_at: '2026-11-10', opted_in_readiness_sharing: false };
const brief = { version: 1, brief_id: project.reference_brief_id, project_id: project.project_id, character_name: 'Original moonlit adventurer', reference_image: '', reference_mode: 'manual', skill_level: 'beginner', budget: project.stated_budget, target_date: project.target_completion_date, available_tools: ['Sewing kit'], available_resources: ['Black boots'], preferences: ['Comfortable sleeves'], created_at: '2026-11-10T00:00:00.000Z', updated_at: '2026-11-10T00:00:00.000Z' };
const component = { id: 'piece-ui', originalAI: null, source: 'user', userCorrections: [], value: { type: 'top', name: 'Lavender embroidered long-sleeved coat', colors: ['#800080'], style: '', material: 'Cotton', notes: 'Comfortable sleeves', plan: 'make' } };
const provider=process.argv[2]||'groq';
const plan={plan:{id:'00000000-0000-0000-0000-000000000001'},version:1,state:{currency:'PHP',budget_total:10000,slots:{coat:{label:'Coat',cap:9000,spent:0,planned:null,status:'unknown',bought:false,locked:false}}}};
(async () => {

 const browser = await chromium.launch({ headless: true });
 const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
 const page = await context.newPage(); const errors = [], requests = [], frameFailures = [];
 page.on('pageerror', e => errors.push(e.message));
 await page.route('**/*', route => {
  const url = new URL(route.request().url());
  if (url.port === '8081' && route.request().method() === 'GET' || ['data:', 'blob:'].includes(url.protocol)) return route.continue();
  const path=url.pathname;
  const json=value=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(value)});
  if(path==='/health')return json({aiProvider:provider});
  if(path.startsWith('/planning/')){
    if(path.endsWith('/build-proposal')){requests.push({path,body:route.request().postDataJSON()});return json({status:'unavailable'});}
    if(path.endsWith('/analyze')){requests.push({path,body:route.request().postDataJSON()});return json({version:1,reasoning:{status:'available',explanation:{reasons:['Fixture reason'],alternatives:['Fixture alternative']}}});}
    return json(plan);
  }
  requests.push({ path, method: route.request().method() });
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



 let checks=0;
 const check=(ok,label)=>{assert.ok(ok,label);checks++;};
 try{
 await page.goto('http://localhost:8081/projects',{waitUntil:'domcontentloaded',timeout:60000});
 await page.getByRole('button',{name:'Open project '+title,exact:true}).click({timeout:60000});
 await page.getByRole('button',{name:'Open planning',exact:true}).click();
 for(const width of [1366,320,390,802]){
  await page.setViewportSize({width,height:900});
  await page.getByRole('tab',{name:'Build & tasks',exact:true}).click();
  await page.getByText(new RegExp('Choose affected pieces. '+(provider==='unknown'?'The AI service':provider==='groq'?'Groq':'Gemini'))).waitFor();
  for(const budget of [false,true]){
   if(budget)await page.getByRole('tab',{name:'Budget',exact:true}).click();
   const trigger=budget?page.getByRole('button',{name:/Ask .* to explain budget risks/}):page.getByRole('button',{name:'Generate approach recommendations and task proposal',exact:true});
   await trigger.click();
   const count=()=>requests.filter(r=>r.body).length;
   const before=count();
   if(provider==='unknown'){
    await page.getByText('AI is not available right now. You can add tasks yourself or use Prepare local task proposal.',{exact:true}).waitFor();
    check(await page.getByRole('button',{name:'Allow this request',exact:true}).count()===0,'unknown no popup');
    check(count()===before,'unknown no request');
   }else{
    const modalTitle=budget?'Allow this '+(provider==='groq'?'Groq':'Gemini')+' request?':'Allow '+(provider==='groq'?'Groq':'Gemini')+' planning for this request?';
    await page.getByText(modalTitle,{exact:true}).waitFor();
    const allow=page.getByRole('button',{name:'Allow this request',exact:true});
    const card=allow.locator('..').locator('..');
    const text=await card.innerText();
    check(provider==='groq'?!/Gemini|Google/.test(text):/Gemini/.test(text),'provider-selected popup');
    if(provider==='groq')check(/United States/.test(text),'US disclosure');
    const bounds=await card.boundingBox();
    check(bounds.x>=0&&bounds.x+bounds.width<=width&&bounds.y>=0&&bounds.y+bounds.height<=900,'popup fits viewport');
    const frame=await page.locator('div').evaluateAll(nodes=>{
      const n=nodes.find(n=>getComputedStyle(n).borderLeftWidth==='8px'&&getComputedStyle(n).borderRadius==='24px');
      if(!n)return null;const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};
    });
    if(frame&&(bounds.x<frame.x+8||bounds.x+bounds.width>frame.x+frame.width-8||bounds.y<frame.y+8||bounds.y+bounds.height>frame.y+frame.height-8)){
      frameFailures.push({width,panel:budget?'budget':'build',popupWidth:bounds.width,frameInnerWidth:frame.width-16});
    }
    for(const name of ['Allow this request','Decline']){
     const button=page.getByRole('button',{name,exact:true});
     const box=await button.boundingBox();
     check(box.y>=0&&box.y+box.height<=900,'action reachable');
    }
    check(await card.evaluate(n=>n.scrollWidth<=n.clientWidth),'popup no horizontal overflow');
    await page.getByRole('button',{name:'Decline',exact:true}).click();
    check(count()===before,'decline no request');
    await trigger.click();await allow.click();
    await page.waitForFunction(()=>!Array.from(document.querySelectorAll('[role=button]')).some(n=>n.textContent==='Allow this request'));
    await (budget?page.getByText('Fixture reason',{exact:true}):page.getByText('AI planning is not available right now. You can add tasks yourself or use Prepare local task proposal.',{exact:true})).waitFor();
    check(count()===before+1,'allow one request');
    const request=requests.filter(r=>r.body).at(-1);
    check(JSON.stringify(Object.keys(request.body).sort())===JSON.stringify((budget?['expected_version','external_consent','external_reasoning']:['context','external_consent']).sort()),'unchanged request keys');
    if(!budget){
     check(JSON.stringify(Object.keys(request.body.context).sort())===JSON.stringify(['skill','deadline','budget_centavos','tools','resources','inventory','pieces'].sort()),'unchanged build context keys');
    }
   }
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'document no overflow');
  }
  await page.getByRole('tab',{name:'Build & tasks',exact:true}).click();
  await page.getByLabel('New task description').fill('Synthetic manual task '+width);
  await page.getByRole('button',{name:'Add manual task',exact:true}).click();
  await page.waitForFunction(({account,width})=>JSON.parse(localStorage.getItem('@forgemind:projects:v1:'+encodeURIComponent(account))).tasks.some(t=>t.task_description==='Synthetic manual task '+width&&t.status==='pending'),{account,width});checks++;
  const beforeLocal=requests.filter(r=>r.body).length;
  await page.getByRole('button',{name:'Prepare local task proposal',exact:true}).click();
  await page.getByRole('button',{name:'Accept task changes',exact:true}).click();
  check(requests.filter(r=>r.body).length===beforeLocal,'local no external request');
  check(await page.evaluate(({account})=>JSON.parse(localStorage.getItem('@forgemind:projects:v1:'+encodeURIComponent(account))).tasks.some(t=>t.generated&&!t.superseded_at),{account}),'local proposal saved');
  console.log('PASS '+provider+' width '+width+' build/budget/consent/manual/local/viewport (frame audit separate)');
 }
 check(errors.length===0,'no runtime errors');
 console.log(JSON.stringify({provider,checks,planningRequests:requests.filter(r=>r.body).length,runtimeErrors:errors.length,frameFailures}));
 if(frameFailures.length)process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
