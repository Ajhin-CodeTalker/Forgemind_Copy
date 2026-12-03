// Connect only to the fresh owner-signed-in test window. No fake sessions or accounts.
const {chromium}=require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.connectOverCDP('http://127.0.0.1:9225');const page=browser.contexts()[0].pages()[0];
 const results=[],requests=[];const check=(name,value=true)=>{assert.ok(value,name);results.push({name,pass:true});console.log('PASS '+name);};
 const folder='docs/evidence/deletion-authenticated';fs.mkdirSync(folder,{recursive:true});
 page.on('response',async response=>{if(response.request().method()==='DELETE'&&new URL(response.url()).pathname.startsWith('/project-context/'))requests.push({method:'DELETE',status:response.status(),body:response.status()===204?null:await response.json().catch(()=>null)});});
 try{
 const authenticated=await page.evaluate(()=>!!localStorage.getItem('@forgemind:session_token')&&!!JSON.parse(localStorage.getItem('@forgemind:active_session')||'null')?.user_id);if(!authenticated)throw Error('Owner must sign in to the test window before this check.');
 const run='disposable-delete-'+Date.now();
 const created=await page.evaluate(async({run})=>{
  const user=JSON.parse(localStorage.getItem('@forgemind:active_session')),token=localStorage.getItem('@forgemind:session_token');
  const send=(path,method,body,auth=true)=>fetch('http://localhost:3000'+path,{method,headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const key='@forgemind:projects:v1:'+encodeURIComponent(user.email.toLowerCase()),saved=JSON.parse(localStorage.getItem(key)||'{"version":1,"projects":[],"tasks":[],"budgetItems":[],"milestones":[]}');
  const fixtures=[];for(const origin of ['list','dashboard']){
   const alias=run+'-'+origin,context={project:{alias,name:'DISPOSABLE deletion test '+origin,skill:'beginner',budget_centavos:100000,start:'2026-11-13',deadline:null},brief:{alias:'brief-'+alias,character_name:'Synthetic coat',tools:[],resources:[],preferences:[],character:{}},components:[{alias:'coat',value:{name:'Synthetic coat',type:'top',plan:'make',colors:['#800080'],style:'',notes:'Disposable test only',material:''},corrections:[]}],tasks:[{alias:'inspect',title:'Disposable completed inspection',order:1,status:'completed',component:'coat',generated:true,materials:[],tools:[],hours:null,due:null,history:[],metadata:{},dependencies:[]}]};
   const response=await send('/project-context','POST',{confirmed:true,owner_user_id:user.user_id,expected_revision:null,context});if(!response.ok)throw Error('Synthetic context creation HTTP '+response.status()+' '+(await response.json()).error);const server=await response.json();
   const project={project_id:alias,backend_project_id:server.project_id,user_id:user.email,project_name:context.project.name,character_id:'',variant_id:'',stated_budget:1000,stated_skill_level:'beginner',status:'planning',brief_status:'needs_character',start_date:'2026-11-13',target_completion_date:null,created_at:'2026-11-13',updated_at:'2026-11-13',opted_in_readiness_sharing:false};saved.projects.push(project);fixtures.push({alias,server_id:server.project_id,name:project.project_name,owner:user.user_id,context});
  }
  localStorage.setItem(key,JSON.stringify(saved));
  const unauth=await send('/project-context/'+fixtures[0].alias,'DELETE',{confirm:true,owner_user_id:user.user_id},false);
  const wrongOwner=await send('/project-context/'+fixtures[0].alias,'DELETE',{confirm:true,owner_user_id:'00000000-0000-4000-8000-000000000000'});
  return{fixtures,unauthorized_status:unauth.status,wrong_owner_status:wrongOwner.status};
 },{run});
 fs.writeFileSync(folder+'/disposable-project-manifest.json',JSON.stringify({run,fixtures:created.fixtures.map(({context,...f})=>f)},null,2));
 check('Real session authenticates context creation',created.fixtures.length===2);check('Missing bearer cannot delete',created.unauthorized_status===401);check('Owner mismatch rejected',created.wrong_owner_status===409);
 await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('tab',{name:'Projects',exact:true}).click();await page.getByRole('textbox',{name:'Search projects'}).waitFor();
 for(const f of created.fixtures){
  const trigger=page.getByRole('button',{name:'Project actions for '+f.name,exact:true});await trigger.waitFor();
  if(f.alias.endsWith('-dashboard')){await page.getByRole('button',{name:'Open project '+f.name,exact:true}).click();await page.getByRole('button',{name:'Open planning',exact:true}).waitFor();}
  const openConfirm=async()=>{await page.getByRole('button',{name:'Project actions for '+f.name,exact:true}).click();await page.getByTestId('project-actions-menu').getByRole('button',{name:'Delete Project',exact:true}).click();await page.getByTestId('project-actions-menu').waitFor({state:'hidden'});await page.getByText('Delete Project?',{exact:true}).waitFor();};
  await openConfirm();await page.getByRole('button',{name:'Cancel',exact:true}).click();check('Cancel retains '+f.alias,await trigger.count()===1);
  // Only this dedicated failure test is intercepted. Successful DELETEs below use real backend.
  await page.route('**/project-context/'+f.alias,route=>route.request().method()==='DELETE'?route.fulfill({status:503,headers:{'access-control-allow-origin':'http://localhost:8081'},contentType:'application/json',body:'{"error":"synthetic_network_failure"}'}):route.continue());
  await openConfirm();await page.getByRole('button',{name:'Delete Project',exact:true}).click();await page.getByText(/Project deletion could not be confirmed/).first().waitFor();await page.getByRole('button',{name:'Cancel',exact:true}).click();await page.unroute('**/project-context/'+f.alias);
  const retained=await page.evaluate(async alias=>{const r=await fetch('http://localhost:3000/project-context/'+alias,{headers:{Authorization:'Bearer '+localStorage.getItem('@forgemind:session_token')}});return r.ok&&!!(await r.json())?.project_id;},f.alias);check('Failed request retains server and UI project '+f.alias,retained&&await trigger.count()===1);
  await openConfirm();await page.getByRole('button',{name:'Delete Project',exact:true}).evaluate(button=>{button.click();button.click();});await page.getByRole('textbox',{name:'Search projects'}).waitFor();await trigger.waitFor({state:'hidden'});check('Real confirmed deletion disappears '+f.alias);
  const after=await page.evaluate(async f=>{const token=localStorage.getItem('@forgemind:session_token'),headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};const get=await fetch('http://localhost:3000/project-context/'+f.alias,{headers});const duplicate=await fetch('http://localhost:3000/project-context/'+f.alias,{method:'DELETE',headers,body:JSON.stringify({confirm:true,owner_user_id:f.owner,project_id:f.server_id})});const sync=await fetch('http://localhost:3000/project-context',{method:'POST',headers,body:JSON.stringify({confirmed:true,owner_user_id:f.owner,expected_revision:null,context:f.context})});return{get_status:get.status,active:await get.json(),duplicate:duplicate.status,sync:sync.status};},f);
  check('Archived context hidden '+f.alias,after.get_status===200&&after.active===null);check('Duplicate is idempotent '+f.alias,after.duplicate===204);check('Stale sync cannot resurrect '+f.alias,after.sync===410);
  await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('textbox',{name:'Search projects'}).waitFor();check('Reload does not resurrect '+f.alias,await trigger.count()===0);
 }
 await page.screenshot({path:folder+'/after-deletion.png'});
 }finally{fs.writeFileSync(folder+'/browser-results.json',JSON.stringify({real_session:true,results,requests},null,2));console.log(JSON.stringify({passed:results.length}));await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
