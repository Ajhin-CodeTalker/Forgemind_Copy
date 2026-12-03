import test from 'node:test';
import assert from 'node:assert/strict';
import loader from './load-production.cjs';
const {load}=loader;
const {scheduleTasks,proposeDynamicTasks}=load('src/utils/dynamicPlanning.ts');
const {deleteTask}=load('src/utils/dynamicPlanning.ts');
const {prepareProjectRecommendations}=load('src/utils/projectRecommendations.ts');
const {assembleProjectContext}=load('src/utils/sharedProjectContext.ts');
const {rankCharacters}=load('src/utils/characterRecommendations.ts');
const {decideTaskChange}=load('src/utils/projectChangeProposals.ts');
const {variantSpecifications}=load('src/data/variantSpecifications.ts');
const {materialPiecesFromReview}=load('src/utils/frameworkLearning.ts');
const {connectedContextInput}=load('src/utils/connectedContext.ts');
const project={project_id:'regression',user_id:'fixture',reference_brief_id:'brief',project_name:'Test',character_id:'',variant_id:'',stated_budget:1000,stated_skill_level:'beginner',target_completion_date:'2026-12-20',created_at:'2026-11-12',updated_at:'2026-11-12'};
const piece=plan=>({id:'coat',source:'user',originalAI:null,userCorrections:[],value:{type:'top',name:'Blue coat',colors:['#0000ff'],material:'',style:'',notes:'',plan}});
function context(plan='make',tasks=[]) {
 const review={version:1,briefId:'brief',referenceImage:'',confirmed:true,components:[piece(plan)],deletedComponents:[],result:null};
 return assembleProjectContext({account:'fixture',project,brief:{brief_id:'brief',project_id:'regression',reference_image:'',character_name:'Known target',preferences:[],available_tools:[]},review,inventory:[],inventoryLoaded:true,inventoryOffline:false,budget:null,localBudget:[],tasks,consent:null,event:null});
}
const task=(id,hours,dependencies=[])=>({task_id:id,project_id:'regression',component_id:'coat',task_description:id,task_order:1,status:'pending',estimated_time_hours:hours,dependencies,generated:true,created_at:'2026-11-12',updated_at:'2026-11-12'});
test('task deletion preserves history and rejects locked or depended-on work',()=>{
 const before=[task('a',1),task('b',1,['a'])];assert.throws(()=>deleteTask(before,'a','regression','2026-11-12'));
 assert.throws(()=>deleteTask([{...before[0],locked:true}],'a','regression','2026-11-12'));
 const removed=deleteTask(before,'b','regression','2026-11-12');assert.equal(removed[1].status,'skipped');assert.equal(removed[1].user_edited,true);assert.ok(removed[1].superseded_at);assert.equal(removed[1].history.length,1);assert.equal(before[1].status,'pending');
});
test('deadline schedule works backward, respects dependency order and exposes impossible start',()=>{
 const tasks=[task('a',20),task('b',10,['a'])],before=structuredClone(tasks);
 const s=scheduleTasks(tasks,'2026-11-12','2026-12-20',10);
 assert.equal(s.required_start,'2026-11-29');assert.equal(s.task_dates.b,'2026-12-20');assert.ok(s.task_dates.a<s.task_dates.b);assert.deepEqual(tasks,before);
 assert.equal(scheduleTasks(tasks,'2026-12-19','2026-12-20',10).deadline_conflict,true);
 assert.throws(()=>scheduleTasks(tasks,'2026-02-30',null,10));assert.throws(()=>scheduleTasks([task('a',NaN)],'2026-11-12',null,10));
 assert.equal(scheduleTasks([task('a',null)],'2026-11-12','2026-12-20',10).task_dates.a,null);
});
test('all five approaches automatically produce distinct initial plans; OWN never purchases',()=>{
 const plans=new Map();for(const approach of ['own','make','buy','alter','commission']){
  const c=context(approach),before=structuredClone(c),p=prepareProjectRecommendations(c,'2026-11-12T01:00:00Z');
  assert.ok(p.initial_plan.changes.length);assert.deepEqual(c,before);assert.equal(p.character.mode,'known_target_preserved');
  assert.equal(p.initial_plan.source,'rules');plans.set(approach,p.initial_plan.changes.map(x=>x.proposed));
 }
 assert.ok(plans.get('make').some(t=>t.phase==='mock-up'));assert.ok(plans.get('make').some(t=>t.phase==='testing'));
 assert.ok(plans.get('commission').some(t=>t.task_description.includes('quote')));
 assert.ok(plans.get('own').every(t=>!['construction','sourcing','materials'].includes(t.phase)));
 assert.notDeepEqual(plans.get('make'),plans.get('buy'));
});
test('automatic draft waits for review and data; rejection changes no tasks and prevents repeated initial proposals',()=>{
 const c=context(),p=prepareProjectRecommendations(c,'2026-11-12T01:00:00Z').initial_plan;
 assert.deepEqual(decideTaskChange(p,false,c.project,c.review,[],'2026-11-12').tasks,[]);
 const accepted=decideTaskChange(p,true,c.project,c.review,[],'2026-11-12').tasks;assert.ok(accepted.length);
 assert.equal(prepareProjectRecommendations({...c,planning:{...c.planning,tasks:accepted}},'2026-11-12').initial_plan,null);
 assert.equal(prepareProjectRecommendations({...c,project:{...c.project,change_history:[{status:'rejected'}]}},'2026-11-12').initial_plan,null);
 assert.equal(prepareProjectRecommendations({...c,review:{...c.review,confirmed:false}},'2026-11-12'),null);
 assert.equal(prepareProjectRecommendations({...c,inventory_loaded:false},'2026-11-12'),null);
 assert.throws(()=>materialPiecesFromReview({...c.review,confirmed:false}));
});
test('normalized synchronization excludes reference images and financial spending and retains resource observations',()=>{
 const c=context();c.reference.image='PRIVATE-IMAGE-CONTENT';c.project.reference_image='PRIVATE-IMAGE-CONTENT';c.review.referenceImage='PRIVATE-IMAGE-CONTENT';
 c.review.components[0].resourceReviews=[{item_id:'test-item',decision:'suitable'}];c.confirmed_components=c.review.components;
 const input=connectedContextInput(c);assert.ok(!JSON.stringify(input).includes('PRIVATE-IMAGE-CONTENT'));assert.equal(input.project.budget_centavos,100000);assert.equal(input.components[0].resource_reviews[0].item_id,'test-item');assert.ok(!Object.hasOwn(input,'budget'));
});
test('selective local re-plan keeps stable IDs and completed/manual/unrelated tasks',()=>{
 const c=context();const second={...piece('buy'),id:'boots',value:{...piece('buy').value,type:'shoes',name:'Boots'}};c.confirmed_components.push(second);c.review.components=c.confirmed_components;
 const first=prepareProjectRecommendations(c,'2026-11-12T00:00:00Z').initial_plan;
 const accepted=decideTaskChange(first,true,c.project,c.review,[],'2026-11-12').tasks;
 const coatResearch=accepted.find(t=>t.component_id==='coat'&&t.phase==='research');coatResearch.status='completed';
 c.planning.tasks=[...accepted,{...task('manual',null),generated:false}];c.project={...c.project,stated_budget:2000};
 const replan=prepareProjectRecommendations(c,'2026-11-13T00:00:00Z',['coat']).replan;
 const applied=decideTaskChange(replan,true,c.project,c.review,c.planning.tasks,'2026-11-13').tasks;
 assert.deepEqual(applied.find(t=>t.task_id===coatResearch.task_id),coatResearch);
 for(const prior of c.planning.tasks.filter(t=>t.component_id==='boots'||t.task_id==='manual'))assert.deepEqual(applied.find(t=>t.task_id===prior.task_id),prior);
 assert.equal(new Set(applied.map(t=>t.task_id)).size,applied.length);
});
test('locked work survives regeneration even on ID collisions and malicious replacement',()=>{
 const locked={...task('ai:regression:coat:build',5),locked:true};const c=context('make',[locked]);
 const advice={approaches:[{piece:'p0',approach:'MAKE',reason:'test'}],tasks:[{key:'build',piece:'p0',title:'overwrite',phase:'construction',hours:2,dependencies:[],materials:[],tools:[]}]};
 const p=proposeDynamicTasks(c,advice,['coat'],'2026-11-12T00:00:00Z',10);
 assert.deepEqual(p.changes,[]);
 p.changes=[{task_id:locked.task_id,previous:locked,proposed:{...locked,task_description:'overwrite'}}];
 assert.throws(()=>decideTaskChange(p,true,c.project,c.review,c.planning.tasks,'2026-11-12'));
});
test('ranking uses explained preferences, required tools and sourced budget evidence; legacy prices stay unknown',()=>{
 const c=context(),variant={...variantSpecifications[0],requiredTools:['sewing machine'],comfortTags:['breathable'],verifiedCost:{min_centavos:200000,max_centavos:300000,currency:'PHP',source:'Synthetic test quote',verified_on:'2026-11-10'}};
 const low=rankCharacters(c,[variant],'','2026-11-12')[0];assert.equal(low.budget_status,'exceeds');assert.equal(low.tools_status,'missing_tools');
 const better=rankCharacters({...c,preferences:['breathable'],tools:['sewing machine'],project:{...c.project,stated_budget:4000}},[variant],'','2026-11-12')[0];
 assert.ok(better.score>low.score);assert.equal(better.budget_status,'within');assert.equal(better.tools_status,'requirements_met');assert.ok(better.scoring_factors.preferences>0);
 assert.equal(rankCharacters(c,[{...variant,verifiedCost:undefined}],'','2026-11-12')[0].estimated_cost,null);
 assert.equal(rankCharacters(c,[{...variant,verifiedCost:{...variant.verifiedCost,verified_on:'2026-02-30'}}],'','2026-11-12')[0].budget_status,'unknown');
});

