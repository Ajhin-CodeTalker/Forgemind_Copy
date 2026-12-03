import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProjectState, money, setActualTotal, validateState } from '../src/planning/engine';
import { addExpense, changeExpense } from '../src/planning/expenses';
const initial=()=>buildProjectState(money(100000),{skill:'beginner',deadline:null,owned:[]});
test('expense add edit delete keeps exact centavos, other costs and original state',()=>{
  const before=initial(),a=addExpense(before,'wig',12345,'Wig deposit'),b=addExpense(a,'wig',555,'Shipping');
  const edited=changeExpense(b,a.expenses![0].id,10001,'Corrected deposit');
  assert.equal(edited.slots.wig.spent,10556);assert.equal(b.slots.wig.spent,12900);assert.equal(before.slots.wig.spent,0);
  const removed=changeExpense(edited,a.expenses![0].id,null);
  assert.equal(removed.slots.wig.spent,555);assert.equal(removed.expenses![0].deleted,true);
  assert.equal(removed.expenses![0].amount,10001);assert.deepEqual(removed.slots.top,before.slots.top);
  assert.throws(()=>changeExpense(removed,a.expenses![0].id,1));validateState(removed);
});
test('unknown IDs, invalid prices, overflow and inconsistent manual corrections fail without mutation',()=>{
  const state=addExpense(initial(),'wig',100,'Test');
  for(const amount of [0,-1,0.1,NaN,Infinity,Number.MAX_SAFE_INTEGER+1])assert.throws(()=>changeExpense(state,state.expenses![0].id,amount));
  assert.throws(()=>changeExpense(state,'foreign',1));
  assert.throws(()=>setActualTotal(state,'wig',0));
  assert.throws(()=>addExpense(state,'wig',Number.MAX_SAFE_INTEGER,'overflow'));
  assert.equal(state.slots.wig.spent,100);
});
test('legacy snapshots without expense detail remain valid and retain unitemized spending',()=>{
  const state=setActualTotal(initial(),'wig',700),added=addExpense(state,'wig',300,'new');
  assert.equal(changeExpense(added,added.expenses![0].id,null).slots.wig.spent,700);
  assert.throws(()=>validateState({...added,expenses:[added.expenses![0],added.expenses![0]]}));
});
