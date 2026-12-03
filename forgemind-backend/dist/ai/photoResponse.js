"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PHOTO_LAYER_ORDER = exports.PHOTO_SLOTS = exports.PHOTO_POLICY = void 0;
exports.photoCandidates = photoCandidates;
exports.projectPhoto = projectPhoto;
exports.validatePhotoResponse = validatePhotoResponse;
const outfitFile_1 = require("../types/outfitFile");
const outfitPieces_json_1 = __importDefault(require("../data/outfitPieces.json"));
exports.PHOTO_POLICY = Object.freeze({ minSide: 256, maxSide: 4096, high: 0.80, medium: 0.50, nearExact: 0.80 });
exports.PHOTO_SLOTS = ['wig', 'top', 'outer', 'bottom', 'dress', 'legwear', 'footwear', 'gloves', 'accessory'];
/** Semantic grouping keeps blocked outer pieces from falling back to a shirt. */
function semanticSlot(entry) {
    if (['accessory-cape', 'top-flaredcoat'].includes(entry.id))
        return 'outer';
    if (entry.id.startsWith('dress-'))
        return 'dress';
    if (entry.id === 'footwear-legwarmers')
        return 'legwear';
    return entry.slot === 'shoes' ? 'footwear' : entry.slot;
}
exports.PHOTO_LAYER_ORDER = Object.freeze(['legwear', 'bottom', 'dress', 'top', 'outer', 'accessory', 'footwear', 'gloves']);
/** Catalog metadata only; no mesh generation, fit flags or renderer offsets change. */
function photoCandidates(slot, body, words) {
    const observed = words.filter(word => word !== 'unknown');
    return outfitPieces_json_1.default.pieces.filter(entry => semanticSlot(entry) === slot && entry.gender === body.toLowerCase()
        && entry.status === 'ready' && entry.file).map(entry => {
        const tokens = new Set([entry.id, ...entry.id.split('-'), ...Object.values(entry.styles)]);
        const score = observed.length ? observed.filter(word => tokens.has(word)).length / observed.length : 0;
        return { entry, score };
    }).sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
}
/** New API projection only; existing five-slot resolver, tiers and validator stay unchanged. */
function projectPhoto(mapped, resolved, body) {
    const result = { schema_version: 1, body,
        slots: Object.fromEntries(exports.PHOTO_SLOTS.map(slot => [slot, null])),
        notes: [...resolved.warnings], hidden: [] };
    for (const [key, evidence] of Object.entries(mapped.extracted.slots)) {
        if (!evidence.present)
            continue;
        const slot = (key === 'shoes' ? 'footwear' : key);
        const resolution = resolved.resolutions[key];
        const piece = resolved.outfit.pieces[key];
        if (!resolution || !piece)
            throw new Error('Invalid resolver output');
        const confidence = evidence.confidence === 'high' ? exports.PHOTO_POLICY.high : evidence.confidence === 'medium' ? exports.PHOTO_POLICY.medium : 0;
        const candidates = photoCandidates(slot, body, evidence.keywords);
        const color = evidence.color === null ? {} : { color: piece.color };
        if (evidence.color === null)
            result.notes.push(`${slot}: missing or invalid palette color omitted; keep the library default`);
        const low = confidence < exports.PHOTO_POLICY.medium;
        if (resolution.file && resolution.tier === 'match') {
            result.slots[slot] = { source: 'library', tier: 'A', file: resolution.file, ...color, confidence, placed: !low };
        }
        else if (resolution.tier === 'generate') {
            result.slots[slot] = { source: 'parametric', tier: 'B', generator: resolution.pieceId, params: piece.style ?? {}, ...color, confidence, placed: !low };
        }
        else if (candidates.length && evidence.keywords.length && !mapped.extracted.unmapped.length) {
            const best = candidates[0];
            const exact = !low && best.score >= exports.PHOTO_POLICY.nearExact;
            result.slots[slot] = { source: exact ? 'library' : 'fallback', tier: exact ? 'A' : 'C', file: best.entry.file, ...color,
                confidence, placed: !low, ...(low ? { candidates: candidates.slice(0, 3).map(candidate => candidate.entry.id) } : {}) };
            result.notes.push(`${slot}: nearest ${best.entry.id}, tier ${exact ? 'A' : 'C'}; ${resolution.reason}`);
        }
        else {
            result.notes.push(`${slot}: no supported non-blocked library placement; ${resolution.reason}`);
            continue;
        }
        if (low) {
            result.slots[slot].candidates = candidates.slice(0, 3).map(candidate => candidate.entry.id);
            result.notes.push(`${slot}: low confidence; not placed`);
        }
        else if (confidence < exports.PHOTO_POLICY.high)
            result.notes.push(`${slot}: medium confidence; review required`);
    }
    for (const piece of mapped.extracted.unmapped)
        result.notes.push(`Tier D: unsupported observation (${piece}); not placed`);
    result.notes.push('outer, dress, legwear and accessory remain null: not supported by the existing five-slot extraction schema');
    result.notes.push('Outer catalog conflict: cape and flared coat are blocked with no usable file for both bodies; no outer fallback is available');
    result.notes.push('Numeric confidence is a conservative band boundary derived from the existing categorical label, not a measured probability');
    // Dress cannot currently be observed under the existing schema, so no top/bottom
    // hiding or duplicate accessory cape can be inferred. Renderer offsets are untouched.
    return result;
}
/** Validate the full new envelope, then reuse the existing OutfitFile validator. */
function validatePhotoResponse(value) {
    if (!(0, outfitFile_1.isRecord)(value) || value.schema_version !== 1 || !['Male', 'Female'].includes(value.body)
        || Object.keys(value).sort().join(',') !== 'body,hidden,notes,schema_version,slots'
        || !(0, outfitFile_1.isRecord)(value.slots) || Object.keys(value.slots).length !== exports.PHOTO_SLOTS.length
        || !exports.PHOTO_SLOTS.every(slot => Object.hasOwn(value.slots, slot))
        || !Array.isArray(value.notes) || !value.notes.every(note => typeof note === 'string')
        || !Array.isArray(value.hidden) || !value.hidden.every(slot => exports.PHOTO_SLOTS.includes(slot)))
        return false;
    const pieces = {};
    for (const [slot, piece] of Object.entries(value.slots)) {
        if (piece === null)
            continue;
        if (!(0, outfitFile_1.isRecord)(piece) || Object.keys(piece).some(k => !['source', 'tier', 'file', 'generator', 'params', 'color', 'confidence', 'placed', 'candidates'].includes(k))
            || typeof piece.confidence !== 'number' || !Number.isFinite(piece.confidence) || piece.confidence < 0 || piece.confidence > 1
            || typeof piece.placed !== 'boolean' || (piece.confidence < exports.PHOTO_POLICY.medium && piece.placed)
            || (piece.color !== undefined && (typeof piece.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(piece.color)))
            || (piece.candidates !== undefined && (!Array.isArray(piece.candidates) || piece.candidates.length > 3
                || !piece.candidates.every(name => typeof name === 'string' && outfitPieces_json_1.default.pieces.some(entry => entry.id === name)))))
            return false;
        const internalSlot = slot === 'footwear' ? 'shoes' : slot;
        if (piece.source === 'parametric') {
            if (piece.tier !== 'B' || slot !== 'bottom' || piece.generator !== 'body-region' || piece.file !== undefined
                || !(0, outfitFile_1.isRecord)(piece.params) || piece.params.shape !== 'fitted' || piece.params.garment !== 'auto' || piece.params.length !== 'knee'
                || Object.keys(piece.params).sort().join(',') !== 'garment,length,shape')
                return false;
        }
        else {
            if (!['library', 'fallback'].includes(piece.source)
                || piece.tier !== (piece.source === 'library' ? 'A' : 'C') || piece.generator !== undefined || piece.params !== undefined
                || !outfitPieces_json_1.default.pieces.some(entry => entry.status === 'ready' && entry.file && entry.file === piece.file
                    && entry.gender === value.body.toLowerCase() && entry.slot === internalSlot && semanticSlot(entry) === slot))
                return false;
        }
        pieces[slot] = { on: piece.placed, color: piece.color ?? '#808080', source: 'suggestion',
            ...(piece.params ? { style: piece.params } : {}) };
    }
    return (0, outfitFile_1.validateOutfitFile)({ version: 2, pieces }).valid;
}
//# sourceMappingURL=photoResponse.js.map