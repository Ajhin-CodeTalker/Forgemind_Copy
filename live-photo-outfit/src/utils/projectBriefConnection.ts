import type { Project } from '../types/projects';
import type { PlanningBriefInput } from '../types/planningBrief';
import type { PlanningBriefRepository } from './planningBriefs';

export interface ProjectSnapshot { version: 1; projects: Project[]; tasks: unknown[]; budgetItems: unknown[]; milestones: unknown[] }
export interface ProjectStorage { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void> }
export const projectStorageKey = (account: string) => `@forgemind:projects:v1:${encodeURIComponent(account.toLowerCase())}`;

/** Called inside the existing ProjectsContext write queue. Reuses both repositories.
 * Brief-first commit: a failed project write leaves a recoverable brief with the same
 * project ID; retry locates it instead of creating another brief or another project.
 */
export async function saveConnectedBrief(storage: ProjectStorage, briefs: PlanningBriefRepository, account: string,
  project: Project, input: PlanningBriefInput, today: string): Promise<Project> {
  if (!account || project.user_id.toLowerCase() !== account.toLowerCase() || !project.project_id || project.project_id === project.reference_brief_id) throw new Error('Invalid project identity.');
  const key = projectStorageKey(account), raw = await storage.getItem(key);
  const snapshot: ProjectSnapshot = raw ? JSON.parse(raw) : { version: 1, projects: [], tasks: [], budgetItems: [], milestones: [] };
  if (snapshot.version !== 1 || ![snapshot.projects, snapshot.tasks, snapshot.budgetItems, snapshot.milestones].every(Array.isArray)) throw new Error('Saved projects could not be read.');
  const previous = snapshot.projects.find(p => p.project_id === project.project_id);
  if (previous && previous.user_id.toLowerCase() !== account.toLowerCase()) throw new Error('Project belongs to another account.');
  const candidates = (await briefs.list(account)).filter(b => b.project_id === project.project_id);
  if (candidates.length > 1) throw new Error('Multiple briefs link to this project. Choose the correct link before saving.');
  const existingId = previous?.reference_brief_id ?? project.reference_brief_id ?? candidates[0]?.brief_id;
  if (existingId && snapshot.projects.some(p => p.project_id !== project.project_id && p.reference_brief_id === existingId)) throw new Error('This brief is already linked to another project.');
  const saved = await briefs.save(account, input, today, existingId, undefined, project.project_id);
  const next: Project = { ...(previous ?? project), reference_brief_id: saved.brief_id,
    stated_budget: saved.budget, stated_skill_level: saved.skill_level, target_completion_date: saved.target_date,
    owned_items: saved.available_resources ? saved.available_resources.join('\n') : (previous ?? project).owned_items,
    reference_image: saved.reference_image || undefined, updated_at: saved.updated_at };
  await storage.setItem(key, JSON.stringify({ ...snapshot, projects: [next, ...snapshot.projects.filter(p => p.project_id !== next.project_id)] }));
  return next;
}
