"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapVlmAttributes = mapVlmAttributes;
const outfitPalette_json_1 = __importDefault(require("../data/outfitPalette.json"));
const outfitKeywords_json_1 = __importDefault(require("../data/outfitKeywords.json"));
const extractedOutfit_1 = require("../types/extractedOutfit");
const vlmAttributes_1 = require("../types/vlmAttributes");
function mapVlmAttributes(input) {
    // Revalidate even callers that bypass TypeScript. Clone to preserve immutability.
    const parsed = (0, vlmAttributes_1.parseVlmAttributes)(JSON.stringify(input));
    if (!parsed.ok)
        throw new Error('Invalid VLM attributes');
    const attributes = parsed.attributes;
    const absent = () => ({ present: false, color: null, keywords: [], confidence: 'low' });
    const slots = { top: absent(), bottom: absent(), shoes: absent(), gloves: absent(), wig: absent() };
    const unmapped = [];
    const boxes = [];
    for (const piece of attributes.pieces) {
        if (piece.box)
            boxes.push({ slot: piece.slot, box: { ...piece.box } });
        const words = [...new Set([piece.pieceName, piece.type, piece.length, piece.sleeve].filter(w => w !== 'unknown'))];
        if (piece.slot === 'unknown' || piece.slot === 'gloves' || words.some(w => w.includes('armor') || w === 'gauntlets')) {
            unmapped.push(piece.slot === 'unknown' ? 'unknown' : `${piece.slot}:${piece.pieceName}`);
            continue;
        }
        const color = outfitPalette_json_1.default.colors.find(c => c.name === piece.colorWords[0]);
        // Fit/neckline unknown-only are not model evidence. Do not guess those styles.
        const uncertain = piece.type === 'unknown' || piece.pieceName === 'unknown' || piece.modelConfidence === 'unknown' || piece.colorWords.includes('unknown');
        const target = { present: true, color: color?.id ?? null, keywords: words,
            confidence: uncertain ? 'low' : piece.modelConfidence };
        slots[piece.slot] = target;
    }
    const extracted = (0, extractedOutfit_1.loadAndValidateOutfit)({ version: '1.0.0', slots, unmapped }, outfitPalette_json_1.default, outfitKeywords_json_1.default);
    return { extracted, boxes, attributes };
}
//# sourceMappingURL=vlmMapper.js.map