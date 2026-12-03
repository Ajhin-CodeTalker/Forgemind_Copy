/**
 * ForgeMind - Project Dashboard Screen (FE-4)
 * Task list (add / status change), budget tracker (planned vs spent),
 * computed readiness score, and a clearly-labeled static 3D preview slot.
 * 3D rendering is NOT implemented here (Phase 2 / future stage).
 */

import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StandardCard, Button, Tag, TextInputField, StatusBadge } from '../../components';
import { DateInput } from '../../components/inputs/DateInput';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { BaseBodySelection, DEFAULT_BASE_BODY } from '../../constants/bodyType';
import { useProjects } from '../../contexts/ProjectsContext';
import { useEvents } from '../../contexts/EventsContext';
import { useUser } from '../../contexts/UserContext';
import { getCharacterById, getVariantById } from '../../data';
import { computeReadiness, READINESS_FORMULA } from '../../utils/readiness';
import { Project, Task, TaskStatus, BudgetCategory } from '../../types/projects';
import { getTodayLocal } from '../../utils/dateHelpers';
import { OwnedOutfitPanel } from '../../components/OwnedOutfitPanel';
import { useOwnedAttire } from '../../contexts/OwnedAttireContext';
import { useProjectContext } from '../../hooks/useProjectContext';
import { PlanningSection } from '../../components/projects/PlanningSection';
import { ProjectWorkflowPanel } from '../../components/ProjectWorkflowPanel';
import {DeleteProjectAction} from '../../components/DeleteProjectAction';
import { FloatingAssistant } from '../../components/FloatingAssistant';

interface ProjectDashboardScreenProps {
  onDeleted?:()=>void;
  onEditProject?: () => void;
  onOpenPlanning?: (tool?: string) => void;
  projectId: string;
  /** FE-7 Step 5: opens the meetups for the project's linked event. */
  onOpenMeetups?: (eventId: string) => void;
  /** FLOW-2b Task 2: opens character catalog in selection mode */
  onChooseCharacter?: (projectId: string, projectName: string) => void;
  /** FLOW-2b Task 3: opens reference review for this project */
  onCheckPieces?: (projectId: string) => void;
}

const badgeStatusFor = (status: Project['status']): 'pending' | 'active' | 'completed' | 'cancelled' => {
  switch (status) {
    case 'planning':
      return 'pending';
    case 'in-progress':
      return 'active';
    case 'completed':
      return 'completed';
    case 'abandoned':
      return 'cancelled';
    default:
      return 'pending';
  }
};

const NEXT_TASK_STATUS: Record<TaskStatus, TaskStatus> = {
  pending: 'in-progress',
  'in-progress': 'completed',
  completed: 'pending',
  skipped: 'pending',
};

const nextActionLabel = (status: TaskStatus): string => {
  switch (status) {
    case 'pending':
      return 'Start';
    case 'in-progress':
      return 'Complete';
    case 'completed':
      return 'Reopen';
    case 'skipped':
      return 'Restore';
    default:
      return 'Advance';
  }
};

const CATEGORY_OPTIONS: { key: BudgetCategory; label: string }[] = [
  { key: 'material', label: 'Material' },
  { key: 'labor', label: 'Labor' },
  { key: 'tool', label: 'Tool' },
  { key: 'other', label: 'Other' },
];

