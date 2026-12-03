/**
 * ForgeMind - Projects Context
 * Account-scoped local project state, hydrated before it can be written.
 * Mutations: create project, add task, change task status, add budget line item.
 */

import React, { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { referenceReviewCurrent } from '../utils/referenceRecovery';
import { applyTaskAnswer, applyPieceAnswer, applyToolsAnswer, validateAssistantDraft, type AssistantDraft } from '../utils/assistantDrafts';
import { validateTaskGraph, deleteTask as deleteTaskPure, moveTaskEarlier as moveTaskEarlierPure } from '../utils/dynamicPlanning';
import { Project, Task, BudgetLineItem, ProjectStatus, TaskStatus, BudgetCategory } from '../types/projects';
import { ProjectMilestone } from '../types/milestones';
import { useEvents } from './EventsContext';
import { useUser } from './UserContext';
import { referenceReviews } from '../services/ReferenceExtractionService';
import type { ReferenceReview } from '../types/referenceExtraction';
import type { PlanningBriefInput } from '../types/planningBrief';
import { planningBriefs } from '../services/PlanningBriefService';
import { saveConnectedBrief } from '../utils/projectBriefConnection';
import {deleteLocalProject,deletedProjectIds,retryDeletionCleanup} from '../utils/projectDeletion';
import {removeServerProject,refreshDeletedProjects} from '../services/ProjectDeletionService';
import { saveProposalDecision } from '../utils/proposalHistory';
import {recoverMissingProjects} from '../services/ProjectRecoveryService';
import {approveSchedule} from '../utils/reviewedSchedule';
import { decideTaskChange, type ProjectChangeProposal } from '../utils/projectChangeProposals';
import { createProject, setProjectCharacter as setProjectCharacterPure, setProjectCustomCharacter as setProjectCustomCharacterPure, setReferenceBrief as setReferenceBriefPure, setLinkedEvent as setLinkedEventPure, type NewProjectInput } from '../utils/projectUpdates';

export type { NewProjectInput };

interface NewBudgetInput {
  item_name: string;
  category: BudgetCategory;
  planned_amount: number;
  actual_amount: number;
}

interface ProjectsContextValue {
  applyAssistantAnswer: (projectId: string, draft: AssistantDraft | AssistantDraft[], undo?: boolean) => Promise<void>;
  approveTaskSchedule: (projectId:string,expected:string,hours:number,buffer:number)=>void;
  recoverProjects: () => Promise<number>;
  deletionNotice: string | null;
  deleteProject: (projectId:string) => Promise<void>;
  deleteTask: (taskId:string) => void;
  moveTaskEarlier: (taskId:string) => void;
  editTask: (taskId: string, changes: Pick<Task, 'task_description' | 'task_order' | 'priority' | 'dependencies' | 'locked' | 'estimated_time_hours'>) => void;
  decideProposal: (proposal: ProjectChangeProposal, accept: boolean) => Promise<void>;
  confirmProjectReview: (projectId: string) => Promise<void>;
  saveProjectBrief: (project: Project, input: PlanningBriefInput, today: string) => Promise<Project>;
  getReviewForProject: (projectId: string) => ReferenceReview | null;
  reviewLoadError: string | null;
  isLoaded: boolean;
  storageError: string | null;
  projects: Project[];
  tasks: Task[];
  budgetItems: BudgetLineItem[];
  milestones: ProjectMilestone[];
  addProject: (input: NewProjectInput) => Project;
  setReferenceBrief: (projectId: string, briefId: string) => void;
  /** FLOW-2b: Update project with chosen character and variant */
  setProjectCharacter: (projectId: string, characterId: string, variantId: string) => void;
  /** FLOW-2b PART 6 Task B: Update project with chosen custom character (stores snapshot) */
  setProjectCustomCharacter: (projectId: string, customCharacterId: string, name: string, series: string, image?: string) => void;
  addTask: (projectId: string, description: string) => void;
  setTaskStatus: (taskId: string, status: TaskStatus) => void;
  addBudgetItem: (projectId: string, input: NewBudgetInput) => void;
  setLinkedEvent: (projectId: string, eventId: string | null) => { success: boolean; error?: string };
  addMilestone: (projectId: string, label: string, targetDate: string) => { success: boolean; error?: string };
  toggleMilestone: (milestoneId: string) => void;
  getTasksForProject: (projectId: string) => Task[];
  getBudgetForProject: (projectId: string) => BudgetLineItem[];
  getMilestonesForProject: (projectId: string) => ProjectMilestone[];
}

const ProjectsContext = createContext<ProjectsContextValue | undefined>(undefined);

const nowIso = () => new Date().toISOString();

export const ProjectsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useUser();
  const activeAccount = useRef(user?.email);
  activeAccount.current = user?.email;
  const foundationSaving = useRef(false);
  const [deletionNotice,setDeletionNotice]=useState<string|null>(null);
  const [foundationEpoch, setFoundationEpoch] = useState(0);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [budgetItems, setBudgetItems] = useState<BudgetLineItem[]>([]);
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const storageKey = user?.email ? `@forgemind:projects:v1:${encodeURIComponent(user.email.toLowerCase())}` : null;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const writes = useRef<Promise<unknown>>(Promise.resolve());
  const [reviews, setReviews] = useState<{ key: string; values: Record<string, ReferenceReview | null> }>({ key: '', values: {} });
  const [reviewRevision, setReviewRevision] = useState(0);
  const [reviewLoadError, setReviewLoadError] = useState<string | null>(null);
  useEffect(() => referenceReviews.subscribe(() => setReviewRevision(value => value + 1)), []);
  useEffect(() => {
    let active = true;
    setReviewLoadError(null);
    if (!storageKey || loadedKey !== storageKey || !user) return;
    void Promise.all(projects.map(async project => [project.project_id, await referenceReviews.load(user.email, project.reference_brief_id ?? project.project_id)] as const))
      .then(entries => { if (active) setReviews({ key: storageKey, values: Object.fromEntries(entries) }); })
      .catch(error => { if (active) { setReviews({ key: storageKey, values: {} }); setReviewLoadError(`Could not load confirmed components. ${error.message}`); } });
    return () => { active = false; };
  }, [storageKey, loadedKey, projects, reviewRevision]);
  
  const { getEventById } = useEvents();

  useEffect(() => {
    let active = true;
    setLoadedKey(null); setStorageError(null);setDeletionNotice(null);
    setProjects([]); setTasks([]); setBudgetItems([]); setMilestones([]);
    if (!storageKey || !user) return;
    const account = user.email;
    (async () => {
      try {
        const removed=await refreshDeletedProjects(account,user.user_id);
        await retryDeletionCleanup(AsyncStorage,account);
        const raw = await AsyncStorage.getItem(storageKey);
        const saved = raw ? JSON.parse(raw) : null;
        if (saved && (saved.version !== 1 || !Array.isArray(saved.projects) || !Array.isArray(saved.tasks) || !Array.isArray(saved.budgetItems) || !Array.isArray(saved.milestones))) {
          throw new Error('Saved project data has an unsupported format.');
        }
        if (!active) return;
        for(const project of saved?.projects??[])if(removed.includes(project.project_id))await deleteLocalProject(AsyncStorage,account,project);
        if (!active) return;
        const activeIds=new Set((saved?.projects??[]).filter((p:Project)=>!removed.includes(p.project_id)).map((p:Project)=>p.project_id));
        setProjects(saved ? saved.projects.filter((p: Project) => p.user_id === account&&!removed.includes(p.project_id)) : []);
        setTasks((saved?.tasks ?? []).filter((t:Task)=>activeIds.has(t.project_id)));
        setBudgetItems((saved?.budgetItems ?? []).filter((b:BudgetLineItem)=>activeIds.has(b.project_id)));
        setMilestones((saved?.milestones ?? []).filter((m:ProjectMilestone)=>activeIds.has(m.project_id)));
        setLoadedKey(storageKey);
      } catch (error) { if (active) setStorageError(`Could not load projects. ${(error as Error).message}`); }
    })();
    return () => { active = false; };
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey || loadedKey !== storageKey || foundationSaving.current) return;
    let active = true;
    const snapshot = JSON.stringify({ version: 1, projects, tasks, budgetItems, milestones });
    writes.current = writes.current.catch(() => undefined).then(async () => {
      const removed=await deletedProjectIds(AsyncStorage,user!.email),value=JSON.parse(snapshot);
      value.projects=value.projects.filter((p:Project)=>!removed.includes(p.project_id));for(const section of ['tasks','budgetItems','milestones'])value[section]=value[section].filter((r:any)=>!removed.includes(r.project_id));
      await AsyncStorage.setItem(storageKey,JSON.stringify(value));
    });
    writes.current.then(() => { if (active) setStorageError(null); })
      .catch(error => { if (active) setStorageError(`Could not save projects. ${error.message}`); });
    return () => { active = false; };
  }, [storageKey, loadedKey, projects, tasks, budgetItems, milestones, foundationEpoch]);

  const addProject = (input: NewProjectInput): Project => {
    if (!user || loadedKey !== storageKey) throw new Error('Wait for your projects to load before creating one.');
    const project = createProject(input, user.email);
    setProjects((prev) => [project, ...prev]);
    return project;
  };
  const recoverProjects=async()=>{
    if(!user?.user_id||loadedKey!==storageKey||foundationSaving.current)throw Error('Sign in and wait for project saves to finish.');
    foundationSaving.current=true;const account=user.email;
    try{await writes.current.catch(()=>undefined);const result=await recoverMissingProjects(account,user.user_id);
      if(activeAccount.current===account){setProjects(result.snapshot.projects);setTasks(result.snapshot.tasks);setBudgetItems(result.snapshot.budgetItems);setMilestones(result.snapshot.milestones);setReviewRevision(n=>n+1);}
      return result.count;
    }finally{foundationSaving.current=false;setFoundationEpoch(n=>n+1);}
  };
  const deleteProject=async(projectId:string)=>{
    const project=projects.find(p=>p.project_id===projectId&&p.user_id===user?.email);
    if(!user?.user_id||loadedKey!==storageKey||foundationSaving.current||!project)throw Error('Sign in and wait for this project to load.');
    const account=user.email,owner=user.user_id;foundationSaving.current=true;setDeletionNotice(null);
    const write=writes.current.catch(()=>undefined).then(async()=>{
      if(activeAccount.current!==account)throw Error('Account changed. Sign in again before deleting.');
      await removeServerProject(project,owner);
      const {snapshot,cleanupPending}=await deleteLocalProject(AsyncStorage,account,project);
      if(activeAccount.current===account){setDeletionNotice('Project deleted: '+project.project_name);setProjects(snapshot.projects);setTasks(snapshot.tasks);setBudgetItems(snapshot.budgetItems);setMilestones(snapshot.milestones);setStorageError(cleanupPending?'Project deleted. Some local copies need cleanup on the next reload.':null);}
    });writes.current=write;try{await write;}finally{foundationSaving.current=false;setFoundationEpoch(n=>n+1);}
  };
  const applyAssistantAnswer = async (projectId: string, input: AssistantDraft | AssistantDraft[], undo = false) => {
    if (!user || loadedKey !== storageKey || foundationSaving.current) throw Error('Wait for project saves to finish.');
    const account = user.email, key = storageKey!;
    foundationSaving.current = true;
    const write = writes.current.catch(() => undefined).then(async () => {
      if (activeAccount.current !== account) throw Error('Account changed.');
      const raw = await AsyncStorage.getItem(key);
      if (!raw) throw Error('Saved project is missing.');
      const snapshot = JSON.parse(raw);
      const project: Project | undefined = snapshot.projects.find((p: Project) => p.project_id === projectId && p.user_id === account);
      if (!project) throw Error('Project is unavailable.');
      const at = nowIso();
      let oldReview: ReferenceReview | null = null, nextReview: ReferenceReview | null = null;
      const drafts = Array.isArray(input) ? input : [input];
      if (!drafts.length || drafts.length > 80 || new Set(drafts.map(d=>d.kind+':'+d.target)).size!==drafts.length) throw Error('Invalid answer list.');
      drafts.forEach(validateAssistantDraft);
      const oldBrief = project.reference_brief_id ? await planningBriefs.get(account, project.reference_brief_id) : null;
      let nextBrief = oldBrief;
      for (const draft of drafts) {
      if (draft.kind === 'task_status') snapshot.tasks = applyTaskAnswer(snapshot.tasks, projectId, draft, undo, at);
      else if (draft.kind === 'project_tools') {
        if (!nextBrief) throw Error('Project brief is missing.');
        nextBrief = applyToolsAnswer(nextBrief, draft, undo);
      } else {
        if (!project.reference_brief_id) throw Error('Project pieces are missing.');
        if (!oldReview) oldReview = await referenceReviews.load(account, project.reference_brief_id);
        if (!oldReview) throw Error('Project pieces are missing.');
        nextReview = applyPieceAnswer(nextReview ?? oldReview, draft, undo, at);
      }
      }
      const reason = undo ? 'Undo from your answer' : 'from your answer';
      const next = { ...project, updated_at: at, change_history: [...(project.change_history ?? []), { proposal_id: `answer-${Date.now()}-${Math.random().toString(36).slice(2)}`, status: 'accepted' as const, reason, at, component_ids: drafts.filter(d=>['wig_material','piece_material','piece_approach'].includes(d.kind)).map(d=>d.target), task_ids: drafts.filter(d=>d.kind==='task_status').map(d=>d.target) }] };
      snapshot.projects = snapshot.projects.map((p: Project) => p.project_id === projectId ? next : p);
      let briefSaved = false, reviewSaved = false;
      const saveBrief = async (brief: NonNullable<typeof oldBrief>) => planningBriefs.save(account, brief, at.slice(0,10), brief.brief_id, brief.status, projectId);
      try {
        if (nextBrief && nextBrief !== oldBrief) { await saveBrief(nextBrief); briefSaved = true; }
        if (nextReview) { await referenceReviews.save(account, nextReview, oldReview); reviewSaved = true; }
        await AsyncStorage.setItem(key, JSON.stringify(snapshot));
      } catch (e) {
        if (reviewSaved && nextReview && oldReview) await referenceReviews.save(account, oldReview, nextReview);
        if (briefSaved && oldBrief) await saveBrief(oldBrief);
        throw e;
      }
      if (activeAccount.current === account) { setProjects(snapshot.projects); setTasks(snapshot.tasks); }
    });
    writes.current = write;
    try { await write; } finally { foundationSaving.current = false; setFoundationEpoch(n => n + 1); }
  };
  const editTask = (taskId: string, changes: Pick<Task, 'task_description' | 'task_order' | 'priority' | 'dependencies' | 'locked' | 'estimated_time_hours'>) => {
    if(changes.estimated_time_hours!==undefined&&changes.estimated_time_hours!==null&&(!Number.isFinite(changes.estimated_time_hours)||changes.estimated_time_hours<=0||changes.estimated_time_hours>999.99))throw Error('Effort must be positive hours up to 999.99, or blank for unknown.');
    if (!user || loadedKey !== storageKey || foundationSaving.current) throw Error('Wait for project saves to finish.');
    const task = tasks.find(t => t.task_id === taskId);
    if (!task || !projects.some(p => p.project_id === task.project_id && p.user_id === user.email) || task.superseded_at || !changes.task_description.trim() || changes.task_description.length > 500 || !Number.isSafeInteger(changes.task_order) || changes.task_order < 0) throw Error('Invalid task edit.');
    const updated = { ...task, ...changes, user_edited:true, updated_at:nowIso(), history:[...(task.history ?? []),{at:nowIso(),status:task.status,reason:'User edited task'}] };
    const next = tasks.map(t => t.task_id === taskId ? updated : t);
    validateTaskGraph(next.filter(t => t.project_id === task.project_id));
    setTasks(next);
  };
  const moveTaskEarlier = (taskId:string) => {
    const task=tasks.find(t=>t.task_id===taskId);
    if(!user||loadedKey!==storageKey||foundationSaving.current||!task||!projects.some(p=>p.project_id===task.project_id&&p.user_id===user.email))throw Error('Wait for your project to load.');
    setTasks(moveTaskEarlierPure(tasks,taskId,task.project_id,nowIso()));
  };
  const deleteTask = (taskId:string) => {
    const task=tasks.find(t=>t.task_id===taskId);
    if(!user||loadedKey!==storageKey||foundationSaving.current||!task||!projects.some(p=>p.project_id===task.project_id&&p.user_id===user.email))throw Error('Wait for your project to load.');
    setTasks(deleteTaskPure(tasks,taskId,task.project_id,nowIso()));
  };

  const saveProjectBrief = async (project: Project, input: PlanningBriefInput, today: string): Promise<Project> => {
    if (!user || loadedKey !== storageKey || project.user_id !== user.email) throw new Error('Wait for your projects to load.');
    if (foundationSaving.current) throw new Error('A briefing save is already in progress.');
    foundationSaving.current = true;
    const account = user.email;
    const write = writes.current.catch(() => undefined).then(() => saveConnectedBrief(AsyncStorage, planningBriefs, account, project, input, today));
    writes.current = write;
    try {
      const saved = await write;
      // Persistence, rather than a timer, is the success boundary.
      if (activeAccount.current === account) setProjects(prev => [saved, ...prev.filter(p => p.project_id !== saved.project_id)]);
      return saved;
    } catch (error) { if (activeAccount.current === account) setStorageError(`Could not save project brief. ${(error as Error).message}`); throw error; }
    finally { foundationSaving.current = false; setFoundationEpoch(n => n + 1); }
  };

  const decideProposal = async (proposal: ProjectChangeProposal, accept: boolean) => {
    if (!user || loadedKey !== storageKey || foundationSaving.current) throw new Error('Wait for project saves to finish.');
    const account = user.email, key = storageKey!;
    foundationSaving.current = true;
    const write = writes.current.catch(() => undefined).then(async () => {
      const raw = await AsyncStorage.getItem(key);
      if (!raw) throw new Error('Saved project is missing.');
      const snapshot = JSON.parse(raw);
      const project: Project | undefined = snapshot.projects.find((p: Project) => p.project_id === proposal.project_id && p.user_id === account);
      if (!project) throw new Error('Project not found for this account.');
      if (project.change_history?.some(h => h.proposal_id === proposal.id)) throw new Error('Proposal already decided.');
      const review = project.reference_brief_id ? await referenceReviews.load(account, project.reference_brief_id) : null;
      const decision = decideTaskChange(proposal, accept, project, review, snapshot.tasks, nowIso());
      const next = { ...project, change_history: [...(project.change_history ?? []), { proposal_id: proposal.id, status: decision.proposal.status,
        reason: proposal.reason, component_ids: proposal.component_ids, task_ids: proposal.changes.map(c => c.task_id), at: decision.proposal.decided_at!,base_revision:proposal.base_revision,
        previous_values:proposal.changes.flatMap(c=>c.previous?[c.previous]:[]),proposed_values:proposal.changes.map(c=>c.proposed) }] };
      snapshot.projects = snapshot.projects.map((p: Project) => p.project_id === next.project_id ? next : p);
      snapshot.tasks = decision.tasks;
      await AsyncStorage.setItem(key, JSON.stringify(snapshot));
      if (activeAccount.current === account) { setProjects(snapshot.projects); setTasks(snapshot.tasks); }
      // Save proposal decision to history (non-blocking)
      try { await saveProposalDecision(proposal.project_id, account, proposal, accept ? 'accepted' : 'rejected', review?.components.filter(c => proposal.component_ids.includes(c.id)).map(c => ({ component_id: c.id, approach: c.value.plan })) ?? []); } catch (e) { console.warn('Proposal history save failed:', e); }
    });
    writes.current = write;
    try { await write; } finally { foundationSaving.current = false; setFoundationEpoch(n => n + 1); }
  };

  const confirmProjectReview = async (projectId: string) => {
    if (!user || loadedKey !== storageKey || foundationSaving.current) throw new Error('Wait for project saves to finish.');
    const account = user.email, key = storageKey!;
    foundationSaving.current = true;
    const write = writes.current.catch(() => undefined).then(async () => {
      const raw = await AsyncStorage.getItem(key); if (!raw) throw new Error('Project missing.');
      const snapshot = JSON.parse(raw);
      const project: Project | undefined = snapshot.projects.find((p: Project) => p.project_id === projectId && p.user_id === account);
      if (!project?.reference_brief_id) throw new Error('Open Brief and save a linked briefing first.');
      const brief = await planningBriefs.get(account, project.reference_brief_id);
      const review = await referenceReviews.load(account, project.reference_brief_id);
      if (!brief || brief.project_id && brief.project_id !== projectId || !review?.confirmed || !review.components.length || !referenceReviewCurrent(brief, review)) throw new Error('Review and confirm the current costume components first.');
      snapshot.projects = setReferenceBriefPure(snapshot.projects, projectId, brief.brief_id, account);
      await AsyncStorage.setItem(key, JSON.stringify(snapshot));
      if (activeAccount.current === account) setProjects(snapshot.projects);
    });
    writes.current = write;
    try { await write; } finally { foundationSaving.current = false; setFoundationEpoch(n => n + 1); }
  };

  const addTask = (projectId: string, description: string) => {
    const order = tasks.filter((t) => t.project_id === projectId).length + 1;
    const task: Task = {
      task_id: `task-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      project_id: projectId,
      task_description: description,
      task_order: order,
      difficulty_rating: null,
      technique_tags: null,
      estimated_time_hours: null,
      actual_completion_date: null,
      actual_time_spent_hours: null,
      status: 'pending',
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    setTasks((prev) => [...prev, task]);
  };

  const setTaskStatus = (taskId: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.task_id === taskId
          ? {
              ...t,
              status,
              history: [...(t.history ?? []),{at:nowIso(),status:t.status,reason:`User changed status to ${status}`}],
              actual_completion_date: status === 'completed' ? nowIso().slice(0, 10) : null,
              updated_at: nowIso(),
            }
          : t
      )
    );
  };

  const addBudgetItem = (projectId: string, input: NewBudgetInput) => {
    const item: BudgetLineItem = {
      budget_line_item_id: `budget-${Date.now()}`,
      project_id: projectId,
      item_name: input.item_name,
      category: input.category,
      planned_amount: input.planned_amount,
      actual_amount: input.actual_amount,
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    setBudgetItems((prev) => [...prev, item]);
  };

  const getTasksForProject = (projectId: string) =>
    tasks.filter((t) => t.project_id === projectId).sort((a, b) => a.task_order - b.task_order);

  const getBudgetForProject = (projectId: string) =>
    budgetItems.filter((b) => b.project_id === projectId);

  const setLinkedEvent = (projectId: string, eventId: string | null): { success: boolean; error?: string } => {
    // Validate event exists and is confirmed if eventId provided
    if (eventId) {
      const event = getEventById(eventId);
      if (!event) {
        return { success: false, error: 'Event not found' };
      }
      if (event.status !== 'confirmed') {
        return { success: false, error: 'Can only link to confirmed events' };
      }
    }

    // Update project using pure function
    setProjects((prev) => setLinkedEventPure(prev, projectId, eventId));

    return { success: true };
  };

  const addMilestone = (
    projectId: string,
    label: string,
    targetDate: string
  ): { success: boolean; error?: string } => {
    const project = projects.find((p) => p.project_id === projectId);
    if (!project) {
      return { success: false, error: 'Project not found' };
    }

    if (!project.linked_event_id) {
      return { success: false, error: 'Project must be linked to an event to add milestones' };
    }

    const event = getEventById(project.linked_event_id);
    if (!event) {
      return { success: false, error: 'Linked event not found' };
    }

    // Validate target_date <= event start_date
    if (targetDate > event.start_date) {
      return { success: false, error: `Milestone date must be on or before event start (${event.start_date})` };
    }

    const milestone: ProjectMilestone = {
      milestone_id: `milestone-${Date.now()}`,
      project_id: projectId,
      label,
      target_date: targetDate,
      is_complete: false,
      created_at: nowIso(),
    };

    setMilestones((prev) => [...prev, milestone]);
    return { success: true };
  };

  const toggleMilestone = (milestoneId: string) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.milestone_id === milestoneId ? { ...m, is_complete: !m.is_complete } : m
      )
    );
  };

  const getMilestonesForProject = (projectId: string) =>
    milestones
      .filter((m) => m.project_id === projectId)
      .sort((a, b) => a.target_date.localeCompare(b.target_date));

  const setProjectCharacter = (projectId: string, characterId: string, variantId: string) => {
    setProjects((prev) => setProjectCharacterPure(prev, projectId, characterId, variantId));
  };

  const setProjectCustomCharacter = (projectId: string, customCharacterId: string, name: string, series: string, image?: string) => {
    setProjects((prev) => setProjectCustomCharacterPure(prev, projectId, customCharacterId, name, series, image));
  };

  return (
    <ProjectsContext.Provider
      value={{
        saveProjectBrief,
        deleteProject,
        deletionNotice,
        decideProposal,
        confirmProjectReview,
        getReviewForProject: projectId => {
          const project = projects.find(value => value.project_id === projectId);
          const review = reviews.key === storageKey ? reviews.values[projectId] : null;
          return project && review?.briefId === (project.reference_brief_id ?? projectId) ? review : null;
        },
        reviewLoadError,
        isLoaded: !!storageKey && loadedKey === storageKey,
        storageError,
        projects: loadedKey === storageKey ? projects : [],
        tasks: loadedKey === storageKey ? tasks : [],
        budgetItems: loadedKey === storageKey ? budgetItems : [],
        milestones: loadedKey === storageKey ? milestones : [],
        addProject,
        recoverProjects,
        approveTaskSchedule:(projectId,expected,hours,buffer)=>{
          const project=projects.find(p=>p.project_id===projectId&&p.user_id===user?.email);
          if(!project||loadedKey!==storageKey||foundationSaving.current)throw Error('Wait for this project to load.');
          const review=reviews.values[projectId]??null;
          setTasks(approveSchedule(project,review,tasks,expected,hours,buffer,nowIso()));
        },
        editTask,
        applyAssistantAnswer,
        deleteTask,
        moveTaskEarlier,
        setReferenceBrief: (projectId, briefId) => {
          if (!user?.email) return;
          setProjects(prev => setReferenceBriefPure(prev, projectId, briefId, user.email));
        },
        setProjectCharacter,
        setProjectCustomCharacter,
        addTask,
        setTaskStatus,
        addBudgetItem,
        setLinkedEvent,
        addMilestone,
        toggleMilestone,
        getTasksForProject,
        getBudgetForProject,
        getMilestonesForProject,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectsContext);
  if (context === undefined) {
    throw new Error('useProjects must be used within a ProjectsProvider');
  }
  return context;
};
