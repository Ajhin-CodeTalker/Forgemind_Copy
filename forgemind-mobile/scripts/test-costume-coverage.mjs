import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import loader from './load-production.cjs';

const {costumeCoverage}=loader.load('src/utils/costumeCoverage.ts');
const fixture=JSON.parse(fs.readFileSync('scripts/fixtures/task07-synthetic.json','utf8'));

test('coverage preserves repeated layers, props and specific names without modifying analysis',()=>{
  const analysis=structuredClone(fixture);
  analysis.components=['Open outer coat','Dark undershirt','Pleated trousers','Waist sash','Animal mask prop','Strapped sandals'].map((name,i)=>({
    ...structuredClone(fixture.components[0]),component_name:name,category:name,
    review_type:i<2?'top':i===2?'bottom':i===5?'shoes':'accessory',
  }));
  const before=structuredClone(analysis), groups=costumeCoverage(analysis);
  assert.deepEqual(analysis,before);
  assert.deepEqual(groups.find(g=>g.name==='Upper garments and layers').pieces,['Open outer coat','Dark undershirt']);
  assert.ok(groups.find(g=>g.name==='Accessories and props').pieces.includes('Animal mask prop'));
  assert.ok(groups.find(g=>g.name==='Hands and footwear').pieces.includes('Strapped sandals'));
});
test('an unlisted area remains empty rather than inventing a piece',()=>{
  const groups=costumeCoverage({...fixture,components:[]});
  assert.equal(groups.length,5);
  assert.ok(groups.every(g=>g.pieces.length===0));
});
test('coverage uses bounded keyword matches so cape is not inferred from landscape',()=>{
  const groups=costumeCoverage({...fixture,components:[{...fixture.components[0],component_name:'landscape pin',category:'pin',review_type:'accessory'}]});
  assert.equal(groups.find(g=>g.name==='Upper garments and layers').pieces.length,0);
});
