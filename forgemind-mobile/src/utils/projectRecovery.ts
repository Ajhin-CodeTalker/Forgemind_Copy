import type {Project,Task} from '../types/projects';
import type {ReferenceReview} from '../types/referenceExtraction';
import {validateReview} from './referenceReviews';
import {validateTaskGraph} from './dynamicPlanning';

/** Reconstruct only confirmed server data; private reference images are device-local. */
export function recoveredProject(record:any,account:string,owner:string) {
 if(record?.context?.project?.user_id!==owner||!record.project_id||!Number.isSafeInteger(record.revision))throw Error('Recovery ownership could not be verified.');
 const input=record.history?.at(-1)?.confirmed_context;
 if(!input?.project?.alias||!input.brief?.alias||!Array.isArray(input.components)||!Array.isArray(input.tasks))throw Error('Confirmed recovery data is unavailable.');
 const p=input.project,b=input.brief,now=new Date().toISOString();
 const project:Project={project_id:p.alias,backend_project_id:record.project_id,user_id:account,project_name:p.name,character_id:'',variant_id:'',
  stated_budget:p.budget_centavos===null?null:p.budget_centavos/100,stated_skill_level:p.skill,start_date:p.start,target_completion_date:p.deadline,
  status:record.context.project.status??'planning',linked_event_id:record.context.project.linked_event_id??null,opted_in_readiness_sharing:record.context.project.opted_in_readiness_sharing===true,created_at:record.context.project.created_at??now,updated_at:record.context.project.updated_at??now,
  reference_brief_id:b.alias,brief_status:'look_confirmed',reference_image:'',
  ...(b.character?.name?{custom_character_id:`recovered:${p.alias}`,custom_character_name:b.character.name,custom_character_series:''}:{}),
  change_history:(input.decisions??[]).map((d:any)=>({...d,component_ids:[],task_ids:[]}))};
 const components=input.components.map((c:any)=>({id:c.alias,value:c.value,source:'user' as const,originalAI:null,
  resourceReviews:c.value.resourceReviews??c.resource_reviews??[],userCorrections:c.corrections.map((h:any)=>({at:h.at,previous:h.previous,value:h.proposed}))}));
 const review:ReferenceReview={version:1,briefId:b.alias,referenceImage:'',confirmed:true,result:null,
  components:components.filter((_:any,i:number)=>!input.components[i].removed),deletedComponents:components.filter((_:any,i:number)=>input.components[i].removed)};
 validateReview(review,b.alias);
 const tasks:Task[]=input.tasks.map((t:any)=>({task_id:t.alias,project_id:p.alias,task_description:t.title,task_order:t.order,status:t.status,
  component_id:t.component??undefined,generated:t.generated,estimated_time_hours:t.hours,due_date:t.due,required_materials:t.materials,required_tools:t.tools,
  history:t.history,dependencies:t.dependencies,...Object.fromEntries(['phase','priority','user_edited','locked','planning_source','planning_signature','superseded_at','superseded_reason'].map(k=>[k,t.metadata?.[k]??undefined])),created_at:now,updated_at:now}));
 validateTaskGraph(tasks);
 const referenceKey=`@forgemind:planning-briefs:v1:${account.toLowerCase()}:image:${b.alias}:recovered`;
 const brief={brief_id:b.alias,character_name:b.character_name,available_tools:b.tools,available_resources:b.resources,preferences:b.preferences,
  skill_level:p.skill,budget:p.budget_centavos===null?0:p.budget_centavos/100,target_date:p.deadline??p.start,reference_mode:'manual',reference_key:referenceKey,
  status:'look_confirmed',project_id:p.alias,created_at:now,updated_at:now};
 return {project,tasks,review,brief,referenceKey,budgetId:record.budget?.id??null,revision:record.revision};
}
