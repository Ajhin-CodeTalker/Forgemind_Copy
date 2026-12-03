import { writeFileSync } from 'node:fs';
import { matchInventoryTemplate } from '../src/utils/inventoryTemplateMatcher';
const slots: Record<string,string> = {'T-Shirt':'top','Longsleeve':'top','Pants':'bottom','Shoes':'footwear','Shirt':'top','Dress':'top','Outwear':'top','Shorts':'bottom','Skirt':'bottom','Polo':'top','Hoodie':'top','Top':'top','Blouse':'top','Blazer':'top'};
const map=Object.fromEntries(Object.entries(slots).map(([label,type])=>[label,{slot:type,confidence:'broad label',female:matchInventoryTemplate({type,style:label},'female').template_key,male:matchInventoryTemplate({type,style:label},'male').template_key}]));
writeFileSync('src/data/attireLabelMap.json',JSON.stringify(map,null,2)+'\n');
