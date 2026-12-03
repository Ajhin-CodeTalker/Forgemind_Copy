const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
function providerService(fetch){
 const module={exports:{}};
 const code=ts.transpileModule(fs.readFileSync('src/services/AiProviderService.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 vm.runInNewContext(code,{module,exports:module.exports,require:name=>{assert.equal(name,'../config/api');return {API_BASE_URL:'http://192.0.2.42:3000'}},fetch,AbortController,setTimeout,clearTimeout});
 return module.exports;
}
test('provider discovery uses configured server address and caches recognized provider',async()=>{
 let calls=0;const service=providerService(async url=>{calls++;assert.equal(url,'http://192.0.2.42:3000/health');return {ok:true,json:async()=>({aiProvider:'groq'})}});
 assert.equal(await service.getAiProvider(),'groq');assert.equal(await service.getAiProvider(),'groq');assert.equal(calls,1);
 service.clearProviderCache();assert.equal(await service.getAiProvider(),'groq');assert.equal(calls,2);
});
test('unavailable discovery is retried and never guesses a provider',async()=>{
 let calls=0;const service=providerService(async()=>++calls===1?{ok:false}:{ok:true,json:async()=>({aiProvider:'gemini'})});
 assert.equal(await service.getAiProvider(),'unknown');assert.equal(await service.getAiProvider(),'gemini');assert.equal(calls,2);
});
test('old server response without provider remains unknown and can recover',async()=>{
 let calls=0;const service=providerService(async()=>({ok:true,json:async()=>++calls===1?{status:'ok'}:{aiProvider:'groq'}}));
 assert.equal(await service.getAiProvider(),'unknown');assert.equal(await service.getAiProvider(),'groq');
});
test('network failure remains recoverable',async()=>{
 let calls=0;const service=providerService(async()=>{if(++calls===1)throw Error('offline');return {ok:true,json:async()=>({aiProvider:'gemini'})}});
 assert.equal(await service.getAiProvider(),'unknown');assert.equal(await service.getAiProvider(),'gemini');
});
