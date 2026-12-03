import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import loader from './load-production.cjs';
const {recoveredProject}=loader.load('src/utils/projectRecovery.ts'),{scheduleTasks}=loader.load('src/utils/dynamicPlanning.ts'),{approveSchedule}=loader.load('src/utils/reviewedSchedule.ts'),{taskRevision}=loader.load('src/utils/taskRevision.ts');
test('recover confirmed server context with aliases, protections, decisions and missing media; reject foreign ownership',()=>{
 const record=JSON.parse(fs.readFileSync('docs/evidence/functional-acceptance/server-context.json','utf8')),owner=record.context.project.user_id;
 const r=recoveredProject(record,'synthetic@test.invalid',owner);assert.equal(r.project.project_id,'proj-1794547142494-tszmetug20a');assert.equal(r.tasks.length,47);assert.equal(r.review.components.length,5);assert.equal(r.review.referenceImage,'');assert.ok(r.tasks.some(t=>t.locked));assert.ok(r.tasks.some(t=>t.status==='completed'));assert.ok(r.project.change_history.length);assert.ok(r.budgetId);assert.throws(()=>recoveredProject(record,'other','wrong-owner'));
 const metadata=record.history.at(-1).confirmed_context.tasks[0].metadata;metadata.project_id='foreign';assert.equal(recoveredProject(record,'test',owner).tasks[0].project_id,r.project.project_id);
});
const project={project_id:'fixture',user_id:'owner',target_completion_date:'2026-12-20'},task=(id,hours,extra={})=>({task_id:id,project_id:'fixture',status:'pending',task_description:id,task_order:1,generated:true,estimated_time_hours:hours,dependencies:[],...extra});
test('shared color never makes a top a wig resource; raw material and explicit review remain eligible',()=>{
 const {matchComponentResources}=loader.load('src/utils/componentResources.ts');const piece={id:'wig',value:{type:'wig',name:'Yellow wig',material:'',plan:'buy',colors:[],style:'',notes:''}};
 const top={attire_id:'test-top',auto_categorized_type:'top',auto_categorized_color:'yellow',original_input_text:'Yellow tunic',availability_status:'free',version:1};
 assert.equal(matchComponentResources([piece],[top],'fixture',[])[0].candidates.length,0);
 assert.equal(matchComponentResources([piece],[{...top,auto_categorized_type:'material'}],'fixture',[])[0].candidates.length,1);
 assert.equal(matchComponentResources([{...piece,resourceReviews:[{item_id:'test-top',inventory_version:0}]}],[top],'fixture',[])[0].candidates.length,1);
});
test('replanning after provider replacement preserves superseded records and reuses active revision',()=>{
 const {proposeDynamicTasks,applyDynamicProposal}=loader.load('src/utils/dynamicPlanning.ts');
 const piece={id:'coat',value:{type:'top',plan:'make',name:'Coat',colors:[],style:'',notes:'',material:''}},review={confirmed:true,briefId:'brief',components:[piece]},old=task('rules:fixture:coat:build',null,{component_id:'coat',status:'skipped',superseded_at:'2026-11-12'});
 const ctx={project,review,confirmed_components:[piece],tools:[],resources:[],inventory:[],resource_matches:[],budget:{plan:null},planning:{tasks:[old]}};
 const advice={approaches:[],tasks:[{key:'build',piece:'p0',title:'Build coat',phase:'construction',hours:null,dependencies:[],materials:[],tools:[]}]};
 const proposal=proposeDynamicTasks(ctx,advice,['coat'],'2026-11-13',null,'rules');const next=applyDynamicProposal(proposal,project,review,[old]);assert.deepEqual(next[0],old);assert.equal(next[1].task_id,old.task_id+':r1');
 ctx.planning.tasks=next;const repeated=proposeDynamicTasks(ctx,advice,['coat'],'2026-11-14',null,'rules');assert.ok(repeated.changes.every(c=>c.task_id===old.task_id+':r1'));
 ctx.planning.tasks=[{...old,user_edited:true}];assert.equal(proposeDynamicTasks(ctx,advice,['coat'],'2026-11-14',null,'rules').changes.length,0);
});
test('dated schedule uses supplied effort/availability and buffer; exposes impossible start',()=>{const tasks=[task('a',5),task('b',5,{dependencies:['a']})];const s=scheduleTasks(tasks,'2026-11-13','2026-12-20',10,2);assert.equal(s.required_start,'2026-12-11');assert.equal(s.work_deadline,'2026-12-18');assert.ok(s.task_dates.a<=s.task_dates.b);assert.equal(s.task_dates.b,'2026-12-18');assert.equal(scheduleTasks(tasks,'2026-12-19','2026-12-20',10,2).deadline_conflict,true);assert.throws(()=>scheduleTasks(tasks,'2026-11-13',null,10,-1));});
test('explicit schedule acceptance only changes generated dates; stale/unknown effort rejected',()=>{const tasks=[task('generated',2,{user_edited:true}),task('locked',2,{locked:true}),task('done',2,{status:'completed'}),task('manual',2,{generated:false}),task('foreign',2,{project_id:'other'})],rev=taskRevision(project,null,tasks);const next=approveSchedule(project,null,tasks,rev,10,1,'2026-11-13T00:00:00Z');assert.ok(next[0].due_date);for(let i=1;i<tasks.length;i++)assert.deepEqual(next[i],tasks[i]);assert.throws(()=>approveSchedule(project,null,tasks,'stale',10,1,'2026-11-13'));const unknown=[task('unknown',null)];assert.throws(()=>approveSchedule(project,null,unknown,taskRevision(project,null,unknown),10,0,'2026-11-13'));});
