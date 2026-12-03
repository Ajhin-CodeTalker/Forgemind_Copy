import assert from 'node:assert/strict';
import { test } from 'node:test';
import loader from './load-production.cjs';
const { load, mock } = loader;
import { PlanningBriefRepository } from '../src/utils/planningBriefs.ts';
import { BudgetGuidance } from '../src/utils/budgetGuidance.ts';
import { planInput } from '../src/utils/budgetAdapter.ts';
const { saveConnectedBrief, projectStorageKey } = load('src/utils/projectBriefConnection.ts');
const { generateTasks } = load('src/utils/componentPlanning.ts');
const { proposeTaskChange, decideTaskChange } = load('src/utils/projectChangeProposals.ts');
const { assembleProjectContext } = load('src/utils/sharedProjectContext.ts');
const engine = load('../forgemind-backend/src/planning/engine/index.ts');
const { createPlanningRepository } = load('../forgemind-backend/src/planning/repository.ts');
mock('../forgemind-backend/src/auth/session.ts', { requireSession: async () => { throw new Error('Tests must inject authentication; no database sessions.'); } });
const { createPlanningRouter } = load('../forgemind-backend/src/planning/router.ts');
const now = '2026-11-09T00:00:00.000Z', today = '2026-11-09';
const project = { project_id: 'proj-test', user_id: 'alice', project_name: 'Keep this name', character_id: 'chosen', variant_id: 'selected',
  stated_budget: 5000, stated_skill_level: 'beginner', status: 'planning', target_completion_date: '2026-12-10', updated_at: now, created_at: now, linked_event_id: 'event' };
const input = { character_name: 'Skirt costume', reference_image: '', reference_mode: 'manual', skill_level: 'expert', budget: 5000.01, target_date: '2026-12-10', available_tools: ['scissors'] };
function memory() { const values = new Map(); return { values, async getItem(k) { return values.get(k) ?? null; }, async setItem(k,v) { values.set(k,v); }, async removeItem(k) { values.delete(k); } }; }
const component = (id, plan='make') => ({ id, value: { name: id, type: 'bottom', plan, material: '', colors: [], notes: '', style: '' }, userCorrections: [], originalAI: null });
const review = (...components) => ({ briefId: 'brief-one', referenceImage: '', confirmed: true, result: null, components, deletedComponents: [] });

