import palette from '../data/outfitPalette.json';
import vocabulary from '../data/outfitKeywords.json';
import catalog from '../data/outfitPieces.json';
import { OutfitSlot, loadAndValidateOutfit } from '../types/extractedOutfit';
import { isRecord, OutfitFile } from '../types/outfitFile';

export type ResolutionTier = 'match' | 'generate' | 'approximate';
export interface PieceResolution {
  tier: ResolutionTier;
  reason: string;
  file: string | null;
  pieceId: string | null;
}
export interface ResolvedOutfit {
  outfit: OutfitFile;
  resolutions: Record<string, PieceResolution>;
  warnings: string[];
}
export const OUTFIT_SLOTS: readonly OutfitSlot[] = ['top', 'bottom', 'shoes', 'gloves', 'wig'];

interface Rule { slot: OutfitSlot; words: string[]; id?: string; style: Record<string, string>; generator?: string }
// Deliberately small explicit rules: unrepresented styles do not silently match.
const rules: Rule[] = [
  { slot: 'top', words: ['shirt', 't-shirt', 'short-sleeve'], id: 'top-tshirt', style: { sleeve: 'short', neckline: 'crew' } },
  { slot: 'top', words: ['long-sleeve'], id: 'top-longsleeve', style: { sleeve: 'long', neckline: 'crew' } },
  { slot: 'top', words: ['tank-top', 'sleeveless'], id: 'top-tank', style: { sleeve: 'none', neckline: 'crew' } },
  { slot: 'bottom', words: ['pants', 'jeans', 'trousers'], id: 'bottom-pants', style: { shape: 'fitted', length: 'ankle' } },
  { slot: 'bottom', words: ['shorts'], id: 'bottom-shorts', style: { shape: 'fitted', length: 'shorts' } },
  { slot: 'bottom', words: ['skirt'], id: 'bottom-skirt', style: { shape: 'skirt', length: 'knee' } },
  { slot: 'bottom', words: ['capri'], style: { shape: 'fitted', length: 'knee' }, generator: 'body-region' },
  { slot: 'shoes', words: ['boots'], id: 'footwear-boots', style: {} },
  { slot: 'gloves', words: ['gloves'], id: 'accessory-gloves', style: {} },
];

/**
 * Pure no-AI resolver. Input is ExtractedOutfit JSON, tolerated at the boundary.
 * Prior is an optional OutfitState v2 saved outfit, never evidence of presence.
 * generate means existing viewer geometry instructions, not a newly exported GLB.
 */
export function resolveOutfit(input: unknown, body: unknown = 'male', prior?: unknown): ResolvedOutfit {
  const data = isRecord(input) ? input : {};
  const slots = isRecord(data.slots) ? data.slots : {};
  const outfit: OutfitFile = { version: 2, pieces: {} };
  const resolutions: Record<string, PieceResolution> = {};
  const warnings: string[] = [];
  const normalized: Record<string, unknown> = {};
  const priorPieces = isRecord(prior) && isRecord(prior.pieces) ? prior.pieces : {};
  // Disable unsupported saved pieces (e.g. cape); never carry their identity/style.
  for (const slot of new Set([...Object.keys(priorPieces), ...Object.keys(slots)])) {
    if (!(OUTFIT_SLOTS as readonly string[]).includes(slot)) {
      Object.defineProperty(outfit.pieces, slot, { value: { on: false, color: '#808080', source: 'suggestion' }, enumerable: true });
      Object.defineProperty(resolutions, slot, { value: { tier: 'approximate', reason: 'Unsupported slot; saved piece dropped', file: null, pieceId: null }, enumerable: true });
      warnings.push(`Unsupported slot: ${slot}`);
    }
  }
  if (data.version !== '1.0.0') warnings.push('Unknown or missing extraction version');
  if (!Array.isArray(data.unmapped) || data.unmapped.length) warnings.push('Unmapped or missing piece evidence requires review');
  for (const slot of OUTFIT_SLOTS) {
    const raw = isRecord(slots[slot]) ? slots[slot] : {};
    const validWords = vocabulary.keywords[slot];
    const words = Array.isArray(raw.keywords) ? raw.keywords : [];
    const color = palette.colors.find(c => c.id === raw.color);
    const confidence = typeof raw.confidence === 'string' && ['low', 'medium', 'high'].includes(raw.confidence) ? raw.confidence : 'low';
    const known = words.every(w => typeof w === 'string' && validWords.includes(w));
    normalized[slot] = { present: raw.present === true, color: color?.id ?? null,
      keywords: words.filter((w): w is string => typeof w === 'string' && validWords.includes(w)), confidence };
    const piece = { on: raw.present === true, color: color?.hex ?? '#808080', source: 'suggestion' as const, style: {} as Record<string, string> };
    outfit.pieces[slot] = piece;
    const result: PieceResolution = { tier: 'approximate', reason: 'Missing or unknown evidence', file: null, pieceId: null };
    resolutions[slot] = result;
    if (raw.present !== true) { result.reason = raw.present === false ? 'Absent in input; saved piece dropped' : 'Missing presence evidence; saved piece dropped'; continue; }
    if (data.version !== '1.0.0' || !Array.isArray(data.unmapped) || data.unmapped.length || !color || !known || !Array.isArray(raw.keywords) || confidence === 'low' || (body !== 'male' && body !== 'female')) continue;
    const candidates = rules.filter(r => r.slot === slot && words.some(w => r.words.includes(w)));
    // Every observed word must be explained by the same rule. Mixed silhouettes
    // and unknown semantic combinations require review rather than first-match wins.
    const rule = candidates.find(r => words.length > 0 && words.every(w => r.words.includes(w)));
    if (!rule) { result.reason = 'Unsupported or conflicting style; manual review required'; continue; }
    if (rule.generator) {
      piece.style = { ...rule.style, garment: 'auto' };
      result.tier = 'generate'; result.pieceId = rule.generator;
      result.reason = 'Existing viewer body-region generator; fit not verified';
      continue;
    }
    const entry = catalog.pieces.find(e => e.id === rule.id && e.gender === body && e.slot === slot);
    if (!entry || entry.status !== 'ready' || !entry.file) { result.reason = 'Library piece unavailable or blocked for this body'; continue; }
    piece.style = { ...rule.style, garment: entry.id };
    result.tier = 'match'; result.file = entry.file; result.pieceId = entry.id;
    result.reason = 'Known style maps to ready catalog entry; runtime fit unverified';
  }
  // Reuse the existing closed-vocabulary validator on normalized extraction.
  loadAndValidateOutfit({ version: '1.0.0', slots: normalized, unmapped: [] }, palette, vocabulary);
  return { outfit, resolutions, warnings };
}
