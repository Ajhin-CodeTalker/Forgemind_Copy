import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GeminiProvider } from '../src/ai/providers/geminiProvider';
import { GroqProvider } from '../src/ai/providers/groqProvider';
import { createProvider } from '../src/ai/providerFactory';
import { providerConfig } from '../src/ai/providerConfig';
import { canonicalSchema, geminiSchema, validateSchema } from '../src/ai/providers/schema';
import { MAX_RESPONSE_BYTES } from '../src/ai/providers/boundedTransport';
import { COSTUME_ANALYSIS_SCHEMA } from '../src/ai/costumeAnalysis';
import { validateCostumeAnalysis } from '../src/types/costumeAnalysis';
import type { GeminiTransport } from '../src/ai/geminiAdapter';
import type { StructuredRequest } from '../src/ai/providers/types';
const key='SYNTHETIC-SECRET-DO-NOT-LOG';
const schema={type:'object',properties:{answer:{type:'string'}},required:['answer'],additionalProperties:false};
const request:StructuredRequest<{answer:string}>={operation:'resource_explanation',prompt:'TEST ONLY JSON',input:{observations:[]},schema,maxOutputTokens:128,
  validate:v=>{assert.equal(typeof (v as any).answer,'string');return v as {answer:string};}};
const envelope=(name:string,text:string)=>name==='groq'?{choices:[{finish_reason:'stop',message:{content:text}}],usage:{total_tokens:7}}:{candidates:[{finishReason:'STOP',content:{parts:[{text}]}}],usageMetadata:{totalTokenCount:7}};
function provider(name:string,transport:GeminiTransport,apiKey:string|undefined=key){
  const options={apiKey,transport,callState:{calls:0,busy:false}};
  return name==='groq'?new GroqProvider({...options,model:'qwen/qwen3.8-27b'}):new GeminiProvider({...options,sleep:async()=>{}});
}
const response=(data:unknown,status=200)=>({status,headers:{get:()=>null},json:async()=>data});
for(const name of ['gemini','groq']){
  test(`${name}: structured output, semantic validator and bounded provider payload`,async()=>{
    let sent:any;
    const p=provider(name,async(url,init)=>{sent=JSON.parse(init.body);assert.equal(init.method,'POST');assert.ok(url.startsWith(name==='groq'?'https://api.groq.com/':'https://generativelanguage.googleapis.com/'));return response(envelope(name,'{"answer":"review suitability"}'));});
    const result=await p.generateStructured(request);assert.equal(result.ok,true);assert.equal(result.meta.total_tokens,7);assert.equal(result.meta.estimated_cost,null);
    if(name==='groq'){assert.equal(sent.response_format.json_schema.strict,true);assert.equal(sent.model,'qwen/qwen3.8-27b');assert.equal(sent.stream,false);assert.equal(sent.tools,undefined);}
    else assert.equal(sent.generationConfig.responseSchema.type,'OBJECT');
  });
  for(const raw of ['not-json','{}','{"answer":42}','{"answer":"ok","extra":true}'])test(`${name}: rejects ${raw}`,async()=>{
    const r=await provider(name,async()=>response(envelope(name,raw))).generateStructured(request);assert.equal(r.ok,false);if(!r.ok)assert.equal(r.code,'invalid_response');
  });
  test(`${name}: semantic validation cannot be bypassed by valid schema`,async()=>{
    const r=await provider(name,async()=>response(envelope(name,'{"answer":"ok"}'))).generateStructured({...request,validate:()=>{throw Error(key);}});
    assert.equal(r.ok,false);assert.ok(!JSON.stringify(r).includes(key));
  });
  test(`${name}: missing credential sends nothing`,async()=>{
    let calls=0;const r=await provider(name,async()=>{calls++;throw Error(key);},'').generateStructured(request);assert.equal(r.ok,false);if(!r.ok)assert.equal(r.code,'not_configured');assert.equal(calls,0);
  });
  for(const [status,code]of [[401,'authentication_failed'],[403,'authentication_failed'],[404,'model_unavailable'],[429,'rate_limited'],[503,'provider_unavailable']]as const)test(`${name}: HTTP ${status} is redacted without reading error bodies`,async()=>{
    let calls=0,reads=0;
    const r=await provider(name,async()=>{calls++;return{status,headers:{get:()=> '7'},json:async()=>{reads++;throw Error(key);}};}).generateStructured(request);
    assert.equal(r.ok,false);if(!r.ok){assert.equal(r.code,code);if(name==='groq'&&status===429)assert.equal(r.retryAfterMs,7000);}
    assert.equal(reads,0);assert.equal(calls,name==='gemini'&&(status===429||status===503)?3:1);assert.ok(!JSON.stringify(r).includes(key));
  });
  test(`${name}: network exceptions never leak credentials`,async()=>{
    const logs:unknown[]=[];const original=console.error;console.error=(...v)=>logs.push(v);
    try{const r=await provider(name,async()=>{throw Error(key);}).generateStructured(request);assert.equal(r.ok,false);assert.ok(!JSON.stringify(r).includes(key));assert.deepEqual(logs,[]);}finally{console.error=original;}
  });
  test(`${name}: hard timeout aborts a nonresponsive transport`,async()=>{
    let signal:AbortSignal|undefined;
    const r=await provider(name,async(_u,init)=>{signal=init.signal;return new Promise(()=>{});}).generateStructured({...request,timeoutMs:5});
    assert.equal(r.ok,false);if(!r.ok)assert.equal(r.code,'timeout');assert.equal(signal?.aborted,true);
  });
  test(`${name}: cancellation before send and during body read`,async()=>{
    let calls=0;const before=new AbortController();before.abort();const p=provider(name,async()=>{calls++;return response({});});
    const r=await p.generateStructured(request,before.signal);assert.equal(r.ok,false);if(!r.ok)assert.equal(r.code,'canceled');assert.equal(calls,0);
    const during=new AbortController();let started!:()=>void;const ready=new Promise<void>(resolve=>started=resolve);
    const pending=provider(name,async()=>({status:200,headers:{get:()=>null},json:async()=>{started();return new Promise(()=>{});}})).generateStructured(request,during.signal);
    await ready;during.abort();const canceled=await pending;assert.equal(canceled.ok,false);if(!canceled.ok)assert.equal(canceled.code,'canceled');
  });
  test(`${name}: streaming byte cap stops oversized response before JSON parsing`,async()=>{
    let canceled=false;
    const transport:GeminiTransport=async()=>({status:200,headers:{get:()=>null},json:async()=>{throw Error('stream must be read');},body:new ReadableStream({start(c){c.enqueue(new Uint8Array(MAX_RESPONSE_BYTES+1));},cancel(){canceled=true;}})});
    const r=await provider(name,transport).generateStructured(request);assert.equal(r.ok,false);if(!r.ok)assert.equal(r.code,'output_too_large');assert.equal(canceled,true);
  });
  test(`${name}: request/text caps and unsupported schema fail closed`,async()=>{
    let calls=0;const p=provider(name,async()=>{calls++;return response(envelope(name,'{"answer":"long"}'));});
    const large=await p.generateStructured({...request,input:'x'.repeat(2*1024*1024)});assert.equal(large.ok,false);if(!large.ok)assert.equal(large.code,'request_too_large');assert.equal(calls,0);
    const invalid=await p.generateStructured({...request,schema:{type:'object',oneOf:[]}});assert.equal(invalid.ok,false);assert.equal(calls,0);
    const text=await p.generateStructured({...request,maxTextChars:3});assert.equal(text.ok,false);if(!text.ok)assert.equal(text.code,'output_too_large');
  });
  test(`${name}: refusals, truncation and tool calls fail`,async()=>{
    for(const data of name==='groq'?[{choices:[{finish_reason:'length',message:{content:'{}'}}]},{choices:[{finish_reason:'stop',message:{refusal:'no'}}]},{choices:[{finish_reason:'stop',message:{content:'{}',tool_calls:[]}}]}]:[{promptFeedback:{blockReason:'SAFETY'}},{candidates:[{finishReason:'MAX_TOKENS'}]},{candidates:[{finishReason:'STOP',content:{parts:[{functionCall:{name:'tool'}}]}}]}])assert.equal((await provider(name,async()=>response(data)).generateStructured(request)).ok,false);
  });
  test(`${name}: process attempt ceiling and busy guard prevent dispatch`,async()=>{
    for(const state of [{calls:10,busy:false},{calls:0,busy:true}]){
      let calls=0;const options={apiKey:key,callState:state,transport:async()=>{calls++;return response({});}};
      const p=name==='groq'?new GroqProvider({...options,model:'qwen/qwen3.8-27b'}):new GeminiProvider(options);
      const r=await p.generateStructured(request);assert.equal(r.ok,false);if(!r.ok)assert.equal(r.code,'rate_limited');assert.equal(calls,0);
    }
  });
  test(`${name}: cancellation interrupts a pending stream and discards late output`,async()=>{
    let canceled=false;let entered!:()=>void;const ready=new Promise<void>(resolve=>entered=resolve);
    const controller=new AbortController();
    const transport:GeminiTransport=async()=>({status:200,headers:{get:()=>null},json:async()=>{throw Error('stream only');},body:new ReadableStream({pull(){entered();},cancel(){canceled=true;}})});
    const pending=provider(name,transport).generateStructured(request,controller.signal);await ready;controller.abort();
    const result=await pending;assert.equal(result.ok,false);if(!result.ok)assert.equal(result.code,'canceled');assert.equal(canceled,true);
  });
}
test('Gemini default; Groq disabled for application, even when explicitly enabled; invalid configuration closed',()=>{
  assert.equal(providerConfig({}).provider,'gemini');
  for(const env of [{FORGEMIND_AI_PROVIDER:'invalid'},{FORGEMIND_AI_PROVIDER:'groq'},{FORGEMIND_AI_PROVIDER:'groq',FORGEMIND_GROQ_ENABLED:'true'}])assert.throws(()=>createProvider({env}));
  const env={FORGEMIND_AI_PROVIDER:'groq',FORGEMIND_GROQ_ENABLED:'true',GROQ_API_KEY:key};
  assert.throws(()=>createProvider({env,purpose:'offline-test'}));
  assert.throws(()=>createProvider({env:{...env,NODE_ENV:'production'},purpose:'offline-test',transport:async()=>response({})}));
  assert.ok(createProvider({env,purpose:'offline-test',transport:async()=>response({})}) instanceof GroqProvider);
});
test('Groq invalid model never dispatches, no implicit model switch',async()=>{
  let calls=0;const transport=async()=>{calls++;return response({});};
  const p=new GroqProvider({apiKey:key,model:'bad model',transport});assert.equal((await p.generateStructured(request)).ok,false);
  const r=await provider('groq',transport).generateStructured({...request,image:{mime:'image/png',base64:'TEST'}});assert.equal(r.ok,false);if(!r.ok)assert.equal(r.code,'invalid_response');assert.equal(calls,1);
});
test('costume schema translation preserves independent contract, repeated pieces and null costs',()=>{
  const fixture=JSON.parse(fs.readFileSync('../forgemind-mobile/scripts/fixtures/task07-synthetic.json','utf8'));
  const canonical=canonicalSchema(COSTUME_ANALYSIS_SCHEMA);assert.deepEqual(canonicalSchema(geminiSchema(canonical)),canonical);
  validateSchema(fixture,canonical);assert.equal(validateCostumeAnalysis(fixture).components.length,2);
  fixture.components[0].estimated_cost=10;assert.throws(()=>validateCostumeAnalysis(fixture));
});
