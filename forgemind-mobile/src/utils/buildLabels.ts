import type { ReviewedComponent } from '../types/referenceExtraction';
import type { CostumePiece } from './costumeAnalysis';
import { getColorName } from './colorNames';

/** Display labels only. Stored values stay unchanged. */
export function buildLabel(value: unknown, kind: 'value' | 'choice' | 'name' = 'value'): string {
 const raw=typeof value==='string'?value.trim():''; const key=raw.toLowerCase();
 const choices: Record<string,string>={own:'I own it',make:'I will make it',buy:'I will buy it',alter:'I will alter it',commission:'Commission it'};
 const labels: Record<string,string>={pending:'Not started',in_progress:'In progress',completed:'Done',skipped:'Skipped',sourcing:'Find and buy',normal:'Normal priority',high:'High priority',low:'Low priority',accepted:'Accepted',rejected:'Rejected',own:'Own',make:'Make',buy:'Buy',alter:'Alter',commission:'Commission',preparation:'Preparation',cutting:'Cutting',assembly:'Assembly',fitting:'Fitting',finishing:'Finishing',research:'Research',planning:'Planning',readiness:'Check readiness',materials:'Prepare materials',design:'Design','mock-up':'Make a sample',construction:'Build',testing:'Test wear',buffer:'Time for corrections',packing:'Pack'};
 if(kind==='choice')return choices[key]??'Choose an approach';
 if(kind==='name')return raw&&!/^(unknown|not specified)$/i.test(raw)&&!/[_:]|[a-z]+-\d+-[a-z0-9]+|[0-9a-f]{8}-[0-9a-f-]{27}/i.test(raw)?raw.charAt(0).toUpperCase()+raw.slice(1):'Unnamed piece';
 return key==='in-progress'?'In progress':labels[key]??'Not set yet';
}

/** Clean up snake_case text into readable words. */
export function snakeToReadable(str: string): string {
  if (!str) return '';
  return str.replace(/_/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, c => c.toUpperCase());
}

/** Return a display name from a piece: if missing or id-like, show "<Type>, <color>"; otherwise the name. */
export function displayNameFromPiece(piece: ReviewedComponent | CostumePiece): string {
  const reviewed = 'value' in piece;
  const value = reviewed ? piece.value : null;
  const ai = reviewed ? piece.costumeAI : piece;
  const type = snakeToReadable(plainPieceText(value?.type ?? ai?.category) || plainPieceText(ai?.review_type) || 'Piece');
  const colors = [...new Set((value ? value.colors : [ai?.primary_color ?? '', ...(ai?.secondary_colors ?? [])])
    .map(color => /^#[0-9a-f]{6}$/i.test(color) ? getColorName(undefined, color) : snakeToReadable(plainPieceText(color))).filter(Boolean))];
  // Get raw name from component_name (bypass buildLabel rejection of IDs)
  const rawName = plainPieceText(value?.name ?? ai?.component_name);
  // If name is missing or looks like an ID (contains _ or : or matches UUID pattern), show "{type}, {color}"
  if (!rawName || rawName.includes(':') || /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(rawName)) {
    if (colors.length > 0) return `${type}, ${colors.join(', ')}`;
    return type;
  }
  return snakeToReadable(rawName);
}

/** Display/search text only. Never changes a saved piece or uses its ID. */
export function plainPieceText(value: string | undefined): string {
  const text = (value ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (/^(unknown|not specified|no description added\.?|n\/a)$/i.test(text) || /\b[0-9a-f]{8}-[0-9a-f-]{27}\b|\b(?:piece|component|task|char|brief|proj)[-:]\d*[-:]?[a-z0-9]+/i.test(text)) return '';
  return text;
}

/** Present a piece for display - uses displayNameFromPiece for the name */
export function presentPiece(piece: ReviewedComponent | CostumePiece) {
  const reviewed = 'value' in piece;
  const value = reviewed ? piece.value : null;
  const ai = reviewed ? piece.costumeAI : piece;
  const type = plainPieceText(value?.type ?? ai?.category) || plainPieceText(ai?.review_type) || 'Piece';
  const colors = [...new Set((value ? value.colors : [ai?.primary_color ?? '', ...(ai?.secondary_colors ?? [])])
    .map(color => /^#[0-9a-f]{6}$/i.test(color) ? getColorName(undefined, color) : plainPieceText(color)).filter(Boolean))];
  const name = displayNameFromPiece(piece);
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