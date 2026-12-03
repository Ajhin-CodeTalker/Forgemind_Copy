import { readFileSync } from 'node:fs';
import { matchInventoryTemplate } from '../src/utils/inventoryTemplateMatcher';
const records=JSON.parse(readFileSync('docs/reports/WEAR-UI-2-wig-extraction.json','utf8'));
for(const record of records){const match=matchInventoryTemplate({type:'wig',style:record.wig_style ?? ''},'female');console.log(JSON.stringify({photo:record.photo,folder:record.folder,style:record.wig_style ?? 'unknown',template:match.template_key ?? 'No 3D shape yet',colors:record.colors,confidence:record.confidence,fit:'unverified'}));}
