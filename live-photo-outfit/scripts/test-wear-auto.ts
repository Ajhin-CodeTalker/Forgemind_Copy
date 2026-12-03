import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dominantPhotoColor } from '../src/utils/photoColor';
import { getColorName } from '../src/utils/colorNames';
import { typeFromName, autoItemName } from '../src/utils/autoItemName';
import { nearestPhoto, photoFeatures } from '../src/utils/photoFeatures';
import { colorFromWheel } from '../src/utils/colorWheel';
import { createEmptyOutfit, saveOutfit, loadOutfit } from '../src/utils/outfitStore';
import { projectLook } from '../src/utils/projectLook';
import { matchInventoryTemplate } from '../src/utils/inventoryTemplateMatcher';
import type { ReferenceReview } from '../src/types/referenceExtraction';

test('central color ignores white and gray and names the red result',()=>{
 const pixels = new Uint8Array([...Array(30).fill([255,255,255,255]).flat(),...Array(12).fill([210,20,20,255]).flat(),...Array(3).fill([100,100,100,255]).flat()]);
 const color=dominantPhotoColor(pixels); assert.ok(color); assert.match(getColorName(undefined,color),/red/i); assert.ok(photoFeatures(pixels));
});
test('name rules recognize slots and produce an editable name',()=>{
 assert.equal(typeFromName('Red short wig'),'wig');assert.equal(typeFromName('black boots'),'footwear');assert.equal(typeFromName('pleated skirt'),'bottom');assert.equal(typeFromName('white shirt'),'top');assert.equal(typeFromName('leather belt'),'accessory');assert.match(autoItemName('wig','red','short'),/Red Short Wig/);
});
test('nearest dataset candidates vote and distant images fall back',()=>{
 const a=Array(13).fill(0), b=Array(13).fill(1);const result=nearestPhoto(a,[{label:'top',features:a},{label:'top',features:a},{label:'shoes',features:a},{label:'shoes',features:b}]);assert.equal(result?.label,'top'); assert.equal(nearestPhoto(a,[{label:'shoes',features:b}]),null);
});
test('wheel math has a round hue and brightness control',()=>{ assert.equal(colorFromWheel(180,90,180,1),'#FF0000');assert.equal(colorFromWheel(180,90,180,0),'#000000'); });
test('manual reference color and template survive reload and beat auto',async()=>{
 const scope={type:'project' as const,projectId:'p',accountId:'a'};const data=new Map<string,string>();const store={getItem:async(k:string)=>data.get(k)??null,setItem:async(k:string,v:string)=>{data.set(k,v);},removeItem:async(k:string)=>{data.delete(k);}};
 const match=matchInventoryTemplate({slot:'top',type:'top',style:'shirt'},'female');assert.ok(match.template_key);const [category,id]=match.template_key.split('/');const catalog=[{category,id,asset:1},{category,id:'manual',asset:2}];
 const review={confirmed:true,components:[{id:'piece',value:{type:'top',name:'shirt',style:'',colors:['#FF0000']}}]} as unknown as ReferenceReview;
 const outfit={...createEmptyOutfit(),showReferenceLook:true,referenceSelections:{piece:{template:`${category}/manual`,color:'#00FF00'}}};await saveOutfit(store,scope,outfit);const loaded=await loadOutfit(store,scope);const shown=projectLook('female',loaded,review,[],catalog).entries[0];assert.equal(shown.entry.id,'manual');assert.equal(shown.color,'#00FF00');
});

test('an owned manual choice is saved and disabled without deleting it',async()=>{
 const scope={type:'project' as const,projectId:'p',accountId:'a'};const data=new Map<string,string>();const store={getItem:async(k:string)=>data.get(k)??null,setItem:async(k:string,v:string)=>{data.set(k,v);},removeItem:async(k:string)=>{data.delete(k);}};
 const selection={itemId:'owned',piece:{type:'wig'},template:'hair/chosen',color:'#FF0000',source:'user' as const,on:false};await saveOutfit(store,scope,{...createEmptyOutfit(),templateSelections:{hair:selection}});assert.deepEqual((await loadOutfit(store,scope)).templateSelections?.hair,selection);
});
