"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MATERIAL_CUES = exports.MATERIAL_SLOTS = void 0;
exports.parseMaterialRequest = parseMaterialRequest;
exports.suggestMaterials = suggestMaterials;
exports.materialCatalog = materialCatalog;
const materials_json_1 = __importDefault(require("../data/materials.json"));
const outfitFile_1 = require("../types/outfitFile");
exports.MATERIAL_SLOTS = ['wig', 'top', 'outer', 'waist', 'bottom', 'dress', 'legwear', 'footwear', 'gloves', 'accessory'];
exports.MATERIAL_CUES = [...new Set(materials_json_1.default.materials.flatMap(material => material.cues))];
function parseMaterialRequest(value) {
    if (!(0, outfitFile_1.isRecord)(value) || !['illustration', 'photo'].includes(value.imageKind) ||
        Object.keys(value).some(key => !['imageKind', 'pieces'].includes(key)) ||
        !Array.isArray(value.pieces) || value.pieces.length > 24)
        return null;
    const ids = new Set();
    for (const piece of value.pieces) {
        if (!(0, outfitFile_1.isRecord)(piece) || Object.keys(piece).sort().join(',') !== 'cues,id,slot' ||
            typeof piece.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(piece.id) || ids.has(piece.id) ||
            !exports.MATERIAL_SLOTS.includes(piece.slot) ||
            !Array.isArray(piece.cues) || piece.cues.length > exports.MATERIAL_CUES.length ||
            new Set(piece.cues).size !== piece.cues.length || !piece.cues.every(cue => exports.MATERIAL_CUES.includes(cue)))
            return null;
        ids.add(piece.id);
    }
    return structuredClone(value);
}
/** Draft rules only. Never claims to recognize a fabric or run a model. */
function suggestMaterials(request, source = materials_json_1.default) {
    const parsed = parseMaterialRequest(request);
    if (!parsed)
        throw new Error('Invalid material request');
    return {
        catalog_version: source.version, catalog_status: source.status,
        method: 'draft_rules', confidence_note: 'Uncalibrated suggestions; a crafter must review them.',
        pieces: parsed.pieces.map(piece => {
            const options = source.materials.filter(material => material.uses.includes(piece.slot))
                .map(material => ({ material, matched: material.cues.filter(cue => piece.cues.includes(cue)) }))
                .sort((a, b) => b.matched.length - a.matched.length || a.material.id.localeCompare(b.material.id)).slice(0, 3);
            return { id: piece.id, slot: piece.slot, suggestions: options.map(({ material, matched }) => ({
                    material_id: material.id, name: material.name, relative_cost: material.relative_cost,
                    craft_note: material.craft_note, confidence: parsed.imageKind === 'illustration' || !matched.length ? 'low' : 'medium',
                    reason: matched.length ? `Possible match for these supplied cues: ${matched.join(', ')}.` : `A possible construction option for ${piece.slot}; no matching visual cue was supplied.`,
                })) };
        }),
    };
}
function materialCatalog() { return structuredClone(materials_json_1.default); }
//# sourceMappingURL=materials.js.map