const formatPeso = (value: number) => {
  const sign = value < 0 ? '-' : '';
  return `${sign}₱${Math.abs(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const ProjectDashboardScreen: React.FC<ProjectDashboardScreenProps> = ({ projectId, onOpenMeetups, onChooseCharacter, onCheckPieces, onOpenPlanning, onEditProject, onDeleted }) => {
  const { projects, isLoaded: projectsLoaded, storageError, getTasksForProject, getBudgetForProject, getReviewForProject, getMilestonesForProject, addTask, setTaskStatus, addBudgetItem, setLinkedEvent, addMilestone, toggleMilestone } = useProjects();
  const { events, getEventById } = useEvents();
  const { user } = useUser();
  const inventory = useOwnedAttire();
  const [interacting, setInteracting] = useState(false);

  const project = projects.find((p) => p.project_id === projectId && p.user_id === user?.email);
  const shared = useProjectContext(project?.project_id);
  const guidance = shared.context?.budget.plan;

  const [newTaskText, setNewTaskText] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newPlanned, setNewPlanned] = useState('');
  const [newActual, setNewActual] = useState('');
  const [newCategory, setNewCategory] = useState<BudgetCategory>('material');
  
  // Event linking state
  const [showEventPicker, setShowEventPicker] = useState(false);
  
  // Milestone state
  const [newMilestoneLabel, setNewMilestoneLabel] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState(getTodayLocal());
  const [milestoneError, setMilestoneError] = useState('');

  const projectTasks = useMemo(
    () => (project ? getTasksForProject(project.project_id) : []),
    [project, getTasksForProject]
  );
  const projectBudget = useMemo(
    () => (project ? getBudgetForProject(project.project_id) : []),
    [project, getBudgetForProject]
  );
  const projectMilestones = useMemo(
    () => (project ? getMilestonesForProject(project.project_id) : []),
    [project, getMilestonesForProject]
  );

  const confirmedEvents = events.filter((e) => e.status === 'confirmed');
  const linkedEvent = project?.linked_event_id ? getEventById(project.linked_event_id) : null;

  if (!project) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyTitle}>{projectsLoaded ? 'Project not found' : 'Loading project'}</Text>
        <Text style={styles.emptyBody}>{storageError ?? 'This project is unavailable for your account.'}</Text>
      </View>
    );
  }

  // FLOW-2b Task 1: Explicit "no character" state instead of empty string
  const hasCharacter = project.character_id && project.character_id.length > 0;
  const hasCustomCharacter = project.custom_character_id && project.custom_character_id.length > 0;
  const character = hasCharacter ? getCharacterById(project.character_id) : undefined;
  const variant = hasCharacter && project.variant_id ? getVariantById(project.variant_id) : undefined;
  const displayCharacterName = hasCustomCharacter ? project.custom_character_name : character?.character_name;
  const displaySeries = hasCustomCharacter ? project.custom_character_series : variant?.variant_name;
  const readiness = (hasCharacter || hasCustomCharacter) ? computeReadiness({ project, projectTasks, projectBudget, review: getReviewForProject(project.project_id) }) : { readiness_score: 0, missing_components: [], budget_utilization: 0 };

  const spent = guidance ? Object.values(guidance.state.slots).reduce((sum, b) => sum + b.spent, 0) / 100 : projectBudget.reduce((sum, b) => sum + b.actual_amount, 0);
  const planned = guidance ? Object.values(guidance.state.slots).reduce((sum, b) => sum + (b.planned ?? 0), 0) / 100 : projectBudget.filter(b=>!b.generated).reduce((sum, b) => sum + b.planned_amount, 0);
  const budgetTotal = guidance ? guidance.state.budget_total / 100 : project.stated_budget;
  const remaining = (budgetTotal ?? planned) - spent;
  const budgetPct = budgetTotal != null && budgetTotal > 0 ? Math.min(100, (spent / budgetTotal) * 100) : 0;
  readiness.budget_utilization = budgetTotal != null && budgetTotal > 0 ? spent / budgetTotal * 100 : 0;
  const completedCount = projectTasks.filter((t) => t.status === 'completed').length;

  const handleAddTask = () => {
    const description = newTaskText.trim();
    if (!description) return;
    addTask(projectId, description);
    setNewTaskText('');
  };

  const handleAddBudgetItem = () => {
    const itemName = newItemName.trim();
    const plannedAmount = parseFloat(newPlanned);
    const actualAmount = parseFloat(newActual);
    if (!itemName || Number.isNaN(plannedAmount) || Number.isNaN(actualAmount)) return;
    addBudgetItem(projectId, { item_name: itemName, category: newCategory, planned_amount: plannedAmount, actual_amount: actualAmount });
    setNewItemName('');
    setNewPlanned('');
    setNewActual('');
  };

  const handleLinkEvent = (eventId: string | null) => {
    console.log('[ProjectDashboard] Linking event ID:', eventId);
    const result = setLinkedEvent(projectId, eventId);
    console.log('[ProjectDashboard] Link result:', result);
    if (!result.success) {
      setMilestoneError(result.error || 'Failed to link event');
    } else {
      setShowEventPicker(false);
      setMilestoneError('');
    }
  };

  const handleAddMilestone = () => {
    const label = newMilestoneLabel.trim();
    if (!label) return;
    
    const result = addMilestone(projectId, label, newMilestoneDate);
    if (!result.success) {
      setMilestoneError(result.error || 'Failed to add milestone');
    } else {
      setNewMilestoneLabel('');
      setNewMilestoneDate(getTodayLocal());
      setMilestoneError('');
    }
  };


  return (
    <View style={{flex:1}}><ScrollView scrollEnabled={!interacting} style={styles.container} contentContainerStyle={styles.content}>
      {storageError ? <Text accessibilityRole="alert" style={{ color: colors.error }}>{storageError}</Text> : null}
      <StandardCard style={styles.headerCard}>
        <View style={styles.headerTop}>
          <Text style={styles.projectSub}>COSPLAY PROJECT</Text>
          <View style={{flexDirection:'row',alignItems:'center',gap:8}}><StatusBadge status={badgeStatusFor(project.status)} label={project.status} /><DeleteProjectAction project={project} onEdit={onEditProject} onDeleted={onDeleted}/></View>
        </View>
        <Text accessibilityRole="header" style={styles.projectName}>{project.project_name}</Text>
        <Text style={styles.projectSub}>{displayCharacterName ?? shared.context?.briefing?.character_name ?? 'Character details not added'}{displaySeries ? ` · ${displaySeries}` : ''}</Text>
        <View style={styles.headerTags}>
          <Tag type="category" label={'Skill: ' + project.stated_skill_level} />
          <Tag type="status" label={getReviewForProject(projectId)?.confirmed ? 'Confirmed components' : 'Review components'} />
        </View>
        <View style={styles.pageActions}>
          {onEditProject ? <Button sentenceCase title="Edit project brief" variant="secondary" onPress={onEditProject} fullWidth /> : null}
          {onOpenPlanning ? <Button sentenceCase title="Open planning" onPress={() => onOpenPlanning?.()} fullWidth /> : null}
        </View>
        {!hasCharacter && !hasCustomCharacter && onChooseCharacter ? <Button sentenceCase title="Choose character" variant="tertiary" onPress={() => onChooseCharacter(projectId, project.project_name)} fullWidth /> : null}
      </StandardCard>

      {onOpenPlanning ? <ProjectWorkflowPanel context={shared.context} loading={shared.loading || shared.referenceLoading} error={shared.error} onReload={shared.reload} onOpen={action => {
        if (action === 'brief') onEditProject?.();
        else if (action === 'review') onCheckPieces?.(projectId);
        else onOpenPlanning(action);
      }} /> : null}
      <PlanningSection title="Project summary" description={guidance ? 'From your saved budget guidance ledger.' : 'Local spending only. Server spending is unavailable until the guidance ledger loads.'}>
        <View style={styles.summaryGrid}>
          {[
            ['Total budget', budgetTotal == null ? 'Not set' : formatPeso(budgetTotal)],
            ['Actual spending', formatPeso(spent)],
            ['Remaining budget', budgetTotal == null ? 'Budget not set' : formatPeso(remaining)],
            ['Deadline', project.target_completion_date || 'Not set'],
            ['Project readiness', Math.round(readiness.readiness_score * 100) + '%'],
          ].map(([label, value]) => <View key={label} style={styles.summaryStat}><Text style={styles.budgetStatLabel}>{label}</Text><Text style={styles.budgetStatValue}>{value}</Text></View>)}
        </View>
      </PlanningSection>

      {shared.recommendations?<PlanningSection title="Prepared project recommendations" description="Prepared from confirmed pieces and current resources. Review each proposal before saving.">
        <Text style={styles.emptyBody}>{shared.recommendations.local?.character.mode==='known_target_preserved'?'Your target character is preserved.':'Character compatibility is ready for review.'} Resource matches: {shared.recommendations.local?.resources.length??0} pieces.</Text>
        <Text style={styles.emptyBody}>Approved material options: {shared.recommendations.materials?.pieces.reduce((sum,p)=>sum+p.suggestions.length,0)??0}. Unapproved draft materials are excluded.</Text>
        {shared.recommendations.budget?<Text style={styles.emptyBody}>Budget draft: {formatPeso(shared.recommendations.budget.state.budget_total/100)}; reserve {formatPeso(shared.recommendations.budget.state.contingency/100)}. These are ceilings, not confirmed prices.</Text>:null}
        {shared.recommendations.local?.initial_plan?<Text style={styles.emptyBody}>Initial plan: {shared.recommendations.local.initial_plan.changes.length} proposed tasks. Tasks are saved only after acceptance.</Text>:null}
        {shared.recommendations.errors.map(text=><Text key={text} style={styles.emptyBody}>{text}</Text>)}
        <Button title="Review build and task proposals" sentenceCase onPress={()=>onOpenPlanning?.('build')}/>
      </PlanningSection>:null}
      <PlanningSection title="AI planning tools" description="Review budget, character, materials and build proposals using the current project information.">
        <View style={styles.toolGrid}>
        {([
          { key:'budget', name: 'Budget Guidance', icon: 'calculator-outline', description: 'Separate estimates, spending and allocation decisions.', action: 'Open budget planning', status:guidance?'Available · saved plan':'Needs information · create or load guidance', available: !!onOpenPlanning },
          { key:'character', name: 'Character and Resource Matching', icon: 'people-outline', description: 'Explainable local matching against existing variant specifications.', action: 'Find a character', status:'Available · local matching, prices unknown', available: !!onOpenPlanning },
          { key:'attire', name: 'Attire and Materials', icon: 'shirt-outline', description: 'Review detections and draft catalog material suggestions.', action: 'Review attire and materials', status:shared.context?.review?.confirmed?'Completed · pieces confirmed; material service needs connection':'Needs information · review costume pieces', available: !!onOpenPlanning },
          { key:'build', name: 'Build and Task Planning', icon: 'checkbox-outline', description: 'Editable task proposals with selective re-planning.', action: 'Open full planner', status:'Available · manual tasks; AI requires service and per-request consent', available: !!onOpenPlanning },
        ] as const).map(tool => <View key={tool.name} style={[styles.toolCard, styles.toolGridCard]}>
          <Ionicons name={tool.icon} size={24} color={colors.primary} />
          <Text style={styles.helperTitle}>{tool.name}</Text>
          <Text style={styles.sectionDescription}>{tool.description}</Text>
          <Text style={styles.budgetStatLabel}>{tool.status}</Text>
          {tool.available && onOpenPlanning ? <Button sentenceCase title={tool.action} variant="secondary" onPress={()=>onOpenPlanning(tool.key)} fullWidth /> : null}
        </View>)}
        </View>
      </PlanningSection>

      <PlanningSection title="Project components" description="Review each costume piece, mark what you own and choose how to get the rest.">
        <Text style={styles.breakdownRow}>{getReviewForProject(projectId)?.confirmed ? 'Confirmed' : 'Draft'}: {getReviewForProject(projectId)?.components.length ?? 0} pieces · Owned: {getReviewForProject(projectId)?.components.filter(c => c.value.plan === 'own').length ?? 0} · Missing: {getReviewForProject(projectId)?.components.filter(c => c.value.plan !== 'own').length ?? 0}</Text>
        {getReviewForProject(projectId)?.components.map(component => <View key={component.id} style={styles.toolCard}>
          <Text style={styles.helperTitle}>{component.value.name}</Text>
          <Text style={styles.breakdownRow}>{component.value.type} · {component.value.plan === 'own' ? 'Owned' : 'Missing'} · {component.value.plan === 'own' ? 'Use an owned item' : component.value.plan.toUpperCase()}</Text>
          <Text style={styles.breakdownRow}>{component.value.notes || 'No description added.'}</Text>
          <Text style={styles.breakdownRow}>Material: {component.value.material || 'Not specified'}</Text>
          <Text style={styles.breakdownRow}>Project tools: {shared.context?.tools.length ? shared.context.tools.join(', ') : 'Not specified'}</Text>
          <Text style={styles.breakdownRow}>Confirmed price: {guidance?.state.slots[`component:${component.id}`]?.planned != null ? formatPeso(guidance.state.slots[`component:${component.id}`].planned! / 100) : 'unknown'}</Text>
        </View>)}
        {onCheckPieces ? <>
          <Button sentenceCase title="Edit components" variant="secondary" onPress={() => onCheckPieces(projectId)} fullWidth />
          <Button sentenceCase title="Add component" variant="tertiary" onPress={() => onCheckPieces(projectId)} fullWidth />
        </> : null}
        <Text style={styles.breakdownRow}>An image is optional. Add or edit pieces manually in Check pieces.</Text>
      </PlanningSection>

      <PlanningSection title="Task overview">
        <Text style={styles.breakdownRow}>{completedCount} completed · {projectTasks.filter(t => !t.superseded_at && t.status !== 'completed' && t.status !== 'skipped' && t.due_date && t.due_date < getTodayLocal()).length} overdue · {projectTasks.filter(t => !t.superseded_at && t.status !== 'completed' && t.status !== 'skipped' && (!t.due_date || t.due_date >= getTodayLocal())).length} upcoming or unscheduled</Text>
        <Text style={styles.breakdownRow}>Task progress: {completedCount}/{projectTasks.length} completed</Text>
        {projectTasks.filter(t => !t.superseded_at && t.status !== 'completed' && t.status !== 'skipped').slice(0, 3).map(task => <Text key={task.task_id} style={styles.breakdownRow}>{task.task_description}{task.due_date ? ` · Due ${task.due_date}` : ' · No deadline'}</Text>)}
        {projectTasks.length === 0 ? <Text style={styles.sectionDescription}>No tasks yet. Add your first task below or review component tasks in Planning.</Text> : null}
        {onOpenPlanning ? <Button sentenceCase title="Open full planner" variant="secondary" onPress={() => onOpenPlanning?.()} fullWidth /> : null}
      </PlanningSection>

      {/* Event Linking Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Linked Event</Text>
        {linkedEvent ? (
          <StandardCard style={styles.eventCard}>
            <View style={styles.eventHeader}>
              <View style={styles.eventInfo}>
                <Ionicons name="calendar-outline" size={20} color={colors.primary} />
                <View style={styles.eventTextWrap}>
                  <Text style={styles.eventName} numberOfLines={1}>{linkedEvent.name}</Text>
                  <Text style={styles.eventDate}>{linkedEvent.start_date}</Text>
                </View>
              </View>
              <Button
                title="Unlink"
                variant="tertiary"
                onPress={() => handleLinkEvent(null)}
              />
            </View>
            {/* FE-7 Step 5: entry point into the linked event's meetups */}
            {onOpenMeetups ? (
              <Button
                title="Meetups"
                variant="secondary"
                onPress={() => onOpenMeetups(linkedEvent.id)}
                fullWidth
              />
            ) : null}
          </StandardCard>
        ) : (
          <>
            <Text style={styles.sectionEmpty}>Link to a confirmed event to track milestones and build an itinerary</Text>
            {showEventPicker ? (
              <View style={styles.pickerWrap}>
                {confirmedEvents.length === 0 ? (
                  <Text style={styles.pickerEmpty}>No confirmed events available</Text>
                ) : (
                  <>
                    {confirmedEvents.map((event) => (
                      <TouchableOpacity
                        key={event.id}
                        style={styles.pickerOption}
                        onPress={() => handleLinkEvent(event.id)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.pickerOptionText} numberOfLines={1}>{event.name}</Text>
                        <Text style={styles.pickerOptionDate}>{event.start_date}</Text>
                      </TouchableOpacity>
                    ))}
                  </>
                )}
                <Button
                  title="Cancel"
                  variant="tertiary"
                  onPress={() => setShowEventPicker(false)}
                  fullWidth
                />
              </View>
            ) : (
              <Button
                title="Link Event"
                variant="secondary"
                onPress={() => setShowEventPicker(true)}
                fullWidth
              />
            )}
          </>
        )}
      </View>

      {/* Milestones Section */}
      {linkedEvent ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Milestones</Text>
          
          {projectMilestones.length === 0 && (
            <Text style={styles.sectionEmpty}>No milestones yet — add your first countdown checkpoint</Text>
          )}

          {projectMilestones.map((milestone) => (
            <StandardCard key={milestone.milestone_id} style={styles.milestoneCard}>
              <TouchableOpacity
                style={styles.milestoneRow}
                onPress={() => toggleMilestone(milestone.milestone_id)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={milestone.is_complete ? 'checkmark-circle' : 'ellipse-outline'}
                  size={22}
                  color={milestone.is_complete ? colors.success : colors.textSecondary}
                />
                <View style={styles.milestoneTextWrap}>
                  <Text style={[styles.milestoneLabel, milestone.is_complete && styles.milestoneLabelDone]} numberOfLines={1}>
                    {milestone.label}
                  </Text>
                  <Text style={styles.milestoneDate}>{milestone.target_date}</Text>
                </View>
              </TouchableOpacity>
            </StandardCard>
          ))}

          <View style={styles.inlineForm}>
            <TextInputField
              label="Milestone label"
              value={newMilestoneLabel}
              onChangeText={setNewMilestoneLabel}
              placeholder="e.g. Finish wig styling"
            />
            <DateInput
              label="Target date"
              value={newMilestoneDate}
              onChange={setNewMilestoneDate}
              maxDate={linkedEvent.start_date}
            />
            {milestoneError ? <Text style={styles.errorText}>{milestoneError}</Text> : null}
            <Button title="Add Milestone" variant="secondary" onPress={handleAddMilestone} fullWidth />
          </View>
        </View>
      ) : null}

      <StandardCard style={styles.readinessCard}>
        <View style={styles.readinessHeader}>
          <Text style={styles.sectionTitle}>Readiness</Text>
          <Text style={styles.readinessScore}>{Math.round(readiness.readiness_score * 100)}%</Text>
        </View>
        <View style={styles.barTrack}>
          <View
            style={[
              styles.barFill,
              { width: `${Math.round(readiness.readiness_score * 100)}%`, backgroundColor: readiness.readiness_score >= 0.6 ? colors.success : readiness.readiness_score >= 0.3 ? colors.warning : colors.error },
            ]}
          />
        </View>
        <View style={styles.readinessBreakdown}>
          <Text style={styles.breakdownRow}>
            Tasks: {completedCount}/{projectTasks.length} done ({projectTasks.length > 0 ? Math.round((completedCount / projectTasks.length) * 100) : 0}%)
          </Text>
          <Text style={styles.breakdownRow}>
            Components still in progress: {readiness.missing_components.length}
          </Text>
          <Text style={styles.breakdownRow}>
            Budget: {Math.round(readiness.budget_utilization)}% utilized
          </Text>
        </View>
        <Text style={styles.timestamp}>
          {READINESS_FORMULA}
        </Text>
      </StandardCard>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3D Preview</Text>
        <OwnedOutfitPanel accountId={user?.email} projectId={projectId}
          items={inventory.items} inventoryLoaded={inventory.isLoaded} offline={inventory.isOffline}
          initialBody={user?.base_body_selection} extractedOutfit={project.extracted_outfit ?? variant?.extracted_outfit}
          onInteractionChange={setInteracting} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Tasks</Text>
          <Text style={styles.sectionCount}>{completedCount}/{projectTasks.length}</Text>
        </View>

        {projectTasks.length === 0 && (
          <Text style={styles.sectionEmpty}>No tasks yet — add the first one below.</Text>
        )}

        {projectTasks.map((task) => (
          <StandardCard key={task.task_id} style={styles.taskCard}>
            <View style={styles.taskRow}>
              <View style={styles.taskTextWrap}>
                <Text style={[styles.taskText, task.status === 'completed' && styles.taskTextDone]} numberOfLines={2}>
                  {task.task_description}
                </Text>
                <View style={styles.taskMeta}>
                  {task.difficulty_rating != null && (
                    <Text style={styles.taskMetaText}>Difficulty {task.difficulty_rating}/5</Text>
                  )}
                  {task.estimated_time_hours != null && (
                    <Text style={styles.taskMetaText}>~{task.estimated_time_hours}h</Text>
                  )}
                  {task.technique_tags != null && task.technique_tags.length > 0 && (
                    <Text style={styles.taskMetaText}>{task.technique_tags.join(', ')}</Text>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={[styles.taskAction, task.status === 'completed' && styles.taskActionDone]}
                onPress={() => setTaskStatus(task.task_id, NEXT_TASK_STATUS[task.status])}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={task.status === 'completed' ? 'checkmark-circle' : task.status === 'in-progress' ? 'time' : 'ellipse-outline'}
                  size={18}
                  color={task.status === 'completed' ? colors.backgroundLight : colors.primary}
                />
                <Text style={[styles.taskActionText, task.status === 'completed' && styles.taskActionTextDone]}>
                  {nextActionLabel(task.status)}
                </Text>
              </TouchableOpacity>
            </View>
          </StandardCard>
        ))}

        <View style={styles.inlineForm}>
          <TextInputField
            value={newTaskText}
            onChangeText={setNewTaskText}
            placeholder="New task description"
          />
          <Button title="Add Task" variant="secondary" onPress={handleAddTask} fullWidth />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Budget</Text>
        {shared.error ? <Text accessibilityRole="alert" style={{ color: colors.error }}>Guidance could not be read: {shared.error}. Values below are legacy local entries only.</Text> : null}
        {shared.context?.warnings.filter(w => w.startsWith('Budget unavailable')).map(w => <Text key={w} accessibilityRole="alert" style={{ color: colors.error }}>{w}</Text>)}
        <Text style={{ color: colors.textSecondary }}>{guidance ? 'Saved guidance ledger. Legacy local entries below are shown separately and are not added again.' : 'Local budget entries. Open Planning for confirmed-component allocations.'}</Text>
        {onOpenPlanning ? <Button title="Open budget planning" onPress={() => onOpenPlanning?.('budget')} /> : null}

        <StandardCard style={styles.budgetCard}>
          <View style={styles.budgetRow}>
            <View style={styles.budgetStat}>
              <Text style={styles.budgetStatLabel}>{guidance ? 'Guidance total' : 'Stated budget'}</Text>
              <Text style={styles.budgetStatValue}>{guidance ? formatPeso(guidance.state.budget_total / 100) : project.stated_budget != null ? formatPeso(project.stated_budget) : '—'}</Text>
            </View>
            <View style={styles.budgetStat}>
              <Text style={styles.budgetStatLabel}>{guidance ? 'Known confirmed prices' : 'Planned items'}</Text>
              <Text style={styles.budgetStatValue}>{formatPeso(planned)}</Text>
            </View>
            <View style={styles.budgetStat}>
              <Text style={styles.budgetStatLabel}>Spent</Text>
              <Text style={[styles.budgetStatValue, { color: spent > 0 ? colors.error : colors.textPrimary }]}>
                {formatPeso(spent)}
              </Text>
            </View>
            <View style={styles.budgetStat}>
              <Text style={styles.budgetStatLabel}>Remaining</Text>
              <Text style={[styles.budgetStatValue, { color: remaining < 0 ? colors.error : colors.success }]}>
                {formatPeso(remaining)}
              </Text>
            </View>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${budgetPct}%`, backgroundColor: budgetPct >= 80 ? colors.error : colors.warning }]} />
          </View>
        </StandardCard>

        {projectBudget.map((item) => (
          <StandardCard key={item.budget_line_item_id} style={styles.budgetLine}>
            <View style={styles.budgetLineHeader}>
              <Text style={styles.budgetLineName} numberOfLines={1}>{item.item_name}</Text>
              <Tag type="category" label={item.category} />
            </View>
            <View style={styles.budgetLineAmounts}>
              <Text style={styles.budgetLinePlanned}>{item.generated?'Historical heuristic (unverified; excluded from planned totals)':'planned'} {formatPeso(item.planned_amount)}</Text>
              <Text style={[styles.budgetLineActual, item.actual_amount > 0 && { color: colors.primary }]}>
                spent {formatPeso(item.actual_amount)}
              </Text>
            </View>
          </StandardCard>
        ))}

        {!guidance ? <StandardCard style={styles.inlineFormCard}>
          <Text style={styles.inlineFormTitle}>Add local budget line item</Text>
          <View style={styles.categoryRow}>
            {CATEGORY_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[styles.categoryChip, newCategory === option.key && styles.categoryChipActive]}
                onPress={() => setNewCategory(option.key)}
                activeOpacity={0.7}
              >
                <Text style={[styles.categoryChipText, newCategory === option.key && styles.categoryChipTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInputField value={newItemName} onChangeText={setNewItemName} placeholder="Item name" />
          <View style={styles.amountRow}>
            <View style={styles.amountField}>
              <TextInputField value={newPlanned} onChangeText={setNewPlanned} placeholder="Planned (₱)" keyboardType="numeric" />
            </View>
            <View style={styles.amountField}>
              <TextInputField value={newActual} onChangeText={setNewActual} placeholder="Spent (₱)" keyboardType="numeric" />
            </View>
          </View>
          <Button title="Add Budget Item" variant="tertiary" disabled={shared.loading || !!shared.error} onPress={handleAddBudgetItem} fullWidth />
        </StandardCard> : null}
      </View>
    </ScrollView>{user?.is_cosplayer?<FloatingAssistant key={`${user.email}:${projectId}`} account={user.email} projectId={projectId} onChanged={shared.reload}/>:null}</View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  headerCard: {
    marginBottom: spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  pageActions: { gap: spacing.sm, marginTop: spacing.lg },
  toolGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  toolGridCard: { flexGrow: 1, flexBasis: 280 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  summaryStat: { flexGrow: 1, flexBasis: 220, minWidth: 0, gap: spacing.xs },
  toolCard: { borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.lg, padding: spacing.md, gap: spacing.sm, minWidth: 0 },
  headerMeta: {
    flex: 1,
  },
  projectName: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.md,
    flexShrink: 1,
  },
  projectSub: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  headerTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  readinessCard: {
    marginBottom: spacing.lg,
  },
  readinessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  readinessScore: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: '700',
  },
  barTrack: {
    height: 10,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  readinessBreakdown: {
    marginTop: spacing.md,
  },
  breakdownRow: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  timestamp: {
    ...typography.caption,
    color: colors.textDisabled,
    marginTop: spacing.md,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.md,
  },
  sectionCount: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
  },
  sectionEmpty: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  bodyTypeSection: {
    marginBottom: spacing.lg,
  },
  sectionDescription: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  taskCard: {
    marginBottom: spacing.sm,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  taskTextWrap: {
    flex: 1,
  },
  taskText: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  taskTextDone: {
    color: colors.textDisabled,
    textDecorationLine: 'line-through',
  },
  taskMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  taskMetaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  taskAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 44,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  taskActionDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  taskActionText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  taskActionTextDone: {
    color: colors.backgroundLight,
  },
  inlineForm: {
    marginTop: spacing.md,
  },
  budgetCard: {
    marginBottom: spacing.md,
  },
  budgetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  budgetStat: {
    flexBasis: 220,
    flexGrow: 1,
    minWidth: 0,
    marginBottom: spacing.md,
  },
  budgetStatLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  budgetStatValue: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '700',
    marginTop: 2,
  },
  budgetLine: {
    marginBottom: spacing.sm,
  },
  budgetLineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  budgetLineName: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '600',
    flex: 1,
  },
  budgetLineAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  budgetLinePlanned: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  budgetLineActual: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  inlineFormCard: {
    marginTop: spacing.md,
  },
  inlineFormTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  categoryChip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  categoryChipTextActive: {
    color: colors.backgroundLight,
  },
  amountRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  amountField: {
    flexGrow: 1,
    flexBasis: 200,
    minWidth: 0,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  emptyBody: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  eventCard: {
    marginBottom: spacing.sm,
  },
  eventHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  eventTextWrap: {
    flex: 1,
  },
  eventName: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  eventDate: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  pickerWrap: {
    gap: spacing.sm,
  },
  pickerEmpty: {
    ...typography.body,
    color: colors.textDisabled,
    textAlign: 'center',
    padding: spacing.lg,
  },
  pickerOption: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundLight,
  },
  pickerOptionText: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  pickerOptionDate: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  milestoneCard: {
    marginBottom: spacing.sm,
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  milestoneTextWrap: {
    flex: 1,
  },
  milestoneLabel: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  milestoneLabelDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  milestoneDate: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
  briefSummary: {
    marginTop: spacing.sm,
  },
  briefDetail: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  noCharacterState: {
    paddingVertical: spacing.md,
  },
  noCharacterContent: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  noCharacterTitle: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  noCharacterSub: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  chooseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primary + '15',
    borderRadius: borderRadius.full,
  },
  chooseButtonText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  helperCard: {
    marginBottom: spacing.sm,
  },
  helperCardDisabled: {
    opacity: 0.6,
  },
  helperCardDisabledCombined: {
    marginBottom: spacing.sm,
    opacity: 0.6,
  },
  helperContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  helperText: {
    flex: 1,
  },
  helperTitle: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  helperSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs / 2,
  },
});
