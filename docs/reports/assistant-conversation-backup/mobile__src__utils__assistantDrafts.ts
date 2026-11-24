import type { Task } from '../types/projects';
export type AssistantDraft = { kind: 'task_status' | 'wig_material'; target: string; previous: string; value: string };
export function applyTaskAnswer(tasks: Task[], projectId: string, draft: AssistantDraft, undo: boolean, at: string) {
  if (draft.kind !== 'task_status' || !['pending','in-progress','completed','skipped'].includes(draft.value)) throw Error('Invalid task answer.');
  const task = tasks.find(t => t.task_id === draft.target && t.project_id === projectId);
  if (!task || task.superseded_at || task.locked || task.status !== (undo ? draft.value : draft.previous)) throw Error('Task changed. Reload the assistant before applying.');
  const status = (undo ? draft.previous : draft.value) as Task['status'];
  if (!['pending','in-progress','completed','skipped'].includes(status)) throw Error('Invalid task status.');
  return tasks.map(t => t === task ? { ...t, status, user_edited: true, updated_at: at, history: [...(t.history ?? []), { at, status: t.status, reason: undo ? 'Undo from your answer' : 'from your answer' }] } : t);
}
