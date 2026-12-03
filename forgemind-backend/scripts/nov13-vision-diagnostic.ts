import 'dotenv/config';
import fs from 'node:fs';
import {createProvider} from '../src/ai/providerFactory';
import {providerConfig} from '../src/ai/providerConfig';
import {COSTUME_ANALYSIS_PROMPT,COSTUME_ANALYSIS_SCHEMA} from '../src/ai/costumeAnalysis';
import {validateCostumeAnalysis} from '../src/types/costumeAnalysis';
import {generateContent,GEMINI_CONFIG,type GeminiTransport} from '../src/ai/geminiAdapter';
import {PHOTO_CLOTHING_PROMPT} from '../src/ai/photoRouter';
const {PNG}=require('pngjs');
const image=new PNG({width:256,height:320});image.data.fill(255);
function rect(x:number,y:number,w:number,h:number,rgb:number[]){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const at=(j*256+i)*4;rgb.forEach((v,k)=>image.data[at+k]=v);}}
rect(100,20,55,55,[250,200,150]);rect(95,15,65,18,[240,210,30]);rect(80,80,95,95,[20,65,220]);rect(50,80,30,110,[20,65,220]);rect(175,80,30,110,[20,65,220]);rect(80,175,35,110,[20,20,20]);rect(140,175,35,110,[20,20,20]);rect(70,285,50,20,[40,40,40]);rect(135,285,50,20,[40,40,40]);
const base64=PNG.sync.write(image).toString('base64');
const traces:any[]=[];
const transport:GeminiTransport=async(url,init)=>{
 const response=await fetch(url,init);const bytes=await response.text();let body:any;try{body=JSON.parse(bytes);}catch{}
 const request=JSON.parse(init.body),error=body?.error;
 traces.push({host:new URL(url).hostname,model:request.model??GEMINI_CONFIG.model,http_status:response.status,
  response_format:request.response_format?.type??(request.generationConfig?.responseSchema?'gemini_schema':'json_mode'),
  finish_reason:body?.choices?.[0]?.finish_reason??body?.candidates?.[0]?.finishReason??null,
  error_code:typeof error?.code==='string'&&/^[a-z0-9_]+$/.test(error.code)?error.code:typeof error?.code==='number'?error.code:null,
  error_kind:/schema|response_format/i.test(error?.message??'')?'schema_or_response_format':/model.*(not|unavailable|decommission)/i.test(error?.message??'')?'model_unavailable':/quota|rate.?limit/i.test(error?.message??'')?'quota_or_rate_limit':error?'other_provider_rejection':null,
  reply_characters:(body?.choices?.[0]?.message?.content??body?.candidates?.[0]?.content?.parts?.filter((p:any)=>!p.thought).map((p:any)=>p.text??'').join('')??'').length});
 return {status:response.status,headers:response.headers,json:async()=>body};
};
async function main(){
 const config=providerConfig(process.env,'application');console.log(JSON.stringify({configured_provider:config.provider,configured_vision_model:config.provider==='groq'?config.groqVisionModel:GEMINI_CONFIG.model,gemini_model:GEMINI_CONFIG.model,keys:{gemini:!!process.env.FORGEMIND_VLM_API_KEY,groq:!!process.env.GROQ_API_KEY},private_images_sent:false}));
 if(!process.argv.includes('--live'))return;
 const provider=createProvider({env:process.env,purpose:'application',transport,image:true,callState:{calls:0,busy:false}});
 const result=await provider.generateStructured({operation:'costume_analysis',prompt:COSTUME_ANALYSIS_PROMPT,input:{skill:'beginner',tools:[]},schema:COSTUME_ANALYSIS_SCHEMA,validate:validateCostumeAnalysis,image:{mime:'image/png',base64},maxOutputTokens:16384,maxTextChars:100000,timeoutMs:60000},AbortSignal.timeout(65000));
 const summary={stage:'current',ok:result.ok,...(!result.ok?{code:result.code}:{}),meta:result.meta,traces:[...traces],...(result.ok?{components:result.value.components.map(p=>({name:p.component_name,color:p.primary_color,confidence:p.confidence}))}:{})};
 fs.writeFileSync('docs/reports/nov13-vision-before.json',JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));
 if(process.argv.includes('--old-gemini')&&process.env.FORGEMIND_VLM_API_KEY){traces.length=0;const old=await generateContent({contents:[{parts:[{inline_data:{mime_type:'image/png',data:base64}},{text:PHOTO_CLOTHING_PROMPT}]}],generationConfig:{responseMimeType:'application/json'}},{apiKey:process.env.FORGEMIND_VLM_API_KEY,transport,callState:{calls:0,busy:false},signal:AbortSignal.timeout(60000)});console.log(JSON.stringify({stage:'earlier_gemini_request',ok:old.ok,traces}));}
}
main().catch(()=>{console.error('diagnostic_failed_without_private_output');process.exitCode=1;});
