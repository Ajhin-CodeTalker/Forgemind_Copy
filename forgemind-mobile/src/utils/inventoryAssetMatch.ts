import type { OwnedAttire } from '../types/owned-attire';
import type { BaseBodySelection } from '../constants/bodyType';
import { garmentManifest } from './blenderGarments';

/** A suggestion based on confirmed inventory text, not an image classifier.
 * A manifest match means available for loading, not successfully rendered. */
export function matchInventoryAsset(item: Pick<OwnedAttire, 'auto_categorized_type' | 'original_input_text' | 'auto_categorized_style'>, body: BaseBodySelection) {
  if (item.auto_categorized_type !== 'top') return undefined;
  const text = `${item.original_input_text} ${item.auto_categorized_style}`;
  const id = /\b(hoodie|hooded sweatshirt)\b/i.test(text) ? 'fm-hoodie' : /\b(t[ -]?shirt|tee shirt|tee)\b/i.test(text) ? 'top-tshirt' : undefined;
  return garmentManifest.find(entry => entry.id === id && entry.gender === body && entry.slot === 'top' && entry.status === 'ready' && !!entry.file);
}
