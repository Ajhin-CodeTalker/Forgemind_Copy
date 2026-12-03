import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {GroqProvider} from '../src/ai/providers/groqProvider';import {COSTUME_ANALYSIS_SCHEMA,COSTUME_ANALYSIS_PROMPT} from '../src/ai/costumeAnalysis';import {canonicalSchema,validateSchema} from '../src/ai/providers/schema';import {validateCostumeAnalysis} from '../src/types/costumeAnalysis';
const fixture=JSON.parse(fs.readFileSync('../forgemind-mobile/scripts/fixtures/task07-synthetic.json','utf8'));
const request={operation:'costume_analysis' as const,prompt:COSTUME_ANALYSIS_PROMPT,input:{skill:'beginner',tools:[]},image:{mime:'image/png',base64:'SYNTHETIC'},schema:COSTUME_ANALYSIS_SCHEMA,maxOutputTokens:4000,validate:validateCostumeAnalysis};
test('costume schema uses supported closed required objects, arrays, enum and nullable fields',()=>{const schema=canonicalSchema(COSTUME_ANALYSIS_SCHEMA);function walk(s:any){if(s.type==='object'){assert.deepEqual([...s.required].sort(),Object.keys(s.properties).sort());assert.equal(s.additionalProperties,false);Object.values(s.properties).forEach(walk);}if(s.items)walk(s.items);}walk(schema);validateSchema(fixture,schema);fs.writeFileSync('docs/reports/final-vision-schema.json',JSON.stringify(schema,null,2));});
test('vision uses strict schema generation with the exact schema and both validators',async()=>{let body:any;const provider=new GroqProvider({apiKey:'TEST',model:'qwen/qwen3.8-27b',callState:{calls:0,busy:false},transport:async(_url,init)=>{body=JSON.parse(init.body);return{status:200,headers:{get:()=>null},json:async()=>({choices:[{finish_reason:'stop',message:{content:JSON.stringify(fixture)}}]})};}});const r=await provider.generateStructured(request);assert.ok(r.ok);assert.equal(body.response_format.type,'json_schema');assert.equal(body.response_format.json_schema.strict,true);assert.deepEqual(body.response_format.json_schema.schema,canonicalSchema(COSTUME_ANALYSIS_SCHEMA));assert.equal(body.reasoning_effort,'none');assert.equal(body.messages[1].content[1].type,'image_url');});
test('strict generation still independently rejects malformed/schema-invalid/unverified monetary outputs without retry',async()=>{for(const content of ['not JSON',JSON.stringify({...fixture,extra:'no'}),JSON.stringify({...fixture,components:[{...fixture.components[0],estimated_cost:100}]}),JSON.stringify({...fixture,components:[{...fixture.components[0],review_type:'invented'}]})]){let calls=0;const provider=new GroqProvider({apiKey:'TEST',model:'qwen/qwen3.8-27b',callState:{calls:0,busy:false},transport:async()=>{calls++;return{status:200,headers:{get:()=>null},json:async()=>({choices:[{finish_reason:'stop',message:{content}}]})};}});const r=await provider.generateStructured(request);assert.equal(r.ok,false);if(!r.ok)assert.equal(r.code,'invalid_response');assert.equal(calls,1);}});

test('generation schema rejects numeric costume prices before domain validation',()=>{
  const bad=structuredClone(fixture);bad.components[0].estimated_cost=100;
  assert.throws(()=>validateSchema(bad,COSTUME_ANALYSIS_SCHEMA),/invalid_schema_output/);
  assert.deepEqual(canonicalSchema(COSTUME_ANALYSIS_SCHEMA).properties.components.items.properties.estimated_cost.enum,[null]);
});

test('costume generation has a bounded output allowance and retains strict response validation',async()=>{
  const {geminiCostumeProvider}=await import('../src/ai/costumeAnalysis');let body:any;
  const p=geminiCostumeProvider({env:{FORGEMIND_AI_PROVIDER:'groq',FORGEMIND_GROQ_ENABLED:'true',GROQ_API_KEY:'TEST'},callState:{calls:0,busy:false},transport:async(_url,init)=>{
    body=JSON.parse(init.body);return{status:200,headers:{get:()=>null},json:async()=>({choices:[{finish_reason:'stop',message:{content:JSON.stringify(fixture)}}]})};
  }});
  const result=await p.analyze({image:{mime:'image/png',base64:'SYNTHETIC'},context:{skill:'beginner',tools:[]}},new AbortController().signal);
  assert.equal(result.status,'available');assert.equal(body.max_completion_tokens,4096);
  assert.equal(body.response_format.type,'json_schema');assert.equal(body.response_format.json_schema.strict,true);
});

test('invalid response diagnostics identify rejection stage without logging image or generated text',async()=>{
  const original=console.warn,logs:string[]=[];console.warn=(...args)=>{logs.push(args.join(' '));};
  try{
    const bad=structuredClone(fixture);bad.components[0].visual_description='';
    const p=new GroqProvider({apiKey:'PRIVATE-TEST-KEY',model:'qwen/qwen3.8-27b',callState:{calls:0,busy:false},transport:async()=>({status:200,headers:{get:()=>null},json:async()=>({choices:[{finish_reason:'stop',message:{content:JSON.stringify(bad)}}]})})});
    const result=await p.generateStructured(request);assert.equal(result.ok,false);
    assert.ok(logs.some(line=>line.includes('"stage":"contract"')));
    assert.ok(logs.every(line=>!line.includes('PRIVATE-TEST-KEY')&&!line.includes('SYNTHETIC')&&!line.includes(fixture.overall_description)));
  }finally{console.warn=original;}
});
test('text planning keeps strict structured output',async()=>{let body:any;const provider=new GroqProvider({apiKey:'TEST',model:'openai/gpt-oss-120b',callState:{calls:0,busy:false},transport:async(_u,init)=>{body=JSON.parse(init.body);return{status:400,headers:{get:()=>null},json:async()=>({error:{code:'json_validate_failed'}})};}});await provider.generateStructured({...request,operation:'build_proposal',image:undefined});assert.equal(body.response_format.type,'json_schema');assert.equal(body.response_format.json_schema.strict,true);});
