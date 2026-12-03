// Offline UI fixtures: every backend/provider endpoint intercepted. No real images or credentials.
const {chromium}=require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs=require('fs'),assert=require('assert/strict'),{PNG}=require('../../forgemind-backend/node_modules/pngjs');
const fixture=JSON.parse(fs.readFileSync('scripts/fixtures/task07-synthetic.json'));
const image='data:image/png;base64,'+PNG.sync.write({width:256,height:256,data:Buffer.alloc(256*256*4,255)}).toString('base64');
const account='task07-offline@example.test',id='proj-task07',briefId='brief-task07',out=process.env.FORGEMIND_UI_EVIDENCE_DIR||'docs/evidence/task07';
const component={id:'preserved-manual',originalAI:null,source:'user',userCorrections:[],value:{type:'top',name:'Existing manual coat',colors:[],style:'',material:'Cotton',notes:'Preserve this',plan:'make'}};
(async()=>{
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:390,height:900}}),page=await context.newPage();
 const results=[],errors=[];let requests=0,mode='success';const check=(name,v)=>{assert.ok(v,name);results.push({name,pass:true});};page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{const u=new URL(route.request().url());
  if((u.port==='8081'&&route.request().method()==='GET')||['data:','blob:'].includes(u.protocol))return route.continue();
  if(u.pathname==='/api/outfit/costume-analysis'){requests++;return route.fulfill({status:mode==='success'?200:503,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(mode==='success'?{status:'available',provider:'gemini',analysis:fixture}:{status:'unavailable'})});}
  if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'}});
  return route.fulfill({status:503,contentType:'application/json',body:'{"error":{"message":"Offline fixture"}}'});
 });
 await page.addInitScript(({account,id,briefId,image,component})=>{
  if(location.hostname!=='localhost'||localStorage.getItem('task07-seeded'))return;localStorage.setItem('task07-seeded','1');
  localStorage.setItem('@forgemind:data_consent',JSON.stringify({accepted:true,timestamp:'2026-11-10'}));
  localStorage.setItem('@forgemind:active_session',JSON.stringify({email:account,user_id:'11111111-1111-4111-8111-111111111111',display_name:'Offline task07',is_cosplayer:true,is_organizer:false,base_body_selection:'female',verification_status:'not_submitted',password_hash:''}));localStorage.setItem('@forgemind:session_token','OFFLINE-NOT-A-SESSION');
  const project={project_id:id,user_id:account,project_name:'Task07 offline costume',character_id:'',variant_id:'',stated_budget:5000,stated_skill_level:'beginner',status:'planning',brief_status:'look_confirmed',reference_brief_id:briefId,target_completion_date:'2026-12-20',start_date:'2026-11-10',created_at:'2026-11-10',updated_at:'2026-11-10',opted_in_readiness_sharing:false};
  localStorage.setItem(`@forgemind:projects:v1:${encodeURIComponent(account)}`,JSON.stringify({version:1,projects:[project],tasks:[],budgetItems:[],milestones:[]}));
  const key=`@forgemind:planning-briefs:v1:${account}`;const brief={version:1,brief_id:briefId,project_id:id,character_name:'Offline costume',reference_image:image,skill_level:'beginner',budget:5000,target_date:'2026-12-20',available_tools:['Sewing kit'],available_resources:[],preferences:[],created_at:'2026-11-10T00:00:00Z',updated_at:'2026-11-10T00:00:00Z',reference_key:`${key}:image:${briefId}`,status:'look_confirmed'};
  localStorage.setItem(key,JSON.stringify({version:1,briefs:[brief]}));localStorage.setItem(brief.reference_key,image);
  localStorage.setItem(`@forgemind:reference:v1:${encodeURIComponent(account)}:${briefId}`,JSON.stringify({version:1,briefId,referenceImage:image,confirmed:true,result:null,components:[component],deletedComponents:[]}));
 },{account,id,briefId,image,component});
 const review=()=>page.evaluate(({account,briefId})=>JSON.parse(localStorage.getItem(`@forgemind:reference:v1:${encodeURIComponent(account)}:${briefId}`)),{account,briefId});
 try{
  await page.goto(`http://localhost:8081/projects/${id}/planning?tool=attire`,{waitUntil:'domcontentloaded',timeout:120000});await page.getByRole('button',{name:'Analyze attire',exact:true}).waitFor({timeout:120000});check('No automatic analysis on opening reference',requests===0);
  await page.getByRole('button',{name:'Analyze attire',exact:true}).click();await page.getByRole('button',{name:'Decline',exact:true}).click();check('Decline sends zero images',requests===0);
  await page.getByRole('button',{name:'Analyze attire',exact:true}).click();await page.getByRole('button',{name:'Send costume reference',exact:true}).click();check('No send without artwork attestation',requests===0);
  await page.getByRole('checkbox').last().click();await page.getByRole('button',{name:'Send costume reference',exact:true}).click();await page.getByText('AI Costume Overview',{exact:true}).waitFor();await page.waitForTimeout(700);check('Explicit consent invokes intercepted fixture only',requests===1);check('Analysis does not overwrite confirmed components',(await review()).components.length===1&&(await review()).confirmed);
  for(const width of [320,360,375,390,768,1366]){await page.setViewportSize({width,height:900});await page.getByRole('button',{name:'Proposed 1: SYNTHETIC purple coat',exact:true}).click();await page.waitForTimeout(350);await page.screenshot({path:`${out}/proposal-${width}.png`});check(`Proposal no overflow ${width}`,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.getByRole('button',{name:'Proposed 1: SYNTHETIC purple coat',exact:true}).click();}
  await page.getByRole('button',{name:'Review adding proposed pieces',exact:true}).click();await page.getByRole('button',{name:'Add to draft review',exact:true}).click();await page.getByRole('button',{name:'Edit component',exact:true}).first().waitFor();let saved=await review();check('Add-only draft preserves stable existing component',saved.components.length===3&&saved.components[0].id===component.id&&saved.components[0].value.material==='Cotton'&&!saved.confirmed);
  await page.getByRole('button',{name:'Edit component',exact:true}).nth(1).click();await page.getByLabel('Name',{exact:true}).fill('User renamed coat');await page.getByRole('button',{name:'Choose material: Cotton blend',exact:true}).click();await page.getByRole('button',{name:'Save piece',exact:true}).click();saved=await review();check('Rename/material substitution retain AI provenance and correction history',saved.components[1].value.name==='User renamed coat'&&saved.components[1].value.material==='Cotton blend'&&saved.components[1].costumeAI.materials[0].material_name==='Cotton twill'&&saved.components[1].userCorrections.length===1);
  await page.getByRole('button',{name:'Confirm components',exact:true}).first().click();await page.getByRole('button',{name:'Keep reviewing',exact:true}).click();await page.waitForTimeout(350);check('Canceled confirmation stays draft',!(await review()).confirmed);
  await page.getByRole('button',{name:'Confirm components',exact:true}).first().click();await page.getByRole('button',{name:'Confirm components',exact:true}).last().click();await page.waitForTimeout(300);check('Explicit final confirmation persists',(await review()).confirmed);
  await page.goto(`http://localhost:8081/projects/${id}/planning?tool=attire`,{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Analyze attire again',exact:true}).waitFor({timeout:60000});check('Reopen retains overview and user values',(await review()).components[1].value.material==='Cotton blend');
  mode='unavailable';await page.getByRole('button',{name:'Analyze attire again',exact:true}).click();await page.getByRole('checkbox').last().click();await page.getByRole('button',{name:'Send costume reference',exact:true}).click();await page.getByText(/Manual entry remains available/).waitFor();check('Offline analysis failure preserves confirmed values',(await review()).confirmed&&(await review()).components.length===3);
  const layouts=[];
  for(const width of [320,360,375,390,768,1366]){
    await page.setViewportSize({width,height:900});
    for(const name of ['Budget','Character match','Attire & materials','Build & tasks']){
      await page.getByRole('tab',{name,exact:true}).click();await page.waitForTimeout(250);
      const headings={'Budget':'Budget guidance','Character match':'Find a character that fits your resources','Attire & materials':'From reference to materials','Build & tasks':'Build your plan'};
      await page.getByText(headings[name],{exact:true}).waitFor();check(`${name} opens at ${width}px`,await page.getByText(headings[name],{exact:true}).isVisible());
      const fits=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);check(`${name} fits at ${width}px`,fits);
      layouts.push({width,name,fits});await page.screenshot({path:`${out}/${name.split(' ')[0].toLowerCase()}-${width}.png`});
    }
  }
  fs.writeFileSync(`${out}/workspace-layouts.json`,JSON.stringify(layouts,null,2));
  const planningURL=page.url();await page.goto(`http://localhost:8081/projects/${id}`,{waitUntil:'domcontentloaded'});
  const dashboardURL=page.url();await page.goBack();await page.waitForURL(planningURL);check('Browser Back restores Planning on app origin',new URL(page.url()).origin==='http://localhost:8081');
  await page.goForward();await page.waitForURL(dashboardURL);check('Browser Forward restores dashboard on app origin',new URL(page.url()).origin==='http://localhost:8081');
  fs.writeFileSync(`${out}/urls.json`,JSON.stringify({planningURL,dashboardURL,back:planningURL,forward:dashboardURL,note:'Document history between direct project routes; existing in-app history suite is separate.'},null,2));
  check('No uncaught browser errors',errors.length===0);
 }catch(e){results.push({name:e.message,pass:false});await page.screenshot({path:`${out}/browser-failure.png`});throw e;}
 finally{fs.writeFileSync(`${out}/browser.json`,JSON.stringify({synthetic:true,live_provider:false,results,errors,interceptedAnalysisRequests:requests},null,2));await browser.close();}
 console.log(`${results.length} browser checks PASS`);
})().catch(e=>{console.error(e);process.exitCode=1;});
