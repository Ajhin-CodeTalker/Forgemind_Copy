import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectLook } from '../src/utils/projectLook';
import { createEmptyOutfit, applyItem } from '../src/utils/outfitStore';
import { matchInventoryTemplate } from '../src/utils/inventoryTemplateMatcher';
import type { ReferenceReview } from '../src/types/referenceExtraction';
import type { OwnedAttire } from '../src/types/owned-attire';
const review = { confirmed: true, components: [
  { id:'wig', value:{ type:'wig',name:'spiky wig',style:'',colors:['#FFFF00'] } },
  { id:'top', value:{ type:'top',name:'cloak',style:'',colors:['#FF0000'] } },
] } as unknown as ReferenceReview;
const item = { attire_id:'shirt', auto_categorized_type:'top', auto_categorized_color:'blue', auto_categorized_style:'', original_input_text:'shirt' } as OwnedAttire;
for (const body of ['male','female'] as const) test(`${body}: reference on/off and owned slot replaces reference`, () => {
  const matches = [matchInventoryTemplate({type:'wig',style:'spiky wig'},body),matchInventoryTemplate({type:'top',style:'cloak'},body),matchInventoryTemplate({slot:'top',type:'top',style:'shirt'},body)];
  const catalog = matches.map(m=>m.template_key).filter((k): k is string=>!!k).map((key,i)=>{const [category,id]=key.split('/');return {category,id,asset:i};});
  const bare = createEmptyOutfit();
  assert.equal(projectLook(body, {...bare,showReferenceLook:false}, review, [], catalog).entries.length, 0);
  const on = projectLook(body, {...bare,showReferenceLook:true}, review, [], catalog);
  assert.deepEqual(new Set(on.entries.map(e=>e.slot)),new Set(['reference:wig','reference:top']));
  assert.equal(on.entries.find(e=>e.slot==='reference:wig')?.color,'#FFFF00');
  const worn = applyItem(bare,'shirt','top','blue','shirt').outfit;
  const result = projectLook(body, {...worn,showReferenceLook:true}, review, [item], catalog);
  assert.equal(result.entries.find(e=>e.slot==='top')?.color,worn.pieces.top.color);
  assert.equal(result.entries.find(e=>e.slot==='top')?.entry.id,matches[2].template_key?.split('/')[1]);
  assert.deepEqual(projectLook(body, {...bare,showReferenceLook:true}, review, [], []).missing,['spiky wig','cloak']);
  assert.deepEqual(projectLook(body, {...bare,showReferenceLook:false}, review, [], []).missing,['spiky wig','cloak']);
});
