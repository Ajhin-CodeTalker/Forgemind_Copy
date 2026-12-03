import type { OutfitState } from './outfitStore';

/** Match the slots shown by Worn now; retain hidden selections when their item is worn. */
export function disableOrphanSelections(outfit: OutfitState): OutfitState {
  const visibleSlots = new Set(['wig', 'hair', 'top', 'bottom', 'shoes', 'feet', 'accessory', 'hands', 'prop', 'band']);
  const wornIds = new Set(Object.values(outfit.pieces).filter(piece => piece.on && piece.itemId).map(piece => piece.itemId));
  const templateSelections = Object.fromEntries(Object.entries(outfit.templateSelections ?? {}).map(([slot, selection]) => {
    const text = selection.piece.style ?? '';
    const wrongSlot = slot === 'skirt' && selection.piece.type.toLowerCase() === 'top' && (/\bvest\b/i.test(text) || !/\b(dress|gown)\b/i.test(text));
    const orphan = !visibleSlots.has(slot) && !wornIds.has(selection.itemId);
    return [slot, selection.on === true && (orphan || wrongSlot) ? { ...selection, on: false } : selection];
  }));
  return { ...outfit, templateSelections };
}
