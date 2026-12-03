import type {SharedProjectContext} from './sharedProjectContext';
import {toCentavos} from './budgetAdapter';
/** A confirmed, image-free document for the normalized PostgreSQL project store. */
export function connectedContextInput(context:SharedProjectContext){
 if(!context.briefing||!context.review?.confirmed||!context.confirmed_components.length)throw Error('Confirm your brief and components before synchronization.');
 const p=context.project,b=context.briefing;
 return {decisions:(p.change_history??[]).map(d=>({proposal_id:d.proposal_id,status:d.status,reason:d.reason,at:d.at})),project:{alias:p.project_id,name:p.project_name,skill:p.stated_skill_level,budget_centavos:p.stated_budget==null?null:toCentavos(p.stated_budget),start:p.start_date,deadline:p.target_completion_date??null},
  brief:{alias:b.brief_id,character_name:b.character_name,tools:context.tools,resources:context.resources,preferences:context.preferences,character:{name:context.selected_character?.name??b.character_name,source:context.selected_character?.source??'brief'}},
  components:[...context.confirmed_components,...context.review.deletedComponents].map(c=>({alias:c.id,value:c.value,removed:!context.confirmed_components.some(p=>p.id===c.id),resource_reviews:c.resourceReviews??[],corrections:c.userCorrections.map(h=>({at:h.at,previous:h.previous,proposed:h.value}))})),
  tasks:context.planning.tasks.map(t=>({alias:t.task_id,title:t.task_description,order:t.task_order,status:t.status,component:t.component_id??null,generated:!!t.generated,materials:t.required_materials??[],tools:t.required_tools??[],hours:t.estimated_time_hours??null,due:t.due_date??null,history:t.history??[],dependencies:t.dependencies??[],
   metadata:{phase:t.phase??null,priority:t.priority??null,user_edited:!!t.user_edited,locked:!!t.locked,planning_source:t.planning_source??null,planning_signature:t.planning_signature??null,superseded_at:t.superseded_at??null,superseded_reason:t.superseded_reason??null}}))};
}
