import 'dotenv/config';import fs from 'node:fs';import {createProvider} from '../src/ai/providerFactory';import {providerConfig} from '../src/ai/providerConfig';
import {COSTUME_ANALYSIS_PROMPT,COSTUME_ANALYSIS_SCHEMA} from '../src/ai/costumeAnalysis';import {validateCostumeAnalysis} from '../src/types/costumeAnalysis';import {GEMINI_CONFIG} from '../src/ai/geminiAdapter';
const {PNG}=require('pngjs');
const names=['simple','layered','armor','dress-accessories','small-details','obstructed','full-body','low-resolution'];
const expected=[['wig','top','bottom','shoes'],['wig','outerwear','top','bottom','shoes'],['armor','gloves','boots'],['dress','necklace','earrings','shoes'],['belt','bag','gloves','neckwear'],['visible upper garment','uncertainty for hidden lower costume'],['wig','top','bottom','boots','staff'],['top','bottom','footwear; uncertain fine details']];
function draw(kind:number){const png=new PNG({width:256,height:320});png.data.fill(255);
 const rect=(x:number,y:number,w:number,h:number,color:number[])=>{for(let j=y;j<Math.min(320,y+h);j++)for(let i=x;i<Math.min(256,x+w);i++){const at=(j*256+i)*4;color.forEach((v,k)=>png.data[at+k]=v);}};
 const circle=(cx:number,cy:number,r:number,color:number[])=>{for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if((x-cx)**2+(y-cy)**2<=r*r)rect(x,y,1,1,color);};
 if(kind===1)rect(55,75,145,185,[110,30,150]);
 rect(104,25,48,47,[245,195,150]);rect(99,15,58,20,[240,200,30]);rect(82,80,92,94,kind===2?[130,145,160]:kind===3?[205,25,50]:[30,70,215]);rect(60,82,22,100,[30,70,215]);rect(174,82,22,100,[30,70,215]);
 if(kind===3){for(let y=174;y<260;y++)rect(82-Math.floor((y-174)/4),y,92+Math.floor((y-174)/2),1,[205,25,50]);rect(100,260,16,28,[245,195,150]);rect(142,260,16,28,[245,195,150]);circle(128,94,6,[235,190,20]);circle(98,55,4,[235,190,20]);circle(158,55,4,[235,190,20]);}
 else{rect(84,174,34,113,[25,25,30]);rect(138,174,34,113,[25,25,30]);}
 rect(74,285,48,18,[35,35,35]);rect(135,285,48,18,[35,35,35]);
 if(kind===1){rect(82,80,17,135,[30,140,65]);rect(157,80,17,135,[30,140,65]);rect(107,80,41,65,[245,245,245]);}
 if(kind===2){rect(52,78,40,30,[135,150,165]);rect(165,78,40,30,[135,150,165]);rect(58,170,27,26,[120,125,135]);rect(173,170,27,26,[120,125,135]);rect(82,245,36,40,[120,125,135]);rect(138,245,36,40,[120,125,135]);}
 if(kind===4){rect(80,166,96,10,[130,75,25]);rect(119,165,18,13,[220,190,20]);rect(173,165,30,45,[130,75,25]);rect(104,74,50,13,[205,25,45]);rect(60,176,22,23,[240,240,240]);rect(174,176,22,23,[240,240,240]);}
 if(kind===5)rect(0,170,256,150,[210,210,210]);if(kind===6){rect(212,45,6,255,[135,85,30]);circle(215,35,11,[80,180,200]);}
 if(kind!==7)return png;const small=new PNG({width:64,height:80});for(let y=0;y<80;y++)for(let x=0;x<64;x++)for(let k=0;k<4;k++)small.data[(y*64+x)*4+k]=png.data[((y*4)*256+x*4)*4+k];return small;
}
async function main(){const folder='docs/evidence/nov13-vision';fs.mkdirSync(folder,{recursive:true});const fixtures=names.map((name,i)=>{const image=draw(i),bytes=PNG.sync.write(image);fs.writeFileSync(`${folder}/${name}.png`,bytes);return{name,expected:expected[i],width:image.width,height:image.height,base64:bytes.toString('base64')};});
 const reference=JSON.parse(fs.readFileSync(`${folder}/expected-labels.json`,'utf8'));
 if(reference.fixtures.length!==8||fixtures.some(f=>!reference.fixtures.some((r:any)=>r.name===f.name)))throw Error('reviewed_reference_fixture_mismatch');
 const sheet=new PNG({width:1024,height:640});sheet.data.fill(255);for(let n=0;n<8;n++){const p=draw(n);for(let y=0;y<320;y++)for(let x=0;x<256;x++)for(let k=0;k<4;k++)sheet.data[((Math.floor(n/4)*320+y)*1024+(n%4)*256+x)*4+k]=p.data[(Math.min(p.height-1,Math.floor(y*p.height/320))*p.width+Math.min(p.width-1,Math.floor(x*p.width/256)))*4+k];}fs.writeFileSync(`${folder}/contact-sheet.png`,PNG.sync.write(sheet));
 if(!process.argv.includes('--live')){console.log('Created eight original synthetic fixtures; labels use the owner-reviewed visibility rules.');return;}
 const config=providerConfig(process.env),provider=createProvider({env:process.env,purpose:'application',image:true,callState:{calls:0,busy:false}}),results:any[]=process.argv.includes('--resume')?JSON.parse(fs.readFileSync(`${folder}/results.json`,'utf8')).results:[];
 for(const f of fixtures){if(results.some(r=>r.fixture===f.name&&r.ok))continue;const result=await provider.generateStructured({operation:'costume_analysis',prompt:COSTUME_ANALYSIS_PROMPT,input:{skill:'beginner',tools:[]},schema:COSTUME_ANALYSIS_SCHEMA,validate:validateCostumeAnalysis,image:{mime:'image/png',base64:f.base64},maxOutputTokens:16384,maxTextChars:100000,timeoutMs:60000},AbortSignal.timeout(65000));
  const row={fixture:f.name,provider:config.provider,model:result.meta.model,width:f.width,height:f.height,ok:result.ok,...(!result.ok?{code:result.code,retry_after_ms:result.retryAfterMs??null}:{}),elapsed_ms:result.meta.elapsedMs,expected_labels:reference.fixtures.find((r:any)=>r.name===f.name).expected,expected_label_status:reference.label_status,scoring_rules:reference.scoring_rules,...(result.ok?{components:result.value.components.map(c=>({name:c.component_name,category:c.category,review_type:c.review_type,color:c.primary_color,confidence:c.confidence,uncertainties:c.uncertainties})),global_uncertainty:result.value.missing_or_uncertain_details,old_contract_accepts:result.value.components.every(c=>c.materials.length>0&&c.observed_details.length>0)}:{})};
  results.push({...row,attempt_at:new Date().toISOString()});fs.writeFileSync(`${folder}/results.json`,JSON.stringify({results,accuracy_claim:false,reason:'Owner reviewed high-level labels with visibility rules; comparative evaluation remains incomplete. Earlier Gemini request unavailable; no head-to-head model accuracy claim.'},null,2));console.log(JSON.stringify({fixture:f.name,ok:result.ok,...(!result.ok?{code:result.code}:{components:result.value.components.length}),elapsed_ms:result.meta.elapsedMs}));
  if(!result.ok&&result.code==='rate_limited'){console.log('Stopped live evaluation after provider rate limit; remaining fixtures deferred.');break;}
 }
}
main().catch(()=>{console.error('evaluation_failed_without_private_output');process.exitCode=1;});
