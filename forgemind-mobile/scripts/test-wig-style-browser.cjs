const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs=require('fs');const path=require('path');
const output=path.resolve('docs/reports/WEAR-FIX-3-shots');fs.mkdirSync(output,{recursive:true});
const itemNames=['ZZ-TEST-test_02']; const fixturePhoto='data:image/jpeg;base64,'+fs.readFileSync('test_inventory_images/test_02.jpg').toString('base64');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:360,height:900}});await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8084'});
 await context.route('**/*',route=>{const u=new URL(route.request().url());if(['data:','blob:'].includes(u.protocol)||((u.port==='8084'&&route.request().method()==='GET')||(u.port==='5055')))return route.continue();return route.fulfill({status:503,contentType:'application/json',body:'{}'});});
 await context.addInitScript(({names,fixturePhoto})=>{
   const email='wearfix1-fixture@example.test',user={user_id:'00000000-0000-4000-8000-000000000001',email,password_hash:'',display_name:'Wear fixture',is_cosplayer:true,is_organizer:false,base_body_selection:'female',is_holder_verified:false,verification_status:'not_submitted',organizer_role:null};
   const base={user_id:user.user_id,client_id:null,entry_method:'text',entry_language:'english',photo_urls:[fixturePhoto],auto_categorized_style:'',flexibility_tag:'as-is-only',condition_rating:5,condition_photo_history:[],availability_status:'free',committed_to_project_id:null,original_project_ref:null,reserved_trade_id:null,acquired_date:'2026-10-31',acquisition_cost:0,notes:'',version:1,created_at:'2026-10-31T12:00:00Z',updated_at:'2026-10-31T12:00:00Z'};
   const items=names.map((name,i)=>({...base,attire_id:'fixture-'+i,original_input_text:name,auto_categorized_type:'wig',auto_categorized_color:i===0?'red':i===5?'white':'unclear',kind:i===4||i===5?'set':'single',pieces:[]}));
   const project={project_id:'wearfix1-project',user_id:email,character_id:null,variant_id:'',project_name:'Wear Fix Fixture',stated_budget:5000,stated_skill_level:'intermediate',start_date:'2026-10-31',target_completion_date:'2026-12-01',linked_event_id:null,opted_in_readiness_sharing:false,status:'planning',created_at:base.created_at,updated_at:base.updated_at};
   localStorage.setItem('@forgemind:active_session',JSON.stringify(user));localStorage.setItem('@forgemind:data_consent',JSON.stringify({accepted:true}));localStorage.setItem('@forgemind:owned_attire:'+email,JSON.stringify(items));localStorage.setItem('@forgemind:projects:v1:'+encodeURIComponent(email),JSON.stringify({version:1,projects:[project],tasks:[],budgetItems:[],milestones:[]}));
 },{names:itemNames,fixturePhoto});
 const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const shot=async(name,locator)=>{if(locator) await locator.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'})); await page.waitForTimeout(500);await page.screenshot({path:path.join(output,name),fullPage:false,timeout:30000});console.log('SHOT '+name)};
 try{
  await page.goto('http://localhost:8084',{waitUntil:'domcontentloaded',timeout:90000});await page.getByText('Wear Fix Fixture',{exact:true}).first().waitFor({timeout:90000});await page.getByText('Wear Fix Fixture',{exact:true}).first().click();await page.getByText('Wear from my items',{exact:true}).waitFor({timeout:90000});
  const detail=page.getByLabel('Details for ZZ-TEST-test_02',{exact:true}); await detail.scrollIntoViewIfNeeded(); const row=detail.locator('..'); await row.getByRole('button',{name:'Wear',exact:true}).click(); await row.getByRole('button',{name:'Remove',exact:true}).waitFor({timeout:25000}); await page.waitForTimeout(30000); const canvas=page.locator('canvas').first(); await canvas.waitFor({timeout:30000}); await shot('wig-style-female-360.png',canvas); await page.getByRole('radio',{name:'Male',exact:true}).click(); await page.waitForTimeout(6000); await shot('wig-style-male-360.png',canvas);
  console.log('PAGE ERRORS '+JSON.stringify(errors));
 } finally {await context.close();await browser.close();}
})().catch(e=>{console.error('BROWSER TEST FAILED: '+e.stack);process.exitCode=1});
