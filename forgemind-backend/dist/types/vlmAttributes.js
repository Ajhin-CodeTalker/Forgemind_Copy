"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VLM_VOCABULARY = exports.MAX_VLM_OUTPUT_BYTES = void 0;
exports.parseVlmAttributes = parseVlmAttributes;
const outfitKeywords_json_1 = __importDefault(require("../data/outfitKeywords.json"));
const outfitPalette_json_1 = __importDefault(require("../data/outfitPalette.json"));
const outfitFile_1 = require("./outfitFile");
function invalidBoxReason(box) {
    if (!(0, outfitFile_1.isRecord)(box))
        return 'not_object';
    if (!exact(box, ['x', 'y', 'width', 'height']))
        return 'bad_keys';
    const numbers = [box.x, box.y, box.width, box.height];
    if (!numbers.every(n => typeof n === 'number' && Number.isFinite(n)))
        return 'not_number';
    if (!numbers.every(n => n >= 0 && n <= 1))
        return 'out_of_range';
    if (box.width <= 0 || box.height <= 0)
        return 'non_positive_size';
    if (box.x + box.width > 1 || box.y + box.height > 1)
        return 'overflow';
    return undefined;
}
exports.MAX_VLM_OUTPUT_BYTES = 32 * 1024;
const required = ['slot', 'pieceName', 'type', 'length', 'sleeve', 'neckline', 'fit', 'colorWords', 'modelConfidence'];
const member = (value, allowed) => typeof value === 'string' && allowed.includes(value);
const exact = (value, keys, optional = []) => keys.every(k => Object.hasOwn(value, k)) && Object.keys(value).every(k => keys.includes(k) || optional.includes(k));
const lengthTokens = ['short', 'medium', 'long', 'shorts', 'capri'];
const sleeveTokens = ['sleeveless', 'short-sleeve', 'long-sleeve'];
exports.VLM_VOCABULARY = {
    slots: Object.keys(outfitKeywords_json_1.default.keywords), keywords: outfitKeywords_json_1.default.keywords,
    colors: outfitPalette_json_1.default.colors.map(c => c.name),
    lengths: Object.fromEntries(Object.entries(outfitKeywords_json_1.default.keywords).map(([slot, words]) => [slot, words.filter(w => lengthTokens.includes(w))])),
    sleeves: outfitKeywords_json_1.default.keywords.top.filter(w => sleeveTokens.includes(w)),
};
/** Untrusted boundary accepts raw JSON only, never markdown or coerced objects. */
function parseVlmAttributes(raw, rejected, boxDropped) {
    const bad = { ok: false, code: 'invalid_output' };
    const reject = (...fields) => { rejected?.(fields); return bad; };
    if (typeof raw !== 'string')
        return bad;
    if (Buffer.byteLength(raw, 'utf8') > exports.MAX_VLM_OUTPUT_BYTES)
        return { ok: false, code: 'output_too_large' };
    try {
        const value = JSON.parse(raw);
        if (!(0, outfitFile_1.isRecord)(value))
            return reject('root');
        if (!exact(value, ['version', 'pieces']))
            return reject('root');
        if (value.version !== 1)
            return reject('version');
        if (!Array.isArray(value.pieces) || value.pieces.length > 6)
            return reject('pieces');
        const seen = new Set();
        for (const piece of value.pieces) {
            if (!(0, outfitFile_1.isRecord)(piece) || !exact(piece, required, ['box']))
                return reject('pieces');
            if (!member(piece.slot, [...exports.VLM_VOCABULARY.slots, 'unknown']))
                return reject('slot');
            const slot = piece.slot;
            if (seen.has(slot))
                return reject('slot');
            seen.add(slot);
            const words = slot === 'unknown' ? [] : outfitKeywords_json_1.default.keywords[slot];
            if (!member(piece.pieceName, [...words, 'unknown']))
                return reject('pieceName');
            if (!member(piece.type, [...words, 'unknown']))
                return reject('type');
            if (!member(piece.length, [...words.filter(w => lengthTokens.includes(w)), 'unknown']))
                return reject('length');
            if (!member(piece.sleeve, [...(slot === 'top' ? exports.VLM_VOCABULARY.sleeves : []), 'unknown']))
                return reject('sleeve');
            if (piece.neckline !== 'unknown')
                return reject('neckline');
            if (piece.fit !== 'unknown')
                return reject('fit');
            if (!member(piece.modelConfidence, ['low', 'medium', 'high', 'unknown']))
                return reject('modelConfidence');
            if (!Array.isArray(piece.colorWords) || !piece.colorWords.length || piece.colorWords.length > 3 || new Set(piece.colorWords).size !== piece.colorWords.length || !piece.colorWords.every(c => member(c, [...exports.VLM_VOCABULARY.colors, 'unknown'])))
                return reject('colorWords');
            if (Object.hasOwn(piece, 'box')) {
                const reason = invalidBoxReason(piece.box);
                if (reason) {
                    // JSON.parse created this object. Remove invalid metadata before branding or mapping.
                    delete piece.box;
                    boxDropped?.(reason);
                }
            }
        }
        return { ok: true, attributes: value };
    }
    catch {
        return bad;
    }
}
//# sourceMappingURL=vlmAttributes.js.map