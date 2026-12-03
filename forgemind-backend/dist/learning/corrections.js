"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isCorrectionId = exports.CORRECTION_CONSENT_TEXT = exports.CORRECTION_CONSENT_VERSION = exports.CORRECTION_RETENTION_DAYS = void 0;
exports.parseCorrection = parseCorrection;
exports.newCorrection = newCorrection;
exports.exportCorrections = exportCorrections;
const node_crypto_1 = require("node:crypto");
const outfitFile_1 = require("../types/outfitFile");
const materials_1 = require("../ai/materials");
exports.CORRECTION_RETENTION_DAYS = 90;
exports.CORRECTION_CONSENT_VERSION = 'labels-only-v1';
exports.CORRECTION_CONSENT_TEXT = 'Save my confirmed outfit labels and corrections for evaluation and future human-approved training. No photo is saved by this feature. Labels expire after 90 days and I can export or delete them sooner.';
const uuid = (value) => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
exports.isCorrectionId = uuid;
function boundedOutfit(value) {
    if (!(0, outfitFile_1.validateOutfitFile)(value).valid || !(0, outfitFile_1.isRecord)(value) || !(0, outfitFile_1.isRecord)(value.pieces) ||
        Object.keys(value).sort().join(',') !== 'pieces,version' || Object.keys(value.pieces).length > materials_1.MATERIAL_SLOTS.length)
        return false;
    return Object.entries(value.pieces).every(([slot, piece]) => {
        if (!materials_1.MATERIAL_SLOTS.includes(slot) || !(0, outfitFile_1.isRecord)(piece) ||
            Object.keys(piece).some(key => !['on', 'color', 'colorTip', 'style', 'source'].includes(key)))
            return false;
        return piece.style === undefined || ((0, outfitFile_1.isRecord)(piece.style) && Object.keys(piece.style).length <= 10 &&
            Object.entries(piece.style).every(([key, word]) => /^[a-zA-Z][a-zA-Z0-9_-]{0,39}$/.test(key) &&
                typeof word === 'string' && /^[a-zA-Z0-9 _-]{0,80}$/.test(word)));
    });
}
/** No data URLs, file paths, image bytes, URLs, item ownership IDs or free-text notes. */
function parseCorrection(value) {
    if (!(0, outfitFile_1.isRecord)(value) || Object.keys(value).sort().join(',') !== 'confidence,confirmed,consent,consent_version,corrected,predicted,project_id,reference_id,schema_version' ||
        value.schema_version !== 1 || value.confirmed !== true || value.consent !== true ||
        value.consent_version !== exports.CORRECTION_CONSENT_VERSION || !uuid(value.reference_id) ||
        typeof value.project_id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(value.project_id) ||
        !['low', 'medium', 'high', 'unknown'].includes(value.confidence) ||
        !boundedOutfit(value.predicted) || !boundedOutfit(value.corrected) ||
        Buffer.byteLength(JSON.stringify(value), 'utf8') > 24 * 1024)
        return null;
    return structuredClone(value);
}
function newCorrection(userId, data, now = new Date()) {
    const checked = parseCorrection(data);
    if (!uuid(userId) || !checked)
        throw new Error('Invalid correction');
    return { id: (0, node_crypto_1.randomUUID)(), user_id: userId, created_at: now.toISOString(),
        expires_at: new Date(now.getTime() + exports.CORRECTION_RETENTION_DAYS * 86400000).toISOString(), data: checked };
}
/** Shared export guard: only this account's current, consented, confirmed labels. */
function exportCorrections(records, userId, now = new Date()) {
    return records.filter(record => record.user_id === userId && Date.parse(record.expires_at) > now.getTime() && parseCorrection(record.data))
        .map(record => JSON.stringify({ id: record.id, created_at: record.created_at, expires_at: record.expires_at, ...record.data })).join('\n');
}
//# sourceMappingURL=corrections.js.map