import femaleManifest from '../../assets/models/female-export/manifest.json';
import maleManifest from '../../assets/models/male-export/manifest.json';
import { getSlotForItem, getItemColor } from './outfitStore';
import type { AttireCategory } from '../types/owned-attire';
import wigTags from '../data/wigTemplateTags.json';
import type { HairDescriptor } from './hairMaskDescriptor';

export type TemplateBody = 'female' | 'male';
export interface MatchPiece { slot?: string; type: string; color?: string; manualColor?: string; style?: string; hairDescriptor?: HairDescriptor; cutout?: { widthRatio?: number; heightRatio?: number; pixelCount?: number } }
export interface TemplateSuggestion { slot: string | null; template_key: string | null; tier: 'close' | 'loose'; color: string; reasons: string[]; alternatives?: string[]; requiresConfirmation?: boolean }
const categories: Record<string, string[]> = {
  top: ['tops'], bottom: ['bottoms'], skirt: ['skirts'], outer: ['outer'], cape: ['capes'],
  feet: ['feet'], hands: ['hands'], head: ['head'], hair: ['hair'],
  armor: ['armor'], band: ['bands'], prop: ['props'],
};
const words: Record<string, string[]> = {
  hoodie: ['hoodie', 'hooded'], coat: ['coat', 'longcoat', 'overcoat'], pleated: ['pleated', 'pleat'],
  boots: ['boots', 'boot'], glove: ['gloves', 'glove'], spiky: ['spiky', 'spike'],
  wig: ['hair'], sneakers: ['sneakers', 'sneaker'], belt: ['belt'], dress: ['dress'],
};
const mapLegacy: Record<string, string> = { wig: 'hair', shoes: 'feet', footwear: 'feet', gloves: 'hands', accessory: 'prop', belt: 'band' };
export function matchInventoryTemplate(piece: MatchPiece, body: TemplateBody): TemplateSuggestion {
  const input = `${piece.type} ${piece.style ?? ''}`.toLowerCase();
  const legacy = getSlotForItem({ auto_categorized_type: piece.type as AttireCategory, original_input_text: input, auto_categorized_style: piece.style ?? '' });
  const requested = (piece.slot ?? '').toLowerCase();
  let slot = categories[requested] ? requested : mapLegacy[requested] ?? (legacy ? mapLegacy[legacy] ?? legacy : mapLegacy[piece.type.toLowerCase()] ?? null);
  if ((slot === 'top' || !slot) && /\b(hoodie|coat|jacket|blazer)\b/.test(input)) slot = 'outer';
  if ((slot === 'top' || !slot) && /\b(cape|cloak)\b/.test(input)) slot = 'cape';
  if ((slot === 'top' || !slot) && /\b(dress|gown)\b/.test(input)) slot = 'skirt';
  const color = getItemColor(piece.color, input, { manual: piece.manualColor, scanned: piece.hairDescriptor?.colorHex }) ?? '#808080';
  if (!slot || !categories[slot]) return { slot: null, template_key: null, tier: 'loose', color, reasons: ['Item type could not be identified'] };
  const manifest = body === 'female' ? femaleManifest : maleManifest;
  const candidates = manifest.assets.filter(entry => categories[slot].includes(entry.category) && entry.status === 'READY');
  if (!candidates.length) return { slot, template_key: null, tier: 'loose', color, reasons: [`No ${slot} templates are available yet`] };
  const hairClues = /\b(short|chin|bob|shoulder|medium|long|spiky|curly|wavy|straight|messy|pony|ponytail|twin|pigtail|bun|braid|dread|pixie|side|swept|bangs|fringe|part)\b/.test(input.replace(/[_-]/g, ' '));
  const terms = input.split(/[^a-z0-9]+/).filter(term => term.length > 2 && !['the', 'and', 'with', 'wig', 'hair'].includes(term));
  const scored = candidates.map(entry => {
    const text = `${entry.id} ${'tags' in entry ? entry.tags : ''}`.toLowerCase().replace(/[_-]/g, ' ');
    let score = 0;
    for (const term of terms) if ((words[term] ?? [term]).some(word => text.includes(word))) score += 1;
    if (slot === 'hair') {
      const tag = wigTags.find(wig => wig.id === entry.id);
      const description = `${tag?.length ?? ''} ${tag?.bangs ?? ''} ${tag?.shape ?? ''} ${tag?.texture ?? ''}`;
      for (const term of terms) if (term !== 'unknown' && term.length > 2 && description.includes(term)) score += 2;
      const hair = piece.hairDescriptor;
      if (hair) {
        if (tag?.length === hair.length || hair.length === 'long' && tag?.length === 'very long') score += 4;
        const id = entry.id.toLowerCase();
        const styleWords: Record<string, RegExp> = { straight: /straight|center_part/, bob: /bob/, ponytail: /ponytail/, spiky: /spiky/, 'twin-tail': /twin/, 'wavy-curly': /wavy|curly/ };
        if (styleWords[hair.style]?.test(id)) score += 5;
      }
      // Character-specific names remain strong suggestions, subject to confirmation.
      for (const term of terms) if (term.length > 3 && entry.id.toLowerCase() === `tt_${term}`) score += 10;
    }
    if (terms.length === 1 && entry.id === terms[0]) score += 1;
    if (terms.length === 1 && text.startsWith(`${terms[0]} `)) score += 1;
    return { entry, score };
  }).sort((a, b) => b.score - a.score || a.entry.id.length - b.entry.id.length || a.entry.id.localeCompare(b.entry.id));
  const best = scored[0];
  if (slot === 'hair') {
    const tied = scored.length > 1 && scored[0].score === scored[1].score;
    return { slot, template_key: tied ? null : `${best.entry.category}/${best.entry.id}`, alternatives: scored.slice(0, 3).map(({ entry }) => `${entry.category}/${entry.id}`), tier: 'loose', color, requiresConfirmation: true, reasons: ['Closest available shape; shape is low confidence', hairClues ? 'Name and photo clues need review' : 'Hair style is uncertain'] };
  }
  return { slot, template_key: `${best.entry.category}/${best.entry.id}`, alternatives: scored.slice(1, 4).map(({ entry }) => `${entry.category}/${entry.id}`), tier: best.score && slot !== 'hair' ? 'close' : 'loose', color, reasons: [slot === 'hair' && !hairClues ? 'Wig style not read from photo; using approximate wig' : slot === 'hair' ? 'Approximate match from name; photo style not verified' : best.score ? `Matched ${best.score} keyword(s)` : 'Nearest available; shape not identified from photo', 'Tap "Not right? Change" to pick another'] };
}
