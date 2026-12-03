import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import ts from 'typescript';
import loader from './load-production.cjs';
import { BudgetGuidance } from '../src/utils/budgetGuidance.ts';
import { PlanningBriefRepository } from '../src/utils/planningBriefs.ts';
const { load } = loader;
const engine = load('../forgemind-backend/src/planning/engine/index.ts');
const { saveConnectedBrief } = load('src/utils/projectBriefConnection.ts');
const adapter = load('src/utils/budgetAdapter.ts');
const tick = () => new Promise(resolve => setImmediate(resolve));

// Recording hook harness only. Exercises actual callbacks; no browser/phone claim.
function screen(filename, dependencies, name) {
  const states=[],refs=[],memos=[],effectDeps=[],effects=[];
  let si=0,ri=0,mi=0,ei=0,Component;
  const react={createElement:(type,props,...children)=>({type,props:{...props,children}}),Fragment:'Fragment',
    useState(initial){const i=si++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return[states[i],v=>{states[i]=typeof v==='function'?v(states[i]):v;}];},
    useRef(initial){return refs[ri++]??=( {current:initial} );},
    useMemo(factory){const i=mi++;return memos[i]??=(factory());},
    useEffect(fn,deps){const i=ei++;if(!effectDeps[i]||deps.some((v,j)=>v!==effectDeps[i][j])){effectDeps[i]=deps;effects.push(fn);}},
  };
  const code=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React,esModuleInterop:true}}).outputText;
  const module={exports:{}};
  const mocks={react,'../../components/projects/PlanningSection':{PlanningSection:'PlanningSection'},
    './reference/Collapsible':{Collapsible:'Collapsible'},
    '../utils/currentBudgetAssessment':load('src/utils/currentBudgetAssessment.ts'),
    '../../services/ReferenceImageService':{prepareReferenceImage:async()=>{throw Error('Image picking is outside this form persistence fixture');}},
    'react-native':{Text:'Text',View:'View',ScrollView:'ScrollView',TextInput:'TextInput',TouchableOpacity:'TouchableOpacity',Image:'Image',ActivityIndicator:'ActivityIndicator',Platform:{OS:'web'},StyleSheet:{create:v=>v}},...dependencies};
  vm.runInThisContext(`(function(exports,module,require){${code}\n})`,{filename})(module.exports,module,n=>{if(n in mocks)return mocks[n];throw new Error(`Unexpected screen dependency ${n}`);});
  Component=module.exports[name];
  return {render(props){si=ri=mi=ei=0;return Component(props);},async effects(){for(const fn of effects.splice(0))fn();await tick();}};
}
function nodes(tree) {const result=[];function walk(n){if(Array.isArray(n)){n.forEach(walk);return;}if(!n||typeof n!=='object')return;result.push(n);walk(n.props?.children);}walk(tree);return result;}
const memory=()=>({values:new Map(),async getItem(k){return this.values.get(k)??null;},async setItem(k,v){this.values.set(k,v);},async removeItem(k){this.values.delete(k);}});
const project={project_id:'proj-test',user_id:'alice',project_name:'Test',stated_budget:5000,stated_skill_level:'beginner',target_completion_date:'2026-12-01',updated_at:'now'};
const review={referenceImage:'',confirmed:true,components:[{id:'skirt',value:{type:'bottom',name:'Skirt',plan:'make'}}]};
test('budget UI sets totals, adds expenses and requires modal confirmation; repeated confirm sends once',async()=>{
  let current={plan:{id:'00000000-0000-0000-0000-000000000001'},version:1,state:engine.buildComponentState(engine.money(500000),{skill:'beginner',deadline:null,owned:[]},[{id:'skirt',label:'Skirt',type:'bottom',owned:false}])};
  let posts=0;
  const controller=new BudgetGuidance(memory(),async(p,method,body)=>{
    if(method!=='POST')return current;
    posts++;
    const state=p.endsWith('set_actual_total')?engine.setActualTotal(current.state,body.slot_id,body.amount):engine.recordSpend(current.state,body.slot_id,body.amount);
    current={...current,version:current.version+1,state};return current;
  },'alice','proj-test');
  const h=screen('src/components/BudgetGuidancePanel.tsx',{
    './index':{Button:'Button',ConfirmationModal:'ConfirmationModal'},'../contexts/ThemeContext':{useTheme:()=>({themeColors:{}})},
    '../services/BudgetGuidanceService':{createBudgetGuidance:()=>controller},'../services/ReferenceExtractionService':{referenceReviews:{load:async()=>review}},
    '../utils/budgetGuidance':{budgetError:e=>e.message,MAX_CARDS:2},'../utils/budgetAdapter':adapter,
  },'BudgetGuidancePanel');
  const props={account:'alice',project,shared:{review,reference:{image:''}}};
  h.render(props);await h.effects();
  async function action(amount,title) {
    let tree=h.render(props),input=nodes(tree).find(n=>n.props?.accessibilityLabel==='Amount for Skirt in pesos');
    input.props.onChangeText(amount);tree=h.render(props);
    const before=posts;nodes(tree).find(n=>n.props?.title===title).props.onPress();assert.equal(posts,before);
    tree=h.render(props);const modal=nodes(tree).find(n=>n.type==='ConfirmationModal');assert.equal(modal.props.visible,true);
    modal.props.onConfirm();modal.props.onConfirm();await tick();assert.equal(posts,before+1);
  }
  await action('500','Set actual spending total');assert.equal(current.state.slots['component:skirt'].spent,50000);
  await action('300','Add expense');assert.equal(current.state.slots['component:skirt'].spent,80000);
  await action('1000.01','Set actual spending total');assert.equal(current.state.slots['component:skirt'].spent,100001);
  const text=JSON.stringify(h.render(props));for(const label of ['Estimated cost:','Confirmed price:','Actual spending:','Remaining budget','Remaining allocation:'])assert.ok(text.includes(label),label);
});
test('new-project form keeps draft ID on failed save and navigates only after linked persistence',async()=>{
  const storage=memory(),briefs=new PlanningBriefRepository(storage),saved=[];let fail=true,navigations=0;
  const h=screen('src/screens/cosplayer/NewBriefScreen.tsx',{
    'expo-image-picker':{},'../../components':{Button:'Button'},'../../components/inputs/DateInput':{DateInput:'DateInput'},
    '../../contexts/UserContext':{useUser:()=>({user:{email:'alice'}})},
    '../../contexts/ProjectsContext':{useProjects:()=>({saveProjectBrief:async(p,input,today)=>{saved.push(p.project_id);if(fail){fail=false;throw new Error('disk full');}return saveConnectedBrief(storage,briefs,'alice',p,input,today);}})},
    '../../theme':{colors:{},typography:{},spacing:{},borderRadius:{}},'../../utils/dateHelpers':{getTodayLocal:()=> '2026-11-09'},
    '../../utils/planningBriefs':{MAX_REFERENCE_BYTES:1048576},'../../utils/projectUpdates':load('src/utils/projectUpdates.ts'),
  },'NewBriefScreen');
  const props={onSaved:()=>navigations++};let tree=h.render(props);
  nodes(tree).find(n=>n.props?.accessibilityLabel==='Budget in Philippine pesos').props.onChangeText('5000');
  nodes(tree).find(n=>n.type==='DateInput').props.onChange('2026-12-01');tree=h.render(props);
  const button=nodes(tree).find(n=>n.type==='Button'&&typeof n.props.onPress==='function');await button.props.onPress();
  assert.equal(navigations,0);assert.match(JSON.stringify(h.render(props)),/disk full/);
  tree=h.render(props);await nodes(tree).find(n=>n.type==='Button'&&typeof n.props.onPress==='function').props.onPress();
  assert.equal(saved[0],saved[1]);assert.equal(navigations,1);const list=await briefs.list('alice');assert.equal(list.length,1);assert.equal(list[0].project_id,saved[0]);
});
test('review wrapper reports failed confirmation and does not navigate',async()=>{
  let navigated=false;
  const h=screen('src/screens/cosplayer/ReferenceReviewProjectScreen.tsx',{
    './ReferenceReviewScreen':{ReferenceReviewScreen:'ReferenceReviewScreen'},'../../components':{Button:'Button'},
    '../../contexts/ProjectsContext':{useProjects:()=>({projects:[{...project,reference_brief_id:'brief-one'}],confirmProjectReview:async()=>{throw new Error('Confirm components first');}})},
    '../../theme':{colors:{},typography:{},spacing:{}},
  },'ReferenceReviewProjectScreen');
  const props={projectId:project.project_id,onSaved:()=>navigated=true};const tree=h.render(props);
  await nodes(tree).find(n=>n.props?.title==='Save to my project').props.onPress();
  assert.equal(navigated,false);assert.match(JSON.stringify(h.render(props)),/Confirm components first/);
});
function briefingScreen(storage, briefs, projects, onSaved) {
  return screen('src/screens/cosplayer/PlanningBriefScreen.tsx', {
    'expo-image-picker':{},'../../components':{Button:'Button'},'../../components/PhotoOutfitCard':{PhotoOutfitCard:'PhotoOutfitCard'},
    '../../components/inputs/DateInput':{DateInput:'DateInput'},'../../contexts/UserContext':{useUser:()=>({user:{email:'alice'}})},
    '../../contexts/ThemeContext':{useTheme:()=>({themeColors:{}})},'../../services/PlanningBriefService':{planningBriefs:briefs},
    '../../contexts/ProjectsContext':{useProjects:()=>({projects,isLoaded:true,storageError:null,saveProjectBrief:(p,i,t)=>saveConnectedBrief(storage,briefs,'alice',p,i,t)})},
    '../../utils/projectUpdates':load('src/utils/projectUpdates.ts'),'../../utils/planningBriefs':load('src/utils/planningBriefs.ts'),
    '../../utils/dateHelpers':{getTodayLocal:()=> '2026-11-09'},'../../theme':{borderRadius:{},spacing:{},typography:{}},
  },'PlanningBriefScreen');
}
test('standalone briefing never captures an unrelated project with an undefined brief ID',async()=>{
  const storage=memory(),briefs=new PlanningBriefRepository(storage);
  const old={...project,project_id:'unrelated'};
  await storage.setItem('@forgemind:projects:v1:alice',JSON.stringify({version:1,projects:[old],tasks:[],budgetItems:[],milestones:[]}));
  let savedIds;
  const h=briefingScreen(storage,briefs,[old]);const props={onSaved:(briefId,projectId)=>savedIds={briefId,projectId}};
  h.render(props);await h.effects();let tree=h.render(props);
  const field=label=>nodes(tree).find(n=>n.props?.accessibilityLabel===label);
  assert.equal(field('Character and outfit name').props.value,'');
  field('Character and outfit name').props.onChangeText('New costume');field('Budget in Philippine pesos').props.onChangeText('5000.01');
  field('Available tools').props.onChangeText('Scissors\nSewing machine');field('Available resources').props.onChangeText('Cotton fabric');
  nodes(tree).find(n=>n.type==='DateInput').props.onChange('2026-12-01');
  tree=h.render(props);await nodes(tree).find(n=>n.props?.title==='Save project brief').props.onPress();
  assert.ok(savedIds);assert.notEqual(savedIds.projectId,'unrelated');assert.notEqual(savedIds.briefId,savedIds.projectId);
  const snapshot=JSON.parse(await storage.getItem('@forgemind:projects:v1:alice'));assert.deepEqual(snapshot.projects.find(p=>p.project_id==='unrelated'),old);
  assert.deepEqual((await briefs.list('alice'))[0].available_tools,['Scissors','Sewing machine']);
});
test('editing a linked briefing preserves identity and project details, and missing brief exposes retry',async()=>{
  const storage=memory(),briefs=new PlanningBriefRepository(storage);
  const first=await saveConnectedBrief(storage,briefs,'alice',project,{character_name:'Costume',reference_image:'',reference_mode:'manual',skill_level:'beginner',budget:5000,target_date:'2026-12-01'},'2026-11-09');
  let saved;
  const h=briefingScreen(storage,briefs,[first]);const props={briefId:first.reference_brief_id,projectId:first.project_id,onSaved:(b,p)=>saved=[b,p]};
  h.render(props);await h.effects();let tree=h.render(props);
  nodes(tree).find(n=>n.props?.accessibilityLabel==='Budget in Philippine pesos').props.onChangeText('6000.02');
  tree=h.render(props);await nodes(tree).find(n=>n.props?.title==='Save project brief').props.onPress();
  assert.deepEqual(saved,[first.reference_brief_id,first.project_id]);assert.equal((await briefs.list('alice')).length,1);
  assert.equal(JSON.parse(await storage.getItem('@forgemind:projects:v1:alice')).projects[0].character_id,project.character_id);
  const missing=briefingScreen(storage,briefs,[first]);const bad={...props,briefId:'missing'};missing.render(bad);await missing.effects();
  tree=missing.render(bad);assert.match(JSON.stringify(tree),/could not be found/);assert.ok(nodes(tree).some(n=>n.props?.title==='Retry loading brief'));
});
