import { readFileSync } from 'node:fs';
import index from '../src/data/photoFeatureIndex.json';
import { nearestPhoto } from '../src/utils/photoFeatures';
import { autoItemName,typeFromName } from '../src/utils/autoItemName';
import { getColorName } from '../src/utils/colorNames';
import { matchInventoryTemplate } from '../src/utils/inventoryTemplateMatcher';
const samples=JSON.parse(readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/, ''));
for (const s of samples) { const found=nearestPhoto(s.features,index), type=typeFromName(found?.label??'')??'other', color=getColorName(undefined,s.color);const m=matchInventoryTemplate({type,style:found?.label??'',color:s.color},'female');console.log(JSON.stringify({file:s.file,name:autoItemName(type,color,found?.label??''),template:m.template_key??'No 3D shape yet',color,confidence:found?'Suggested, please confirm':'No match'})); }
