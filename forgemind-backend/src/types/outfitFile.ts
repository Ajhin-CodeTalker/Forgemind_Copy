/** Reuses mobile src/utils/outfitStore.ts OutfitState v2; no viewer-only imports. */
export interface OutfitPiece {
  on: boolean;
  color: string;
  colorTip?: string;
  style?: Record<string, string>;
  itemId?: string;
  source: 'user' | 'item' | 'suggestion';
}
export interface OutfitFile {
  version: 2;
  pieces: Record<string, OutfitPiece>;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
const hex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

/** Nonthrowing JSON boundary. Unknown/malformed input is rejected, not coerced. */
export function validateOutfitFile(value: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!isRecord(value)) return { valid: false, errors: ['Outfit must be an object'] };
  if (value.version !== 2) errors.push('Outfit.version must be 2');
  if (!isRecord(value.pieces)) errors.push('Outfit.pieces must be an object');
  else for (const [slot, piece] of Object.entries(value.pieces)) {
    if (!isRecord(piece)) { errors.push(`${slot} must be an object`); continue; }
    if (typeof piece.on !== 'boolean') errors.push(`${slot}.on must be boolean`);
    if (!hex(piece.color)) errors.push(`${slot}.color must be a six-digit hex color`);
    if (typeof piece.source !== 'string' || !['user', 'item', 'suggestion'].includes(piece.source)) errors.push(`${slot}.source is invalid`);
    if (piece.colorTip !== undefined && !hex(piece.colorTip)) errors.push(`${slot}.colorTip is invalid`);
    if (piece.itemId !== undefined && typeof piece.itemId !== 'string') errors.push(`${slot}.itemId must be string`);
    if (piece.style !== undefined && (!isRecord(piece.style) || Object.values(piece.style).some(v => typeof v !== 'string'))) {
      errors.push(`${slot}.style must contain strings`);
    }
  }
  return { valid: errors.length === 0, errors };
}

export function parseOutfitFile(json: string): OutfitFile {
  const value: unknown = JSON.parse(json);
  const result = validateOutfitFile(value);
  if (!result.valid) throw new Error(result.errors.join('; '));
  return value as OutfitFile;
}
