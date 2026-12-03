import palette from '../data/outfitPalette.json';
import keywords from '../data/outfitKeywords.json';
import { loadAndValidateOutfit, type ExtractedOutfit, type ExtractedSlot } from '../types/extractedOutfit';
import { parseVlmAttributes, type VlmAttributes, type RoughBox } from '../types/vlmAttributes';

export interface MappedVlm {
  extracted: ExtractedOutfit;
  boxes: { slot: string; box: RoughBox }[];
  attributes: VlmAttributes;
}
export function mapVlmAttributes(input: VlmAttributes): MappedVlm {
  // Revalidate even callers that bypass TypeScript. Clone to preserve immutability.
  const parsed = parseVlmAttributes(JSON.stringify(input));
  if (!parsed.ok) throw new Error('Invalid VLM attributes');
  const attributes = parsed.attributes;
  const absent = (): ExtractedSlot => ({ present: false, color: null, keywords: [], confidence: 'low' });
  const slots: ExtractedOutfit['slots'] = { top: absent(), bottom: absent(), shoes: absent(), gloves: absent(), wig: absent() };
  const unmapped: string[] = [];
  const boxes: MappedVlm['boxes'] = [];
  for (const piece of attributes.pieces) {
    if (piece.box) boxes.push({ slot: piece.slot, box: { ...piece.box } });
    const words = [...new Set([piece.pieceName, piece.type, piece.length, piece.sleeve].filter(w => w !== 'unknown'))];
    if (piece.slot === 'unknown' || piece.slot === 'gloves' || words.some(w => w.includes('armor') || w === 'gauntlets')) {
      unmapped.push(piece.slot === 'unknown' ? 'unknown' : `${piece.slot}:${piece.pieceName}`);
      continue;
    }
    const color = palette.colors.find(c => c.name === piece.colorWords[0]);
    // Fit/neckline unknown-only are not model evidence. Do not guess those styles.
    const uncertain = piece.type === 'unknown' || piece.pieceName === 'unknown' || piece.modelConfidence === 'unknown' || piece.colorWords.includes('unknown');
    const target: ExtractedSlot = { present: true, color: color?.id ?? null, keywords: words,
      confidence: uncertain ? 'low' : piece.modelConfidence as ExtractedSlot['confidence'] };
    slots[piece.slot] = target;
  }
  const extracted = loadAndValidateOutfit({ version: '1.0.0', slots, unmapped }, palette, keywords);
  return { extracted, boxes, attributes };
}
