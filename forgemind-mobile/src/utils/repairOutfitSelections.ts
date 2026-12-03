import type { OutfitState } from './outfitStore';
import { matchInventoryTemplate, type MatchPiece, type TemplateBody } from './inventoryTemplateMatcher';

export function matchAutomaticPiece(piece: MatchPiece, body: TemplateBody) {
  const type = piece.type.toLowerCase();
  const text = `${type} ${piece.style ?? ''}`.toLowerCase();
  const allowed: Record<string, string[]> = { top: ['top', 'outer', 'cape'], bottom: ['bottom', 'skirt'], shoes: ['feet'], footwear: ['feet'], wig: ['hair'] };
  const slots = allowed[type];
  const dress = type === 'top' && /\b(dress|gown)\b/.test(text);
  const slot = type === 'top' && /\bvest\b/.test(text) ? 'outer' : piece.slot && slots && !slots.includes(piece.slot) && !dress ? undefined : piece.slot;
  const match = matchInventoryTemplate({ ...piece, slot }, body);
  return type === 'top' && /\bvest\b/.test(text) ? { ...match, slot: 'outer', template_key: 'outer/vest' } : match;
}

/** Repair old automatic mappings without overriding a manually selected shape. */
export function repairOutfitSelections(outfit: OutfitState, body: TemplateBody): OutfitState {
  const selections = { ...outfit.templateSelections };
  for (const [slot, selection] of Object.entries(selections)) {
    if (selection.on === false) continue;
    if (selection.source === 'user') continue;
    const type = selection.piece.type.toLowerCase();
    const description = `${type} ${selection.piece.style ?? ''}`.toLowerCase();
    const category = selection.template?.split('/')[0];
    const allowed = type === 'top' ? (/\b(dress|gown)\b/.test(description) ? ['tops', 'outer', 'skirts'] : ['tops', 'outer', 'capes'])
      : type === 'bottom' ? ['bottoms', 'skirts'] : type === 'shoes' || type === 'footwear' ? ['feet'] : type === 'wig' ? ['hair'] : null;
    if (!allowed || !category || allowed.includes(category)) continue;
    delete selections[slot];
    const vest = type === 'top' && /\bvest\b/.test(description);
    const match = matchAutomaticPiece({ ...selection.piece, slot: vest ? 'outer' : undefined }, body);
    if (match.slot && !selections[match.slot]) selections[match.slot] = { ...selection, template: vest ? 'outer/vest' : match.template_key ?? undefined };
  }
  const activeHair = Object.entries(outfit.itemSelections ?? {}).filter(([key, value]) => key.endsWith(':hair') && value.on === true);
  const pieceId = outfit.pieces.wig?.on ? outfit.pieces.wig.itemId : undefined;
  const hair = activeHair.find(([, value]) => value.itemId === pieceId)?.[1] ?? activeHair.at(-1)?.[1];
  if (hair && (selections.hair?.itemId !== hair.itemId || selections.hair.on === false)) selections.hair = hair;
  return { ...outfit, templateSelections: selections };
}
