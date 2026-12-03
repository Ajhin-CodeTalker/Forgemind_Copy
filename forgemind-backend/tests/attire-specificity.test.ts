import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { COSTUME_ANALYSIS_PROMPT, geminiCostumeProvider } from '../src/ai/costumeAnalysis';
import { validateCostumeAnalysis } from '../src/types/costumeAnalysis';

const fixture=JSON.parse(fs.readFileSync('../forgemind-mobile/scripts/fixtures/task07-synthetic.json','utf8'));
test('specific names, multiple layers and props survive the existing contract',()=>{
  const value=structuredClone(fixture);
  value.components=['Open patterned outer coat','Dark fitted undershirt','Pleated wide-leg trousers','Waist sash','Animal mask prop','Strapped sandals'].map((name,i)=>({
    ...structuredClone(fixture.components[0]),component_name:name,category:name,
    review_type:i<2?'top':i===2?'bottom':i===5?'shoes':'accessory',
  }));
  assert.deepEqual(validateCostumeAnalysis(value).components.map(p=>p.component_name),value.components.map((p:any)=>p.component_name));
});
test('head-to-toe instruction keeps absence, skin and hair distinct from clothing evidence',()=>{
  for(const text of ['head/hair','out of frame','bare skin','hair color alone','overall description','different names']) assert.ok(COSTUME_ANALYSIS_PROMPT.includes(text));
});
test('partly hidden low-confidence pieces remain valid without fabricated material/quantity',()=>{
  const value=structuredClone(fixture); const piece=value.components[0];
  piece.observed_details=[];piece.confidence='low';piece.uncertainties=['Partly hidden by the coat'];piece.materials=[];
  assert.equal(validateCostumeAnalysis(value).components[0].estimated_cost,null);
  assert.equal(validateCostumeAnalysis(value).components[0].materials.length,0);
});
test('fake vision preserves all named pieces without changing image bytes or using a real key',async()=>{
  let dispatched:any;
  const provider=geminiCostumeProvider({env:{FORGEMIND_VLM_ENABLED:'true',FORGEMIND_VLM_API_KEY:'OFFLINE-TEST-ONLY'},callState:{calls:0,busy:false},transport:async(_url,init)=>{
    dispatched=JSON.parse(init.body);
    return {status:200,headers:{get:()=>null},json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(fixture)}]}}]})};
  }});
  const response=await provider.analyze({image:{mime:'image/png',base64:'SYNTHETIC-IMAGE-BYTES'},context:{skill:'beginner',tools:[]}},new AbortController().signal);
  assert.equal(response.status,'available'); assert.equal(response.analysis?.components.length,fixture.components.length);
  assert.equal(dispatched.contents[0].parts[1].inline_data.data,'SYNTHETIC-IMAGE-BYTES');
  assert.equal(dispatched.generationConfig.maxOutputTokens,4096);
});
