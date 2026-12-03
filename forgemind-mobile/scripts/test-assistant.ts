import test from 'node:test';
import assert from 'node:assert/strict';
import { applyTaskAnswer } from '../src/utils/assistantDrafts';
const tasks:any[]=[{task_id:'t1',project_id:'p1',status:'pending',history:[],task_description:'Style wig'}];
const draft:any={kind:'task_status',target:'t1',previous:'pending',value:'completed'};
test('Apply/Undo preserves IDs, original input and unrelated data; stale drafts fail',()=>{
 const input=JSON.stringify(tasks);const applied=applyTaskAnswer(tasks,'p1',draft,false,'now');assert.equal(applied[0].status,'completed');assert.equal(applied[0].history?.[0].reason,'from your answer');assert.equal(JSON.stringify(tasks),input);assert.equal(applied[0].task_id,'t1');
 const undone=applyTaskAnswer(applied,'p1',draft,true,'later');assert.equal(undone[0].status,'pending');assert.equal(undone[0].history?.length,2);assert.throws(()=>applyTaskAnswer(applied,'p1',draft,false,'later'));assert.throws(()=>applyTaskAnswer(tasks,'other',draft,false,'later'));
});
