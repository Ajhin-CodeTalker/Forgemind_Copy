import type { ComponentType, ReferenceReview, ReviewedComponent } from '../types/referenceExtraction';
import type { Project, Task } from '../types/projects';

export const SOURCE_LABELS = { own: 'Own it', buy: 'Buy it', make: 'Make it', alter: 'Alter it', commission: 'Commission it' } as const;
export const SLOT_LABELS: Record<ComponentType, string> = { wig: 'Wig', top: 'Top', gloves: 'Gloves', bottom: 'Bottom', shoes: 'Shoes', accessory: 'Accessory' };
export const confirmedComponents = (review?: ReferenceReview | null) => review?.confirmed ? review.components : [];
export const componentLabel = (component: ReviewedComponent) => component.value.type === 'accessory' ? component.value.name : SLOT_LABELS[component.value.type];
export const LEAD_DAYS = { buy: 21, make: 28, style: 7, 'break-in': 7, own: 7, alter: 21, commission: 28 } as const;
export const DIFFICULTY = {
  own: { beginner: 1, intermediate: 1, advanced: 1, expert: 1 },
  alter: { beginner: 3, intermediate: 2, advanced: 1, expert: 1 },
  commission: { beginner: 1, intermediate: 1, advanced: 1, expert: 1 },
  buy: { beginner: 1, intermediate: 1, advanced: 1, expert: 1 },
  make: { beginner: 3, intermediate: 2, advanced: 1, expert: 1 },
  style: { beginner: 2, intermediate: 1, advanced: 1, expert: 1 },
  'break-in': { beginner: 1, intermediate: 1, advanced: 1, expert: 1 },
} as const;
export const difficultyLabel = (rating?: number | null) => rating === 3 ? 'Hard' : rating === 2 ? 'Medium' : 'Easy';
export function dateDay(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Use a valid YYYY-MM-DD date.');
  const time = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new Error('Use a valid YYYY-MM-DD date.');
  return time;
}
export function manilaToday(now = new Date()): string {
  return new Date(now.getTime() + 8 * 3600000).toISOString().slice(0, 10);
}
export function countdown(target?: string | null, today = manilaToday()): string {
  if (!target) return 'No target date set.';
  const days = Math.round((dateDay(target) - dateDay(today)) / 86400000);
  return days < 0 ? `Target date has passed (${target}).` : days === 0 ? 'Target date is today.' : `${days} days until target date.`;
}
/** Reconcile only affected components. Completed/manual/unrelated records are immutable history. */
export function generateTasks(project: Project, review: ReferenceReview | null, existing: Task[], now: string, affectedComponentIds?: string[]): Task[] {
  if (!review?.confirmed) return existing;
  if (new Set(existing.map(t => t.task_id)).size !== existing.length) throw new Error('Duplicate task IDs must be resolved before planning.');
  const affected = new Set(affectedComponentIds ?? [...review.components.map(c => c.id), ...existing.filter(t => t.project_id === project.project_id && t.generated && t.component_id).map(t => t.component_id!)]);
  const generated = confirmedComponents(review).filter(c => affected.has(c.id)).flatMap(component => {
    const types: NonNullable<Task['task_type']>[] = [component.value.plan];
    if (component.value.type === 'wig') types.push('style');
    if (component.value.type === 'shoes') types.push('break-in');
    return types.map(type => {
      const id = `generated:${project.project_id}:${component.id}:${type}`;
      const previous = existing.find(task => task.task_id === id && task.project_id === project.project_id && task.generated);
      if (previous?.status === 'completed' || previous?.user_edited || previous?.locked) return previous;
      const description = type === 'style' ? 'Style wig' : type === 'break-in' ? 'Break in shoes'
        : type === 'own' ? `Inspect ${component.value.name}: condition, fit and completeness; confirm repairs if needed`
        : type === 'alter' ? `Review fit and alteration method for ${component.value.name}; test changes before finishing`
        : type === 'commission' ? `Prepare ${component.value.name} brief; confirm quote, measurements, delivery and fitting with maker`
        : `${type === 'buy' ? 'Buy' : 'Make/dye'} ${componentLabel(component)}`;
      const due = project.target_completion_date ? new Date(dateDay(project.target_completion_date) - LEAD_DAYS[type] * 86400000).toISOString().slice(0, 10) : null;
      const difficulty = DIFFICULTY[type][project.stated_skill_level];
      if (previous && !previous.superseded_at) {
        if (previous.task_description === description && previous.due_date === due && previous.difficulty_rating === difficulty) return previous;
        return { ...previous, task_description: description, due_date: due, difficulty_rating: difficulty, updated_at: now,
          history: [...(previous.history ?? []), { at: now, status: previous.status, reason: 'Reviewed component or briefing update' }] };
      }
      return { ...previous, task_id: id, project_id: project.project_id, generated: true, component_id: component.id, task_type: type,
        task_description: description,
        due_date: project.target_completion_date ? new Date(dateDay(project.target_completion_date) - LEAD_DAYS[type] * 86400000).toISOString().slice(0, 10) : null,
        difficulty_rating: DIFFICULTY[type][project.stated_skill_level], task_order: 0,
        status: 'pending', superseded_at: undefined, superseded_reason: undefined, actual_completion_date: previous?.actual_completion_date ?? null,
        history: previous ? [...(previous.history ?? []), { at: now, status: previous.status, reason: 'Approach selected again' }] : [],
        created_at: previous?.created_at ?? now, updated_at: now } satisfies Task;
    });
  });
  const desired = new Map(generated.map(t => [t.task_id, t]));
  const result = existing.map(task => {
    if (task.project_id !== project.project_id || !task.generated || task.user_edited || task.locked || !task.component_id || !affected.has(task.component_id) || task.status === 'completed') return task;
    const replacement = desired.get(task.task_id);
    if (replacement) return replacement;
    if (task.superseded_at) return task;
    return { ...task, status: 'skipped' as const, superseded_at: now, superseded_reason: 'Component approach changed or component removed', updated_at: now,
      history: [...(task.history ?? []), { at: now, status: task.status, reason: 'Superseded by component change' }] };
  });
  let order = Math.max(0, ...existing.filter(t => t.project_id === project.project_id).map(t => t.task_order));
  for (const task of generated) if (!existing.some(t => t.task_id === task.task_id)) result.push({ ...task, task_order: ++order });
  return result;
}
