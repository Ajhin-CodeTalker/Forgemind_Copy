// Isolated UI fixtures only. No real login, backend writes or inference calls.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const account = 'assistant-ui@example.test';
const title = 'Moonlit lavender adventurer costume with handmade embroidered accessories';
const project = { project_id: 'proj-task04b-ui', user_id: account, project_name: title, character_id: 'char-gojo', variant_id: '', stated_budget: 1234567.89, stated_skill_level: 'beginner', status: 'planning', brief_status: 'look_confirmed', reference_brief_id: 'brief-task04b-ui', target_completion_date: '2026-12-20', start_date: '2026-11-10', created_at: '2026-11-10', updated_at: '2026-11-10', opted_in_readiness_sharing: false };
const brief = { version: 1, brief_id: project.reference_brief_id, project_id: project.project_id, character_name: 'Original moonlit adventurer', reference_image: '', reference_mode: 'manual', skill_level: 'beginner', budget: project.stated_budget, target_date: project.target_completion_date, available_tools: ['Sewing kit'], available_resources: ['Black boots'], preferences: ['Comfortable sleeves'], created_at: '2026-11-10T00:00:00.000Z', updated_at: '2026-11-10T00:00:00.000Z' };
const component = { id: 'piece-ui', originalAI: null, source: 'user', userCorrections: [], value: { type: 'wig', name: 'Wig', colors: ['#800080'], style: '', material: '', notes: 'Comfortable sleeves', plan: 'make' } };