test('connected save creates separate IDs, reopens, edits same brief and preserves project/tasks/event', async () => {
  const storage = memory(), briefs = new PlanningBriefRepository(storage);
  const first = await saveConnectedBrief(storage, briefs, 'alice', project, input, today);
  assert.notEqual(first.reference_brief_id, first.project_id);
  const key = projectStorageKey('alice'), snapshot = JSON.parse(await storage.getItem(key));
  snapshot.tasks.push({ task_id: 'manual' }); await storage.setItem(key, JSON.stringify(snapshot));
  const next = await saveConnectedBrief(storage, new PlanningBriefRepository(storage), 'alice', first, { ...input, budget: 6000.02 }, today);
  assert.equal(next.reference_brief_id, first.reference_brief_id); assert.equal(next.project_name, project.project_name);
  assert.equal(next.character_id, 'chosen'); assert.equal(next.linked_event_id, 'event'); assert.equal(next.stated_budget, 6000.02);
  assert.equal((await briefs.list('alice')).length, 1); assert.equal((await briefs.list('alice'))[0].project_id, project.project_id);
  assert.equal(JSON.parse(await storage.getItem(key)).tasks[0].task_id, 'manual');
});
test('failed brief and project writes are retryable without duplicate briefs', async () => {
  const storage = memory(), save = storage.setItem.bind(storage), briefs = new PlanningBriefRepository(storage);
  storage.setItem = async () => { throw new Error('disk full'); };
  await assert.rejects(saveConnectedBrief(storage, briefs, 'alice', project, input, today), /disk full/);
  assert.equal(await storage.getItem(projectStorageKey('alice')), null);
  storage.setItem = async (key, value) => { if (key === projectStorageKey('alice')) throw new Error('project write failed'); return save(key,value); };
  await assert.rejects(saveConnectedBrief(storage, briefs, 'alice', project, input, today), /project write failed/);
  assert.equal((await briefs.list('alice')).length, 1);
  storage.setItem = save;
  const saved = await saveConnectedBrief(storage, new PlanningBriefRepository(storage), 'alice', project, input, today);
  assert.equal((await briefs.list('alice')).length, 1); assert.ok(saved.reference_brief_id);
});
test('missing/foreign brief and project identities fail without overwriting the project', async () => {
  const storage = memory(), briefs = new PlanningBriefRepository(storage);
  await assert.rejects(saveConnectedBrief(storage, briefs, 'bob', project, input, today), /identity/);
  await assert.rejects(saveConnectedBrief(storage, briefs, 'alice', { ...project, reference_brief_id: 'missing' }, input, today), /could not be found/);
  const b = await briefs.save('alice', input, today, undefined, undefined, 'another-project');
  await assert.rejects(saveConnectedBrief(storage, briefs, 'alice', { ...project, reference_brief_id: b.brief_id }, input, today), /another project/);
  assert.equal(await storage.getItem(projectStorageKey('alice')), null);
});
test('MAKE to BUY retains two completed tasks, archives affected unfinished tasks and keeps other work', () => {
  const make = review(component('skirt'), component('coat'));
  let tasks = generateTasks(project, make, [], now);
  const skirt = tasks.find(t => t.component_id === 'skirt');
  tasks = [...tasks, { ...skirt, task_id: 'measure', status: 'completed' }, { ...skirt, task_id: 'cut', status: 'completed' },
    { ...skirt, task_id: 'fit', task_description: 'Fit skirt' }, { task_id: 'manual', project_id: project.project_id, task_order: 99, status: 'pending' },
    { task_id: 'foreign', project_id: 'other', status: 'pending' }];
  const next = generateTasks(project, review(component('skirt','buy'), component('coat')), tasks, 'later', ['skirt']);
  for (const id of ['measure','cut','manual','foreign', tasks.find(t=>t.component_id==='coat').task_id]) assert.equal(next.find(t=>t.task_id===id), tasks.find(t=>t.task_id===id));
  assert.equal(next.find(t=>t.task_id===skirt.task_id).status,'skipped'); assert.equal(next.find(t=>t.task_id==='fit').history.length,1);
  assert.equal(next.filter(t=>t.task_type==='buy').length,1);
  assert.deepEqual(generateTasks(project, review(component('skirt','buy'),component('coat')), next, 'again', ['skirt']), next);
  assert.equal(new Set(next.map(t=>t.task_id)).size,next.length);
});
test('proposal rejection changes no tasks; acceptance is scoped; stale/tampered proposals fail', () => {
  const r=review(component('skirt'),component('coat')), tasks=generateTasks(project,r,[],now);
  const changed=review(component('skirt','buy'),component('coat'));
  const p=proposeTaskChange(project,changed,tasks,['skirt'],now), before=JSON.stringify(tasks);
  assert.equal(p.status,'pending'); assert.equal(p.requires_confirmation,true); assert.equal(JSON.stringify(tasks),before);
  assert.equal(decideTaskChange(p,false,project,changed,tasks,now).tasks,tasks);
  const accepted=decideTaskChange(p,true,project,changed,tasks,now);
  assert.equal(accepted.proposal.status,'accepted'); assert.equal(accepted.tasks.find(t=>t.component_id==='coat'),tasks.find(t=>t.component_id==='coat'));
  assert.throws(()=>decideTaskChange(p,true,project,changed,[...tasks,{task_id:'new',project_id:project.project_id}],now),/changed/);
  assert.throws(()=>decideTaskChange({...p,changes:[]},true,project,changed,tasks,now),/contents/);
  assert.throws(()=>decideTaskChange(accepted.proposal,true,project,changed,tasks,now),/already/);
});
test('shared context assembles owned sources, excludes foreign rows and keeps unknowns explicit', () => {
  const p={...project,reference_brief_id:'brief-one'}, r=review(component('skirt'));
  const sources={account:'alice',backendUserId:'server-alice',project:p,brief:{...input,brief_id:'brief-one',project_id:p.project_id},review:r,
    selectedCharacter:{character_id:'chosen',name:'Chosen character',source:'catalog'},
    inventory:[{attire_id:'a',user_id:'server-alice'},{attire_id:'b',user_id:'bob'}],inventoryLoaded:true,inventoryOffline:false,
    budget:null,localBudget:[],tasks:[{task_id:'own',project_id:p.project_id},{task_id:'other',project_id:'foreign'}],consent:'declined',event:{id:'event'}};
  const s=assembleProjectContext(sources);
  assert.equal(s.confirmed_components[0].id,'skirt'); assert.equal(s.inventory.length,1); assert.equal(s.planning.tasks.length,1);
  assert.equal(s.reference.local_consent,'declined'); assert.equal(s.reference.hosted_consent,'required_per_send'); assert.equal(s.budget.actual_centavos,null);
  assert.deepEqual(s.tools,['scissors']); assert.equal(s.quantities,null); assert.equal(s.missing_resources,null);
  assert.equal(s.selected_character.name,'Chosen character');
  assert.throws(()=>assembleProjectContext({...sources,selectedCharacter:{...sources.selectedCharacter,character_id:'foreign'}}),/another project selection/);
  assert.notEqual(assembleProjectContext({...sources,review:review(component('skirt','buy'))}).revision,s.revision);
  assert.throws(()=>assembleProjectContext({...sources,account:'bob'}),/belong/);
  assert.throws(()=>assembleProjectContext({...sources,brief:{...sources.brief,project_id:'foreign'}}),/disagree/);
  assert.throws(()=>assembleProjectContext({...sources,budget:{plan:{owner_user_id:'bob'}}}),/another account/);
});
const components=[{id:'skirt',label:'Skirt',type:'bottom',owned:false},{id:'trousers',label:'Trousers',type:'bottom',owned:false}];
const initial=()=>engine.buildComponentState(engine.money(500001),{skill:'beginner',deadline:null,owned:[]},components);
test('add expense and set total remain distinct, exact and immutable', () => {
  const before=initial(); let s=engine.setActualTotal(before,'component:skirt',50000);
  s=engine.recordSpend(s,'component:skirt',30000); assert.equal(s.slots['component:skirt'].spent,80000);
  s=engine.setActualTotal(s,'component:skirt',100000); assert.equal(s.slots['component:skirt'].spent,100000);
  s=engine.recordSpend(s,'component:skirt',1); assert.equal(s.slots['component:skirt'].spent,100001);
  assert.equal(before.slots['component:skirt'].spent,0); assert.equal(s.budget_total,500001);
  for(const invalid of [-1,NaN,1.5,Infinity]) assert.throws(()=>engine.setActualTotal(s,'component:skirt',invalid));
  assert.throws(()=>engine.recordSpend(s,'__proto__',1));
});
test('component allocation supports repeated types, owned items, tool/shipping costs and no invented prices', () => {
  let s=initial(); assert.equal(Object.keys(s.slots).length,2); assert.equal(s.slots['component:skirt'].planned,null);
  assert.equal(s.slots['component:skirt'].estimate,null); assert.equal(s.slots.wig,undefined);
  assert.equal(Object.values(s.slots).reduce((n,x)=>n+x.cap,0)+s.contingency,500001);
  s=engine.addProjectCost(s,'shipping','Delivery','shipping'); s=engine.addProjectCost(s,'scissors','Scissors','tool');
  assert.throws(()=>engine.addProjectCost(s,'shipping','Duplicate','shipping'));
  const reserve=s.contingency; s=engine.editCeiling(s,'cost:shipping',101);
  assert.equal(s.contingency,reserve-101); assert.equal(s.budget_total,500001);
  assert.throws(()=>engine.editCeiling(s,'cost:shipping',500001),/insufficient/);
  assert.throws(()=>engine.buildComponentState(engine.money(1),s.resources,[components[0],components[0]]),/duplicate/);
  const owned=engine.buildComponentState(engine.money(999),s.resources,[{...components[0],owned:true}]);
  assert.equal(owned.slots['component:skirt'].cap,0); assert.equal(owned.contingency,999);
});
test('component sync preserves recorded costs, refuses ambiguous legacy conversion and adapter keeps UUID separate', () => {
  let s=engine.recordSpend(initial(),'component:skirt',501);
  s=engine.syncComponents(s,[components[1],{id:'coat',label:'Coat',type:'top',owned:false}]);
  assert.equal(s.slots['component:skirt'].spent,501); assert.ok(s.slots['component:coat']); engine.validateState(s);
  let legacy=engine.buildProjectState(engine.money(100000),s.resources);
  legacy=engine.recordSpend(legacy,'wig',1); assert.throws(()=>engine.syncComponents(legacy,components),/map costs manually/);
  const body=planInput(project,review(component('skirt'),component('trousers')));
  assert.equal(body.project_id,null); assert.equal(body.components.length,2); assert.equal(body.components[0].type,'bottom');
});

