import { buildLabel } from './buildLabels';
import { getColorName } from './colorNames';
import type { ReviewedComponent } from '../types/referenceExtraction';
import type { CostumePiece } from './costumeAnalysis';

export const IMAGE_AI_OFF = 'AI is off right now. Add pieces by hand.';
/** Display/search text only. Never changes a saved piece or uses its ID. */
export function plainPieceText(value: string | undefined): string {
  const text = (value ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (/^(unknown|not specified|no description added\.?|n\/a)$/i.test(text) || /\b[0-9a-f]{8}-[0-9a-f-]{27}\b|\b(?:piece|component|task|char|brief|proj)[-:]\d*[-:]?[a-z0-9]+/i.test(text)) return '';
  return text;
}
export function presentPiece(piece: ReviewedComponent | CostumePiece) {
  const reviewed = 'value' in piece;
  const value = reviewed ? piece.value : null;
  const ai = reviewed ? piece.costumeAI : piece;
  const type = plainPieceText(value?.type ?? ai?.category) || plainPieceText(ai?.review_type) || 'Piece';
  const colors = [...new Set((value ? value.colors : [ai?.primary_color ?? '', ...(ai?.secondary_colors ?? [])])
    .map(color => /^#[0-9a-f]{6}$/i.test(color) ? getColorName(undefined, color) : plainPieceText(color)).filter(Boolean))];
  const rawName = plainPieceText(value?.name ?? ai?.component_name);
  const name = buildLabel(rawName || [...colors, type].join(' '), 'name');
  const description = plainPieceText(value?.notes?.split(/\r?\n/)[0]) || plainPieceText(ai?.visual_description);
  const lookFor = description ? description.length > 160 ? description.slice(0, 157).trimEnd() + '...' : description : `Look for ${name.toLowerCase()}.`;
  return { name, type: buildLabel(type, 'name'), colors, lookFor };
}
export function pieceSearchUrl(pieceName: string, characterName = ''): string {
  const piece = plainPieceText(pieceName), character = plainPieceText(characterName);
  if (!piece) throw Error('Name this piece before searching.');
  return `https://www.google.com/search?q=${encodeURIComponent([piece, 'cosplay', character].filter(Boolean).join(' '))}`;
}
export async function openPieceSearch(pieceName: string, characterName: string, openURL: (url: string) => Promise<unknown>) {
  await openURL(pieceSearchUrl(pieceName, characterName));
}
