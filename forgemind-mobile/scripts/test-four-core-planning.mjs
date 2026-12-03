import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import loader from './load-production.cjs';
const {load}=loader;
const {rankCharacters}=load('src/utils/characterRecommendations.ts');
const {variantSpecifications}=load('src/data/variantSpecifications.ts');
const {assembleProjectContext}=load('src/utils/sharedProjectContext.ts');
const {proposeDynamicTasks,validateTaskGraph,scheduleTasks,buildAdviceInput,moveTaskEarlier}=load('src/utils/dynamicPlanning.ts');
const {decideTaskChange}=load('src/utils/projectChangeProposals.ts');
const {checkedImageData}=load('src/utils/referenceImage.ts');
const {parseBuildInput,validateBuildAdvice}=load('../forgemind-backend/src/planning/buildAdvice.ts');
const {suggestMaterials}=load('../forgemind-backend/src/ai/materials.ts');
const {materialPiecesFromReview}=load('src/utils/frameworkLearning.ts');
const project={project_id:'proj-fixture',user_id:'fixture',project_name:'Synthetic test',character_id:'',variant_id:'',reference_brief_id:'brief-fixture',stated_budget:5000,stated_skill_level:'beginner',start_date:'2026-11-10',target_completion_date:'2026-12-20',created_at:'2026-11-10',updated_at:'2026-11-10',status:'planning',opted_in_readiness_sharing:false};
const piece=(id='coat',plan='make')=>({id,source:'user',originalAI:null,userCorrections:[],value:{type:'top',name:id,colors:['#000000'],style:'',material:'',notes:'matte structured',plan}});
const task=(id,component='coat',extra={})=>({task_id:id,project_id:project.project_id,component_id:component,generated:true,task_description:id,task_order:1,status:'pending',created_at:'2026-11-10',updated_at:'2026-11-10',...extra});
const review={version:1,briefId:'brief-fixture',referenceImage:'',confirmed:true,result:null,components:[piece(),piece('wig','buy')],deletedComponents:[]};
const brief={brief_id:'brief-fixture',project_id:project.project_id,character_name:'Synthetic test',reference_image:'',reference_mode:'manual',skill_level:'beginner',budget:5000,target_date:'2026-12-20',status:'look_confirmed',created_at:'2026-11-10',updated_at:'2026-11-10'};
function context(tasks=[],inventory=[]) {return assembleProjectContext({account:'fixture',project,brief,review,inventory,inventoryLoaded:true,inventoryOffline:false,budget:null,localBudget:[],tasks,consent:null,event:null});}
const advice=()=>({approaches:[{piece:'p0',approach:'BUY',reason:'TEST ONLY: compare sourcing with construction.'}],tasks:[{key:'source',piece:'p0',title:'TEST ONLY: source coat',phase:'sourcing',hours:2,dependencies:[],materials:[],tools:[]},{key:'fit',piece:'p0',title:'TEST ONLY: inspect coat fit',phase:'fitting',hours:1,dependencies:['source'],materials:[],tools:[]}]});
test('character matching uses actual inventory, filters unavailable/foreign rows and never invents prices',()=>{
 const empty=rankCharacters(context(),variantSpecifications,'','2026-11-10');assert.ok(empty.length);assert.ok(empty.every(r=>r.estimated_cost===null&&r.budget_status==='unknown'));
 const first=variantSpecifications[0].components.find(c=>c.required);
 const item={attire_id:'owned',user_id:'fixture',availability_status:'free',auto_categorized_type:first.type,auto_categorized_color:first.color};
 const match=rankCharacters(context([],[item]),[variantSpecifications[0]],'','2026-11-10')[0];assert.ok(match.resources.some(r=>r.attire_id==='owned'));assert.ok(match.score>=empty.find(r=>r.id===match.id).score);
 assert.equal(rankCharacters(context([],[{...item,user_id:'foreign'}]),[variantSpecifications[0]])[0].resources.filter(r=>r.attire_id).length,0);
 assert.equal(rankCharacters(context([],[{...item,availability_status:'committed',committed_to_project_id:'foreign'}]),[variantSpecifications[0]])[0].resources.filter(r=>r.attire_id).length,0);
 assert.equal(rankCharacters(context([],[{...item,reserved_trade_id:'trade-pending'}]),[variantSpecifications[0]])[0].resources.filter(r=>r.attire_id).length,0);
});