// SQL-recording transaction double: exercises the real repository and routers,
// including before/after history. It does not prove PostgreSQL locking behavior.
function repository() {
  let plans=[],entries=[],queue=Promise.resolve();
  const sql=[];
  const client={async query(q,args=[]) {
    sql.push(q);
    if(q.includes('pg_advisory_xact_lock')) return {rows:[]};
    if(q.startsWith('SELECT p.id')) return {rows:plans.filter(p=>p.owner_user_id===args[0]&&entries.find(e=>e.plan_id===p.id&&e.version===1)?.after_state.resources.local_project_id===args[1]).map(p=>({id:p.id}))};
    if(q.startsWith('SELECT id,owner')) return {rows:plans.filter(p=>p.id===args[0]&&p.owner_user_id===args[1])};
    if(q.startsWith('SELECT * FROM planning_ledger')) return {rows:entries.filter(e=>e.plan_id===args[0])};
    if(q.startsWith('SELECT project_id')) return {rows:args[1]==='alice'?[{project_id:args[0]}]:[]};
    if(q.startsWith('INSERT INTO planning_plans')) { const id=`00000000-0000-0000-0000-${String(plans.length+1).padStart(12,'0')}`; plans.push({id,owner_user_id:args[0],project_id:args[1],currency:args[2]});return {rows:[{id}]}; }
    if(q.startsWith('INSERT INTO planning_ledger')) { entries.push({plan_id:args[0],version:args[1],kind:args[2],before_state:args[3]?JSON.parse(args[3]):null,after_state:JSON.parse(args[4]),reason:args[5],actor_user_id:args[6]});return {rows:[]}; }
    if(q.startsWith('UPDATE planning_plans')) return {rows:[]};
    throw new Error('Unexpected SQL in fixture');
  }};
  const transaction=fn=>{const run=queue.then(async()=>{const saved=structuredClone([plans,entries]);try{return await fn(client);}catch(e){[plans,entries]=saved;throw e;}});queue=run.catch(()=>{});return run;};
  return {store:createPlanningRepository(transaction),sql};
}
test('repository preserves history, rejects repeated expense versions and recovers owner-scoped creation', async()=>{
  const {store,sql}=repository(), state=initial(); state.resources.local_project_id='proj-test';
  const [first,retry]=await Promise.all([store.create('alice',state,null,'Create'),store.create('alice',state,null,'Create')]);
  assert.equal(first.plan.id,retry.plan.id); assert.equal((await store.findLocal('bob','proj-test')),null);
  let p=await store.append('alice',first.plan.id,1,'spend','add_expense',s=>engine.recordSpend(s,'component:skirt',50000));
  await assert.rejects(store.append('alice',first.plan.id,1,'spend','duplicate',s=>engine.recordSpend(s,'component:skirt',50000)),e=>e.code==='version_conflict');
  p=await store.append('alice',first.plan.id,2,'plan_edit','set_actual_total',s=>engine.setActualTotal(s,'component:skirt',80000));
  assert.equal(p.history.length,3); assert.equal(p.history[1].after_state.slots['component:skirt'].spent,50000);
  assert.equal(p.history[2].before_state.slots['component:skirt'].spent,50000);
  assert.ok(sql.some(q=>q.includes('pg_advisory_xact_lock')));
  await assert.rejects(store.get('bob',first.plan.id),e=>e.status===404);
  await assert.rejects(store.create('bob',state,'11111111-1111-4111-8111-111111111111','Foreign project'),e=>e.status===404);
});
test('actual router separates operations, validates amounts and enforces versions before writes', async()=>{
  const {store}=repository(), router=createPlanningRouter({store,requireUser:async()=>({user_id:'alice'})});
  async function request(path,body,params={}) {const response={statusCode:200,status(n){this.statusCode=n;return this;},json(v){this.body=v;return this;}};
    const layer=router.stack.find(l=>l.route?.path===path); await layer.route.stack[0].handle({body,params},response); return response;}
  const created=await request('/',{budget_total:500001,currency:'PHP',resources:{skill:'beginner',deadline:null,local_project_id:'proj-test'},components});
  assert.equal(created.statusCode,201); const id=created.body.plan.id;
  let response=await request('/:id/set_actual_total',{expected_version:1,slot_id:'component:skirt',amount:50000},{id});
  response=await request('/:id/add_expense',{expected_version:2,slot_id:'component:skirt',amount:30000},{id}); assert.equal(response.body.state.slots['component:skirt'].spent,80000);
  response=await request('/:id/set_actual_total',{expected_version:3,slot_id:'component:skirt',amount:100000},{id}); assert.equal(response.body.state.slots['component:skirt'].spent,100000);
  response=await request('/:id/add_expense',{expected_version:3,slot_id:'component:skirt',amount:30000},{id}); assert.equal(response.statusCode,409);
  response=await request('/:id/add_expense',{expected_version:4,slot_id:'component:skirt',amount:1.5},{id}); assert.equal(response.statusCode,400);
  response=await request('/:id/set_ceiling',{expected_version:4,slot_id:'component:skirt',amount:500001},{id});
  assert.equal(response.statusCode,409);assert.match(response.body.error,/insufficient_unallocated_budget/);
});
test('lost budget response blocks replay and reload recovers creation without another write', async()=>{
  const storage=memory(); let current=null,posts=0,lose=true;
  const request=async(path,method,body)=>{
    if(method==='POST'){posts++;const state=engine.buildComponentState(engine.money(body.budget_total),{...body.resources,owned:[]},components);current={plan:{id:'00000000-0000-0000-0000-000000000001'},version:1,state};if(lose){lose=false;throw new Error('response lost');}return current;}
    return current;
  };
  const c=new BudgetGuidance(storage,request,'alice','proj-test'); c.propose({path:'/',body:planInput(project,review(component('skirt'))),title:'Create'}); await c.confirm();
  assert.equal(c.current,null); assert.equal(c.needsReload,true); c.propose({path:'/',body:{},title:'Retry'});await c.confirm();assert.equal(posts,1);
  const reopened=new BudgetGuidance(storage,request,'alice','proj-test');await reopened.load();assert.equal(reopened.current.plan.id,current.plan.id);assert.equal(posts,1);
});

// Existing component regressions run against the same production loader.
load('scripts/test-component-planning.mjs');
