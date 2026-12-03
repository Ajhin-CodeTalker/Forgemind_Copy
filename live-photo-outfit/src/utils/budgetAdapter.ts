import type { Project } from '../types/projects';
import type { ReferenceReview } from '../types/referenceExtraction';

export function toCentavos(pesos: number): number {
  const amount = Math.round(pesos * 100);
  if (!Number.isFinite(pesos) || pesos < 0 || !Number.isSafeInteger(amount) || Math.abs(pesos * 100 - amount) > 0.001) throw new Error('Enter a safe, nonnegative amount with at most two decimals in pesos.');
  return amount;
}
export function toPesos(centavos: number): number {
  if (!Number.isSafeInteger(centavos) || centavos < 0) throw new Error('The service returned an invalid money amount.');
  return centavos / 100;
}
export function ownedSlots(review: ReferenceReview | null) {
  const none = { owned: [] as string[], note: 'No owned slots applied: confirmed Own components could not be mapped clearly.' };
  if (!review?.confirmed || !review.components.length) return none;
  const mapping: Record<string, string> = { wig: 'wig', top: 'top', bottom: 'bottom', shoes: 'footwear', gloves: 'gloves' };
  // Accessories can mean accessories, props or other; never infer from their names.
  if (review.components.some(c => c.value.plan === 'own' && !mapping[c.value.type])) return none;
  const groups = new Map<string, string[]>();
  for (const c of review.components) {
    const slot = mapping[c.value.type];
    if (slot) groups.set(slot, [...(groups.get(slot) ?? []), c.value.plan]);
  }
  if ([...groups.values()].some(plans => plans.includes('own') && plans.some(p => p !== 'own'))) return none;
  return { owned: [...groups].filter(([, plans]) => plans.every(p => p === 'own')).map(([slot]) => slot), note: 'Only clearly mapped, confirmed Own components count as owned slots.' };
}
export function planInput(project: Project, review: ReferenceReview | null) {
  if (project.stated_budget == null) throw new Error('Set a project budget before creating guidance.');
  // The backend's highest skill bucket is advanced; expert uses that bucket.
  const skill = project.stated_skill_level === 'expert' ? 'advanced' : project.stated_skill_level;
  if (!['unknown', 'beginner', 'intermediate', 'advanced'].includes(skill)) throw new Error('Choose a supported project skill level.');
  const deadline = project.target_completion_date || null;
  if (deadline !== null && (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || !Number.isFinite(Date.parse(deadline)) || new Date(deadline).toISOString().slice(0, 10) !== deadline)) throw new Error('Choose a valid project deadline.');
  if (project.backend_project_id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(project.backend_project_id)) throw new Error('Invalid backend project link.');
  const types: Record<string, string> = { wig: 'wig', top: 'top', bottom: 'bottom', shoes: 'footwear', gloves: 'gloves', accessory: 'accessories' };
  return { project_id: project.backend_project_id ?? null, budget_total: toCentavos(project.stated_budget), currency: 'PHP', resources: { skill, deadline }, owned: ownedSlots(review).owned,
    ...(review?.confirmed && review.components.length ? { components: review.components.map(c => ({ id: c.id, label: c.value.name || c.value.type, type: types[c.value.type], owned: c.value.plan === 'own' })) } : {}) };
}
