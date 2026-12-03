import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import loader from './load-production.cjs';
const {load}=loader;
const {newReview,newComponent,correctComponent,ReferenceReviewRepository}=load('src/utils/referenceReviews.ts');
const {recordResourceDecision}=load('src/utils/resourceEvidence.ts');
const {matchComponentResources}=load('src/utils/componentResources.ts');
const {assembleProjectContext}=load('src/utils/sharedProjectContext.ts');
const {componentPlanningSignature,buildAdviceInput,proposeDynamicTasks}=load('src/utils/dynamicPlanning.ts');
const {decideTaskChange}=load('src/utils/projectChangeProposals.ts');
const {currentBudgetAssessment}=load('src/utils/currentBudgetAssessment.ts');
const engine=load('../forgemind-backend/src/planning/engine/index.ts');
const {analyzeFeasibility}=load('../forgemind-backend/src/planning/feasibility.ts');
const project={project_id:'batch02',user_id:'fixture',reference_brief_id:'brief',stated_skill_level:'beginner',stated_budget:5000,target_completion_date:'2026-12-20'};
const item={attire_id:'foam',user_id:'fixture',version:1,availability_status:'free',auto_categorized_type:'material',original_input_text:'EVA foam',condition_rating:5};
const decision={at:'2026-11-11T00:00:00Z',decision:'suitable',material:'EVA foam',thickness_mm:5,quantity:2,unit:'sheet',reason:'TEST ONLY: measured sample and user suitability review.'};
function foam(){const p=newComponent('accessory');p.value={...p.value,material:'EVA foam',resourceRequirements:{material:'EVA foam',thickness_mm:5,quantity:2,unit:'sheet'}};return p;}
test('explicit measurements establish material/quantity suitability; words alone do not',()=>{
 const p=foam();assert.equal(matchComponentResources([p],[item],project.project_id,[])[0].fit_confirmed,false);
 const reviewed=recordResourceDecision(p,item,project,decision);
 const r=matchComponentResources([reviewed],[item],project.project_id,[])[0];assert.equal(r.quantity_sufficient,true);assert.equal(r.ownership,'available_and_suitable');
 for(const d of [{...decision,thickness_mm:2},{...decision,quantity:1},{...decision,material:'Craft foam'},{...decision,decision:'alternative'}])assert.notEqual(matchComponentResources([recordResourceDecision(p,item,project,d)],[item],project.project_id,[])[0].ownership,'available_and_suitable');
 const unknown=recordResourceDecision(p,item,project,{...decision,quantity:null,thickness_mm:null});assert.equal(matchComponentResources([unknown],[item],project.project_id,[])[0].quantity_sufficient,null);
});
test('inventory version/material changes invalidate evidence; trade and foreign ownership excluded',()=>{
 const p=recordResourceDecision(foam(),item,project,decision);
 assert.equal(matchComponentResources([p],[{...item,version:2}],project.project_id,[])[0].candidates[0].evidence_status,'stale_observation');
 assert.equal(matchComponentResources([correctComponent(p,{...p.value,material:'Canvas'})],[item],project.project_id,[])[0].fit_confirmed,false);
 assert.equal(matchComponentResources([p],[{...item,reserved_trade_id:'trade'}],project.project_id,[])[0].candidates.length,0);
 assert.throws(()=>recordResourceDecision(p,{...item,user_id:'foreign'},project,decision));
 assert.throws(()=>recordResourceDecision(p,{...item,availability_status:'committed',committed_to_project_id:'foreign'},project,decision));
});
test('resource observations persist with append-only history and stale proposal protection',async()=>{
 const values=new Map(),repo=new ReferenceReviewRepository({getItem:async k=>values.get(k)??null,setItem:async(k,v)=>{values.set(k,v);}});
 const r=newReview('brief','',null);r.confirmed=true;r.components=[recordResourceDecision(foam(),item,project,decision)];
 await repo.save('fixture',r,null);const saved=await repo.load('fixture','brief');assert.deepEqual(saved,r);
 const rewritten={...r,components:[{...r.components[0],resourceReviews:[]}]};await assert.rejects(repo.save('fixture',rewritten,saved),/history/);
 const updated={...r,components:[recordResourceDecision(r.components[0],item,project,{...decision,decision:'unsuitable',reason:'TEST ONLY correction after inspection'})]};
 await repo.save('fixture',updated,saved);assert.equal((await repo.load('fixture','brief')).components[0].resourceReviews.length,2);
 await assert.rejects(repo.save('fixture',r,saved),/changed/);
});
test('six-piece review, synthetic catalog finance, approved tasks, material correction and reopen use existing stores',async()=>{
 let review=newReview('brief','',null);review.confirmed=true;
 review.components=[['top','Jacket'],['top','Inner shirt'],['bottom','Pants'],['gloves','Gloves'],['shoes','Shoes'],['wig','Wig']].map(([type,name],i)=>{const p=newComponent(type);p.id=`piece${i}`;p.value={...p.value,name,material:i?'Cotton':'EVA foam',plan:'make'};return p;});
 const values=new Map(),repo=new ReferenceReviewRepository({getItem:async k=>values.get(k)??null,setItem:async(k,v)=>{values.set(k,v);}});
 await repo.save('fixture',review,null);assert.deepEqual(await repo.load('fixture','brief'),review);assert.equal(await repo.load('foreign','brief'),null);
 const components=review.components.map(c=>({id:c.id,label:c.value.name,type:c.value.type==='shoes'?'footwear':c.value.type,owned:false}));
 let state=engine.buildComponentState(engine.money(500000),{skill:'beginner',deadline:null,owned:[]},components);
 const requirements=components.map(c=>({slot_id:`component:${c.id}`,materials:[{material_id:c.id,quantity:1,unit:'piece',owned:false}],labor:0,shipping:0}));
 const prices=components.map(c=>({id:c.id,name:c.label,category:c.type,unit:'piece',average:10000,currency:'PHP',source:'SYNTHETIC TEST PRICE; NOT MARKET DATA',updated:'2026-11-11'}));
 const priced=analyzeFeasibility(state,requirements,prices,'2026-11-11');assert.equal(priced.estimated_total.max,60000);
 assert.equal(analyzeFeasibility(state,requirements,[],'2026-11-11').estimated_total.max,null);
 state=engine.recordSpend(state,'component:piece0',5000);
 const budget={plan:{id:'00000000-0000-0000-0000-000000000001'},version:1,state};
 const context=(r,tasks=[])=>assembleProjectContext({account:'fixture',project,brief:null,review:r,inventory:[item],inventoryLoaded:true,budget,localBudget:[],tasks});
 const before=context(review),signature=componentPlanningSignature(before,'piece0');
 const advice={approaches:components.map((c,i)=>({piece:`p${i}`,approach:'MAKE',reason:'SYNTHETIC PROVIDER TEST DOUBLE'})),tasks:components.map((c,i)=>({key:`task${i}`,piece:`p${i}`,title:`TEST ONLY construct ${c.label}`,phase:'construction',hours:1,dependencies:[],materials:[review.components[i].value.material],tools:[]}))};
 const proposal=proposeDynamicTasks(before,advice,components.map(c=>c.id),'2026-11-11T00:00:00Z',10);
 assert.deepEqual(decideTaskChange(proposal,false,project,review,[],'2026-11-11').tasks,[]);
 const tasks=decideTaskChange(proposal,true,project,review,[],'2026-11-11').tasks;assert.equal(tasks.length,6);
 const updated={...review,components:review.components.map((c,i)=>i?c:correctComponent(c,{...c.value,material:'Canvas'}))};
 assert.notEqual(componentPlanningSignature(context(updated,tasks),'piece0'),signature);
 assert.equal(componentPlanningSignature(context(updated,tasks),'piece1'),componentPlanningSignature(before,'piece1'));
 assert.throws(()=>decideTaskChange(proposal,true,project,updated,[],'2026-11-11'),/changed/);
 const base={version:1,analysis:priced};const guarded=currentBudgetAssessment(budget,updated,base);assert.equal(guarded.analysis.estimated_total.max,null);assert.equal(guarded.analysis.estimated_total.min,5000);assert.equal(state.slots['component:piece0'].spent,5000);
 await repo.save('fixture',updated,review);assert.deepEqual(await repo.load('fixture','brief'),updated);
 const input=buildAdviceInput(context(updated,tasks),['piece0']);assert.ok(input.pieces[0].description.includes('Resource review'));assert.ok(!JSON.stringify(input).includes(item.attire_id));
 fs.mkdirSync('docs/evidence/task07-batch02',{recursive:true});fs.writeFileSync('docs/evidence/task07-batch02/six-piece-workflow.json',JSON.stringify({kind:'SYNTHETIC OFFLINE; NO LIVE AI OR MARKET PRICES',before:review,after:updated,prices,priced,guarded,tasks},null,2));
});
test('new/removed/unconfirmed components cannot inherit complete historical feasibility',()=>{
 const p=newComponent('top'),r=newReview('brief','',null);r.confirmed=true;r.components=[p];
 const plan={state:{budget_total:10000,slots:{'component:removed':{spent:100,planned:100,cap:100}}}};
 const result={version:1,analysis:{assessment:'within',estimated_total:{min:100,max:100,incomplete_components:[]},shortfall:0,risks:[],proposal_only:true}};
 for(const review of [r,null,{...r,confirmed:false}]){const g=currentBudgetAssessment(plan,review,result);assert.equal(g.analysis.estimated_total.max,null);assert.equal(g.analysis.estimated_total.min,100);}
 assert.equal(result.analysis.estimated_total.max,100);
});
