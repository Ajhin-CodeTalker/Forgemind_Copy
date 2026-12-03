/** Explicit diagnostic only: at most one request per operation, original synthetic data, no DB writes. */
import 'dotenv/config';
import fs from 'node:fs';
import { explainPlanning } from '../src/ai/planningReasoning';
import { proposeBuild } from '../src/planning/buildAdvice';
import { geminiCostumeProvider, COSTUME_ANALYSIS_SCHEMA } from '../src/ai/costumeAnalysis';
import { validateCostumeAnalysis } from '../src/types/costumeAnalysis';
import { validateSchema } from '../src/ai/providers/schema';
import { cloudTransport } from '../src/ai/dispatchPolicy';
import { costumeAvailability } from '../src/ai/costumeAvailability';
const { PNG } = require('pngjs');
async function main() {
  if (process.argv[2] !== '--run-confirmed-free') throw Error('Explicit free-only diagnostic argument required.');
  if (!costumeAvailability().canAnalyze) throw Error('Configured provider is not available under the current policy.');
  const results: unknown[] = [];
  const save = (result: unknown) => { results.push(result); console.log(JSON.stringify(result)); fs.writeFileSync('../docs/evidence/runtime-repair-2026-11-15/'+(process.argv.includes('--vision-diagnostic')?'vision-diagnostic-results.json':'live-provider-results.json'), JSON.stringify({ synthetic_only: true, results }, null, 2)); };
  if(!process.argv.includes('--vision-diagnostic')) {
  const budget = await explainPlanning('synthetic-runtime-budget', { assessment: 'unknown', skill: 'beginner', component_count: 1, incomplete_count: 1, overspent: false }, true);
  save({ core: 'budget_explanation', status: budget.status, attempts: budget.attempts, model: 'model' in budget ? budget.model : null, valid_explanation: 'explanation' in budget && Boolean(budget.explanation), usage: 'usage' in budget ? budget.usage : null });
  const build = await proposeBuild('synthetic-runtime-build', { skill: 'beginner', deadline: null, budget_centavos: null, tools: [], resources: [], inventory: [], pieces: [{ key: 'p0', name: 'TEST ONLY plain white shirt', category: 'top', approach: 'own', material: '', owned: true }] }, true, AbortSignal.timeout(60000));
  save({ core: 'build_proposal', status: build.status, attempts: build.attempts, task_count: build.data?.tasks.length ?? 0 });
  }
  const width = 256, height = 320, data = Buffer.alloc(width * height * 4, 255);
  const rect = (x:number,y:number,w:number,h:number,color:number[]) => {for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)color.forEach((v,k)=>{data[(j*width+i)*4+k]=v;});};
  rect(100,25,55,45,[240,190,140]); rect(90,75,75,110,[35,65,200]);
  rect(65,75,25,110,[35,65,200]); rect(165,75,25,110,[35,65,200]);
  rect(90,185,30,100,[25,25,25]); rect(140,185,30,100,[25,25,25]);
  rect(80,285,45,20,[10,10,10]); rect(135,285,45,20,[10,10,10]);
  const trace: Record<string,unknown> = {};
  const transport = cloudTransport();
  const observed: typeof transport = async(url,init)=>{
    const response=await transport(url,init),body=await response.json() as any;
    trace.http_status=response.status;trace.finish_reason=body?.choices?.[0]?.finish_reason??null;
    trace.retry_after=response.headers.get('retry-after');
    trace.provider_error_code=typeof body?.error?.code==='string'?body.error.code:null;
    trace.limit_window=/tokens per day/i.test(body?.error?.message??'')?'tokens_per_day':/tokens per minute/i.test(body?.error?.message??'')?'tokens_per_minute':/requests per day/i.test(body?.error?.message??'')?'requests_per_day':/requests per minute/i.test(body?.error?.message??'')?'requests_per_minute':null;
    for(const label of ['Limit','Requested','Used']){const match=new RegExp(label+'\\s*[:=]?\\s*(\\d+)','i').exec(body?.error?.message??'');trace[label.toLowerCase()+'_tokens']=match?Number(match[1]):null;}
    const sent=JSON.parse(init.body);trace.output_limit=sent.max_completion_tokens;trace.response_format=sent.response_format?.type;
    const content=body?.choices?.[0]?.message?.content;
    trace.reply_characters=typeof content==='string'?content.length:0;
    try {
      const parsed=JSON.parse(content);trace.json_valid=true;
      try{validateSchema(parsed,COSTUME_ANALYSIS_SCHEMA);trace.schema_valid=true;}catch{trace.schema_valid=false;}
      try{validateCostumeAnalysis(parsed);trace.contract_valid=true;}catch(e){trace.contract_valid=false;trace.contract_error=e instanceof Error?e.message:'invalid';}
      // Original synthetic-only output, no private photos or user data.
      if(process.argv.includes('--vision-diagnostic'))fs.writeFileSync('../docs/evidence/runtime-repair-2026-11-15/synthetic-vision-output.json',JSON.stringify(parsed,null,2));
    }catch{trace.json_valid=false;}
    return {status:response.status,headers:response.headers,json:async()=>body};
  };
  const vision = await geminiCostumeProvider({transport:observed}).analyze({ image: { mime: 'image/png', base64: PNG.sync.write({ width, height, data }).toString('base64') }, context: { skill: 'beginner', tools: [] } }, AbortSignal.timeout(65000));
  save({ core: 'costume_analysis', status: vision.status, reason: vision.reason, attempts: vision.attempts, provider: vision.provider, model: vision.model, component_count: vision.analysis?.components.length ?? 0, trace });
}
main().catch(error => { console.error(error instanceof Error ? error.message : 'Diagnostic failed'); process.exitCode = 1; });
