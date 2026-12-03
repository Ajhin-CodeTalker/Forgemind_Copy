import type { ComponentValue, ReferenceReview, ReviewedComponent } from '../types/referenceExtraction';
import { correctComponent } from './referenceReviews';

/** Hide old empty-field markers without rewriting the stored value. */
export function componentField(value: string | undefined): string {
  const text = value?.trim() ?? '';
  return /^(unknown|not specified|no description added\.?|not set|n\/a)$/i.test(text) ? '' : text;
}
export function isSuggested(review: ReferenceReview, piece: ReviewedComponent): boolean {
  return !review.confirmed && piece.userApproved !== true && !piece.userCorrections.length && !!(piece.costumeAI || piece.originalAI);
}
/** Preserve the meaning of previously confirmed AI pieces when reopening a list. */
export function componentDraft(review: ReferenceReview): ReferenceReview {
  return { ...review, confirmed: false, components: review.components.map(piece =>
    review.confirmed && (piece.costumeAI || piece.originalAI) ? { ...piece, userApproved: true } : piece) };
}
export function editPiece(review: ReferenceReview, id: string, changes: Partial<ComponentValue>): ReferenceReview {
  if (!review.components.some(piece => piece.id === id)) throw Error('Piece changed. Reload before saving.');
  const draft = componentDraft(review);
  return { ...draft, components: draft.components.map(piece => {
    if (piece.id !== id) return piece;
    const value = { ...piece.value, ...changes };
    if (changes.material !== undefined && value.resourceRequirements) {
      if (!changes.material.trim()) throw Error('This material has saved resource measurements. Review those measurements before clearing it.');
      value.resourceRequirements = { ...value.resourceRequirements, material: changes.material };
    }
    return { ...correctComponent(piece, value), userApproved: true };
  }) };
}
export function removePiece(review: ReferenceReview, id: string): ReferenceReview {
  const piece = review.components.find(piece => piece.id === id);
  if (!piece) throw Error('Piece changed. Reload before removing it.');
  const draft = componentDraft(review);
  return { ...draft, components: draft.components.filter(piece => piece.id !== id), deletedComponents: [...draft.deletedComponents, piece] };
}
