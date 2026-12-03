import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { analyzeCutout } from '../src/utils/photoCutout';
import { getColorName } from '../src/utils/colorNames';
import { matchInventoryTemplate } from '../src/utils/inventoryTemplateMatcher';
import { projectLook } from '../src/utils/projectLook';
import { createEmptyOutfit } from '../src/utils/outfitStore';

function sample(top: number[], bottom: number[]) {
 const w=40,h=40,p=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=x>=10&&x<30&&y>=5&&y<35?(y<20?top:bottom):[215,215,215];p.set([...c,255],(y*w+x)*4);}
 return analyzeCutout(p,w,h)!;
}
test('black foreground on light gray reads black',()=>assert.equal(getColorName(undefined,sample([20,20,20],[20,20,20]).mainColor!),'Black'));
test('two-color sample retains top and bottom colors',()=>{const p=sample([35,40,85],[30,95,230]);assert.equal(getColorName(undefined,p.topColor!),'Navy');assert.notEqual(p.topColor,p.bottomColor);assert.ok(p.colors.length>=2);});
test('actual light-blue wig fixture has a blue foreground',()=>{const py='..\\forgemind-ai\\.venv\\Scripts\\python.exe';const program="from PIL import Image; import json; im=Image.open('test_inventory_images/test_02.jpg').convert('RGBA').resize((80,80)); print(json.dumps(list(im.tobytes())))";const rgba=JSON.parse(execFileSync(py,['-c',program],{encoding:'utf8'}));const p=analyzeCutout(rgba,80,80);assert.ok(p?.mainColor);assert.equal(getColorName(undefined,p.mainColor),'Light Blue'); console.log('light-blue fixture sampled:',p.mainColor,getColorName(undefined,p.mainColor));});
test('different named wig shapes select different templates on both bodies',()=>{for(const body of ['female','male'] as const){const a=matchInventoryTemplate({type:'wig',style:'long twin tails'},body);const b=matchInventoryTemplate({type:'wig',style:'short bob'},body);assert.notEqual(a.template_key,b.template_key);}});
test('project look passes chosen template and color for both bodies',()=>{for(const body of ['female','male'] as const){const match=matchInventoryTemplate({type:'wig',style:'short bob'},body);assert.ok(match.template_key);const [category,id]=match.template_key!.split('/');const catalog=[{category,id,asset:1}] as any;const item={attire_id:'wig',auto_categorized_type:'wig',original_input_text:'wig',auto_categorized_style:''} as any;const outfit={...createEmptyOutfit(),templateSelections:{hair:{itemId:'wig',piece:{type:'wig'},template:match.template_key!,color:'#13579B',source:'user' as const,on:true}}};const result=projectLook(body,outfit,null,[item],catalog);assert.equal(result.entries[0].entry.id,id);assert.equal(result.entries[0].color,'#13579B');}});
