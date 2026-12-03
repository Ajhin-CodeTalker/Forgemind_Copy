import { strict as assert } from 'node:assert';
import female from '../assets/models/female-export/manifest.json';
import male from '../assets/models/male-export/manifest.json';
import { referenceTemplateMatch } from '../src/utils/referenceTemplateMatch';
const cases = [
 ['Slim Formal Necktie','accessory',undefined,'#808080'],
 ['Salmon Pink Shoulder-Length Hair Style','wig','hair/long_wavy_shoulder','#FA8072'],
 ['Cream Formal Button-Down Shirt','top','tops/school_long_sleeve_shirt','#FFFDD0'],
 ['Belt / Waist Closure','accessory','bands/belt','#000000'],
 ['Charcoal High-Waisted Trousers','bottom','bottoms/high_waist_pants','#36454F'],
 ['Brown Formal Dress Shoes','shoes','feet/loafers','#795033'],
] as const;
for(const [body, manifest] of [['female',female],['male',male]] as const){const catalog=manifest.assets.filter(x=>x.status==='READY').map(x=>({id:x.id,category:x.category,asset:1})) as any;for(const [name,type,key,color] of cases){const c={value:{name,type,style:'',notes:'',colors:[]},source:'auto'} as any;const result=referenceTemplateMatch(c,body,catalog);assert.equal(result.key,key,`${body} ${name}`);assert.equal(result.color,color,`${body} ${name}`);if(key)assert.ok(result.alternatives.includes(key));} }
console.log('Reference six-piece mapping passed.');
import { projectLook } from '../src/utils/projectLook';
const list=cases.map(([name,type],i)=>({id:`r${i}`,value:{name,type,style:'',notes:'',colors:[]},source:'auto'}));
const catalog=female.assets.filter(x=>x.status==='READY').map(x=>({id:x.id,category:x.category,asset:1})) as any;
const review={confirmed:false,components:list} as any;
const base={pieces:{},templateSelections:{},referenceSelections:{}} as any;
assert.equal(projectLook('female',{...base,showReferenceLook:false},review,[],catalog).entries.length,0);
const on=projectLook('female',{...base,showReferenceLook:true},review,[],catalog);
assert.equal(on.entries.length,5);
assert.deepEqual(on.missing,['Slim Formal Necktie']);
assert.equal(on.entries.find(x=>x.slot==='reference:r1')?.color,'#FA8072');
assert.equal(on.entries.find(x=>x.slot==='reference:r5')?.color,'#795033');
console.log('Unconfirmed reference on/off passed.');
