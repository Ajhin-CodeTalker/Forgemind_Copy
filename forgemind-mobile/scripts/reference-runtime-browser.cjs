// Original synthetic artwork; actual localhost:5055 extraction; isolated browser/account/storage.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const { PNG } = require('../node_modules/pngjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const out = '../docs/evidence/runtime-repair-2026-11-15';
const account = 'isolated-reference-runtime@example.test', now = new Date().toISOString();
const png = new PNG({ width: 128, height: 256 }); png.data.fill(255);
for(let y=50;y<230;y++)for(let x=36;x<92;x++) { const p=(y*128+x)*4; png.data[p]=35;png.data[p+1]=y<150?65:20;png.data[p+2]=y<150?210:20; }
const image = 'data:image/png;base64,' + PNG.sync.write(png).toString('base64');
const project = { project_id:'isolated-reference-runtime',user_id:account,project_name:'TEST ONLY local extraction',character_id:'',variant_id:'',reference_brief_id:'isolated-reference-brief',stated_budget:3000,stated_skill_level:'beginner',target_completion_date:'2026-12-20',start_date:'2026-11-15',created_at:now,updated_at:now,status:'planning',opted_in_readiness_sharing:false };
const brief = { brief_id:project.reference_brief_id,project_id:project.project_id,character_name:'TEST ONLY synthetic costume',reference_image:image,skill_level:'beginner',budget:3000,target_date:'2026-12-20',created_at:now,updated_at:now };
(async()=>{
 const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:390,height:844}});
 const results=[],errors=[];let uploads=0,status=null;
 const check=(name,ok=true)=>{assert.ok(ok,name);results.push(name);console.log('PASS '+name);};
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const u=new URL(route.request().url());
  if(u.origin==='http://localhost:8081'&&route.request().method()==='GET'||['data:','blob:'].includes(u.protocol))return route.continue();
  if(u.origin==='http://localhost:5055'&&u.pathname==='/api/extract-reference'){uploads++;return route.continue();}
  if(u.origin==='http://localhost:3000'&&u.pathname==='/health')return route.continue();
  return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:{message:'Isolated runtime fixture: API disabled'}})});
 });
 page.on('response',r=>{if(r.url()==='http://localhost:5055/api/extract-reference')status=r.status();});
 await page.addInitScript(({account,project,brief,now})=>{
  if(localStorage.getItem('reference-runtime-seeded'))return;localStorage.setItem('reference-runtime-seeded','1');
  localStorage.setItem('@forgemind:data_consent',JSON.stringify({accepted:true,timestamp:now}));
  localStorage.setItem('@forgemind:session_token','ISOLATED-NOT-A-REAL-SESSION');
  localStorage.setItem('@forgemind:active_session',JSON.stringify({email:account,user_id:'22222222-2222-4222-8222-222222222222',display_name:'Isolated reference fixture',is_cosplayer:true,is_organizer:false,base_body_selection:'female',verification_status:'not_submitted',password_hash:''}));
  localStorage.setItem('@forgemind:projects:v1:'+encodeURIComponent(account),JSON.stringify({version:1,projects:[project],tasks:[],budgetItems:[],milestones:[]}));
  const key='@forgemind:planning-briefs:v1:'+account;
  localStorage.setItem(key,JSON.stringify({version:1,briefs:[{...brief,status:'brief_saved',reference_key:key+':image:'+brief.brief_id}]}));
  localStorage.setItem(key+':image:'+brief.brief_id,brief.reference_image);
 },{account,project,brief,now});
 try{
  await page.goto('http://localhost:8081/projects/'+project.project_id+'/components',{waitUntil:'domcontentloaded',timeout:120000});
  await page.getByRole('button',{name:'Allow and continue',exact:true}).waitFor({timeout:120000});check('Component review asks consent before local upload',uploads===0);
  await page.getByRole('button',{name:'Allow and continue',exact:true}).click();
  await page.getByRole('button',{name:'Confirm components',exact:true}).waitFor({timeout:60000});
  check('Real browser upload reaches restored extraction service',uploads===1&&status===200);
  const key='@forgemind:reference:v1:'+encodeURIComponent(account)+':'+brief.brief_id;
  check('Analysis remains unconfirmed until user review',await page.evaluate(key=>{const value=JSON.parse(localStorage.getItem(key)||'null');return !value||!value.confirmed;},key));
  await page.getByRole('button',{name:'Confirm components',exact:true}).click();
  await page.getByRole('button',{name:'Confirm components',exact:true}).last().click();
  await page.getByText('Components confirmed and saved.',{exact:true}).waitFor();
  await page.getByRole('tab',{name:'Check pieces',exact:true}).click();
  await page.getByRole('button',{name:'Edit confirmed pieces',exact:true}).waitFor();
  const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null'),key);
  check('Reviewed local extraction saves actual result and confirmed pieces',saved.confirmed&&saved.result?.components.length>0&&saved.components.length>0);
  await page.screenshot({path:out+'/reference-restored.png',fullPage:true});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('tab',{name:'Check pieces',exact:true}).click();
  await page.getByRole('button',{name:'Edit confirmed pieces',exact:true}).waitFor({timeout:60000});
  check('Reload recovers confirmed review without sending the image again',uploads===1);
  check('No browser runtime errors',errors.length===0);
 }finally{fs.writeFileSync(out+'/reference-browser-results.json',JSON.stringify({isolated_account:true,real_local_extraction:true,uploads,status,results,errors},null,2));fs.writeFileSync(out+'/reference-last-screen.txt',await page.locator('body').innerText());await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