test('confirmed components influence character compatibility without fabricating inventory',()=>{const c=context();c.confirmed_components[0].value.colors=['#3B82F6'];const variant={...variantSpecifications[0],id:'confirmed-blue',components:[{slot:'top',type:'top',color:'blue',required:true,description:'Blue upper garment',keywords:[]}]};const base=rankCharacters({...c,confirmed_components:[]},[variant],'','2026-11-13')[0],matched=rankCharacters(c,[variant],'','2026-11-13')[0];assert.ok(matched.score>base.score);assert.equal(matched.resources[0].confirmed_component_id,'coat');assert.equal(matched.resources[0].confirmed_color_match,true);assert.equal(matched.resources[0].attire_id,null);assert.ok(matched.reasons.some(r=>r.includes('Component compatibility')));});
test('different-color inventory is only a possible substitute, never an exact match',()=>{const c=context();const variant={...variantSpecifications[0],components:[{slot:'top',type:'top',color:'blue',required:true,description:'Blue top',keywords:[]}]};c.inventory=[{attire_id:'red-coat',availability_status:'free',auto_categorized_type:'top',auto_categorized_color:'red'}];const r=rankCharacters(c,[variant],'','2026-11-13')[0].resources[0];assert.equal(r.attire_id,null);assert.equal(r.possible_substitute,'red-coat');assert.match(r.reason,/requires material compatibility/);});
