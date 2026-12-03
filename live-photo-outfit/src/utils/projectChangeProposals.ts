import type { Project, Task } from '../types/projects';
import type { ReferenceReview } from '../types/referenceExtraction';
import { generateTasks } from './componentPlanning';
import { applyDynamicProposal } from './dynamicPlanning';

export interface ProjectChangeProposal {
  source?: 'provider'; context_revision?: string;
  id: string; project_id: string; owner_account: string; component_ids: string[]; base_revision: string;
  status: 'pending' | 'accepted' | 'rejected'; requires_confirmation: true; reason: string;
  changes: { task_id: string; previous: Task | null; proposed: Task }[];
  affected_budget_entries: string[]; created_at: string; decided_at?: string;
}
export const taskRevision = (project: Project, review: ReferenceReview | null, tasks: Task[]) => JSON.stringify([
  [project.project_id, project.user_id, project.updated_at, project.stated_skill_level, project.target_completion_date, project.stated_budget, project.owned_items],
  review && [review.briefId, review.confirmed, review.components.map(c => [c.id, c.value, c.resourceReviews])], tasks.filter(t => t.project_id === project.project_id)]);
export function proposeTaskChange(project: Project, review: ReferenceReview | null, tasks: Task[], components: string[], now: string): ProjectChangeProposal {
  if (!review?.confirmed) throw new Error('Confirm costume components before proposing tasks.');
  const next = generateTasks(project, review, tasks, now, components);
  return { id: `proposal-${Date.now()}-${Math.random().toString(36).slice(2)}`, project_id: project.project_id, owner_account: project.user_id, component_ids: [...components],
    base_revision: taskRevision(project, review, tasks), status: 'pending', requires_confirmation: true,
    reason: 'Reconcile tasks with the confirmed component approaches. Completed and manual work remains in history.', created_at: now,
    changes: next.filter(t => t.project_id === project.project_id && JSON.stringify(tasks.find(old => old.task_id === t.task_id)) !== JSON.stringify(t))
      .map(t => ({ task_id: t.task_id, previous: tasks.find(old => old.task_id === t.task_id) ?? null, proposed: t })), affected_budget_entries: [] };
}
export function decideTaskChange(proposal: ProjectChangeProposal, accept: boolean, project: Project, review: ReferenceReview | null, tasks: Task[], now: string) {
  if (proposal.status !== 'pending' || proposal.project_id !== project.project_id || proposal.owner_account !== project.user_id) throw new Error('This proposal has already been decided or belongs to another project or account.');
  if (accept && proposal.base_revision !== taskRevision(project, review, tasks)) throw new Error('Project changed. Reload and review a fresh proposal.');
  if (!accept) return { tasks, proposal: { ...proposal, status: 'rejected' as const, decided_at: now } };
  if (proposal.source === 'provider') return { tasks: applyDynamicProposal(proposal, project, review, tasks), proposal: { ...proposal, status: 'accepted' as const, decided_at: now } };
  // Recompute from current sources, rather than trusting arbitrary task patches.
  const expected = proposeTaskChange(project, review, tasks, proposal.component_ids, proposal.created_at);
  if (JSON.stringify(expected.changes) !== JSON.stringify(proposal.changes)) throw new Error('Proposal contents changed. Review a fresh proposal.');
  return { tasks: generateTasks(project, review, tasks, proposal.created_at, proposal.component_ids), proposal: { ...proposal, status: 'accepted' as const, decided_at: now } };
}
