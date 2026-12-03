"use strict";
/**
 * Types for deterministic outfit extraction from character photos.
 * Fixed enums, closed vocabularies, no free text.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateExtractedOutfit = validateExtractedOutfit;
exports.loadAndValidateOutfit = loadAndValidateOutfit;
/**
 * Validate an ExtractedOutfit against the fixed vocabularies.
 * Throws Error with specific message on validation failure.
 */
function validateExtractedOutfit(outfit, paletteIds, keywordsBySlot) {
    if (typeof outfit !== 'object' || outfit === null) {
        throw new Error('Outfit must be an object');
    }
    if (typeof outfit.version !== 'string') {
        throw new Error('Outfit.version must be a string');
    }
    if (typeof outfit.slots !== 'object' || outfit.slots === null) {
        throw new Error('Outfit.slots must be an object');
    }
    const requiredSlots = ['top', 'bottom', 'shoes', 'gloves', 'wig'];
    const slotKeys = Object.keys(outfit.slots);
    if (slotKeys.length !== 5) {
        throw new Error(`Outfit.slots must have exactly 5 keys, got ${slotKeys.length}`);
    }
    for (const slot of requiredSlots) {
        if (!(slot in outfit.slots)) {
            throw new Error(`Missing required slot: ${slot}`);
        }
    }
    for (const slot of requiredSlots) {
        const slotData = outfit.slots[slot];
        if (typeof slotData !== 'object' || slotData === null) {
            throw new Error(`Slot ${slot} must be an object`);
        }
        if (typeof slotData.present !== 'boolean') {
            throw new Error(`Slot ${slot}.present must be a boolean`);
        }
        if (slotData.color !== null && typeof slotData.color !== 'string') {
            throw new Error(`Slot ${slot}.color must be a string or null`);
        }
        if (slotData.color !== null && !paletteIds.has(slotData.color)) {
            throw new Error(`Slot ${slot}.color "${slotData.color}" is not in the palette`);
        }
        if (!Array.isArray(slotData.keywords)) {
            throw new Error(`Slot ${slot}.keywords must be an array`);
        }
        const validKeywords = keywordsBySlot.get(slot);
        if (!validKeywords) {
            throw new Error(`No keywords defined for slot ${slot}`);
        }
        for (const keyword of slotData.keywords) {
            if (typeof keyword !== 'string') {
                throw new Error(`Slot ${slot}.keywords must be an array of strings`);
            }
            if (!validKeywords.has(keyword)) {
                throw new Error(`Slot ${slot}.keywords contains invalid keyword "${keyword}"`);
            }
        }
        const validConfidence = ['low', 'medium', 'high'];
        if (!validConfidence.includes(slotData.confidence)) {
            throw new Error(`Slot ${slot}.confidence must be one of: ${validConfidence.join(', ')}`);
        }
    }
    if (!Array.isArray(outfit.unmapped)) {
        throw new Error('Outfit.unmapped must be an array');
    }
    for (const keyword of outfit.unmapped) {
        if (typeof keyword !== 'string') {
            throw new Error('Outfit.unmapped must be an array of strings');
        }
    }
    return outfit;
}
/**
 * Load palette and keywords, then validate an outfit.
 * For use in backend and tests.
 */
function loadAndValidateOutfit(outfit, paletteJson, keywordsJson) {
    // Build palette id set
    if (!Array.isArray(paletteJson.colors)) {
        throw new Error('paletteJson.colors must be an array');
    }
    const paletteIds = new Set(paletteJson.colors.map((c) => c.id));
    // Build keywords by slot
    if (typeof keywordsJson.keywords !== 'object') {
        throw new Error('keywordsJson.keywords must be an object');
    }
    const keywordsBySlot = new Map();
    for (const slot of ['top', 'bottom', 'shoes', 'gloves', 'wig']) {
        if (!Array.isArray(keywordsJson.keywords[slot])) {
            throw new Error(`keywordsJson.keywords.${slot} must be an array`);
        }
        keywordsBySlot.set(slot, new Set(keywordsJson.keywords[slot]));
    }
    return validateExtractedOutfit(outfit, paletteIds, keywordsBySlot);
}
//# sourceMappingURL=extractedOutfit.js.map