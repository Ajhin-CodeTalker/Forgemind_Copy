// Isolated browser acceptance: synthetic storage, intercepted APIs, no real account or DB.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { load } = require('./load-production.cjs');
const { buildComponentState, money } = load('../forgemind-backend/src/planning/engine/index.ts');
const origin = process.env.CORE_FLOW_WEB_URL || 'http://localhost:8081';
const output = '../docs/evidence/attire-fix-2026-11-15';
const account = 'isolated-core-flow@example.test';
const now = '2026-11-15T00:00:00.000Z';
const {PNG}=require('../node_modules/pngjs');const png=new PNG({width:128,height:256});png.data.fill(255);
const image='data:image/png;base64,'+PNG.sync.write(png).toString('base64');
const analysis=JSON.parse(fs.readFileSync('../docs/evidence/attire-fix-2026-11-15/valid-live-analysis.json','utf8'));
const project = { project_id: 'isolated-core-flow', user_id: account, project_name: 'TEST ONLY four-core flow', character_id: '', variant_id: '', stated_budget: 3000, stated_skill_level: 'beginner', status: 'planning', reference_brief_id: 'isolated-brief', target_completion_date: '2026-12-20', start_date: '2026-11-15', created_at: now, updated_at: now, opted_in_readiness_sharing: false };
const brief = { brief_id: project.reference_brief_id, project_id: project.project_id, character_name: 'TEST ONLY original design', reference_image: image, skill_level: 'beginner', budget: 3000, target_date: project.target_completion_date, available_tools: ['Sewing kit'], available_resources: [], preferences: [], created_at: now, updated_at: now };
const component = { id: 'coat', originalAI: null, source: 'user', userCorrections: [], value: { type: 'top', name: 'TEST ONLY white coat', colors: ['#FFFFFF'], style: '', material: '', notes: '', plan: 'make' } };
const budget = { plan: { id: '11111111-1111-4111-8111-111111111111' }, version: 1, state: buildComponentState(money(300000), { skill: 'beginner', deadline: project.target_completion_date, owned: [] }, [{ id: 'coat', label: component.value.name, type: 'top', owned: false }]) };
budget.state.ledger_version = 1;
(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const results = [], errors = [], intercepted = [];
  let analysisRequests = 0;
  const check = (name, success = true) => { assert.ok(success, name); results.push(name); console.log('PASS ' + name); };
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin && route.request().method() === 'GET' || ['data:', 'blob:'].includes(url.protocol)) return route.continue();
    intercepted.push({ path: url.pathname, method: route.request().method() });
    let body, status = 200;
    if(url.pathname==='/api/outfit/costume-analysis') {
      analysisRequests++;
      if(analysisRequests===1){status=502;body={status:'invalid_response'};}
      else body={status:'available',provider:'groq',model:'qwen/qwen3.8-27b',analysis};
    }
    else if (url.pathname === '/health') body = { status: 'ok', db: 'ok', aiProvider: 'groq',aiCostumeAnalysis:{state:'available',provider:'groq',canAnalyze:true,billing:'free',mode:'online',credentialConfigured:true,modelCompatibility:'documented'} };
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
    localStorage.setItem(key + ':image:' + brief.brief_id, brief.reference_image);
    localStorage.setItem('@forgemind:reference:v1:' + encodeURIComponent(account) + ':' + brief.brief_id, JSON.stringify({ version: 1, briefId: brief.brief_id, referenceImage: brief.reference_image, confirmed: true, result: null, components: [component], deletedComponents: [] }));
  }, { account, project, brief, component, now });
  try {
    await page.goto(origin+'/projects',{waitUntil:'domcontentloaded',timeout:120000});
    await page.getByRole('button',{name:'Open project '+project.project_name,exact:true}).click({timeout:120000});
    await page.getByRole('button',{name:'Open planning',exact:true}).click();
    await page.getByRole('tab',{name:'Attire & materials',exact:true}).click();
    await page.getByRole('button',{name:'Analyze attire',exact:true}).click();
    const send=page.getByRole('button',{name:'Send costume reference',exact:true});await send.waitFor();
    check('No request before consent',!intercepted.some(r=>r.path==='/api/outfit/costume-analysis'));
    await page.getByRole('checkbox',{name:'I confirm that this is drawn character artwork and not a photograph of a real person.',exact:true}).click();
    await send.click();
    await page.getByText('The analysis answer could not be used. Try again or enter pieces manually.',{exact:true}).waitFor();
    check('Screenshot failure is recoverable and causes no automatic retry',analysisRequests===1);
    const beforeRetry=await page.evaluate(({account,brief})=>JSON.parse(localStorage.getItem('@forgemind:reference:v1:'+encodeURIComponent(account)+':'+brief.brief_id)),{account,brief});
    check('Rejected answer preserves existing confirmed pieces',beforeRetry.confirmed===true&&beforeRetry.components.length===1&&beforeRetry.components[0].id===component.id);
    await page.getByRole('button',{name:'Try analysis again',exact:true}).click();
    const declaration=page.getByRole('checkbox',{name:'I confirm that this is drawn character artwork and not a photograph of a real person.',exact:true});
    await declaration.waitFor();check('Retry requires a fresh artwork declaration',await send.isDisabled());
    await declaration.click();await send.click();
    await page.getByText(/^New AI proposal .*not saved or confirmed/).waitFor();
    check('Actual validated Groq output renders in Analyze attire');
    check('Exactly one dispatch per explicit consent',intercepted.filter(r=>r.path==='/api/outfit/costume-analysis').length===2);
    await page.getByRole('button',{name:'Review adding proposed pieces',exact:true}).click();
    await page.getByRole('button',{name:'Add to draft review',exact:true}).click();
    await page.waitForFunction(({account,brief})=>{
      const r=JSON.parse(localStorage.getItem('@forgemind:reference:v1:'+encodeURIComponent(account)+':'+brief.brief_id)||'null');
      return r?.costumeAnalysisHistory?.length===1;
    },{account,brief});
    await page.getByRole('button',{name:'Confirm components',exact:true}).waitFor();
    const review=await page.evaluate(({account,brief})=>JSON.parse(localStorage.getItem('@forgemind:reference:v1:'+encodeURIComponent(account)+':'+brief.brief_id)),{account,brief});
    check('Accepted proposals remain unconfirmed with original component preserved',review.confirmed===false&&review.components[0].id===component.id&&review.costumeAnalysisHistory.length===1);
    check('No page runtime errors',errors.length===0);
  } finally {
    fs.writeFileSync(output+'/browser-results.json',JSON.stringify({replayed_actual_live_output:true,results,errors,intercepted},null,2));
    fs.writeFileSync(output+'/last-screen.txt',await page.locator('body').innerText());await page.screenshot({path:output+'/attire.png',fullPage:true});await browser.close();
  }
})().catch(e=>{console.error(e.message);process.exitCode=1});