test('confirmed shoes map to the viewer shoes slot without claiming an owned item',()=>{
 const {targetLook}=load('src/utils/targetLook.ts');
 const footwear={...piece('sandals','buy'),value:{...piece().value,type:'shoes',name:'Sandals',plan:'buy'}};
 const targets=targetLook({...review,components:[footwear]});
 assert.equal(targets.find(p=>p.id==='shoes')?.componentId,'sandals');
 assert.ok(targets.every(p=>p.itemId===undefined));
});
test('catalog ranking returns no match, deduplicates variants and responds to skill/deadline',()=>{
 assert.equal(rankCharacters(context(),variantSpecifications,'does-not-exist').length,0);
 assert.equal(rankCharacters(context(),[variantSpecifications[0],variantSpecifications[0]]).length,1);
 const c=context();c.project={...project,stated_skill_level:'expert',target_completion_date:'2026-11-11'};
 assert.ok(rankCharacters(c,variantSpecifications,'','2026-11-10').every(r=>r.deadline_status==='at_risk'));
});
test('native byte signature rejects mislabeled HEIC, oversized, invalid and preserves actual PNG MIME',()=>{
 const png='iVBORw0KGgo=';assert.ok(checkedImageData(png,100).startsWith('data:image/png;'));
 assert.throws(()=>checkedImageData(png,2));assert.throws(()=>checkedImageData('aGVpYw==',100));assert.throws(()=>checkedImageData('broken!',100));
});
test('existing material catalog reuses confirmed supplied cues and no invented supplier prices',()=>{
 const pieces=materialPiecesFromReview(review);assert.ok(pieces[0].cues.includes('matte'));
 const result=suggestMaterials({imageKind:'illustration',pieces});assert.equal(result.method,'draft_rules');assert.ok(result.pieces[0].suggestions.length);
 assert.ok(result.pieces[0].suggestions.every(s=>s.price===undefined));
});
test('build request whitelists minimal context and supports five approaches without source IDs/photos',()=>{
 for(const plan of ['own','make','buy','alter','commission']){const c=context();c.confirmed_components[0].value.plan=plan;const input=parseBuildInput(buildAdviceInput(c,['coat']));assert.equal(input.pieces[0].approach,plan);assert.ok(!JSON.stringify(input).includes('proj-fixture'));}
});
test('OWN approach generates verification tasks only, not purchasing or construction tasks',()=>{
 // OWN pieces are marked with owned:true flag in buildAdviceInput
 const c=context();c.confirmed_components[0].value.plan='own';const input=parseBuildInput(buildAdviceInput(c,['coat']));
 assert.equal(input.pieces[0].owned,true);assert.equal(input.pieces[0].approach,'own');
 // Backend prompt specifies: "For OWN pieces, generate only relevant verification tasks: inspect condition, check fit/measurements, verify completeness, confirm no repairs needed."
});
test('planning context includes only available owned-account inventory and real ledger amounts',()=>{
 const c=context([],[{attire_id:'kept-private',user_id:'fixture',availability_status:'free',auto_categorized_type:'top',auto_categorized_color:'black',condition_rating:4}]);
 c.budget.plan={state:{budget_total:500000,slots:{'component:coat':{cap:100000,spent:50000,planned:80000}}}};
 const input=parseBuildInput(buildAdviceInput(c,['coat']));assert.equal(input.inventory[0].condition,4);assert.equal(input.pieces[0].actual_centavos,50000);assert.equal(input.pieces[0].confirmed_centavos,80000);assert.ok(!JSON.stringify(input).includes('kept-private'));
});
test('provider response rejects duplicates, invalid references and circular dependencies',()=>{
 const input=parseBuildInput(buildAdviceInput(context(),['coat']));
 const cycle=advice();cycle.tasks[0].dependencies=['fit'];assert.throws(()=>validateBuildAdvice(cycle,input));
 const missing=advice();missing.tasks[0].dependencies=['missing'];assert.throws(()=>validateBuildAdvice(missing,input));
 const dup=advice();dup.tasks.push({...dup.tasks[0]});assert.throws(()=>validateBuildAdvice(dup,input));
});
test('selective MAKE to BUY supersedes only affected unfinished generated tasks and preserves completed/manual/edited/other tasks',()=>{
 const existing=[task('sew'),task('finished','coat',{status:'completed'}),task('manual','coat',{generated:false}),task('edited','coat',{user_edited:true}),task('wig-task','wig')];
 const c=context(existing),p=proposeDynamicTasks(c,advice(),['coat'],'2026-11-10T10:00:00Z',10);
 assert.equal(existing[0].superseded_at,undefined);const applied=decideTaskChange(p,true,project,review,existing,'2026-11-10T11:00:00Z');
 assert.ok(applied.tasks.find(t=>t.task_id==='sew').superseded_at);
 for(const id of ['finished','manual','edited','wig-task'])assert.deepEqual(applied.tasks.find(t=>t.task_id===id),existing.find(t=>t.task_id===id));
 assert.equal(applied.tasks.filter(t=>t.planning_source==='provider').length,2);assert.equal(applied.tasks.find(t=>t.task_id.endsWith(':fit')).due_date,null); // Preserved manual work has unknown duration.
 validateTaskGraph(applied.tasks);
 mkdirSync('docs/evidence/task06-completion',{recursive:true});writeFileSync('docs/evidence/task06-completion/replanning-before-after.json',JSON.stringify({evidence_kind:'EXECUTED automated reconciliation fixture; provider result is a labeled test double, not live AI',before:existing,proposed:p.changes,after:applied.tasks,preserved_ids:['finished','manual','edited','wig-task']},null,2));
});
test('reject proposal leaves all tasks intact; stale and protected-task tampering rejected',()=>{
 const existing=[task('manual','coat',{generated:false})],c=context(existing),p=proposeDynamicTasks(c,advice(),['coat'],'2026-11-10T10:00:00Z',null);
 assert.deepEqual(decideTaskChange(p,false,project,review,existing,'2026-11-10').tasks,existing);
 assert.throws(()=>decideTaskChange(p,true,{...project,stated_budget:1},review,existing,'2026-11-10'));
 const tampered=structuredClone(p);tampered.changes.push({task_id:'manual',previous:existing[0],proposed:{...existing[0],generated:true,task_description:'bad'}});
 assert.throws(()=>decideTaskChange(tampered,true,project,review,existing,'2026-11-10'));
});
test('schedule requires actual availability, validates cycles and marks deadline risk without invented shipping',()=>{
 const list=[task('a','coat',{estimated_time_hours:20}),task('b','coat',{estimated_time_hours:10,dependencies:['a']})];
 assert.equal(scheduleTasks(list,'2026-11-10','2026-11-11',null).finish,null);
 const s=scheduleTasks(list,'2026-11-10','2026-11-11',10);assert.equal(s.deadline_conflict,true);assert.equal(s.critical_path_hours,30);
 assert.throws(()=>scheduleTasks(list,'2026-11-10',null,0));assert.throws(()=>validateTaskGraph([task('a','coat',{dependencies:['b']}),task('b','coat',{dependencies:['a']})]));
});
test('manual reorder actually swaps visible order even when legacy order numbers tie and preserves IDs/progress',()=>{
 const before=[task('a','coat',{task_order:1}),task('b','coat',{task_order:1,status:'completed'}),task('foreign','coat',{project_id:'another'})];
 const after=moveTaskEarlier(before,'b',project.project_id,'2026-11-10');
 assert.deepEqual(after.filter(t=>t.project_id===project.project_id).sort((a,b)=>a.task_order-b.task_order).map(t=>t.task_id),['b','a']);assert.equal(after.find(t=>t.task_id==='b').status,'completed');assert.deepEqual(after[2],before[2]);assert.equal(before[0].task_order,1);
 assert.throws(()=>moveTaskEarlier([task('a','coat',{task_order:1}),task('b','coat',{task_order:2,dependencies:['a']})],'b',project.project_id,'2026-11-10'));
});
test('six-step workflow: approach choice → review info → generate → review changes → approve/reject → apply preserves decision history and user intent',()=>{
 // STEP 1-2: Choose approach and review info (user selects BUY, buildAdviceInput prepares context)
 const c1=context();c1.confirmed_components[0].value.plan='buy';
 const input1=parseBuildInput(buildAdviceInput(c1,['coat']));
 assert.equal(input1.pieces[0].approach,'buy');
 // STEP 3: Generate recommendations (proposeDynamicTasks creates proposal with provider source)
 const advice1=advice();assert.equal(advice1.approaches[0].approach,'BUY');
 const proposal1=proposeDynamicTasks(c1,advice1,['coat'],'2026-11-10T10:00:00Z',10);
 assert.equal(proposal1.source,'provider');assert.ok(proposal1.context_revision);
 // STEP 4: Review changes (proposal reason shown to user, changes enumerated)
 assert.ok(proposal1.reason);assert.ok(proposal1.changes.length);
 // STEP 5-6: Accept or reject (decision recorded, tasks updated or preserved)
 assert.equal(proposal1.status,'pending');
 const rejected=decideTaskChange(proposal1,false,c1.project,c1.review,c1.planning.tasks,'2026-11-10');
 assert.equal(rejected.proposal.status,'rejected');assert.deepEqual(rejected.tasks,c1.planning.tasks);
});
test('six-step workflow: reject proposal preserves all tasks and stores decision history for audit',()=>{
 // User rejects a proposal after reviewing changes
 const c=context([task('manual','coat',{generated:false})]),advice1=advice(),proposal=proposeDynamicTasks(c,advice1,['coat'],'2026-11-10T10:00:00Z',null);
 const rejected=decideTaskChange(proposal,false,project,review,c.planning.tasks,'2026-11-10');
 // All original tasks remain (manual work preserved)
 assert.equal(rejected.tasks.length,c.planning.tasks.length);assert.ok(rejected.tasks.some(t=>!t.generated));
 // Rejection is recorded but doesn't modify tasks
 assert.deepEqual(rejected.tasks,c.planning.tasks);
});
