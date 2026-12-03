import { buildLabel } from '../utils/buildLabels';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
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
import { manilaToday } from '../utils/componentPlanning';
import {taskRevision} from '../utils/taskRevision';
import { prepareProjectRecommendations } from '../utils/projectRecommendations';
import { PieceSearchSummary } from './PieceSearchSummary';
import { presentPiece } from '../utils/pieceSearch';

export function DynamicPlanPanel({ context, reload }: { context: SharedProjectContext; reload: () => void }) {
  const { themeColors:c } = useTheme(), projects = useProjects(), { user } = useUser();
  const [selected,setSelected] = useState<string[]>([]), [hours,setHours] = useState(''), [error,setError] = useState(''), [message,setMessage] = useState('');
  const [consent,setConsent] = useState(false), [busy,setBusy] = useState(false), [all,setAll] = useState(false);
  const [advice,setAdvice] = useState<{ value:DynamicAdvice; revision:string; ids:string[] } | null>(null);
  const [proposal,setProposal] = useState<ProjectChangeProposal | null>(null);
  const initial=prepareProjectRecommendations(context,new Date().toISOString())?.initial_plan;
  const [edits,setEdits] = useState<Record<string,string>>({}), [newTask,setNewTask] = useState('');
  const [dependencyEdits,setDependencyEdits] = useState<Record<string,string>>({});
  const [effortEdits,setEffortEdits]=useState<Record<string,string>>({}),[buffer,setBuffer]=useState('0'),[scheduleReview,setScheduleReview]=useState<string|null>(null);
  const [filter,setFilter] = useState('all');
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [rejectTask, setRejectTask] = useState<string | null>(null);
  const [deleting,setDeleting]=useState<string|null>(null);
  const [approachReview,setApproachReview]=useState<{id:string;plan:ComponentValue['plan']}|null>(null);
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
  const affected = [...new Set(context.planning.tasks.filter(t=>(t.planning_source==='provider'||t.planning_source==='rules')&&t.component_id&&!t.superseded_at&&t.status!=='completed'&&!t.user_edited&&!t.locked&&t.planning_signature!==componentPlanningSignature(context,t.component_id)).map(t=>t.component_id!))];
  const ids = selected.length ? selected : affected.length ? affected : context.confirmed_components.map(c => c.id);
  const savedAnalysis=context.review?.costumeAnalysisHistory?.filter(entry=>entry.referenceImage===context.reference.image).at(-1)?.analysis;
  const tasks = context.planning.tasks.filter(t => !t.superseded_at).sort((a,b)=>a.task_order-b.task_order);
  const filteredTasks = tasks.filter(task=>filter==='all'||task.status.replace('-','_')===filter);
  const schedule = scheduleTasks(tasks, manilaToday(), context.project.target_completion_date ?? null, hours.trim() ? Number(hours) : null,Number(buffer)||0);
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
    {savedAnalysis ? <Collapsible title="Saved attire guidance for this plan" initialExpanded>
      <Text style={{color:c.text}}>{savedAnalysis.overall_description}</Text>
      <Text style={{color:c.textSecondary}}>Saved AI suggestion. Confirmed pieces and your chosen approaches below control this plan.</Text>
    </Collapsible> : null}
    <View style={{padding:18,borderRadius:18,borderWidth:1,borderColor:c.border,gap:8}}>
      <Text style={{color:c.text,fontSize:18,fontWeight:'700'}}>Planning guidance</Text>
      <Text style={{color:c.text}}>This project has {context.confirmed_components.length} confirmed pieces and {tasks.length} saved tasks. {context.project.target_completion_date ? 'Your target is '+context.project.target_completion_date+'.' : 'Set a target date in your project brief.'} Review the approach for each piece, then review the task proposal before saving.</Text>
      <Text style={{color:c.textSecondary}}>This summary uses saved project information. It is not a new AI response.</Text>
    </View>
    {affected.length?<Text style={{color:c.text}}>Needs review: {affected.map(id=>context.confirmed_components.find(c=>c.id===id)?.value.name??'Unnamed piece').join(', ')}. Component, budget, inventory or deadline inputs changed since the accepted plan.</Text>:null}
    {!context.confirmed_components.length ? <Text style={{color:c.text}}>Confirm costume pieces before generating a plan.</Text> : null}
    {context.confirmed_components.map(component=><Collapsible key={component.id} title={`${presentPiece(component).name}: ${buildLabel(component.value.plan)}`}>
      <PieceSearchSummary piece={component} characterName={context.selected_character?.name || context.briefing?.character_name || ''} />
      <Button sentenceCase title={selected.includes(component.id)?'Selected for re-planning':'Select for re-planning'} variant="secondary" onPress={()=>setSelected(prev=>prev.includes(component.id)?prev.filter(id=>id!==component.id):[...prev,component.id])} />
      <Text style={{color:c.textSecondary}}>Chosen material: {component.value.material||'Not chosen yet'}. Suggested tools: {component.costumeAI?.required_tools.join(', ')||'No recommendation saved for this piece'}. Your available tools: {context.tools.join(', ')||'Not recorded in your brief'}. Cost, shipping and labor require verified prices.</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{(['own','make','buy','alter','commission'] as const).map(plan=><Button key={plan} sentenceCase title={buildLabel(plan,'choice')} variant={component.value.plan===plan?'primary':'tertiary'} disabled={busy} onPress={()=>setApproachReview({id:component.id,plan})} />)}</View>
      {(busy ? 'Saving. Wait for this change to finish.' : null) ? <Text style={{color:c.textSecondary}}>{busy ? 'Saving. Wait for this change to finish.' : null}</Text> : null}
    </Collapsible>)}
    <View style={{gap:8}}>
      <Text nativeID="schedule-weekly-hours-label" style={{color:c.text}}>Available hours per week</Text>
      <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
        <TextInput nativeID="schedule-weekly-hours" accessibilityLabelledBy="schedule-weekly-hours-label" accessibilityLabel="Available hours per week" value={hours} onChangeText={value=> { if(!value||/^\d{0,3}(\.\d{0,2})?$/.test(value)&&Number(value)>0&&Number(value)<=168)setHours(value); }} placeholder="e.g. 6" keyboardType="decimal-pad" placeholderTextColor={c.textSecondary} style={{flex:1,minWidth:0,color:c.text,padding:12,borderWidth:1,borderColor:c.border,borderRadius:12}} />
        <Text style={{color:c.textSecondary}}>hrs / week</Text>
      </View>
      <Text style={{color:c.textSecondary}}>How many hours you can work on this project each week. Optional. Used to calculate task dates.</Text>
    </View>
    <Text style={{color:c.textSecondary}}>{schedule.note.replace(/\bunknown\b/gi,'not set yet')} {schedule.effort_hours===null?'Add effort hours to your tasks and weekly availability to calculate dates.':`${schedule.effort_hours} estimated work hours.`} {schedule.finish?`Projected finish: ${schedule.finish}.`:''} {schedule.deadline_conflict?'Deadline at risk.':''}</Text>
    <Button sentenceCase title="Generate approach recommendations and task proposal" disabled={busy||!ids.length} onPress={()=>{if(provider==='unknown'){setError('AI is not available right now. You can add tasks yourself or use Prepare local task proposal.');return;}setConsent(true);}} />
      {(busy ? 'Planning is busy. Wait for it to finish.' : !ids.length ? 'No pieces selected. Confirm a piece first.' : null) ? <Text style={{color:c.textSecondary}}>{busy ? 'Planning is busy. Wait for it to finish.' : !ids.length ? 'No pieces selected. Confirm a piece first.' : null}</Text> : null}
    <View style={{gap:8}}>
      <Text nativeID="schedule-buffer-days-label" style={{color:c.text}}>Buffer days before deadline</Text>
      <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
        <TextInput nativeID="schedule-buffer-days" accessibilityLabelledBy="schedule-buffer-days-label" accessibilityLabel="Schedule buffer days" value={buffer} keyboardType="number-pad" onChangeText={value=>{if(/^\d{0,3}$/.test(value)&&Number(value)<=365)setBuffer(value);}} style={{flex:1,minWidth:0,color:c.text,borderWidth:1,borderColor:c.border,padding:12}}/>
        <Text style={{color:c.textSecondary}}>days</Text>
      </View>
      <Text style={{color:c.textSecondary}}>Spare days kept before your deadline in case something goes wrong. 0 means no spare days.</Text>
    </View>
    <Text style={{color:c.textSecondary}}>Required start: {schedule.required_start??'Needs a deadline, task effort and weekly availability'} · Work due: {schedule.work_deadline??'Set a project deadline'} · Buffer: {schedule.buffer_days} days. Dates use your effort estimates and weekly availability.</Text>
    <Button sentenceCase title="Review dated schedule" disabled={!hours||schedule.effort_hours===null||!context.project.target_completion_date} onPress={()=>setScheduleReview(taskRevision(context.project,context.review,context.planning.tasks))}/>
      {(!hours||schedule.effort_hours===null||!context.project.target_completion_date ? 'Schedule is incomplete. Add weekly hours, task hours and a project target date.' : null) ? <Text style={{color:c.textSecondary}}>{!hours||schedule.effort_hours===null||!context.project.target_completion_date ? 'Schedule is incomplete. Add weekly hours, task hours and a project target date.' : null}</Text> : null}
    <ConfirmationModal visible={scheduleReview!==null} title="Apply this dated schedule?" message={`Required start: ${schedule.required_start}. Work due: ${schedule.work_deadline}. Buffer: ${schedule.buffer_days} days. ${schedule.deadline_conflict?'Deadline at risk. ':''}Update dates only for generated tasks. Completed, locked and manual tasks remain unchanged.`} confirmText="Apply dated schedule" onCancel={()=>setScheduleReview(null)} onConfirm={()=>{try{projects.approveTaskSchedule(context.project.project_id,scheduleReview!,Number(hours),Number(buffer)||0);setScheduleReview(null);setMessage('Reviewed task dates saved.');reload();}catch(e){setError((e as Error).message);setScheduleReview(null);}}}/>
    {initial?<Button sentenceCase title="Review automatically prepared initial plan" disabled={busy} onPress={()=>setProposal(initial)}/>:null}
      {(busy ? 'Planning is busy. Wait for it to finish.' : null) ? <Text style={{color:c.textSecondary}}>{busy ? 'Planning is busy. Wait for it to finish.' : null}</Text> : null}
    <Button sentenceCase title="Prepare local task proposal" variant="secondary" disabled={busy||!context.review?.confirmed||!ids.length} onPress={()=>{try{const now=new Date().toISOString();const prepared=prepareProjectRecommendations(context,now,ids,hours.trim()?Number(hours):null);setProposal(prepared?.replan??{...proposeTaskChange(context.project,context.review,context.planning.tasks,ids,now),context_revision:context.revision});setError('');}catch(e){setError((e as Error).message);}}}/>
      {(busy ? 'Planning is busy. Wait for it to finish.' : !context.review?.confirmed||!ids.length ? 'Confirm costume pieces first to prepare tasks.' : null) ? <Text style={{color:c.textSecondary}}>{busy ? 'Planning is busy. Wait for it to finish.' : !context.review?.confirmed||!ids.length ? 'Confirm costume pieces first to prepare tasks.' : null}</Text> : null}
    <Text style={{color:c.textSecondary,fontSize:12}}>Local planning uses rules for your confirmed approaches and pieces. It sends nothing to external AI. Review the proposed tasks before accepting; add effort and verified prices yourself.</Text>
    {advice?.revision===context.revision ? <>
      {advice.value.approaches.map(a=><Text key={a.piece} style={{color:c.text}}>{context.confirmed_components.filter(c=>advice.ids.includes(c.id))[Number(a.piece.slice(1))]?.value.name} · Suggested {buildLabel(a.approach)}: {a.reason} Change the approach above if you accept this suggestion, then regenerate its tasks.</Text>)}
      <Button sentenceCase title="Review proposed task changes" disabled={busy} onPress={()=> { try { setProposal(proposeDynamicTasks(context,advice.value,advice.ids,new Date().toISOString(),hours.trim()?Number(hours):null)); } catch(e){setError((e as Error).message);} }} />
      {(busy ? 'Planning is busy. Wait for it to finish.' : null) ? <Text style={{color:c.textSecondary}}>{busy ? 'Planning is busy. Wait for it to finish.' : null}</Text> : null}
    </> : null}
    <Collapsible title={`Task workspace (${tasks.length})`} initialExpanded>
      <TextInput accessibilityLabel="New task description" placeholder="Add your own task" value={newTask} onChangeText={setNewTask} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:12}} />
      <Button sentenceCase title="Add manual task" disabled={!newTask.trim()} onPress={()=> { projects.addTask(context.project.project_id,newTask.trim());setNewTask(''); }} />
      {(!newTask.trim() ? 'Enter a task name above to add a task.' : null) ? <Text style={{color:c.textSecondary}}>{!newTask.trim() ? 'Enter a task name above to add a task.' : null}</Text> : null}
      <View style={{height:52,overflow:'hidden'}}><ScrollView horizontal contentContainerStyle={{flexDirection:'row',gap:8}}>{(['all','pending','in_progress','completed'] as const).map(value=><Button key={value} sentenceCase title={value==='all'?'All':value==='pending'?'To do':buildLabel(value)} variant={filter===value?'primary':'tertiary'} onPress={()=>{setFilter(value);setAll(false);}} />)}</ScrollView></View>
      {filteredTasks.slice(0,all?filteredTasks.length:5).map(task=><Collapsible key={task.task_id} title={task.task_description} badge={buildLabel(task.status)}>
        {context.confirmed_components.some(piece=>piece.id===task.component_id) ? <Text style={{color:c.textSecondary}}>{buildLabel(context.confirmed_components.find(piece=>piece.id===task.component_id)?.value.name,'name')}</Text> : null}
        <Text style={{color:c.textSecondary}}>{buildLabel(task.phase)} · {task.estimated_time_hours==null?'Time needed: not set yet':`Time needed: ${task.estimated_time_hours} hours`} · Due date: {task.due_date||'not set yet'} · {buildLabel(task.priority||'normal')}</Text>
        <Text style={{color:c.textSecondary}}>Materials: {task.required_materials?.join(', ')||'none added yet'} · Tools: {task.required_tools?.join(', ')||'none added yet'}</Text>
        <Text style={{color:c.textSecondary}}>{task.dependencies?.length ? `Depends on: ${task.dependencies.map(id=>context.planning.tasks.find(t=>t.task_id===id)?.task_description||'Unavailable task').join('; ')}` : 'Can start any time'}</Text>
        <Collapsible title="Advanced task details" framed={false}>
        <Text style={{color:c.text}}>Task name</Text>
        <TextInput accessibilityLabel={`Task name for ${task.task_description}`} value={edits[task.task_id]??task.task_description} onChangeText={text=>setEdits(prev=>({...prev,[task.task_id]:text}))} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:12}} />
        <Text style={{color:c.text}}>Time needed (hours)</Text>
        <Text style={{color:c.textSecondary}}>Leave empty if you do not know.</Text>
        <TextInput accessibilityLabel={`Time needed in hours for ${task.task_description}`} keyboardType="decimal-pad" value={effortEdits[task.task_id]??(task.estimated_time_hours==null?'':String(task.estimated_time_hours))} onChangeText={value=>setEffortEdits(prev=>({...prev,[task.task_id]:value}))} style={{color:c.text,borderWidth:1,borderColor:c.border,padding:12}}/>
        <Text style={{color:c.text}}>Must finish first</Text>
        {tasks.filter(other=>other.task_id!==task.task_id).map(other=>{
          const checked=(dependencyEdits[task.task_id]?.split(',')??task.dependencies??[]).includes(other.task_id);
          return <TouchableOpacity key={other.task_id} accessibilityRole="checkbox" accessibilityLabel={other.task_description} accessibilityState={{checked}} aria-checked={checked} style={{minHeight:44,padding:10}}  onPress={()=>setDependencyEdits(prev=>{const current=prev[task.task_id]?.split(',').filter(Boolean)??task.dependencies??[];return {...prev,[task.task_id]:(checked?current.filter(id=>id!==other.task_id):[...current,other.task_id]).join(',')};})}><Text style={{color:c.text}}>{checked?'\u2611':'\u2610'} {other.task_description}</Text></TouchableOpacity>;
        })}
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
          <Button sentenceCase title={task.locked?'Unlock this task':'Lock this task'} variant="tertiary" onPress={()=>{try{projects.editTask(task.task_id,{task_description:task.task_description,task_order:task.task_order,priority:task.priority,dependencies:task.dependencies,locked:!task.locked});}catch(e){setError((e as Error).message);}}}/>
          <View style={{gap:4,flexShrink:1}}>          <Button sentenceCase title="Delete this task" variant="tertiary" disabled={task.locked} onPress={()=>setDeleting(task.task_id)}/>
      {(task.locked ? 'This task is locked. Unlock it before deleting.' : null) ? <Text style={{color:c.textSecondary}}>{task.locked ? 'This task is locked. Unlock it before deleting.' : null}</Text> : null}
          </View>
          <Button sentenceCase title="Save task edit" variant="secondary" onPress={()=>{try{projects.editTask(task.task_id,{task_description:edits[task.task_id]??task.task_description,estimated_time_hours:effortEdits[task.task_id]===undefined?task.estimated_time_hours:effortEdits[task.task_id].trim()===''?null:Number(effortEdits[task.task_id]),task_order:task.task_order,priority:task.priority,dependencies:dependencyEdits[task.task_id]===undefined?task.dependencies:dependencyEdits[task.task_id].split(',').map(id=>id.trim()).filter(Boolean)});}catch(e){setError((e as Error).message);}}} />
          <View style={{gap:4,flexShrink:1}}>          <Button sentenceCase title="Move earlier" variant="tertiary" disabled={tasks[0]?.task_id===task.task_id} onPress={()=>{try{projects.moveTaskEarlier(task.task_id);}catch(e){setError((e as Error).message);}}} />
      {(tasks[0]?.task_id===task.task_id ? 'This is the first task. Move another task first to change the order.' : null) ? <Text style={{color:c.textSecondary}}>{tasks[0]?.task_id===task.task_id ? 'This is the first task. Move another task first to change the order.' : null}</Text> : null}
          </View>
          <Button sentenceCase title="High priority" variant="tertiary" onPress={()=>{try{projects.editTask(task.task_id,{task_description:task.task_description,task_order:task.task_order,priority:'high',dependencies:task.dependencies});}catch(e){setError((e as Error).message);}}} />
          <View style={{gap:4,flexShrink:1}}>          <Button sentenceCase title={task.status==='completed'?'Completed':'Complete task'} disabled={task.status==='completed'} onPress={()=>{if(task.dependencies?.some(id=>context.planning.tasks.find(t=>t.task_id===id)?.status!=='completed')){setError('Complete prerequisite tasks first.');return;}projects.setTaskStatus(task.task_id,'completed');}} />
      {(task.status==='completed' ? 'This task is done. Reopen it to work on it again.' : null) ? <Text style={{color:c.textSecondary}}>{task.status==='completed' ? 'This task is done. Reopen it to work on it again.' : null}</Text> : null}
          </View>
          {task.status==='completed'||task.status==='skipped'?<Button sentenceCase title={task.status==='skipped'?'Restore task':'Reopen task'} variant="secondary" onPress={()=>projects.setTaskStatus(task.task_id,'pending')}/>:<Button sentenceCase title="Reject task" variant="tertiary" onPress={()=>setRejectTask(task.task_id)}/>}
        </View>
        </Collapsible>
      </Collapsible>)}
      {filteredTasks.length>5?<Button sentenceCase title={all?'Show fewer':`Show more (${filteredTasks.length-5})`} variant="tertiary" onPress={()=>setAll(v=>!v)} />:null}
    </Collapsible>
    <ConfirmationModal visible={!!deleting} title="Delete this task?" message="Remove this task from the active plan and retain its history. Remove dependent links first. Future regeneration will preserve this deletion." confirmText="Delete task" onCancel={()=>setDeleting(null)} onConfirm={()=>{try{if(deleting)projects.deleteTask(deleting);setDeleting(null);}catch(e){setError((e as Error).message);setDeleting(null);}}}/>
    <ConfirmationModal visible={!!approachReview} title="Save this approach?" message={approachReview?`${buildLabel(context.confirmed_components.find(piece=>piece.id===approachReview.id)?.value.name,'name')}: ${buildLabel(approachReview.plan,'choice')}. Saved tasks and budgets stay unchanged. Review task proposals separately.`:''} confirmText="Save approach" busy={busy} onCancel={()=>{if(!busy)setApproachReview(null);}} onConfirm={()=>{if(approachReview)void changeApproach(approachReview.id,approachReview.plan).then(()=>setApproachReview(null));}} />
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
            : status === 'invalid_response'
              ? 'The AI returned a plan that could not be validated. Try again or use Prepare local task proposal. Your saved tasks are unchanged.'
            : status === 'timeout'
              ? 'AI planning took too long. Try fewer pieces or use Prepare local task proposal. Your saved tasks are unchanged.'
            : status === 'output_too_large'
              ? 'The AI plan was too long to complete. Select fewer pieces and generate again, or use Prepare local task proposal.'
            : ['invalid_session', '401'].includes(status)
              ? 'Please sign in again.'
              : 'Something went wrong. You can still add tasks yourself.';
    })()}</Text>:null}{message?<Text style={{color:c.text}}>{message}</Text>:null}
    <ConfirmationModal visible={provider === 'unknown' ? false : consent} title={planningConsent?.title ?? ''} message={planningConsent?.message ?? ''} confirmText={planningConsent?.actionLabel ?? ''} cancelText="Decline" scrollable stackedActions onCancel={()=>setConsent(false)} onConfirm={()=>{if(provider==='unknown')return;setConsent(false);void run(async()=>{const captured=context.revision,selectedIds=[...ids];const result=await planningRequest('/build-proposal','POST',{external_consent:true,context:buildAdviceInput(context,selectedIds)});if(result.status!=='available'||!result.data)throw Error(`Planning unavailable (${result.status}). Manual tasks and saved work remain available.`);setAdvice({value:result.data,revision:captured,ids:selectedIds});setMessage('Proposal generated. Review it before saving.');});}} />
    <ConfirmationModal visible={!!proposal} title="Review task changes" message={proposal?.reason.replace(/\bunknown\b/gi,'not set yet')??''} busy={busy} confirmText="Accept task changes" cancelText="Reject proposal" scrollable stackedActions onCancel={()=>{if(proposal)void run(async()=>{await projects.decideProposal(proposal,false);setProposal(null);setHistoryRefresh(h=>h+1);reload();});}} onConfirm={()=>{if(proposal)void run(async()=>{if(proposal.context_revision!==context.revision)throw Error('Project context changed. Generate a fresh proposal.');await projects.decideProposal(proposal,true);setProposal(null);setAdvice(null);setHistoryRefresh(h=>h+1);reload();});}}>
      {proposal?.changes.map(change=><Text key={change.task_id} style={{color:c.text}}>{!change.previous?'Added':change.proposed.superseded_at?'Superseded':'Updated'}: {change.previous?.task_description??'—'} → {change.proposed.task_description}</Text>)}
      <Text style={{color:c.textSecondary}}>Preserved: {context.planning.tasks.filter(t=>!proposal?.changes.some(x=>x.task_id===t.task_id)).length} tasks. Completed, manual and edited work stays. Financial ledger unchanged; verify new purchase, shipping and commission prices separately.</Text>
    </ConfirmationModal>
    {user?.email ? <ProposalHistoryPanel key={historyRefresh} projectId={context.project.project_id} accountId={user.email} decisions={context.project.change_history} pieces={context.confirmed_components.map(piece=>({id:piece.id,name:piece.value.name}))} /> : null}
  </View>;
}
