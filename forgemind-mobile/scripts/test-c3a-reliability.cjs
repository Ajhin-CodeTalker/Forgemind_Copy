const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');
const root = path.resolve(__dirname, '../..');
const ts = require(path.join(root, 'forgemind-mobile/node_modules/typescript'));
let active;
const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
const React = {
  createElement(type, props, ...children) { return { type, props: { ...props, children: children.length === 1 ? children[0] : children } }; },
  createContext() { return { Provider: 'Provider' }; },
  useContext() { throw Error('Unexpected context access'); },
  useState(initial) {
    const actor = active, index = actor.index++;
    if (!(index in actor.slots)) actor.slots[index] = typeof initial === 'function' ? initial() : initial;
    return [actor.slots[index], value => { const next = typeof value === 'function' ? value(actor.slots[index]) : value;
      if (!Object.is(next, actor.slots[index])) { actor.slots[index] = next; actor.dirty = true; } }];
  },
  useRef(value) { const actor = active, index = actor.index++; return actor.slots[index] ??= { current: value }; },
  useCallback(fn, deps) { const actor = active, index = actor.index++, old = actor.slots[index];
    if (!old || !same(old.deps, deps)) actor.slots[index] = { fn, deps }; return actor.slots[index].fn; },
  useEffect(fn, deps) { const actor = active, index = actor.index++, old = actor.slots[index];
    if (!old || !same(old.deps, deps)) { actor.slots[index] = { deps, cleanup: old?.cleanup };
      actor.effects.push(() => { actor.slots[index].cleanup?.(); actor.slots[index].cleanup = fn(); }); } },
};
React.default = React;
function actor(component, props = {}) {
  const a = { slots: [], index: 0, effects: [], dirty: false, props, tree: null,
    render() { const previous = active; active = a; a.index = 0; a.effects = []; a.dirty = false;
      try { a.tree = component(a.props); } finally { active = previous; } return a.tree; },
    commit() { const effects = a.effects; a.effects = []; effects.forEach(fn => fn()); },
    async flush() { for (let i = 0; i < 12; i++) { await new Promise(resolve => setImmediate(resolve)); if (a.dirty) { a.render(); a.commit(); } } },
    unmount() { a.slots.forEach(slot => slot?.cleanup?.()); },
  };
  a.render(); a.commit(); return a;
}
function load(relative, stubs) {
  const filename = path.join(root, 'forgemind-mobile', relative);
  const source = fs.readFileSync(filename, 'utf8');
  const result = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React, esModuleInterop: true,
  }, reportDiagnostics: true, fileName: filename });
  assert.equal(result.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
  const module = { exports: {} };
  vm.runInNewContext(result.outputText, { module, exports: module.exports, console, Error, AbortController, setTimeout, clearTimeout,
    require(name) { if (name === 'react') return React; if (name in stubs) return stubs[name]; throw Error('Denied import: ' + name); },
    fetch(...args) { if(stubs.__fetch)return stubs.__fetch(...args);throw Error('Network forbidden'); },
  }, { filename });
  return module.exports;
}
const errors = load('src/utils/outfitPhoto.ts', { '../types/outfitPhoto': {} });
const availabilityService = load('src/services/AiProviderService.ts', { '../config/api': { API_BASE_URL: 'http://127.0.0.1:3000' } });
test('C3-A: availability uses uncached local metadata and fails closed on health failure', async () => {
  let calls=0,mode='blocked';
  const service=load('src/services/AiProviderService.ts',{'../config/api':{API_BASE_URL:'http://127.0.0.1:3000'},__fetch:async(url)=>{
    calls++;assert.equal(url,'http://127.0.0.1:3000/health');
    if(mode==='offline')throw Error('Synthetic offline');
    return {ok:mode!=='503',json:async()=>mode==='old'?{}:{aiCostumeAnalysis:{state:'billing_blocked',provider:'groq'}}};
  }});
  assert.equal((await service.getCostumeAvailability()).state,'billing_blocked');
  for(mode of ['offline','503','old'])assert.equal((await service.getCostumeAvailability()).state,'temporarily_unavailable');
  const aborted=new AbortController();aborted.abort();await service.getCostumeAvailability(aborted.signal);assert.equal(calls,4);
});
test('C3-A: metadata parser fails closed for missing, paid, unknown and forged readiness', () => {
  const parse = availabilityService.parseCostumeAvailability;
  assert.equal(parse(null).canAnalyze, false);
  for (const billing of ['unknown', 'paid']) assert.equal(parse({ state:'available', provider:'groq', billing, mode:'online', canAnalyze:true }).state, 'billing_blocked');
  assert.equal(parse({state:'available',provider:'groq',billing:'free',mode:'online',canAnalyze:true}).canAnalyze,false);
  assert.equal(parse({state:'mock',provider:'groq',mode:'mock',canAnalyze:true}).canAnalyze,true);
  assert.equal(parse({state:'mock',provider:'groq',mode:'online',canAnalyze:true}).canAnalyze,false);
});
for (const state of ['disabled','provider_not_configured','provider_not_registered','billing_blocked','unsupported_capability','temporarily_unavailable']) {
  test(`C3-A: ${state} blocks submission while preserving manual entry and results`, async () => {
    const metadata=availabilityService.parseCostumeAvailability({state,provider:'groq'});
    const p=await panel(metadata);
    assert.equal(p.button('Analyze attire again').props.disabled,true);
    assert.equal(p.requests.length,0);assert.equal(p.writes.length,0);
    assert.equal(nodes(p.a.tree,n=>n.type==='Overview').length,1);
    p.button('Manual entry and component review').props.onPress();assert.equal(p.manual,1);
    assert.equal(p.context.reference.image,'data:image/png;base64,SYNTHETIC');
    p.checking=async()=>({state:'mock',provider:'groq',canAnalyze:true,message:'Mock analysis mode is active.'});
    p.button('Refresh analysis availability').props.onPress();await p.a.flush();
    assert.equal(p.button('Analyze attire again').props.disabled,false);
    p.button('Analyze attire again').props.onPress();await p.a.flush();
    assert.equal(p.consent().props.visible,true);assert.equal(p.requests.length,0);assert.equal(p.writes.length,0);
    p.a.unmount();
  });
}
const rn = Object.fromEntries(['View','Text','TouchableOpacity','ActivityIndicator'].map(n=>[n,n]));
function nodes(tree, predicate) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(x=>nodes(x,predicate));
  return [...(predicate(tree)?[tree]:[]),...nodes(tree.props?.children,predicate)];
}
function text(tree) { if(Array.isArray(tree))return tree.map(text).join('');if(tree==null||typeof tree==='boolean')return '';return typeof tree==='object'?text(tree.props?.children):String(tree); }
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const fixture=JSON.parse(fs.readFileSync(path.join(root,'forgemind-mobile/scripts/fixtures/task07-synthetic.json'),'utf8'));
async function panel(initial) {
  const requests=[],writes=[],checks=[];let checking=async()=> initial ?? 'groq';
  const context={revision:'r1',project:{user_id:'synthetic',project_id:'p1',stated_skill_level:'beginner'},briefing:{brief_id:'brief'},reference:{image:'data:image/png;base64,SYNTHETIC'},tools:[],review:{costumeAnalysisHistory:[{referenceImage:'data:image/png;base64,SYNTHETIC',analysis:fixture}]}};
  let listing=async()=>[{brief_id:'brief',reference_image:context.reference.image}],saving=async()=>writes.push(1);
  const module=load('src/components/CostumeIntelligencePanel.tsx',{
    'react-native':rn,'./index':{Button:'Button',ConfirmationModal:'Modal'},'../utils/outfitPhoto':errors,
    './reference/Collapsible':{Collapsible:'Collapsible'},'./CostumeAnalysisDetails':{CostumeOverview:'Overview',CostumePieceDetails:'Details'},
    '../contexts/ThemeContext':{useTheme:()=>({themeColors:{}})},'../constants/consentText':{CONSENT_TEXT:{groq:{title:'Groq',body:'Consent'},gemini:{title:'Gemini',body:'Consent'}}},
    '../services/AiProviderService':{getCostumeAvailability:async()=>{checks.push(1);const result=await checking();return typeof result==='string'?{state:'available',provider:result,canAnalyze:true,message:'Mock test provider'}:result;}},'../utils/photoConsent':{createSendConsent:x=>x.artOnlyTicked?{consent:true,characterArtOnly:true}:null},'./ArtworkDeclaration':{ArtworkDeclaration:'Artwork'},
    '../services/CostumeAnalysisService':{requestCostumeAnalysis:input=>{const d=deferred();requests.push({...d,input});return d.promise;}},
    '../services/ReferenceExtractionService':{referenceReviews:{save:(...args)=>saving(...args)}},'../services/PlanningBriefService':{planningBriefs:{list:()=>listing()}},'../utils/costumeReview':{appendCostumeProposal:()=>({confirmed:false})},
  });
  let manual=0;const a=actor(module.CostumeIntelligencePanel,{context,reload(){},onReview(){manual++;}});await a.flush();
  const button=title=>nodes(a.tree,n=>n.type==='Button'&&n.props.title===title)[0];
  const consent=()=>nodes(a.tree,n=>n.type==='Modal'&&n.props.confirmText==='Send costume reference')[0];
  return {a,requests,writes,checks,button,consent,context,get manual(){return manual;},set checking(fn){checking=fn;},set listing(fn){listing=fn;},set saving(fn){saving=fn;},
    async send(){button('Analyze attire again').props.onPress();await a.flush();nodes(a.tree,n=>n.type==='Artwork')[0].props.onChange(true);await a.flush();consent().props.onConfirm();await a.flush();}};
}
test('C3-A: error contracts distinguish policy, auth, configuration, availability, throttling and timeout',()=>{
  for(const code of ['provider_disabled','provider_not_registered'])assert.equal(errors.createOutfitPhotoError(503,{status:code}).retryable,false);
  const cases=[['dispatch_blocked',503,/credit protection/,false],['not_configured',503,/not configured/,false],['authentication_failed',503,/authenticate/,false],['model_unavailable',503,/model is unavailable/,false],['provider_unavailable',503,/provider is unavailable/,true],['rate_limited',429,/limit/,true],['timeout',504,/timed out/,true],['invalid_response',502,/could not be used/,true]];
  for(const [code,status,pattern,retry]of cases){const e=errors.createOutfitPhotoError(status,{status:code});assert.match(e.message,pattern);assert.equal(e.retryable,retry);assert.ok(!/service is busy/.test(e.message));}
  assert.match(errors.describeOutfitPhotoError(401,{}),/Sign in/);assert.match(errors.describeOutfitPhotoError(404,{}),/endpoint/);
  assert.equal(errors.createOutfitPhotoError(503,{error:{code:'vlm_not_configured'}}).retryable,false);
});
test('C3-A: duplicate service checks and consent submissions dispatch only once',async()=>{
  const p=await panel(),button=p.button('Analyze attire again');button.props.onPress();button.props.onPress();await p.a.flush();assert.equal(p.checks.length,2);
  const art=nodes(p.a.tree,n=>n.type==='Artwork')[0];art.props.onChange(true);await p.a.flush();const confirm=p.consent().props.onConfirm;confirm();confirm();await p.a.flush();assert.equal(p.requests.length,1);
  assert.equal(p.button('Analysis in progress').props.loading,true);assert.equal(p.writes.length,0);p.requests[0].resolve({analysis:fixture,provider:'groq',model:'synthetic'});await p.a.flush();
});
test('C3-A: service-check cancellation cannot reopen consent after a late response',async()=>{
  const p=await panel(),d=deferred();p.checking=()=>d.promise;p.button('Analyze attire again').props.onPress();await p.a.flush();p.button('Cancel costume analysis').props.onPress();d.resolve('groq');await p.a.flush();assert.equal(p.consent().props.visible,false);assert.equal(p.requests.length,0);
});
test('C3-A: staged progress, manual cancellation and late success preserve saved results',async()=>{
  const p=await panel();await p.send();p.requests[0].input.onStage('analyzing');await p.a.flush();assert.match(text(p.a.tree),/Analyzing attire/);
  p.button('Manual entry and component review').props.onPress();assert.equal(p.manual,1);assert.equal(p.requests[0].input.signal.aborted,true);
  p.requests[0].resolve({analysis:fixture,provider:'groq',model:'synthetic'});await p.a.flush();assert.equal(nodes(p.a.tree,n=>n.type==='Overview').length,1);assert.equal(p.button('Review adding proposed pieces'),undefined);assert.equal(p.writes.length,0);
});
test('C3-A: blocked failures preserve history, show accurate error and do not suggest futile retry',async()=>{
  const p=await panel();await p.send();p.requests[0].reject(errors.createOutfitPhotoError(503,{status:'dispatch_blocked'}));await p.a.flush();assert.match(text(p.a.tree),/credit protection/);assert.equal(p.button('Try analysis again'),undefined);assert.equal(nodes(p.a.tree,n=>n.type==='Overview').length,1);assert.equal(p.writes.length,0);
});
test('C3-A: retry requires fresh consent and does not erase the prior proposal',async()=>{
  const p=await panel();await p.send();p.requests[0].resolve({analysis:fixture,provider:'groq',model:'synthetic'});await p.a.flush();assert.ok(p.button('Review adding proposed pieces'));
  await p.send();p.requests[1].reject(errors.createOutfitPhotoError(504,{status:'timeout'}));await p.a.flush();assert.ok(p.button('Review adding proposed pieces'));
  p.button('Try analysis again').props.onPress();await p.a.flush();assert.equal(p.requests.length,2);assert.equal(p.consent().props.visible,true);assert.equal(p.consent().props.confirmDisabled,true);assert.equal(p.writes.length,0);
});
test('C3-A: context change suppresses stale success and stale errors',async()=>{
  for(const success of [true,false]){const p=await panel();await p.send();p.a.props={...p.a.props,context:{...p.context,revision:'r2',reference:{image:'replacement'}}};p.a.render();p.a.commit();
    if(success)p.requests[0].resolve({analysis:fixture,provider:'groq',model:'synthetic'});else p.requests[0].reject(errors.createOutfitPhotoError(503,{status:'dispatch_blocked'}));await p.a.flush();assert.ok(!text(p.a.tree).includes('credit protection'));assert.equal(p.writes.length,0);assert.equal(p.button('Review adding proposed pieces'),undefined);}
});
test('C3-A: rejected provider lookup is caught and safely retryable',async()=>{
  const p=await panel();p.checking=async()=>{throw Error('private');};p.button('Analyze attire again').props.onPress();await p.a.flush();assert.match(text(p.a.tree),/Cannot reach/);assert.ok(p.button('Try analysis again'));assert.ok(!text(p.a.tree).includes('private'));
});
test('C3-A: failed draft save preserves proposal and never reports success',async()=>{
  const p=await panel();p.saving=async()=>{throw Error('Storage unavailable');};await p.send();p.requests[0].resolve({analysis:fixture,provider:'groq',model:'synthetic'});await p.a.flush();
  p.button('Review adding proposed pieces').props.onPress();await p.a.flush();nodes(p.a.tree,n=>n.type==='Modal'&&n.props.confirmText==='Add to draft review')[0].props.onConfirm();await p.a.flush();
  assert.match(text(p.a.tree),/Storage unavailable/);assert.ok(p.button('Review adding proposed pieces'));assert.equal(p.manual,0);assert.equal(p.writes.length,0);
});
test('C3-A: changed context during draft validation prevents stale persistence',async()=>{
  const p=await panel(),d=deferred();p.listing=()=>d.promise;await p.send();p.requests[0].resolve({analysis:fixture,provider:'groq',model:'synthetic'});await p.a.flush();
  p.button('Review adding proposed pieces').props.onPress();await p.a.flush();nodes(p.a.tree,n=>n.type==='Modal'&&n.props.confirmText==='Add to draft review')[0].props.onConfirm();await p.a.flush();
  p.a.props={...p.a.props,context:{...p.context,revision:'r2',project:{...p.context.project,user_id:'other'}}};p.a.render();p.a.commit();d.resolve([{brief_id:'brief',reference_image:p.context.reference.image}]);await p.a.flush();assert.equal(p.writes.length,0);assert.equal(p.manual,0);
});
test('C3-A: draft persistence requires explicit confirmation and duplicate confirmation writes once',async()=>{
  const p=await panel();await p.send();p.requests[0].resolve({analysis:fixture,provider:'groq',model:'synthetic'});await p.a.flush();assert.equal(p.writes.length,0);
  p.button('Review adding proposed pieces').props.onPress();await p.a.flush();const confirm=nodes(p.a.tree,n=>n.type==='Modal'&&n.props.confirmText==='Add to draft review')[0].props.onConfirm;confirm();confirm();await p.a.flush();assert.equal(p.writes.length,1);assert.equal(p.manual,1);
});
test('C3-A: multipart transport preserves bearer, URL, timeout, stages and typed HTTP failures',async()=>{
  let xhr;
  class Xhr{constructor(){xhr=this;this.upload={};}open(...args){this.opened=args;}setRequestHeader(...args){this.header=args;}send(data){this.sent=data;}abort(){this.onabort?.();}}
  const file=path.join(root,'forgemind-mobile/src/services/OutfitPhotoService.ts');const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
  const m={exports:{}};vm.runInNewContext(code,{module:m,exports:m.exports,Error,XMLHttpRequest:Xhr,require:n=>n==='../utils/outfitPhoto'?errors:n==='../config/api'?{API_BASE_URL:'http://127.0.0.1:3000'}:n==='react-native'?{Platform:{OS:'web'}}:{}});
  for(const [status,body]of [[503,{status:'dispatch_blocked'}],[429,{status:'rate_limited'}],[504,{status:'timeout'}]]){
    const stages=[],promise=m.exports.sendHostedReference('/api/outfit/costume-analysis',{},new AbortController().signal,x=>x,s=>stages.push(s),'SYNTHETIC');const rejection=assert.rejects(promise,e=>e.code===body.status);
    assert.deepEqual(xhr.opened,['POST','http://127.0.0.1:3000/api/outfit/costume-analysis']);assert.deepEqual(xhr.header,['Authorization','Bearer SYNTHETIC']);assert.equal(xhr.timeout,90000);xhr.upload.onload();xhr.status=status;xhr.responseText=JSON.stringify(body);xhr.onload();await rejection;assert.deepEqual(stages,['sending','analyzing']);
  }
  const controller=new AbortController(),pending=m.exports.sendHostedReference('/x',{},controller.signal,x=>x);const canceled=assert.rejects(pending,e=>e.code==='canceled');controller.abort();await canceled;
});
