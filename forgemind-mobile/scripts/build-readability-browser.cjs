// Isolated UI fixtures only. No real login, backend writes or inference calls.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const account = 'task04b-ui@example.test';
const title = 'Moonlit lavender adventurer costume with handmade embroidered accessories';
const project = { project_id: 'proj-task04b-ui', user_id: account, project_name: title, character_id: 'char-gojo', variant_id: '', stated_budget: 1234567.89, stated_skill_level: 'beginner', status: 'planning', brief_status: 'look_confirmed', reference_brief_id: 'brief-task04b-ui', target_completion_date: '2026-12-20', start_date: '2026-11-10', created_at: '2026-11-10', updated_at: '2026-11-10', opted_in_readiness_sharing: false };
const brief = { version: 1, brief_id: project.reference_brief_id, project_id: project.project_id, character_name: 'Original moonlit adventurer', reference_image: '', reference_mode: 'manual', skill_level: 'beginner', budget: project.stated_budget, target_date: project.target_completion_date, available_tools: ['Sewing kit'], available_resources: ['Black boots'], preferences: ['Comfortable sleeves'], created_at: '2026-11-10T00:00:00.000Z', updated_at: '2026-11-10T00:00:00.000Z' };
const component = { id: 'piece-ui', originalAI: null, source: 'user', userCorrections: [], value: { type: 'top', name: 'Lavender embroidered long-sleeved coat', colors: ['#800080'], style: '', material: 'Cotton', notes: 'Comfortable sleeves', plan: 'make' } };

