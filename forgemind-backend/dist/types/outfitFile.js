"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isRecord = isRecord;
exports.validateOutfitFile = validateOutfitFile;
exports.parseOutfitFile = parseOutfitFile;
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
const hex = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
/** Nonthrowing JSON boundary. Unknown/malformed input is rejected, not coerced. */
function validateOutfitFile(value) {
    const errors = [];
    if (!isRecord(value))
        return { valid: false, errors: ['Outfit must be an object'] };
    if (value.version !== 2)
        errors.push('Outfit.version must be 2');
    if (!isRecord(value.pieces))
        errors.push('Outfit.pieces must be an object');
    else
        for (const [slot, piece] of Object.entries(value.pieces)) {
            if (!isRecord(piece)) {
                errors.push(`${slot} must be an object`);
                continue;
            }
            if (typeof piece.on !== 'boolean')
                errors.push(`${slot}.on must be boolean`);
            if (!hex(piece.color))
                errors.push(`${slot}.color must be a six-digit hex color`);
            if (typeof piece.source !== 'string' || !['user', 'item', 'suggestion'].includes(piece.source))
                errors.push(`${slot}.source is invalid`);
            if (piece.colorTip !== undefined && !hex(piece.colorTip))
                errors.push(`${slot}.colorTip is invalid`);
            if (piece.itemId !== undefined && typeof piece.itemId !== 'string')
                errors.push(`${slot}.itemId must be string`);
            if (piece.style !== undefined && (!isRecord(piece.style) || Object.values(piece.style).some(v => typeof v !== 'string'))) {
                errors.push(`${slot}.style must contain strings`);
            }
        }
    return { valid: errors.length === 0, errors };
}
function parseOutfitFile(json) {
    const value = JSON.parse(json);
    const result = validateOutfitFile(value);
    if (!result.valid)
        throw new Error(result.errors.join('; '));
    return value;
}
//# sourceMappingURL=outfitFile.js.map