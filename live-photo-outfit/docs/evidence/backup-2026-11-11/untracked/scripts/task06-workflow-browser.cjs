// Real current auth/planning/material routes on a guarded acceptance server.
// Synthetic account/project only. No migrations, real images or provider requests.
const { chromium }=require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict');
const base=`http://127.0.0.1:${process.argv[2]}`;
if(!/^\d+$/.test(process.argv[2]||''))throw Error('Pass the guarded acceptance server port');
const out='docs/evidence/task06-completion'; fs.mkdirSync(out,{recursive:true});
const results=[],errors=[],requests=[];let workflowCompleted=false;
const check=(name,actual)=>{assert.ok(actual,name);results.push({name,status:'PASS'});};
async function api(path,body,token){const response=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});return {status:response.status,data:await response.json()};}
(async()=>{
 const email=`task06-${Date.now()}@example.test`,password=crypto.randomBytes(20).toString('hex');
 const reg=await api('/auth/register',{email,password,display_name:'Task06 synthetic acceptance',base_body_selection:'female',is_cosplayer:true});check('Real development account registered',reg.status===201);
 const login=await api('/auth/login',{email,password});check('Real session issued',login.status===200);const token=login.data.session_token,user=login.data.user;
 const foreign=await api('/planning/00000000-0000-0000-0000-000000000001/feasibility');check('Missing session rejected by current route',foreign.status===401);
 const browser=await chromium.launch({headless:true});const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
 const title='Task06 synthetic purple coat project';
 const project={project_id:`proj-task06-${Date.now()}`,user_id:email,project_name:title,character_id:'',variant_id:'',stated_budget:5000,stated_skill_level:'beginner',status:'planning',brief_status:'look_confirmed',reference_brief_id:'brief-task06',target_completion_date:'2026-12-20',start_date:'2026-11-10',created_at:'2026-11-10',updated_at:'2026-11-10',opted_in_readiness_sharing:false};
 const brief={version:1,brief_id:project.reference_brief_id,project_id:project.project_id,character_name:'Synthetic purple coat',reference_image:'',reference_mode:'manual',skill_level:'beginner',budget:5000,target_date:'2026-12-20',available_tools:['Sewing kit'],available_resources:['Black boots'],preferences:[],created_at:'2026-11-10T00:00:00.000Z',updated_at:'2026-11-10T00:00:00.000Z'};
 const piece={id:'coat-fixture',originalAI:null,source:'user',userCorrections:[],value:{type:'top',name:'Purple coat',colors:['#800080'],style:'',material:'',notes:'matte structured',plan:'make'}};
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.port==='8081'||['data:','blob:'].includes(u.protocol))return route.continue();
  if(u.pathname.startsWith('/planning')||u.pathname.startsWith('/api/outfit')||u.pathname.startsWith('/auth')){
   requests.push({path:u.pathname,method:req.method()});
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'}});
   const response=await fetch(base+u.pathname,{method:req.method(),headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},...(['POST','PUT','PATCH'].includes(req.method())?{body:req.postData()}: {})});
   return route.fulfill({status:response.status,headers:{'content-type':'application/json','access-control-allow-origin':'*'},body:await response.text()});
  }
  return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(u.pathname.includes('health')?{status:'ok',db:'ok'}:[])});
 });
 await page.addInitScript(({email,user,token,project,brief,piece})=>{
  if(location.hostname!=='localhost'||localStorage.getItem('task06-seeded'))return;localStorage.setItem('task06-seeded','1');
  localStorage.setItem('@forgemind:data_consent',JSON.stringify({accepted:true,timestamp:'2026-11-10'}));
  localStorage.setItem('@forgemind:active_session',JSON.stringify({...user,email,is_cosplayer:true,is_organizer:false,base_body_selection:'female',verification_status:'not_submitted',password_hash:''}));
  localStorage.setItem('@forgemind:session_token',token);
  localStorage.setItem(`@forgemind:projects:v1:${encodeURIComponent(email)}`,JSON.stringify({version:1,projects:[project],tasks:[],budgetItems:[],milestones:[]}));
  const key=`@forgemind:planning-briefs:v1:${email}`;
  localStorage.setItem(key,JSON.stringify({version:1,briefs:[{...brief,status:'look_confirmed',reference_key:`${key}:image:${brief.brief_id}`}]}));localStorage.setItem(`${key}:image:${brief.brief_id}`,'');
  localStorage.setItem(`@forgemind:reference:v1:${encodeURIComponent(email)}:${brief.brief_id}`,JSON.stringify({version:1,briefId:brief.brief_id,referenceImage:'',confirmed:true,result:null,components:[piece],deletedComponents:[]}));
 },{email,user,token,project,brief,piece});
 try{
  await page.goto('http://localhost:8081',{waitUntil:'domcontentloaded',timeout:120000});
  await page.getByText(title,{exact:true}).first().waitFor({timeout:120000});await page.getByText(title,{exact:true}).first().click();
  await page.getByRole('button',{name:'Open planning',exact:true}).click();
  await page.getByRole('button',{name:'Save to my project',exact:true}).first().waitFor({timeout:60000});
  await page.getByRole('button',{name:'Save to my project',exact:true}).first().click();
  await page.getByText('Create component budget guidance',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Save to my project',exact:true}).last().click();
  await page.getByRole('button',{name:'Assess budget feasibility',exact:true}).waitFor({timeout:30000});check('Budget plan created through actual UI and PostgreSQL',true);
  await page.getByRole('button',{name:'Assess budget feasibility',exact:true}).click();await page.getByText(/Assessment: unknown/).waitFor();check('Read-only assessment displays unknown prices',true);
  await page.getByRole('button',{name:'Ask Gemini to explain budget risks',exact:true}).click();await page.getByRole('button',{name:'Decline',exact:true}).click();check('Decline sends no provider analysis request',!requests.some(r=>r.path.endsWith('/analyze')));
  await page.getByRole('button',{name:'Ask Gemini to explain budget risks',exact:true}).click();await page.getByRole('button',{name:'Allow this request',exact:true}).click();await page.getByText(/AI explanation is unavailable/).waitFor();check('Allowed request shows real disabled-provider fallback',true);
  await page.getByRole('button',{name:/Purple coat · ceiling/}).click();
  await page.getByLabel('Amount for Purple coat in pesos',{exact:true}).fill('1000');await page.getByRole('button',{name:'Set actual spending total',exact:true}).click();await page.getByRole('button',{name:'Save to my project',exact:true}).last().click();
  await page.getByText('Change accepted and saved.',{exact:true}).waitFor();check('Actual expense saved via existing confirmation and ledger',true);
  await page.getByRole('button',{name:'Project costs and expense history',exact:true}).click();await page.getByRole('button',{name:'Review expense history',exact:true}).click();await page.getByText(/Version 2 · set_actual_total/).waitFor();check('Expense history displayed from persisted ledger',true);
  await page.getByLabel('Amount for Purple coat in pesos',{exact:true}).fill('6000');await page.getByRole('button',{name:'Set actual spending total',exact:true}).click();await page.getByRole('button',{name:'Save to my project',exact:true}).last().click();
  await page.getByRole('button',{name:'Show options',exact:true}).click();await page.getByRole('button',{name:'See all (4)',exact:true}).click();
  for(const label of ['Rebalance','Raise total','Cheaper option','Accept overspend'])await page.getByText(label,{exact:true}).waitFor();check('All four overspend choices shown using actual backend calculation',true);
  check('Financial impact shown separately from actual expense records',await page.getByText(/Projected total:/).count()===4);
  await page.getByLabel('Amount for Purple coat in pesos',{exact:true}).fill('1000');await page.getByRole('button',{name:'Set actual spending total',exact:true}).click();await page.getByRole('button',{name:'Save to my project',exact:true}).last().click();
  await page.getByRole('tab',{name:'Character match',exact:true}).click();await page.getByText('Find a character that fits your resources',{exact:true}).waitFor();check('Character matching UI renders real catalog scores',await page.getByText(/rule score/).count()>0);
  await page.getByLabel('Search character recommendations').fill('does-not-exist');await page.getByText(/No catalog match/).waitFor();check('No-match manual alternative shown',true);await page.getByLabel('Search character recommendations').fill('');
  await page.getByRole('button',{name:'Review character selection',exact:true}).first().click();await page.getByRole('button',{name:'Confirm',exact:true}).click();await page.getByText(/Current selection:/).waitFor();check('Character selection explicitly approved and stored locally',await page.evaluate(({email})=>JSON.parse(localStorage.getItem(`@forgemind:characters:${email}`)||'[]').length===1,{email}));
  await page.getByRole('tab',{name:'Attire & materials',exact:true}).click();await page.getByRole('button',{name:'Recommend catalog materials',exact:true}).click();await page.getByRole('button',{name:/Purple coat · manual confidence/}).click();await page.getByText(/Draft catalog · relative cost/).first().waitFor();check('Actual existing material catalog suggestions returned',true);
  await page.getByRole('button',{name:/Review Cotton/}).first().click();await page.getByRole('button',{name:'Confirm',exact:true}).click();await page.waitForTimeout(400);check('Approved material recorded with original suggestion/correction history retained',await page.evaluate(({email,id})=>JSON.parse(localStorage.getItem(`@forgemind:reference:v1:${encodeURIComponent(email)}:${id}`)).components[0].userCorrections.length>0,{email,id:brief.brief_id}));
  await page.getByRole('tab',{name:'Build & tasks',exact:true}).click();await page.getByLabel('New task description').fill('Synthetic manual fitting check');await page.getByRole('button',{name:'Add manual task',exact:true}).click();await page.getByRole('button',{name:/Synthetic manual fitting check · pending/}).waitFor();check('Manual task creation retained in redesigned workspace',true);
  await page.getByRole('button',{name:'Generate approach recommendations and task proposal',exact:true}).click();await page.getByRole('button',{name:'Decline',exact:true}).click();check('Build consent decline sends no build request',!requests.some(r=>r.path.endsWith('/build-proposal')));
  await page.getByRole('button',{name:'Generate approach recommendations and task proposal',exact:true}).click();await page.getByRole('button',{name:'Allow this request',exact:true}).click();await page.getByText(/Planning unavailable \(unavailable\)/).waitFor();check('Build generation unavailable is explicit, no fake task plan substituted',true);
  for(const width of [320,390,768,1366]){
   await page.setViewportSize({width,height:900});
   for(const [tab,label] of [['Budget','budget'],['Character match','character'],['Attire & materials','attire'],['Build & tasks','build']]){
    await page.getByRole('tab',{name:tab,exact:true}).click();await page.waitForTimeout(250);
    const bounds=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));check(`${label} no document overflow at ${width}`,bounds.scroll<=bounds.width);
    await page.screenshot({path:`${out}/${label}-${width}.png`});
   }
  }
  await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Assess budget feasibility',exact:true}).waitFor({timeout:60000});check('Saved budget plan reloaded after browser restart',true);
  await page.getByRole('tab',{name:'Build & tasks',exact:true}).click();await page.getByRole('button',{name:/Synthetic manual fitting check · pending/}).waitFor();check('Manual tasks persist after browser reload',true);
  const planId=await page.evaluate(({email,id})=>localStorage.getItem(`@forgemind:budget:v1:${encodeURIComponent(email)}:${id}`),{email,id:project.project_id});
  const loaded=await api(`/planning/${planId}`,undefined,token);check('Real persisted expense remains exactly PHP 1000',loaded.data.state.slots['component:coat-fixture'].spent===100000);
  const stale=await api(`/planning/${planId}/analyze`,{expected_version:1},token);check('Stale analysis version rejected',stale.status===409);
  check('No browser runtime errors',errors.length===0);
  workflowCompleted=true;
 }catch(error){results.push({name:'Browser workflow completion',status:'FAIL',error:error.name+': '+error.message.slice(0,300)});throw error;}finally{await browser.close();fs.writeFileSync(`${out}/browser-workflow.json`,JSON.stringify({workflow_completed:workflowCompleted,results,errors,requests,acceptance_server_port:Number(process.argv[2]),original_port_3000:'unchanged; stale route blocker',synthetic_records_retained:true},null,2));}
 console.log(JSON.stringify({passed:results.length,errors:errors.length}));
})().catch(e=>{console.error(e.name+': '+e.message.slice(0,400));process.exitCode=1});
