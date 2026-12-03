import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import female from '../assets/models/female-export/manifest.json';
import male from '../assets/models/male-export/manifest.json';
import tags from '../src/data/wigTemplateTags.json';
import index from '../src/data/photoFeatureIndex.json';
import report from '../src/data/attireTrainingReport.json';
import { matchInventoryTemplate } from '../src/utils/inventoryTemplateMatcher';
import { wheelSize } from '../src/utils/colorWheel';
import { createEmptyOutfit, applyItem } from '../src/utils/outfitStore';
import { projectLook } from '../src/utils/projectLook';
import type { ReferenceReview } from '../src/types/referenceExtraction';

test('both body catalogs have name-derived metadata for every ready hair template',()=>{
 for(const catalog of [female,male]) for(const entry of catalog.assets.filter(e=>e.category==='hair'&&e.status==='READY')) assert.ok(tags.some(tag=>tag.id===entry.id),entry.id);
});
test('wig style words produce three choices and unknown style remains wearable as approximate',()=>{
 for(const body of ['female','male'] as const) {const match=matchInventoryTemplate({type:'wig',style:'short spiky wig'},body);assert.ok(match.template_key);assert.equal(match.alternatives?.length,3);assert.ok(matchInventoryTemplate({type:'wig',style:'black wig'},body).template_key);assert.equal(matchInventoryTemplate({type:'wig',style:'black wig'},body).tier,'loose');}
});
test('trained index is bundled and separate test split is reported',()=>{assert.equal(index.length,report.train_count);assert.ok(report.test_count>0);assert.ok(index.every(row=>row.features.length===14));});
test('wheel fits the requested screen widths',()=>{for(const width of [320,360,400]) assert.ok(wheelSize(width)<=width-48);assert.equal(wheelSize(400),240);});
test('item replacement uses one slot',()=>{let outfit=createEmptyOutfit();outfit=applyItem(outfit,'first','top','red','shirt').outfit;outfit=applyItem(outfit,'second','top','blue','shirt').outfit;assert.equal(outfit.pieces.top.itemId,'second');});
test('reference cloak and shirt remain separate layers with different colors',()=>{
 const review={confirmed:true,components:[{id:'shirt',value:{type:'top',name:'shirt',style:'',colors:['#FF0000']}},{id:'cloak',value:{type:'top',name:'cloak',style:'',colors:['#0000FF']}}]} as unknown as ReferenceReview;
 for(const body of ['male','female'] as const){const shirt=matchInventoryTemplate({slot:'top',type:'top',style:'shirt'},body),cloak=matchInventoryTemplate({slot:'top',type:'top',style:'cloak'},body);assert.ok(shirt.template_key);assert.ok(cloak.template_key);const catalog=[shirt,cloak].map((m,i)=>{const [category,id]=m.template_key!.split('/');return {category,id,asset:i};});const result=projectLook(body,{...createEmptyOutfit(),showReferenceLook:true},review,[],catalog);assert.equal(result.entries.length,2);assert.equal(result.entries.find(e=>e.slot==='reference:shirt')?.color,'#FF0000');assert.equal(result.entries.find(e=>e.slot==='reference:cloak')?.color,'#0000FF');}
});
test('shared panel contains tabs and inventory states, not the removed stacked slot panel',()=>{
 const text=readFileSync('src/components/OwnedOutfitPanel.tsx','utf8');assert.match(text,/Wear from my items/);assert.match(text,/Showing \{shown.length\} of \{items.length\}/);assert.match(text,/Not worn/);assert.doesNotMatch(text,/Not detected\. Add from your items if the character wears them\./);assert.doesNotMatch(text,/title=\{assigned \? worn/);
});
