import test from 'node:test';
import assert from 'node:assert/strict';
import loader from './load-production.cjs';
const {buildLabel}=loader.load('src/utils/buildLabels.ts');
test('saved task statuses, phases and priorities have friendly labels',()=>{for(const [value,label] of Object.entries({pending:'Not started',in_progress:'In progress',completed:'Done',sourcing:'Find and buy',normal:'Normal priority'}))assert.equal(buildLabel(value),label);});
test('piece approaches have short labels and personal choices',()=>{for(const [value,label] of Object.entries({own:'I own it',make:'I will make it',buy:'I will buy it',alter:'I will alter it',commission:'Commission it'})){assert.equal(buildLabel(value,'choice'),label);assert.ok(!buildLabel(value.toUpperCase()).includes('_'));}});
test('unknown values and missing names never reveal raw codes',()=>{for(const value of ['unknown_code','piece-17-abc',undefined,null,'']){assert.equal(buildLabel(value),'Not set yet');assert.equal(buildLabel(value,'choice'),'Choose an approach');assert.equal(buildLabel(value,'name'),'Unnamed piece');}assert.equal(buildLabel('wig','name'),'Wig');});
