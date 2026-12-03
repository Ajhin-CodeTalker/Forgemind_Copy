import type { Project, Task } from '../types/projects';
import type { ReferenceReview } from '../types/referenceExtraction';

/** Shared revision contract without a runtime dependency on proposal generation. */
export const taskRevision = (project: Project, review: ReferenceReview | null, tasks: Task[]) => JSON.stringify([
  [project.project_id, project.user_id, project.updated_at, project.stated_skill_level, project.target_completion_date, project.stated_budget, project.owned_items],
  review && [review.briefId, review.confirmed, review.components.map(c => [c.id, c.value, c.resourceReviews])], tasks.filter(t => t.project_id === project.project_id)]);
