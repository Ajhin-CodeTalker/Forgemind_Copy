import keywords from '../data/outfitKeywords.json';
import palette from '../data/outfitPalette.json';
import { isRecord } from './outfitFile';
import type { OutfitSlot } from './extractedOutfit';

/** Only the validator can brand strings from the existing shared JSON lists. */
export type VlmKeyword = string & { readonly __vlmKeyword: unique symbol };
export type VlmColorWord = string & { readonly __vlmColorWord: unique symbol };
export interface RoughBox { x: number; y: number; width: number; height: number }
export type BoxDropReason = 'not_object' | 'bad_keys' | 'not_number' | 'out_of_range' | 'non_positive_size' | 'overflow';
function invalidBoxReason(box: unknown): BoxDropReason | undefined {
  if (!isRecord(box)) return 'not_object';
  if (!exact(box, ['x', 'y', 'width', 'height'])) return 'bad_keys';
  const numbers = [box.x, box.y, box.width, box.height];
  if (!numbers.every(n => typeof n === 'number' && Number.isFinite(n))) return 'not_number';
  if (!numbers.every(n => (n as number) >= 0 && (n as number) <= 1)) return 'out_of_range';
  if ((box.width as number) <= 0 || (box.height as number) <= 0) return 'non_positive_size';
  if ((box.x as number) + (box.width as number) > 1 || (box.y as number) + (box.height as number) > 1) return 'overflow';
  return undefined;
}
export interface VlmPiece {
  slot: OutfitSlot | 'unknown';
  pieceName: VlmKeyword | 'unknown';
  type: VlmKeyword | 'unknown';
  length: VlmKeyword | 'unknown';
  sleeve: VlmKeyword | 'unknown';
  neckline: 'unknown';
  fit: 'unknown';
  colorWords: (VlmColorWord | 'unknown')[];
  modelConfidence: 'low' | 'medium' | 'high' | 'unknown';
  box?: RoughBox;
}
export interface VlmAttributes { version: 1; pieces: VlmPiece[] }
export const MAX_VLM_OUTPUT_BYTES = 32 * 1024;
const required = ['slot', 'pieceName', 'type', 'length', 'sleeve', 'neckline', 'fit', 'colorWords', 'modelConfidence'];
const member = (value: unknown, allowed: readonly string[]) => typeof value === 'string' && allowed.includes(value);
const exact = (value: Record<string, unknown>, keys: string[], optional: string[] = []) =>
  keys.every(k => Object.hasOwn(value, k)) && Object.keys(value).every(k => keys.includes(k) || optional.includes(k));
const lengthTokens = ['short', 'medium', 'long', 'shorts', 'capri'];
const sleeveTokens = ['sleeveless', 'short-sleeve', 'long-sleeve'];
export const VLM_VOCABULARY = {
  slots: Object.keys(keywords.keywords), keywords: keywords.keywords,
  colors: palette.colors.map(c => c.name),
  lengths: Object.fromEntries(Object.entries(keywords.keywords).map(([slot, words]) => [slot, words.filter(w => lengthTokens.includes(w))])),
  sleeves: keywords.keywords.top.filter(w => sleeveTokens.includes(w)),
};

export type VlmValidation = { ok: true; attributes: VlmAttributes } | { ok: false; code: 'invalid_output' | 'output_too_large' };
/** Untrusted boundary accepts raw JSON only, never markdown or coerced objects. */
export function parseVlmAttributes(raw: unknown, rejected?: (fields: string[]) => void,
  boxDropped?: (reason: BoxDropReason) => void): VlmValidation {
  const bad = { ok: false, code: 'invalid_output' } as const;
  const reject = (...fields: string[]) => { rejected?.(fields); return bad; };
  if (typeof raw !== 'string') return bad;
  if (Buffer.byteLength(raw, 'utf8') > MAX_VLM_OUTPUT_BYTES) return { ok: false, code: 'output_too_large' };
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)) return reject('root');
    if (!exact(value, ['version', 'pieces'])) return reject('root');
    if (value.version !== 1) return reject('version');
    if (!Array.isArray(value.pieces) || value.pieces.length > 6) return reject('pieces');
    const seen = new Set<string>();
    for (const piece of value.pieces) {
      if (!isRecord(piece) || !exact(piece, required, ['box'])) return reject('pieces');
      if (!member(piece.slot, [...VLM_VOCABULARY.slots, 'unknown'])) return reject('slot');
      const slot = piece.slot as OutfitSlot | 'unknown';
      if (seen.has(slot)) return reject('slot');
      seen.add(slot);
      const words = slot === 'unknown' ? [] : keywords.keywords[slot];
      if (!member(piece.pieceName, [...words, 'unknown'])) return reject('pieceName');
      if (!member(piece.type, [...words, 'unknown'])) return reject('type');
      if (!member(piece.length, [...words.filter(w => lengthTokens.includes(w)), 'unknown'])) return reject('length');
      if (!member(piece.sleeve, [...(slot === 'top' ? VLM_VOCABULARY.sleeves : []), 'unknown'])) return reject('sleeve');
      if (piece.neckline !== 'unknown') return reject('neckline');
      if (piece.fit !== 'unknown') return reject('fit');
      if (!member(piece.modelConfidence, ['low', 'medium', 'high', 'unknown'])) return reject('modelConfidence');
      if (!Array.isArray(piece.colorWords) || !piece.colorWords.length || piece.colorWords.length > 3 || new Set(piece.colorWords).size !== piece.colorWords.length || !piece.colorWords.every(c => member(c, [...VLM_VOCABULARY.colors, 'unknown']))) return reject('colorWords');
      if (Object.hasOwn(piece, 'box')) {
        const reason = invalidBoxReason(piece.box);
        if (reason) {
          // JSON.parse created this object. Remove invalid metadata before branding or mapping.
          delete piece.box;
          boxDropped?.(reason);
        }
      }
    }
    return { ok: true, attributes: value as unknown as VlmAttributes };
  } catch { return bad; }
}
