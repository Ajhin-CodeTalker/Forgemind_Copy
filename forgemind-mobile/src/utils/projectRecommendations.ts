import type { SharedProjectContext } from './sharedProjectContext';
import { proposeDynamicTasks, type DynamicAdvice, type DynamicTask } from './dynamicPlanning';
import { rankCharacters } from './characterRecommendations';
import { variantSpecifications } from '../data/variantSpecifications';

/** Local fallback and automatic initial draft. No external processing or record writes. */
export function prepareProjectRecommendations(context: SharedProjectContext, now: string, affectedIds?:string[], weeklyHours:number|null=null) {
  if (!context.briefing || !context.review?.confirmed || !context.confirmed_components.length || !context.inventory_loaded) return null;
  const advice: DynamicAdvice={approaches:[],tasks:[]};
  for (const [index,piece] of context.confirmed_components.entries()) {
    if(affectedIds&&!affectedIds.includes(piece.id))continue;
    const key=`p${advice.approaches.length}`, plan=piece.value.plan, name=piece.value.name;
    const resource=context.resource_matches.find(m=>m.component_id===piece.id);
    advice.approaches.push({piece:key,approach:plan.toUpperCase() as DynamicAdvice['approaches'][number]['approach'],
      reason:`Your confirmed ${plan.toUpperCase()} choice. ${plan==='own'?'Verify fit and readiness; no repeat purchase.':`Skill: ${context.project.stated_skill_level}; available tools: ${context.tools.join(', ')||'unknown'}; resource match: ${resource?.ownership??'unknown'}. Confirm costs and lead times before work.`}`});
    let previous:string|undefined;
    const add=(suffix:string,title:string,phase:string)=>{
      const task:DynamicTask={key:`${piece.id.slice(0,50).replace(/[^a-zA-Z0-9_-]/g,'_')}-${suffix}`,piece:key,title,phase,hours:null,dependencies:previous?[previous]:[],
        materials:piece.value.material?[piece.value.material]:[],tools:[]};
      advice.tasks.push(task);previous=task.key;
    };
    if(plan==='own') add('inspect',`Inspect ${name}: fit, condition, completeness and repair needs`,'readiness');
    if(plan==='buy') {add('compare',`Compare ${name} options, measurements, total price and delivery before the deadline`,'sourcing');add('obtain',`Obtain the user-selected ${name} and inspect it on arrival`,'materials');}
    if(plan==='commission') {add('brief',`Prepare ${name} maker brief and confirm measurements, quote and delivery`,'research');add('approve',`Review ${name} maker proposal and approve the agreed work`,'design');add('receive',`Receive and inspect the commissioned ${name}`,'materials');}
    if(plan==='make'||plan==='alter') {
      add('research',`Review ${name} reference, construction method and required tools`,'research');
      add('materials',`Prepare ${name} materials${piece.value.material?`: ${piece.value.material}`:''}; check catalog handling notes and quantities`,'materials');
      add('design',`${plan==='alter'?'Mark alterations and check existing seams for':'Design patterns or construction layout for'} ${name}`,'design');
      add('mockup',`Test ${name} ${piece.value.type==='wig'?'styling on a hidden strand':piece.value.type==='shoes'?'decoration without changing the walking sole':'fit and technique on a mock-up or sample'}`,'mock-up');
      add('build',`${plan==='alter'?'Alter':'Construct'} ${name}${piece.value.type==='accessory'?' and check attachment security':''}`,'construction');
      add('finish',`Finish ${name} and inspect edges, closures and durability`,'finishing');
    }
    add('test',`Test-wear ${name}: comfort, mobility and attachment security`,'testing');
    if(context.project.target_completion_date)add('buffer',`Reserve time for ${name} corrections before ${context.project.target_completion_date}`,'buffer');
    add('pack',`Pack ${name} and its required care or repair items`,'packing');
  }
  const ids=context.confirmed_components.filter(c=>!affectedIds||affectedIds.includes(c.id)).map(c=>c.id);
  if(!ids.length)return null;
  const proposal=()=>proposeDynamicTasks(context,advice,ids,now,weeklyHours,'rules');
  // An unrelated manual task must not hide the initial plan for unplanned pieces.
  // A rejected proposal is an explicit decision; do not keep offering it automatically.
  const covered = new Set(context.planning.tasks.filter(task=>!task.superseded_at&&task.component_id).map(task=>task.component_id));
  const decided = new Set((context.project.change_history??[]).flatMap(change=>change.component_ids));
  const initialIds = ids.filter(id=>!covered.has(id)&&!decided.has(id));
  const initialKeys = new Map(initialIds.map((id,index)=>[`p${ids.indexOf(id)}`,`p${index}`]));
  const initialAdvice: DynamicAdvice = {
    approaches: advice.approaches.filter(a=>initialKeys.has(a.piece)).map(a=>({...a,piece:initialKeys.get(a.piece)!})),
    tasks: advice.tasks.filter(t=>initialKeys.has(t.piece)).map(t=>({...t,piece:initialKeys.get(t.piece)!})),
  };
  const initialPlan = affectedIds || !initialIds.length ? null : proposeDynamicTasks(context,initialAdvice,initialIds,now,weeklyHours,'rules');
  return { method:'deterministic_context_rules' as const, approaches:advice.approaches,
    character:context.selected_character||context.description?{mode:'known_target_preserved' as const,rankings:[]}: {mode:'suggestions' as const,rankings:rankCharacters(context,variantSpecifications)},
    resources:context.resource_matches,
    replan:affectedIds?proposal():null,
    initial_plan:initialPlan };
}
