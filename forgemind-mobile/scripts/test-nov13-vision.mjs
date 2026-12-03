import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import loader from './load-production.cjs';
const {appendCostumeProposal}=loader.load('src/utils/costumeReview.ts');const fixture=JSON.parse(fs.readFileSync('scripts/fixtures/task07-synthetic.json','utf8'));
test('accepted visual color and uncertainty reach draft review without material auto-approval',()=>{
 const raw=structuredClone(fixture);raw.components[0].primary_color='#0000FF';raw.components[0].secondary_colors=['white'];raw.components[0].uncertainties=['Back fastening is not visible.'];
 const draft=appendCostumeProposal(null,'brief','',raw,[0],'2026-11-13T00:00:00Z');assert.deepEqual(draft.components[0].value.colors,['#0000FF','#FFFFFF']);assert.ok(draft.components[0].value.notes.includes('Back fastening is not visible'));assert.equal(draft.components[0].value.material,'');assert.equal(draft.confirmed,false);
});
