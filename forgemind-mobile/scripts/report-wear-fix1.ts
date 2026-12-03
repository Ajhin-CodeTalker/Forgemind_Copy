import { buildItemCheck, formatItemCheck } from '../src/utils/itemCheck';
import type { OwnedAttire } from '../src/types/owned-attire';
const names=['Wig2','Wig1','Wig Inosuke','black wig','Boots','Black Pants','Pants2','Trouser','Polo','Oversized','Crop Top','Shoe','Rubber Shoe','white clothing','Black Red Top'];
const items=names.map((name,i)=>({attire_id:'fixture-'+i,original_input_text:name,auto_categorized_type:'other',auto_categorized_color:i===0?'red':i===5?'white':'unclear',auto_categorized_style:'',kind:i===4||i===5?'set':'single',pieces:[]} as unknown as OwnedAttire));
console.log(formatItemCheck(buildItemCheck(items,'female')));
