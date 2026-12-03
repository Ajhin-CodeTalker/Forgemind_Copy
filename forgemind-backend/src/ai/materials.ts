import catalog from '../data/materials.json';
import { isRecord } from '../types/outfitFile';

export const MATERIAL_SLOTS = ['wig', 'top', 'outer', 'waist', 'bottom', 'dress', 'legwear', 'footwear', 'gloves', 'accessory'] as const;
export const MATERIAL_CUES = [...new Set(catalog.materials.flatMap(material => material.cues))];
export interface MaterialRequestPiece { id: string; slot: typeof MATERIAL_SLOTS[number]; cues: string[] }
export interface MaterialRequest { imageKind: 'illustration' | 'photo'; pieces: MaterialRequestPiece[] }
export function parseMaterialRequest(value: unknown): MaterialRequest | null {
  if (!isRecord(value) || !['illustration', 'photo'].includes(value.imageKind as string) ||
      Object.keys(value).some(key => !['imageKind', 'pieces'].includes(key)) ||
      !Array.isArray(value.pieces) || value.pieces.length > 24) return null;
  const ids = new Set<string>();
  for (const piece of value.pieces) {
    if (!isRecord(piece) || Object.keys(piece).sort().join(',') !== 'cues,id,slot' ||
        typeof piece.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(piece.id) || ids.has(piece.id) ||
        !(MATERIAL_SLOTS as readonly unknown[]).includes(piece.slot) ||
        !Array.isArray(piece.cues) || piece.cues.length > MATERIAL_CUES.length ||
        new Set(piece.cues).size !== piece.cues.length || !piece.cues.every(cue => MATERIAL_CUES.includes(cue as string))) return null;
    ids.add(piece.id);
  }
  return structuredClone(value) as unknown as MaterialRequest;
}
/** Draft rules only. Never claims to recognize a fabric or run a model. */
export function suggestMaterials(request: MaterialRequest, source: {version:number;status:string;materials:typeof catalog.materials} = catalog) {
  const parsed = parseMaterialRequest(request);
  if (!parsed) throw new Error('Invalid material request');
  return {
    catalog_version: source.version, catalog_status: source.status,
    method: 'draft_rules' as const, confidence_note: 'Uncalibrated suggestions; a crafter must review them.',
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
export function materialCatalog() { return structuredClone(catalog); }
