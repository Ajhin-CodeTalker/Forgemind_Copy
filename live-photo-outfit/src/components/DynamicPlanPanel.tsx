import React, { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { getAiProvider, type AiProvider } from '../services/AiProviderService';
import { CONSENT_TEXT } from '../constants/consentText';
import { useTheme } from '../contexts/ThemeContext';
import { useProjects } from '../contexts/ProjectsContext';
import { useUser } from '../contexts/UserContext';
import { Button, ConfirmationModal } from './index';
import { Collapsible } from './reference/Collapsible';
import { ProposalHistoryPanel } from './ProposalHistoryPanel';
import { buildAdviceInput, componentPlanningSignature, proposeDynamicTasks, scheduleTasks, type DynamicAdvice } from '../utils/dynamicPlanning';
import type { SharedProjectContext } from '../utils/sharedProjectContext';
import { proposeTaskChange, type ProjectChangeProposal } from '../utils/projectChangeProposals';
import { planningRequest } from '../services/BudgetGuidanceService';
import { referenceReviews } from '../services/ReferenceExtractionService';
import { correctComponent } from '../utils/referenceReviews';
import type { ComponentValue } from '../types/referenceExtraction';
import { MAX_CARDS } from '../utils/budgetGuidance';

export function DynamicPlanPanel({ context, reload }: { context: SharedProjectContext; reload: () => void }) {
  const { themeColors:c } = useTheme(), projects = useProjects(), { user } = useUser();
  const [selected,setSelected] = useState<string[]>([]), [hours,setHours] = useState(''), [error,setError] = useState(''), [message,setMessage] = useState('');
  const [consent,setConsent] = useState(false), [busy,setBusy] = useState(false), [all,setAll] = useState(false);
  const [advice,setAdvice] = useState<{ value:DynamicAdvice; revision:string; ids:string[] } | null>(null);
  const [proposal,setProposal] = useState<ProjectChangeProposal | null>(null);
  const [edits,setEdits] = useState<Record<string,string>>({}), [newTask,setNewTask] = useState('');
  const [dependencyEdits,setDependencyEdits] = useState<Record<string,string>>({});
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [rejectTask, setRejectTask] = useState<string | null>(null);
  const [provider, setProvider] = useState<AiProvider>('unknown');
  const planningConsent = provider === 'unknown' ? null : CONSENT_TEXT.planning(provider);
  useEffect(() => {
    let active = true;
    void getAiProvider().then(value => { if (active) setProvider(value); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (consent ? provider === 'unknown' : false) {
      setConsent(false); setError('AI is not available right now. You can add tasks yourself or use Prepare local task proposal.');
    }
  }, [consent, provider]);
  const affected = [...new Set(context.planning.tasks.filter(t=>t.planning_source==='provider'&&t.component_id&&!t.superseded_at&&t.status!=='completed'&&!t.user_edited&&t.planning_signature!==componentPlanningSignature(context,t.component_id)).map(t=>t.component_id!))];
  const ids = selected.length ? selected : affected.length ? affected : context.confirmed_components.map(c => c.id);
  const tasks = context.planning.tasks.filter(t => !t.superseded_at).sort((a,b)=>a.task_order-b.task_order);
  const schedule = scheduleTasks(tasks, new Date().toISOString().slice(0,10), context.project.target_completion_date ?? null, hours.trim() ? Number(hours) : null);
  const run = async (fn: () => Promise<void>) => { if(busy)return; setBusy(true); setError(''); try { await fn(); } catch(e) { setError((e as Error).message); } finally { setBusy(false); } };
  const changeApproach = async (id:string, plan:ComponentValue['plan']) => {
    if (!context.review) return;
    await run(async () => { const current = await referenceReviews.load(context.project.user_id,context.review!.briefId);
      if(JSON.stringify(current)!==JSON.stringify(context.review)) throw Error('Components changed. Reload before editing.');
      await referenceReviews.save(context.project.user_id,{...current!,components:current!.components.map(c=>c.id===id?correctComponent(c,{...c.value,plan}):c)});
      setAdvice(null); setProposal(null); setMessage('Your approach was saved. Generate and review tasks for this component; saved budgets and tasks are unchanged.'); setSelected([id]); reload(); });
  };
  return <View style={{gap:12}}>
    <Text style={{color:c.text,fontSize:22,fontWeight:'700'}}>Build your plan</Text>
    <Text style={{color:c.textSecondary}}>Choose affected pieces. {planningConsent?.providerName ?? 'The AI service'} proposes component-specific tasks; completed, manually created, edited and unrelated tasks are preserved. Budget changes require separate approval.</Text>
    {affected.length?<Text style={{color:c.text}}>Needs review: {affected.map(id=>context.confirmed_components.find(c=>c.id===id)?.value.name??id).join(', ')}. Component, budget, inventory or deadline inputs changed since the accepted plan.</Text>:null}
    {!context.confirmed_components.length ? <Text style={{color:c.text}}>Confirm costume pieces before generating a plan.</Text> : null}
    {context.confirmed_components.map(component=><Collapsible key={component.id} title={`${component.value.name} · ${component.value.plan.toUpperCase()}`}>
      <Button sentenceCase title={selected.includes(component.id)?'Selected for re-planning':'Select for re-planning'} variant="secondary" onPress={()=>setSelected(prev=>prev.includes(component.id)?prev.filter(id=>id!==component.id):[...prev,component.id])} />
      <Text style={{color:c.textSecondary}}>Material: {component.value.material||'unknown'} · Tools: {context.tools.join(', ')||'unknown'} · Cost, shipping and labor: require verified prices</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{(['own','make','buy','alter','commission'] as const).map(plan=><Button key={plan} sentenceCase title={plan.toUpperCase()} variant={component.value.plan===plan?'primary':'tertiary'} disabled={busy} onPress={()=>{void changeApproach(component.id,plan);}} />)}</View>
    </Collapsible>)}
    <TextInput accessibilityLabel="Available hours per week" value={hours} onChangeText={value=> { if(!value||/^\d{0,3}(\.\d{0,2})?$/.test(value)&&Number(value)>0&&Number(value)<=168)setHours(value); }} placeholder="Available hours per week (optional)" keyboardType="decimal-pad" placeholderTextColor={c.textSecondary} style={{color:c.text,padding:12,borderWidth:1,borderColor:c.border,borderRadius:12}} />
    <Text style={{color:c.textSecondary}}>{schedule.note} {schedule.effort_hours===null?'Effort unknown.':`${schedule.effort_hours} estimated work hours.`} {schedule.finish?`Projected finish: ${schedule.finish}.`:''} {schedule.deadline_conflict?'Deadline at risk.':''}</Text>
    <Button sentenceCase title="Generate approach recommendations and task proposal" disabled={busy||!ids.length} onPress={()=>setConsent(true)} />
    <Button sentenceCase title="Prepare local task proposal" variant="secondary" disabled={busy||!context.review?.confirmed||!ids.length} onPress={()=>{try{setProposal({...proposeTaskChange(context.project,context.review,context.planning.tasks,ids,new Date().toISOString()),context_revision:context.revision});setError('');}catch(e){setError((e as Error).message);}}}/>
    <Text style={{color:c.textSecondary,fontSize:12}}>Local planning uses rules for your confirmed approaches and pieces. It sends nothing to external AI. Review the proposed tasks before accepting; effort and prices remain estimates or unknown.</Text>
    {advice?.revision===context.revision ? <>
      {advice.value.approaches.map(a=><Text key={a.piece} style={{color:c.text}}>{context.confirmed_components.filter(c=>advice.ids.includes(c.id))[Number(a.piece.slice(1))]?.value.name} · Suggested {a.approach}: {a.reason} Change the approach above if you accept this suggestion, then regenerate its tasks.</Text>)}
      <Button sentenceCase title="Review proposed task changes" disabled={busy} onPress={()=> { try { setProposal(proposeDynamicTasks(context,advice.value,advice.ids,new Date().toISOString(),hours.trim()?Number(hours):null)); } catch(e){setError((e as Error).message);} }} />
    </> : null}
    <Collapsible title={`Task workspace (${tasks.length})`} initialExpanded>
      <TextInput accessibilityLabel="New task description" placeholder="Add your own task" value={newTask} onChangeText={setNewTask} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:12}} />
      <Button sentenceCase title="Add manual task" disabled={!newTask.trim()} onPress={()=> { projects.addTask(context.project.project_id,newTask.trim());setNewTask(''); }} />
      {tasks.slice(0,all?tasks.length:MAX_CARDS).map(task=><Collapsible key={task.task_id} title={`${task.task_description} · ${task.status}`}>
        <Text style={{color:c.textSecondary}}>{task.phase||'Unphased'} · {task.estimated_time_hours==null?'Duration unknown':`${task.estimated_time_hours} estimated hours`} · Due: {task.due_date||'unscheduled'} · {task.priority||'normal'} priority</Text>
        <Text style={{color:c.textSecondary}}>Materials: {task.required_materials?.join(', ')||'unknown'} · Tools: {task.required_tools?.join(', ')||'unknown'}</Text>
        <Text style={{color:c.textSecondary}}>Depends on: {task.dependencies?.map(id=>context.planning.tasks.find(t=>t.task_id===id)?.task_description||id).join('; ')||'none'}</Text>
        <Text selectable style={{color:c.textSecondary}}>Task ID: {task.task_id}</Text>
        <TextInput accessibilityLabel={`Dependencies for ${task.task_description}`} placeholder="Dependency task IDs, separated by commas" value={dependencyEdits[task.task_id]??task.dependencies?.join(', ')??''} onChangeText={text=>setDependencyEdits(prev=>({...prev,[task.task_id]:text}))} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:12}} />
        <TextInput accessibilityLabel={`Edit ${task.task_description}`} value={edits[task.task_id]??task.task_description} onChangeText={text=>setEdits(prev=>({...prev,[task.task_id]:text}))} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:12}} />
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
          <Button sentenceCase title="Save task edit" variant="secondary" onPress={()=>{try{projects.editTask(task.task_id,{task_description:edits[task.task_id]??task.task_description,task_order:task.task_order,priority:task.priority,dependencies:dependencyEdits[task.task_id]===undefined?task.dependencies:dependencyEdits[task.task_id].split(',').map(id=>id.trim()).filter(Boolean)});}catch(e){setError((e as Error).message);}}} />
          <Button sentenceCase title="Move earlier" variant="tertiary" disabled={tasks[0]?.task_id===task.task_id} onPress={()=>{try{projects.moveTaskEarlier(task.task_id);}catch(e){setError((e as Error).message);}}} />
          <Button sentenceCase title="High priority" variant="tertiary" onPress={()=>{try{projects.editTask(task.task_id,{task_description:task.task_description,task_order:task.task_order,priority:'high',dependencies:task.dependencies});}catch(e){setError((e as Error).message);}}} />
          <Button sentenceCase title={task.status==='completed'?'Completed':'Complete task'} disabled={task.status==='completed'} onPress={()=>{if(task.dependencies?.some(id=>context.planning.tasks.find(t=>t.task_id===id)?.status!=='completed')){setError('Complete prerequisite tasks first.');return;}projects.setTaskStatus(task.task_id,'completed');}} />
          {task.status==='completed'||task.status==='skipped'?<Button sentenceCase title={task.status==='skipped'?'Restore task':'Reopen task'} variant="secondary" onPress={()=>projects.setTaskStatus(task.task_id,'pending')}/>:<Button sentenceCase title="Reject task" variant="tertiary" onPress={()=>setRejectTask(task.task_id)}/>}
        </View>
      </Collapsible>)}
      {tasks.length>MAX_CARDS?<Button sentenceCase title={all?'Show fewer':`See all (${tasks.length})`} variant="tertiary" onPress={()=>setAll(v=>!v)} />:null}
    </Collapsible>
    <ConfirmationModal visible={!!rejectTask} title="Reject this task?" message="Mark this task as skipped and keep its history. Tasks that depend on it cannot be completed until you restore it or edit their dependencies. You can restore it at any time." confirmText="Reject task" onCancel={()=>setRejectTask(null)} onConfirm={()=>{if(rejectTask)projects.setTaskStatus(rejectTask,'skipped');setRejectTask(null);}}/>
    {error?<Text accessibilityRole="alert" style={{color:c.error}}>{(() => {
      const status = /^Planning unavailable \(([^)]*)\)\. Manual tasks and saved work remain available\.$/.exec(error)?.[1];
      if (status === undefined) return error;
      if (__DEV__) console.debug('[DynamicPlanPanel] Planning status:', status);
      return ['unavailable', 'fallback_to_manual', '503'].includes(status)
        ? 'AI planning is not available right now. You can add tasks yourself or use Prepare local task proposal.'
        : ['rate_limited', '429'].includes(status)
          ? 'The AI is busy. Try again in a minute, or add tasks yourself.'
          : status === 'consent_required'
            ? 'Please allow the request to continue.'
            : ['invalid_session', '401'].includes(status)
              ? 'Please sign in again.'
              : 'Something went wrong. You can still add tasks yourself.';
    })()}</Text>:null}{message?<Text style={{color:c.text}}>{message}</Text>:null}
    <ConfirmationModal visible={provider === 'unknown' ? false : consent} title={planningConsent?.title ?? ''} message={planningConsent?.message ?? ''} confirmText={planningConsent?.actionLabel ?? ''} cancelText="Decline" scrollable stackedActions onCancel={()=>setConsent(false)} onConfirm={()=>{if(provider==='unknown')return;setConsent(false);void run(async()=>{const captured=context.revision,selectedIds=[...ids];const result=await planningRequest('/build-proposal','POST',{external_consent:true,context:buildAdviceInput(context,selectedIds)});if(result.status!=='available'||!result.data)throw Error(`Planning unavailable (${result.status}). Manual tasks and saved work remain available.`);setAdvice({value:result.data,revision:captured,ids:selectedIds});setMessage('Proposal generated. Review it before saving.');});}} />
    <ConfirmationModal visible={!!proposal} title="Review task changes" message={proposal?.reason??''} busy={busy} confirmText="Accept task changes" cancelText="Reject proposal" scrollable stackedActions onCancel={()=>{if(proposal)void run(async()=>{await projects.decideProposal(proposal,false);setProposal(null);setHistoryRefresh(h=>h+1);reload();});}} onConfirm={()=>{if(proposal)void run(async()=>{if(proposal.context_revision!==context.revision)throw Error('Project context changed. Generate a fresh proposal.');await projects.decideProposal(proposal,true);setProposal(null);setAdvice(null);setHistoryRefresh(h=>h+1);reload();});}}>
      {proposal?.changes.map(change=><Text key={change.task_id} style={{color:c.text}}>{!change.previous?'Added':change.proposed.superseded_at?'Superseded':'Updated'}: {change.previous?.task_description??'—'} → {change.proposed.task_description}</Text>)}
      <Text style={{color:c.textSecondary}}>Preserved: {context.planning.tasks.filter(t=>!proposal?.changes.some(x=>x.task_id===t.task_id)).length} tasks. Completed, manual and edited work stays. Financial ledger unchanged; verify new purchase, shipping and commission prices separately.</Text>
    </ConfirmationModal>
    {user?.email ? <ProposalHistoryPanel key={historyRefresh} projectId={context.project.project_id} accountId={user.email} /> : null}
  </View>;
}
