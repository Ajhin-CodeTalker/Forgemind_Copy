import type { ReferenceReview } from '../types/referenceExtraction';
import { garmentManifest } from './blenderGarments';

/** Conservative suggestions for confirmed visible reference components. Selection
 * is left to the user; an available entry does not imply a successful load. */
export function referenceAssetSuggestions(review: ReferenceReview | null, body: string, slot: string) {
  if (!review?.confirmed || slot !== 'top') return [];
  const mentionsHoodie = review.components.some(component => component.value.type === 'top' &&
    /\b(hoodie|hooded sweatshirt)\b/i.test([component.value.name, component.value.style, component.value.notes].join(' ')));
  if (!mentionsHoodie) return [];
  return garmentManifest.filter(entry => entry.id === 'fm-hoodie' && entry.slot === slot &&
    entry.gender === body && entry.status === 'ready' && !!entry.file);
}
