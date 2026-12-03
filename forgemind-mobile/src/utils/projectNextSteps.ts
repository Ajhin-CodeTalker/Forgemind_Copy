import type { PlanningBrief } from '../types/planningBrief';
import type { ReferenceReview } from '../types/referenceExtraction';

export interface NextStep { id: string; label: string; complete: boolean | null; action?: 'brief' | 'review' | 'budget' }
export function projectNextSteps(brief: PlanningBrief | null, review: ReferenceReview | null, capabilities: { budgetPlanning: boolean }, budgetSaved?: boolean): NextStep[] {
  const current = brief && review?.referenceImage === brief.reference_image && review.briefId === brief.brief_id ? review : null;
  return [
    { id: 'brief', label: 'Brief saved', complete: !!brief, action: 'brief' },
    { id: 'attire', label: 'Attire components confirmed', complete: !!current?.confirmed, action: brief ? 'review' : undefined },
    // This build does not persist model-view events. Never imply a completed view.
    { id: 'model', label: 'Look viewed on the 3D model — viewing history is not recorded', complete: null },
    { id: 'budget', label: capabilities.budgetPlanning ? 'Budget plan' : 'Budget planning is not available in this version yet', complete: budgetSaved ?? null, action: brief && current?.confirmed && capabilities.budgetPlanning ? 'budget' : undefined },
  ];
}

export function savedBriefDestination(briefId: string) {
  return { index: 1, routes: [{ name: 'ProjectsList' }, { name: 'MyProjects', params: { briefId } }] };
}