(async()=>{
 const browser=await chromium.launch({headless:true});const context=await browser.newContext();const page=await context.newPage();const results=[];const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.pathname==='/health')return route.fulfill({json:{status:'ok',db:'ok',aiProvider:'groq'}});if(u.port==='8081'&&route.request().method()==='GET'||['data:','blob:'].includes(u.protocol))return route.continue();return route.fulfill({status:503,json:{error:{message:'Isolated fixture'}}});});
 await page.addInitScript(({account,project,brief,component})=>{
 if(localStorage.getItem('build-readability-seeded'))return;localStorage.setItem('build-readability-seeded','yes');
 const tasks=Array.from({length:7},(_,i)=>({task_id:'task-'+i+'-abc',project_id:project.project_id,task_description:'Find supplies '+(i+1),task_order:i,status:i===1?'in_progress':i===2?'completed':'pending',phase:'sourcing',priority:'normal',component_id:component.id,dependencies:i===0?['task-1-abc']:[],created_at:'2026-11-17',updated_at:'2026-11-17'}));
 project.change_history=Array.from({length:4},(_,i)=>({at:'2026-11-17T02:20:00.000Z',status:'rejected',component_ids:[component.id,component.id],proposal_id:'proposal-'+i,reason:'schedule unknown; costs unknown until priced; budget unchanged'}));
 localStorage.setItem('@forgemind:data_consent',JSON.stringify({accepted:true,timestamp:'2026-11-10'}));localStorage.setItem('@forgemind:session_token','ISOLATED-UI-FIXTURE');localStorage.setItem('@forgemind:active_session',JSON.stringify({email:account,user_id:'11111111-1111-4111-8111-111111111111',display_name:'Fixture',is_cosplayer:true,is_organizer:false,base_body_selection:'female',verification_status:'not_submitted',password_hash:''}));
 localStorage.setItem('@forgemind:projects:v1:'+encodeURIComponent(account),JSON.stringify({version:1,projects:[project],tasks,budgetItems:[],milestones:[]}));
 const key='@forgemind:planning-briefs:v1:'+account;localStorage.setItem(key,JSON.stringify({version:1,briefs:[{...brief,status:'look_confirmed',reference_key:key+':image:'+brief.brief_id}]}));localStorage.setItem(key+':image:'+brief.brief_id,'');localStorage.setItem('@forgemind:reference:v1:'+encodeURIComponent(account)+':'+brief.brief_id,JSON.stringify({version:1,briefId:brief.brief_id,referenceImage:'',confirmed:true,result:null,components:[component],deletedComponents:[]}));
 },{account,project,brief,component});
 try{await page.goto('http://localhost:8081/projects/'+project.project_id+'/planning?tool=build',{timeout:120000});await page.getByText('Build your plan',{exact:true}).waitFor({timeout:120000});
 const savedKey='@forgemind:projects:v1:'+encodeURIComponent(account);const savedBefore=await page.evaluate(key=>localStorage.getItem(key),savedKey);
 for(const width of [320,360,390]){
 await page.setViewportSize({width,height:900});
 const task=page.getByRole('button',{name:'Find supplies 1 · Not started',exact:true});if(!await page.getByRole('button',{name:'Advanced task details',exact:true}).first().isVisible())await task.click();
 const advanced=page.getByRole('button',{name:'Advanced task details',exact:true}).first();if(!await page.getByText('Task name',{exact:true}).first().isVisible())await advanced.click();
 assert.ok(await page.getByText('Task name',{exact:true}).first().isVisible());assert.ok(await page.getByText('Must finish first',{exact:true}).first().isVisible());assert.ok(await page.getByText('Time needed: not set yet',{exact:false}).first().isVisible());
 assert.equal(await page.getByRole('button',{name:/Plan for 2 pieces: Rejected/}).count(),3);
 if(!await page.getByText('Lavender embroidered long-sleeved coat (2)',{exact:true}).first().isVisible())await page.getByRole('button',{name:'Plan for 2 pieces: Rejected',exact:true}).first().click();
 assert.ok(await page.getByText('Lavender embroidered long-sleeved coat (2)',{exact:true}).first().isVisible());
 const visible=await page.locator('body').innerText();assert.ok(!/[A-Za-z]+-[0-9]+-[A-Za-z0-9]+|piece-ui|in_progress|sourcing|pending|Decision: Rejected/.test(visible));
 assert.ok(await page.getByText('Schedule is incomplete. Add weekly hours, task hours and a project target date.',{exact:true}).isVisible());
 assert.ok(await page.getByRole('button',{name:'Lavender embroidered long-sleeved coat: Make',exact:true}).isVisible());
 await page.getByRole('button',{name:'To do',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Find supplies 2 · In progress',exact:true}).count(),0);await page.getByRole('button',{name:'All',exact:true}).click();
 assert.ok(await page.getByRole('button',{name:'Show more (2)',exact:true}).isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 
 const targets={history:page.getByText('Schedule unknown. Costs unknown until priced. Budget not changed.',{exact:true}).first(),task:page.getByRole('button',{name:'Find supplies 1 · Not started',exact:true}),advanced:page.getByText('Must finish first',{exact:true}).first(),filters:page.getByRole('button',{name:'To do',exact:true}),grey:page.getByText('Enter a task name above to add a task.',{exact:true}),piece:page.getByRole('button',{name:'Lavender embroidered long-sleeved coat: Make',exact:true})};
 // Reopen the first task after filtering before capturing advanced details.
 if(!await page.getByRole('button',{name:'Advanced task details',exact:true}).first().isVisible())await targets.task.click();
 if(!await page.getByText('Must finish first',{exact:true}).first().isVisible())await page.getByRole('button',{name:'Advanced task details',exact:true}).first().click();
 for(const [section,target]of Object.entries(targets)){await target.scrollIntoViewIfNeeded();await page.screenshot({path:'docs/reports/build-readability-'+width+'-'+section+'.png'});}
 await page.getByRole('button',{name:'In progress',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Find supplies 2 · In progress',exact:true}).count(),1);await page.getByRole('button',{name:'Done',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Find supplies 3 · Done',exact:true}).count(),1);await page.getByRole('button',{name:'All',exact:true}).click();
 await page.getByRole('button',{name:'Show more (2)',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Find supplies 7 · Not started',exact:true}).count(),1);await page.getByRole('button',{name:'Show fewer',exact:true}).click();
 await page.getByRole('button',{name:'See all (4)',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Plan for 2 pieces: Rejected',exact:true}).count(),4);await page.getByRole('button',{name:'Show fewer',exact:true}).click();
 await page.getByRole('button',{name:'Lavender embroidered long-sleeved coat: Make',exact:true}).click();for(const label of ['I own it','I will make it','I will buy it','I will alter it','Commission it'])assert.ok(await page.getByRole('button',{name:label,exact:true}).isVisible());await page.getByRole('button',{name:'Lavender embroidered long-sleeved coat: Make',exact:true}).click();
 if(!await page.getByRole('button',{name:'Advanced task details',exact:true}).first().isVisible())await targets.task.click();if(!await page.getByText('Must finish first',{exact:true}).first().isVisible())await page.getByRole('button',{name:'Advanced task details',exact:true}).first().click();
 const dependency=page.getByRole('checkbox',{name:'Find supplies 2',exact:true}).first();await dependency.click();assert.equal(await dependency.getAttribute('aria-checked'),'false');await dependency.click();assert.equal(await dependency.getAttribute('aria-checked'),'true');
 await page.getByRole('button',{name:'Delete this task',exact:true}).first().click();assert.ok(await page.getByText('Delete this task?',{exact:true}).isVisible());await page.getByRole('button',{name:'Cancel',exact:true}).click();
 results.push({width,pass:true,sections:Object.keys(targets),dependencyTicks:true,deleteConfirmation:true});
 }
 assert.equal(await page.evaluate(key=>localStorage.getItem(key),savedKey),savedBefore);
 await page.reload();await page.getByText('Build your plan',{exact:true}).waitFor();assert.equal(await page.evaluate(key=>localStorage.getItem(key),savedKey),savedBefore);assert.ok(await page.getByText('Task workspace (7)',{exact:true}).isVisible());results.push({savedProjectReopens:true,savedProjectUnchanged:true});
 assert.deepEqual(errors,[]);
 }catch(e){fs.writeFileSync('docs/reports/build-readability-failure.txt',await page.locator('body').innerText());await page.screenshot({path:'docs/reports/build-readability-failure.png',fullPage:true});results.push({error:e.message});process.exitCode=1;}finally{fs.writeFileSync('docs/reports/build-readability-browser.json',JSON.stringify({results,errors},null,2));console.log(JSON.stringify({results,errors}));await browser.close();}
})();
