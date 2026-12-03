import 'dotenv/config';
import {geminiCostumeProvider} from '../src/ai/costumeAnalysis';
const {PNG}=require('pngjs');
function drawing(dress:boolean) {
 const width=256,height=320,data=Buffer.alloc(width*height*4,255);
 const rect=(x:number,y:number,w:number,h:number,color:number[])=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const p=(j*width+i)*4;color.forEach((c,k)=>data[p+k]=c);}};
 // Two original synthetic flat costume illustrations. No user images or datasets.
 rect(104,32,48,45,[255,210,155]);rect(98,20,60,18,dress?[240,200,30]:[40,40,40]);
 rect(85,80,86,95,dress?[190,25,45]:[30,65,210]);
 rect(60,80,25,120,dress?[190,25,45]:[30,65,210]);rect(171,80,25,120,dress?[190,25,45]:[30,65,210]);
 if(dress){rect(72,175,112,70,[190,25,45]);rect(100,245,18,45,[245,210,175]);rect(138,245,18,45,[245,210,175]);}
 else{rect(87,175,32,110,[30,30,30]);rect(137,175,32,110,[30,30,30]);rect(80,165,96,10,[125,75,25]);}
 rect(90,285,35,15,[15,15,15]);rect(135,285,35,15,[15,15,15]);
 return PNG.sync.write({width,height,data}).toString('base64');
}
async function main(){
 const provider=geminiCostumeProvider({env:{...process.env,FORGEMIND_AI_PROVIDER:'gemini'}});
 const results=[];
 for(const dress of [false,true]) {
  const result=await provider.analyze({image:{mime:'image/png',base64:drawing(dress)},context:{skill:'beginner',tools:[]}},AbortSignal.timeout(65000));
  const summary={fixture:dress?'original_red_dress':'original_blue_jacket_black_pants',status:result.status,provider:result.provider,model:result.model,
    components:result.analysis?.components.map(c=>({name:c.component_name,color:c.primary_color,confidence:c.confidence}))??[]};
  results.push(summary);console.log(JSON.stringify(summary));
  if(result.status!=='available')break; // Do not retry an unavailable provider.
 }
 console.log(JSON.stringify({different_component_results:results.length===2&&results.every(r=>r.status==='available')?JSON.stringify(results[0].components)!==JSON.stringify(results[1].components):null}));
}
main().catch(()=>{console.log(JSON.stringify({status:'unavailable_or_timeout',different_component_results:null}));process.exitCode=1;});
