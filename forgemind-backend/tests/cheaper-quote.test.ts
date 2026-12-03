import test from 'node:test';
import assert from 'node:assert/strict';
import { buildComponentState, money, editPlannedCost, recordSpend } from '../src/planning/engine';
import { applyCheaperQuote } from '../src/planning/cheaperQuote';
test('alternative quote reduces planned costs while preserving expenses and ceilings',()=>{
  let state=buildComponentState(money(10000),{skill:'beginner',deadline:null,owned:[]},[{id:'coat',label:'Coat',type:'top',owned:false}]);
  state=editPlannedCost(state,'component:coat',12000);state=recordSpend(state,'component:coat',1000);
  const before=structuredClone(state),next=applyCheaperQuote(state,'component:coat',8000);
  assert.equal(next.slots['component:coat'].planned,8000);assert.equal(next.slots['component:coat'].spent,1000);
  assert.equal(next.slots['component:coat'].cap,state.slots['component:coat'].cap);assert.deepEqual(state,before);
  for(const invalid of [0,999,12000,13000,NaN])assert.throws(()=>applyCheaperQuote(state,'component:coat',invalid));
  assert.throws(()=>applyCheaperQuote({...state,slots:{'component:coat':{...state.slots['component:coat'],bought:true}}},'component:coat',8000));
});