(async()=>{
 const browser=await chromium.launch({headless:true});const context=await browser.newContext();const page=await context.newPage();const results=[];const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 let ready=false;let explainRequests=0;let feedbackRequests=0;
 await page.route('**/*',async route=>{const u=new URL(route.request().url());
 if(u.pathname==='/health')return route.fulfill({json:{status:'ok',db:'ok',aiProvider:'groq',aiAssistant:{ready,provider:'groq'}}});
 if(u.pathname.startsWith('/assistant')){if(u.pathname.endsWith('/explain'))explainRequests++;if(u.pathname==='/assistant/feedback')feedbackRequests++;const r=await fetch('http://127.0.0.1:3917'+u.pathname,{method:route.request().method(),headers:{'Content-Type':'application/json'},...(route.request().postData()?{body:route.request().postData()}:{})});return route.fulfill({status:r.status,body:r.status===204?'':await r.text(),contentType:'application/json'});}
 if(u.port==='8081'&&route.request().method()==='GET'||['data:','blob:'].includes(u.protocol))return route.continue();return route.fulfill({status:503,json:{error:{message:'Isolated fixture'}}});});
 await page.addInitScript(({account,project,brief,component})=>{
 if(localStorage.getItem('build-readability-seeded'))return;localStorage.setItem('build-readability-seeded','yes');
 const tasks=Array.from({length:7},(_,i)=>({task_id:'task-'+i+'-abc',project_id:project.project_id,task_description:'Find supplies '+(i+1),task_order:i,status:i===1?'in_progress':i===2?'completed':'pending',phase:'sourcing',priority:'normal',component_id:component.id,dependencies:i===0?['task-1-abc']:[],created_at:'2026-11-17',updated_at:'2026-11-17'}));
 project.change_history=Array.from({length:4},(_,i)=>({at:'2026-11-17T02:20:00.000Z',status:'rejected',component_ids:[component.id,component.id],proposal_id:'proposal-'+i,reason:'schedule unknown; costs unknown until priced; budget unchanged'}));
 localStorage.setItem('@forgemind:data_consent',JSON.stringify({accepted:true,timestamp:'2026-11-10'}));localStorage.setItem('@forgemind:session_token','ISOLATED-UI-FIXTURE');localStorage.setItem('@forgemind:active_session',JSON.stringify({email:account,user_id:'11111111-1111-4111-8111-111111111111',display_name:'Fixture',is_cosplayer:true,is_organizer:false,base_body_selection:'female',verification_status:'not_submitted',password_hash:''}));
 localStorage.setItem('@forgemind:projects:v1:'+encodeURIComponent(account),JSON.stringify({version:1,projects:[project],tasks,budgetItems:[],milestones:[]}));
 const key='@forgemind:planning-briefs:v1:'+account;localStorage.setItem(key,JSON.stringify({version:1,briefs:[{...brief,status:'look_confirmed',reference_key:key+':image:'+brief.brief_id}]}));localStorage.setItem(key+':image:'+brief.brief_id,'');localStorage.setItem('@forgemind:reference:v1:'+encodeURIComponent(account)+':'+brief.brief_id,JSON.stringify({version:1,briefId:brief.brief_id,referenceImage:'',confirmed:true,result:null,components:[component],deletedComponents:[]}));
 },{account,project,brief,component});
 const baseline=await(await fetch('http://127.0.0.1:3917/fixture-counts')).json();
 try {
 await page.goto('http://localhost:8081/projects/'+project.project_id+'/planning?tool=build',{timeout:120000});
 await page.getByRole('button',{name:'Talk to assistant',exact:true}).waitFor({timeout:120000});
 const savedKey='@forgemind:projects:v1:'+encodeURIComponent(account);
 for(const width of [320,360,390]) {
  await page.setViewportSize({width,height:800});
  const fab=page.getByRole('button',{name:'Talk to assistant',exact:true});
  await fab.waitFor({state:'visible'});
  const fabBox=await fab.boundingBox();assert.equal(Math.round(fabBox.width),56);assert.ok(fabBox.x>=0&&fabBox.x+fabBox.width<=width);assert.ok(fabBox.y+fabBox.height<800-40);
  await fab.click();await page.getByText('ForgeMind assistant',{exact:true}).waitFor();
  assert.ok(await page.getByText('AI is off right now. Showing rule-based help.',{exact:true}).isVisible());
  assert.ok(await page.getByText(/remaining PHP 80.00/).isVisible());
  const before=await page.evaluate(k=>localStorage.getItem(k),savedKey);
  await page.getByRole('button',{name:'What is the status of Find supplies 1? Done',exact:true}).click();
  const draft=page.getByText('Your draft: completed (draft)',{exact:true});await draft.waitFor();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),savedKey),before);
  const apply=page.getByRole('button',{name:/Apply answer/}).last();await apply.scrollIntoViewIfNeeded();await apply.click();
  await page.getByText('Your draft: completed (applied)',{exact:true}).waitFor();
  let saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),savedKey);assert.equal(saved.tasks.find(t=>t.task_id==='task-0-abc').status,'completed');assert.equal(saved.projects[0].change_history.at(-1).reason,'from your answer');
  const undo=page.getByRole('button',{name:/Undo answer/}).last();await undo.click();await page.getByText('Your draft: completed (undone)',{exact:true}).waitFor();
  saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),savedKey);assert.equal(saved.tasks.find(t=>t.task_id==='task-0-abc').status,'pending');
  assert.equal(saved.projects[0].stated_budget,project.stated_budget);
  const reviewKey='@forgemind:reference:v1:'+encodeURIComponent(account)+':'+brief.brief_id;
  const beforeReview=await page.evaluate(k=>localStorage.getItem(k),reviewKey);
  const wigChoice=page.getByRole('button',{name:'For Wig, is the wig synthetic or real hair? Synthetic',exact:true});
  await wigChoice.scrollIntoViewIfNeeded();await wigChoice.click();
  await page.getByText('Your draft: Synthetic (draft)',{exact:true}).waitFor();
  await page.getByRole('button',{name:/Undo answer/}).last().click();
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),reviewKey),beforeReview);
  await wigChoice.scrollIntoViewIfNeeded();await wigChoice.click();
  await page.getByRole('button',{name:/Apply answer/}).last().click();await page.getByText('Your draft: Synthetic (applied)',{exact:true}).waitFor();
  assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).components[0].value.material,reviewKey),'Synthetic');
  await page.getByRole('button',{name:/Undo answer/}).last().click();
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).components[0].value.material==='',reviewKey);
  const thumb=page.getByRole('button',{name:/Thumbs up answer/}).last();await thumb.scrollIntoViewIfNeeded();await thumb.click();await page.getByText('Feedback is off. Nothing was saved.',{exact:true}).waitFor();assert.equal(feedbackRequests,0);
  const answer=page.getByRole('textbox',{name:'Assistant answer',exact:true});await answer.fill('tapos');await answer.focus();
  const send=page.getByRole('button',{name:'Send',exact:true});const sendBox=await send.boundingBox();assert.ok(sendBox.y+sendBox.height<=800);assert.ok(sendBox.x+sendBox.width<=width);
  await page.setViewportSize({width,height:440});const shortSend=await send.boundingBox();assert.ok(shortSend.y+shortSend.height<=440);await page.setViewportSize({width,height:800});
  await page.getByRole('button',{name:'Voice input',exact:true}).click();await page.getByText(/Review and edit the transcript here/).waitFor();assert.equal(await answer.inputValue(),'tapos');
  await page.screenshot({path:'../docs/reports/assistant-'+width+'.png'});
  await page.getByRole('button',{name:'Close',exact:true}).click();
  results.push({width,buttonAboveTabs:true,applyUndo:true,wigApplyUndo:true,discardDraft:true,feedbackOffNoRequest:true,sendVisible:true,reducedViewport440:true,voiceInstructionsEditable:true});
 }
 ready=true;
 await page.getByRole('button',{name:'Talk to assistant',exact:true}).click();
 const ai=page.getByRole('button',{name:'AI: rank next steps',exact:true});await ai.click();await page.getByRole('button',{name:'No',exact:true}).click();assert.equal(explainRequests,0);
 await ai.click();await page.getByRole('button',{name:'Yes, send this request',exact:true}).click();await page.getByText('Answered by groq',{exact:true}).waitFor();assert.equal(explainRequests,1);
 await ai.click();await page.getByRole('button',{name:'No',exact:true}).click();assert.equal(explainRequests,1);
 await page.getByRole('button',{name:'Feedback settings',exact:true}).click();
 const setting=page.getByRole('checkbox',{name:/Help improve ForgeMind/});await setting.scrollIntoViewIfNeeded();assert.notEqual(await setting.getAttribute('aria-checked'),'true');await setting.click();await page.waitForFunction(()=>localStorage.getItem('@forgemind:assistant-feedback:v1:assistant-ui%40example.test')==='true');
 const thumb=page.getByRole('button',{name:/Thumbs down answer/}).last();await thumb.scrollIntoViewIfNeeded();await thumb.click();await page.getByText('Feedback saved for human review.',{exact:true}).waitFor();
 let counts=await(await fetch('http://127.0.0.1:3917/fixture-counts')).json();assert.ok(counts.rows>0);assert.equal(counts.providerCalls,baseline.providerCalls+1);
 const del=page.getByRole('button',{name:'Delete my feedback',exact:true});await del.scrollIntoViewIfNeeded();await del.click();await page.getByRole('button',{name:'Delete my feedback',exact:true}).last().click();await page.getByText('Your feedback was deleted.',{exact:true}).waitFor();counts=await(await fetch('http://127.0.0.1:3917/fixture-counts')).json();assert.equal(counts.rows,0);
 results.push({consentNoSendsNothing:true,perSendConsent:true,fakeProviderOnly:true,feedbackOptIn:true,delete:true});
 for(let i=0;i<2;i++){await ai.click();await page.getByRole('button',{name:'Yes, send this request',exact:true}).click();await page.getByText('Answered by groq',{exact:true}).nth(i+1).waitFor();}
 assert.equal(explainRequests,3);assert.equal(await ai.getAttribute('aria-disabled'),'true');
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.evaluate(url=>{history.pushState({},'',url);window.dispatchEvent(new PopStateEvent('popstate'));},'/projects/'+project.project_id);await page.getByRole('button',{name:'Talk to assistant',exact:true}).waitFor();
 await page.evaluate(()=>{history.pushState({},'','/profile');window.dispatchEvent(new PopStateEvent('popstate'));});await page.getByText('Assistant feedback settings',{exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Talk to assistant',exact:true}).count(),0);
 results.push({threeAttemptCap:true,dashboardButton:true,profileNoButton:true});
 await page.getByRole('button',{name:'Log Out',exact:true}).click();await page.getByRole('button',{name:'Log Out',exact:true}).last().click();await page.waitForFunction(()=>!localStorage.getItem('@forgemind:active_session'));assert.equal(await page.getByRole('button',{name:'Talk to assistant',exact:true}).count(),0);results.push({signedOutNoButton:true});
 assert.deepEqual(errors,[]);
 } catch(e) {results.push({error:e.message});fs.writeFileSync('../docs/reports/assistant-browser-failure.txt',await page.locator('body').innerText());await page.screenshot({path:'../docs/reports/assistant-browser-failure.png'});process.exitCode=1;}
 finally {fs.writeFileSync('../docs/reports/assistant-browser.json',JSON.stringify({results,errors},null,2));console.log(JSON.stringify({results,errors}));await browser.close();}
})();
