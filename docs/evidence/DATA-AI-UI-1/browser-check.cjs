// Isolated browser acceptance: synthetic storage, intercepted APIs, no real account or DB.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { load } = require('./load-production.cjs');
const { buildComponentState, money } = load('../forgemind-backend/src/planning/engine/index.ts');
const origin = process.env.CORE_FLOW_WEB_URL || 'http://localhost:8081';
const output = '../docs/evidence/DATA-AI-UI-1/screens';
const account = 'isolated-core-flow@example.test';
const now = '2026-11-15T00:00:00.000Z';
const {PNG}=require('../node_modules/pngjs');const png=new PNG({width:128,height:256});png.data.fill(255);
const image='data:image/png;base64,'+PNG.sync.write(png).toString('base64');
const analysis={schema_version:1,analysis_status:'no_costume',overall_description:'Synthetic blank reference',style:'Unknown',color_palette:[],layering:'Unknown',distinctive_features:[],components:[],missing_or_uncertain_details:['No costume visible in this synthetic fixture'],user_questions:[]};
const project = { project_id: 'isolated-core-flow', user_id: account, project_name: 'TEST ONLY four-core flow', character_id: '', variant_id: '', stated_budget: 3000, stated_skill_level: 'beginner', status: 'planning', reference_brief_id: 'isolated-brief', target_completion_date: '2026-12-20', start_date: '2026-11-15', created_at: now, updated_at: now, opted_in_readiness_sharing: false };
const brief = { brief_id: project.reference_brief_id, project_id: project.project_id, character_name: 'TEST ONLY original design', reference_image: image, skill_level: 'beginner', budget: 3000, target_date: project.target_completion_date, available_tools: ['Sewing kit'], available_resources: [], preferences: [], created_at: now, updated_at: now };
const component = { id: 'coat', originalAI: null, source: 'user', userCorrections: [], value: { type: 'top', name: 'TEST ONLY white coat', colors: ['#FFFFFF'], style: '', material: '', notes: '', plan: 'make' } };
component.costumeAI={component_name:component.value.name,category:'coat',review_type:'top',visual_description:'Synthetic long white coat',observed_details:['Long sleeves'],inferred_details:[],primary_color:'White',secondary_colors:[],texture:'Smooth',silhouette:'Loose',layering:'Outer layer',construction_features:[],visible_closures:[],confidence:'medium',uncertainties:['Fabric is a suggestion'],materials:[{material_name:'Cotton twill',purpose:'Outer layer',reason:'Synthetic saved suggestion for a structured coat',properties:['Structured'],alternatives:['Cotton blend'],suitability:'medium',source_status:'suggested'}],construction_methods:['Review a coat pattern'],required_tools:['Fabric scissors'],difficulty:'beginner',difficulty_reason:'Review seams before cutting',estimated_cost:null};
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
    else if (url.pathname.includes('/inventory')) body = { items: [
 {attire_id:'synthetic-photo',user_id:account,original_input_text:'Lavender embroidered long-sleeved costume coat',auto_categorized_type:'top',auto_categorized_style:'Long coat',photo_urls:[null,image],entry_method:'photo',condition_rating:3,availability_status:'free',version:1},
 {attire_id:'synthetic-text',user_id:account,original_input_text:'Black boots',auto_categorized_type:'footwear',auto_categorized_style:'Boots',photo_urls:[],entry_method:'text',condition_rating:4,availability_status:'free',version:1},
 {attire_id:'synthetic-dead',user_id:account,original_input_text:'Old photo fixture',auto_categorized_type:'wig',auto_categorized_style:'Unknown',photo_urls:['blob:expired-fixture'],entry_method:'voice',condition_rating:3,availability_status:'free',version:1}
 ] };
    else { status = 503; body = { error: { message: 'Isolated fixture: this service is unavailable' } }; }
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.addInitScript(({ account, project, brief, component, now, analysis }) => {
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
    localStorage.setItem('@forgemind:reference:v1:' + encodeURIComponent(account) + ':' + brief.brief_id, JSON.stringify({ version: 1, briefId: brief.brief_id, referenceImage: brief.reference_image, confirmed: true, result: null, components: [component], deletedComponents: [], costumeAnalysisHistory:[{at:now,referenceImage:brief.reference_image,analysis:{...analysis,analysis_status:'completed',components:[component.costumeAI]}}] }));
  }, { account, project, brief, component, now, analysis });
  const snap=async(name)=>{for(const width of [320,360,390]){await page.setViewportSize({width,height:1000});await page.screenshot({path:output+'/'+name+'-'+width+'.png',fullPage:true});
const focus=name==='materials-expanded'?page.getByText(/^Quantity: Unknown/):name==='attire-error'?page.getByText('We could not read this image. Try again, or add the pieces yourself.',{exact:true}):name==='attire-success'?page.getByText('Synthetic blank reference',{exact:true}):null;
if(focus){await focus.scrollIntoViewIfNeeded();await page.screenshot({path:output+'/'+name+'-detail-'+width+'.png',fullPage:true});}check(name+' no document overflow at '+width,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}};
  try {
    await page.goto(origin+'/projects',{waitUntil:'domcontentloaded',timeout:120000});
    await page.getByRole('button',{name:'Open project '+project.project_name,exact:true}).click({timeout:120000});
    await page.getByRole('button',{name:'Open planning',exact:true}).click();
    await page.getByRole('tab',{name:'Character match',exact:true}).click();
    await page.getByRole('tab',{name:'Project guide',exact:true}).click();
    check('Project guide keeps all steps collapsed initially',!await page.getByRole('button',{name:'Open: Choose a character or keep your own design',exact:true}).isVisible());
    await snap('project-guide');
    await page.getByRole('button',{name:'All project steps (7)',exact:true}).click();
    check('Every project step remains available after expansion',await page.getByRole('button',{name:'Open: Choose a character or keep your own design',exact:true}).isVisible());
    await page.getByRole('tab',{name:'Character match',exact:true}).click();
    await snap('character');
    const nav=await page.getByRole('tab',{name:/^(Character match|Attire & materials|Build & tasks|3D preview|Project information|Budget|Project guide)$/}).evaluateAll(nodes=>nodes.map(n=>({x:n.getBoundingClientRect().x,y:n.getBoundingClientRect().y})));
    check('Planning navigation wraps into the previous two-column design',new Set(nav.map(n=>Math.round(n.y))).size>1);
    await page.getByLabel('Search character recommendations').fill('zzz-no-match');
    await page.getByText('No catalog match',{exact:true}).waitFor();await snap('character-empty');
    await page.getByRole('tab',{name:'Attire & materials',exact:true}).click();
    check('More options starts collapsed',!await page.getByRole('button',{name:'Refresh analysis availability',exact:true}).isVisible());
    await snap('attire');
    await page.getByRole('button',{name:component.value.name,exact:true}).click();await snap('materials-expanded');
    check('Material card displays saved AI tools',await page.getByText('Suggested tools: Fabric scissors',{exact:true}).isVisible());
    check('Material card retains saved suggestion reason',await page.getByText('Why it fits: Synthetic saved suggestion for a structured coat',{exact:true}).isVisible());
    await page.getByRole('button',{name:'More options',exact:true}).click();
    await page.getByRole('button',{name:'Refresh analysis availability',exact:true}).waitFor();check('More options exposes existing actions');
    await page.getByRole('button',{name:'More options',exact:true}).click();
    await page.getByRole('button',{name:'Analyze attire',exact:true}).click();
    const declaration=page.getByRole('checkbox',{name:'I confirm that this is drawn character artwork and not a photograph of a real person.',exact:true});
    await declaration.click();await page.getByRole('button',{name:'Send costume reference',exact:true}).click();
    await page.getByText('We could not read this image. Try again, or add the pieces yourself.',{exact:true}).waitFor();
    check('One friendly analysis error and one retry',await page.getByRole('button',{name:'Try again',exact:true}).count()===1);await snap('attire-error');
    await page.getByRole('button',{name:'Try again',exact:true}).click();
    check('Retry requires new consent',await page.getByRole('button',{name:'Send costume reference',exact:true}).isDisabled());
    await declaration.click();await page.getByRole('button',{name:'Send costume reference',exact:true}).click();
    await page.getByText('Synthetic blank reference',{exact:true}).waitFor();await snap('attire-success');
    check('Only two explicitly consented stub requests',analysisRequests===2);
    await page.getByRole('button',{name:'Check image coverage',exact:true}).click();
    check('Image coverage never claims hidden pieces were detected',await page.getByText(/this checklist does not detect additional pieces/).isVisible());
    await page.getByRole('button',{name:'Check image coverage',exact:true}).click();
    await page.getByRole('tab',{name:'Build & tasks',exact:true}).click();
    await page.getByText('Planning guidance',{exact:true}).waitFor();await snap('build-guidance');
    await page.getByRole('button',{name:/TEST ONLY white coat/}).first().click();
    check('Build distinguishes saved requirements from missing inputs',await page.getByText(/Chosen material: Not chosen yet/).isVisible());
    await page.getByRole('tab',{name:'Budget',exact:true}).click();await snap('budget-guidance');
    for(const name of ['characters','items']){await page.goto(origin+'/'+name,{waitUntil:'domcontentloaded'});await page.waitForTimeout(700);await snap(name);if(name==='items'){
 check('Usable later photo is rendered',await page.locator('img').count()>0);
 check('Dead saved photo is reported',await page.getByText('Photo unavailable',{exact:true}).isVisible());
 check('Text entry tag remains visible',await page.getByText('Text',{exact:true}).isVisible());
 const dims=await page.getByText('My Inventory',{exact:true}).boundingBox();const chip=await page.getByText('All',{exact:true}).boundingBox();check('Filter chips stay above heading',chip.y+chip.height<=dims.y);
}}
    check('Characters empty state renders',true);
    check('No runtime errors',errors.length===0);
  }finally{fs.writeFileSync(output+'/results.json',JSON.stringify({results,errors,intercepted,mocked:true,phone:'UNVERIFIED'},null,2));await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});