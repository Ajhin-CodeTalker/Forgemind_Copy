import type { PlanningBrief } from '../types/planningBrief';
import type { ReferenceReview } from '../types/referenceExtraction';

/** Missing pixels never establish that an old confirmation applies to this reference. */
export function referenceReviewCurrent(brief: PlanningBrief | null, review: ReferenceReview | null): boolean {
  if (!brief || !review || brief.brief_id !== review.briefId) return false;
  if (brief.reference_issue) return review.referenceImage === '' && review.manualReferenceKey === brief.reference_issue.reference_key;
  return review.referenceImage === brief.reference_image;
}

/** A draft only: the user must review and explicitly confirm before Budget can use it. */
export function manualReferenceDraft(brief: PlanningBrief, review: ReferenceReview): ReferenceReview {
  return { ...review, confirmed: false, referenceImage: '', manualReferenceKey: brief.reference_issue?.reference_key,
    resultReferenceImage: review.resultReferenceImage ?? review.referenceImage,
    previousReferenceImages: [...new Set([...(review.previousReferenceImages ?? []), review.referenceImage].filter(Boolean))] };
}
