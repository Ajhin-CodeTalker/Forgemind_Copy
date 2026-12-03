import type { SharedProjectContext } from './sharedProjectContext';
import type { Project, Task } from '../types/projects';
import type { ReferenceReview } from '../types/referenceExtraction';
import type { ProjectChangeProposal } from './projectChangeProposals';
import { taskRevision } from './taskRevision';
import { dateDay } from './componentPlanning';

export interface DynamicTask { key: string; piece: string; title: string; phase: string; hours: number | null; dependencies: string[]; materials: string[]; tools: string[] }
export interface DynamicAdvice { approaches: { piece: string; approach: 'OWN' | 'MAKE' | 'BUY' | 'ALTER' | 'COMMISSION'; reason: string }[]; tasks: DynamicTask[] }
export function componentPlanningSignature(context:SharedProjectContext,id:string) {
  const piece=context.confirmed_components.find(c=>c.id===id);
  const category=piece?.value.type==='shoes'?'footwear':piece?.value.type;
  return JSON.stringify([piece?.value,context.project.stated_skill_level,context.project.target_completion_date,context.project.stated_budget,
    context.tools,context.resources,context.budget.plan?.state.budget_total,context.budget.plan?.state.slots[`component:${id}`],
    piece?.resourceReviews,context.resource_matches?.find(m=>m.component_id===id),
    context.inventory.filter(i=>i.auto_categorized_type===category||piece?.resourceReviews?.some(r=>r.item_id===i.attire_id)).map(i=>[i.attire_id,i.version,i.availability_status,i.committed_to_project_id,i.reserved_trade_id,i.condition_rating,i.auto_categorized_color])]);
}
export function buildAdviceInput(context: SharedProjectContext, affected: string[]) {
  const selected = context.confirmed_components.filter(c => affected.includes(c.id));
  if (!selected.length || selected.length > 32) throw Error('Select up to 32 confirmed pieces.');
  return { skill: context.project.stated_skill_level, deadline: context.project.target_completion_date ?? null,
    budget_centavos: context.budget.plan?.state.budget_total ?? (context.project.stated_budget == null ? null : Math.round(context.project.stated_budget * 100)),
    tools: context.tools, resources: context.resources,
    inventory: context.inventory.filter(item=>!item.reserved_trade_id&&(item.availability_status==='free'||item.committed_to_project_id===context.project.project_id)&&([...selected.map(c=>c.value.type==='shoes'?'footwear':c.value.type),'fabric','material'].includes(item.auto_categorized_type))).slice(0,64).map(item=>({category:item.auto_categorized_type,color:item.auto_categorized_color||'unknown',condition:Number.isFinite(item.condition_rating)?item.condition_rating:null})),
    pieces: selected.map((c, i) => {const budget=context.budget.plan?.state.slots[`component:${c.id}`];return { key:`p${i}`, name:c.value.name, category:c.value.type, approach:c.value.plan, material:c.value.material, owned:c.value.plan === 'own',
      description:(c.value.notes.slice(0,1100)+'\nResource review (user observations, not independently verified): '+JSON.stringify((()=>{const r=context.resource_matches?.find(x=>x.component_id===c.id);return {status:r?.ownership??'unknown',quantity_sufficient:r?.quantity_sufficient??null,material_reviewed:r?.fit_confirmed??false,required_thickness_mm:c.value.resourceRequirements?.thickness_mm??null};})())).slice(0,1600), construction_suggestions:c.costumeAI?.construction_methods.slice(0,20).map(x=>x.slice(0,300))??[], suggested_tools:c.costumeAI?.required_tools.slice(0,20).map(x=>x.slice(0,300))??[],
      ceiling_centavos:budget?.cap??null,actual_centavos:budget?.spent??null,confirmed_centavos:budget?.planned??null };}) };
}
export function validateTaskGraph(tasks: Task[]) {
  const ids = new Set(tasks.map(t => t.task_id)); if (ids.size !== tasks.length) throw Error('Duplicate task IDs.');
  const active = new Set<string>(), seen = new Set<string>();
  function visit(id: string) {
    if (!ids.has(id)) throw Error('Missing task dependency.');
    if (active.has(id)) throw Error('Circular task dependencies.');
    if (seen.has(id)) return; active.add(id);
    tasks.find(t => t.task_id === id)!.dependencies?.forEach(visit); active.delete(id); seen.add(id);
  }
  tasks.forEach(t => visit(t.task_id));
}
export function moveTaskEarlier(tasks:Task[],taskId:string,projectId:string,now:string):Task[] {
  const ordered=tasks.filter(t=>t.project_id===projectId&&!t.superseded_at).sort((a,b)=>a.task_order-b.task_order);
  const index=ordered.findIndex(t=>t.task_id===taskId);if(index<=0)return tasks;
  [ordered[index-1],ordered[index]]=[ordered[index],ordered[index-1]];
  const position=new Map(ordered.map((t,i)=>[t.task_id,i+1]));
  const result=tasks.map(t=>{const order=position.get(t.task_id);return order!==undefined&&order!==t.task_order?{...t,task_order:order,user_edited:true,updated_at:now,history:[...(t.history??[]),{at:now,status:t.status,reason:'User reordered task'}]}:t;});
  for(const task of result.filter(t=>t.project_id===projectId&&!t.superseded_at))for(const id of task.dependencies??[]){const dep=result.find(t=>t.task_id===id);if(dep&&dep.status!=='completed'&&!dep.superseded_at&&dep.task_order>=task.task_order)throw Error('Keep unfinished prerequisite tasks before dependent tasks.');}
  return result;
}
export function deleteTask(tasks:Task[],taskId:string,projectId:string,now:string):Task[] {
  const task=tasks.find(t=>t.task_id===taskId&&t.project_id===projectId);
  if(!task||task.locked||task.superseded_at)throw Error('Unlock an active task before deleting it.');
  if(tasks.some(t=>t.project_id===projectId&&!t.superseded_at&&(t.dependencies??[]).includes(taskId)))throw Error('Remove this task from its dependents before deleting it.');
  return tasks.map(t=>t.task_id===taskId?{...t,status:'skipped' as const,user_edited:true,superseded_at:now,superseded_reason:'Deleted by user',updated_at:now,history:[...(t.history??[]),{at:now,status:t.status,reason:'User deleted task; history retained'}]}:t);
}
/** Proposed schedule only. Never assume user availability. Hours are provider estimates. */
export function scheduleTasks(tasks: Task[], start: string, deadline: string | null, weeklyHours: number | null, bufferDays=0) {
  if(!Number.isSafeInteger(bufferDays)||bufferDays<0||bufferDays>365)throw Error('Buffer must be 0 to 365 whole days.');
  const requestedDeadline=deadline;
  if(deadline)deadline=new Date(dateDay(deadline)-bufferDays*86400000).toISOString().slice(0,10);
  validateTaskGraph(tasks);
  dateDay(start); if (deadline !== null) dateDay(deadline);
  if (tasks.some(t => t.estimated_time_hours != null && (!Number.isFinite(t.estimated_time_hours) || t.estimated_time_hours <= 0))) throw Error('Task durations must be positive finite hours or unknown.');
  if (weeklyHours !== null && (!Number.isFinite(weeklyHours) || weeklyHours <= 0 || weeklyHours > 168)) throw Error('Enter weekly availability from above zero to 168 hours.');
  const end = new Map<string, number>();
  const calculate = (id: string): number => {
    if (end.has(id)) return end.get(id)!;
    const task = tasks.find(t => t.task_id === id)!;
    const previous = (task.dependencies ?? []).map(calculate);
    const value = task.status === 'completed' || task.status === 'skipped' || task.superseded_at ? 0 : task.estimated_time_hours == null || previous.some(x => !Number.isFinite(x)) ? NaN : Math.max(0, ...previous) + task.estimated_time_hours;
    end.set(id, value); return value;
  };
  tasks.forEach(t => calculate(t.task_id));
  const remaining = tasks.filter(t => !t.superseded_at && t.status !== 'completed' && t.status !== 'skipped');
  const effort = remaining.every(t => t.estimated_time_hours != null) ? remaining.reduce((sum,t) => sum + t.estimated_time_hours!,0) : null;
  const criticalHours = [...end.values()].every(Number.isFinite) ? Math.max(0,...end.values()) : null;
  // Single person's workload is conservatively serialized; dependency critical path also reported.
  const days = weeklyHours && effort !== null ? Math.ceil(effort / weeklyHours * 7) : null;
  const finish = days === null ? null : new Date(Date.parse(start) + days * 86400000).toISOString().slice(0,10);
  const ordered:Task[] = [], visited = new Set<string>();
  const order = (task:Task) => { if(visited.has(task.task_id))return;visited.add(task.task_id);task.dependencies?.forEach(id=>order(tasks.find(t=>t.task_id===id)!));ordered.push(task); };
  tasks.forEach(order); let elapsed:number|null = 0;
  // Keep the forward feasibility estimate, but place the actual proposal backward
  // from the requested deadline. An impossible start remains visible, never clamped.
  const scheduleStart = deadline && days !== null ? dateDay(deadline) - days * 86400000 : dateDay(start);
  const task_dates:Record<string,string|null> = {};
  for(const task of ordered) {
    if(task.status==='completed'||task.status==='skipped'||task.superseded_at)continue;
    elapsed = elapsed===null||task.estimated_time_hours==null?null:elapsed+task.estimated_time_hours;
    task_dates[task.task_id] = weeklyHours&&elapsed!==null?new Date(scheduleStart+Math.ceil(elapsed/weeklyHours*7)*86400000).toISOString().slice(0,10):null;
  }
  return { effort_hours:effort, critical_path_hours:criticalHours, finish, task_dates,buffer_days:bufferDays,work_deadline:deadline,requested_deadline:requestedDeadline,
    required_start: days === null ? null : new Date(scheduleStart).toISOString().slice(0,10),
    deadline_conflict:finish && deadline ? finish > deadline : null,
    note:weeklyHours === null ? 'Schedule unknown: enter actual weekly availability.' : 'Work estimate only; procurement and delivery lead times require confirmation.' };
}
export function proposeDynamicTasks(context: SharedProjectContext, advice: DynamicAdvice, affected: string[], now: string, weeklyHours: number | null, source: 'provider'|'rules' = 'provider'): ProjectChangeProposal {
  if (!context.review?.confirmed) throw Error('Confirm the component review first.');
  const pieces = context.confirmed_components.filter(c => affected.includes(c.id));
  const mapping = new Map(pieces.map((c,i) => [`p${i}`, c.id]));
  if (!pieces.length || !Array.isArray(advice.tasks) || !advice.tasks.length || advice.tasks.length > (source==='rules'?512:128)) throw Error('No valid generated plan.');
  const keySet = new Set<string>(), titles = new Set<string>();
  const prefix = `${source==='rules'?'rules':'ai'}:${context.project.project_id}:`;
  const idFor = (t: DynamicTask) => {
    const base=`${prefix}${mapping.get(t.piece)}:${t.key}`;let id=base,revision=0;
    let previous=context.planning.tasks.find(task=>task.task_id===id);
    // Keep superseded history immutable. Reuse an active revision, while explicit
    // user deletions/locks/completions continue to protect their existing IDs.
    while(previous?.superseded_at&&!previous.user_edited&&!previous.locked&&previous.status!=='completed'){
      id=`${base}:r${++revision}`;previous=context.planning.tasks.find(task=>task.task_id===id);
    }
    return id;
  };
  let order = Math.max(0,...context.planning.tasks.map(t => t.task_order));
  const generated = advice.tasks.map(t => {
    if (!t || !mapping.has(t.piece) || !/^[a-zA-Z0-9_-]{1,80}$/.test(t.key) || keySet.has(t.key) || typeof t.title !== 'string' || !t.title.trim() || t.title.length > 500 || typeof t.phase !== 'string' || t.phase.length > 100 || !Array.isArray(t.dependencies) || !Array.isArray(t.materials) || !Array.isArray(t.tools) || [...t.materials,...t.tools].some(x => typeof x !== 'string' || x.length > 300) || !(t.hours === null || Number.isFinite(t.hours) && t.hours > 0 && t.hours <= 1000)) throw Error('Unreadable generated task.');
    const signature = `${t.piece}:${t.title.trim().toLowerCase()}`; if(titles.has(signature)) throw Error('Duplicate generated tasks.'); titles.add(signature); keySet.add(t.key);
    const id = idFor(t), previous = context.planning.tasks.find(x => x.task_id === id);
    if (previous && !previous.generated) throw Error('Generated task collides with manual work. Request a fresh plan.');
    if (previous && (previous.user_edited || previous.locked || previous.status === 'completed')) return previous;
    return { task_id:id,project_id:context.project.project_id,component_id:mapping.get(t.piece)!,generated:true,planning_source:source,planning_signature:componentPlanningSignature(context,mapping.get(t.piece)!),
      phase:t.phase,task_description:t.title,task_order:previous?.task_order ?? ++order,status:'pending' as const,
      estimated_time_hours:t.hours,required_materials:t.materials,required_tools:t.tools,
      dependencies:t.dependencies.map(key => { const dep = advice.tasks.find(d => d.key === key); if (!dep) throw Error('Invalid dependency.'); return idFor(dep); }),
      due_date:null,priority:'normal' as const,created_at:previous?.created_at ?? now,updated_at:now,
      history:previous ? [...(previous.history ?? []),{at:now,status:previous.status,reason:'Approved dynamic re-plan'}] : [] } satisfies Task;
  });
  const obsolete = context.planning.tasks.filter(t => t.generated && !t.user_edited && !t.locked && t.component_id && affected.includes(t.component_id) && t.status !== 'completed' && !t.superseded_at && !generated.some(g => g.task_id === t.task_id));
  const proposed = [...context.planning.tasks.filter(t => !generated.some(g => g.task_id === t.task_id) && !obsolete.includes(t)), ...generated,
    ...obsolete.map(t => ({ ...t,status:'skipped' as const,superseded_at:now,superseded_reason:'Approved dynamic re-plan',updated_at:now,history:[...(t.history ?? []),{at:now,status:t.status,reason:'Superseded by reviewed plan'}] }))];
  validateTaskGraph(proposed);
  const schedule = scheduleTasks(proposed, now.slice(0,10), context.project.target_completion_date ?? null, weeklyHours);
  for(const task of generated) if(!task.user_edited&&!task.locked&&task.status!=='completed') task.due_date=schedule.task_dates[task.task_id]??null;
  let nextOrder=Math.max(0,...context.planning.tasks.map(t=>t.task_order));
  for(const id of Object.keys(schedule.task_dates)) { const task=generated.find(t=>t.task_id===id);if(task&&!task.user_edited&&!task.locked&&task.status!=='completed')task.task_order=++nextOrder; }
  return { id:`dynamic-${Date.now()}-${Math.random().toString(36).slice(2)}`,project_id:context.project.project_id,owner_account:context.project.user_id,
    component_ids:affected,base_revision:taskRevision(context.project,context.review,context.planning.tasks),status:'pending',requires_confirmation:true,
    reason:`Dynamic component plan. ${schedule.note}${schedule.deadline_conflict ? ' Estimated work exceeds the deadline.' : ''} Cost, shipping and labor changes are unknown until priced; budget ledger unchanged.`,
    created_at:now,affected_budget_entries:[],source,context_revision:context.revision,
    changes:proposed.filter(t => JSON.stringify(t) !== JSON.stringify(context.planning.tasks.find(x => x.task_id === t.task_id))).map(t => ({task_id:t.task_id,previous:context.planning.tasks.find(x => x.task_id === t.task_id) ?? null,proposed:t})) };
}
export function applyDynamicProposal(proposal: ProjectChangeProposal, project: Project, review: ReferenceReview | null, tasks: Task[]) {
  if (!review?.confirmed || !proposal.component_ids.length || new Set(proposal.changes.map(c => c.task_id)).size !== proposal.changes.length) throw Error('Invalid proposal.');
  for (const change of proposal.changes) {
    const old = tasks.find(t => t.task_id === change.task_id), next = change.proposed;
    if (JSON.stringify(old ?? null) !== JSON.stringify(change.previous) || old && (old.project_id!==project.project_id || !old.generated || old.user_edited || old.locked || old.status === 'completed' || old.superseded_at) || next.task_id !== change.task_id || next.project_id !== project.project_id || !next.generated || !next.component_id || !proposal.component_ids.includes(next.component_id) || !['pending','skipped'].includes(next.status) || typeof next.task_description !== 'string' || !next.task_description.trim()) throw Error('Proposal attempts to replace preserved work.');
    if(old&&(next.created_at!==old.created_at||JSON.stringify((next.history??[]).slice(0,(old.history??[]).length))!==JSON.stringify(old.history??[])))throw Error('Task history cannot be rewritten.');
  }
  const next = tasks.map(t => proposal.changes.find(c => c.task_id === t.task_id)?.proposed ?? t);
  next.push(...proposal.changes.filter(c => !tasks.some(t => t.task_id === c.task_id)).map(c => c.proposed));
  validateTaskGraph(next.filter(t => t.project_id === project.project_id)); return next;
}
