import type { ReviewedComponent } from '../types/referenceExtraction';
import type { DemoTemplate } from '../data/demoTemplates.generated';
import type { TemplateBody } from './inventoryTemplateMatcher';
import { matchInventoryTemplate } from './inventoryTemplateMatcher';
import { getColorFromName } from './outfitStore';
import { getColorName } from './colorNames';

const namedColors: Record<string, string> = { 'salmon pink': '#FA8072', 'medium brown': '#795033', cream: '#FFFDD0', ivory: '#FFFFF0', charcoal: '#36454F', brown: '#795033', burgundy: '#800020', khaki: '#C3B091', navy: '#000080', beige: '#F5F5DC', olive: '#808000', black: '#000000' };
export function referenceColorName(hex: string) {
  return Object.entries(namedColors).find(([, value]) => value.toLowerCase() === hex.toLowerCase())?.[0] ?? getColorName(undefined, hex);
}
function colorFromWords(value: string): string | undefined {
  const input = value.toLowerCase();
  for (const [name, hex] of Object.entries(namedColors)) if (new RegExp(`\\b${name}\\b`).test(input)) return hex;
  for (const word of input.split(/[^a-z]+/)) { const color = getColorFromName(word); if (color) return color; }
  return undefined;
}
export function referenceTemplateMatch(component: ReviewedComponent, body: TemplateBody, catalog: DemoTemplate[], choice?: { template?: string; color?: string }) {
  const text = [component.value.name, component.value.style, component.value.notes, component.costumeAI?.visual_description, component.costumeAI?.category].filter(Boolean).join(' ').toLowerCase();
  const type = component.value.type;
  const unsupported = /\b(necktie|tie|necklace|pendant|bag|handbag|tote)\b/i.test(component.value.name);
  const belt = /\b(belt|sash|obi|waist closure)\b/i.test(component.value.name);
  const category = unsupported ? null : belt ? 'bands' : ({ wig: 'hair', top: 'tops', bottom: 'bottoms', shoes: 'feet', gloves: 'hands', accessory: null } as const)[type];
  const exists = (key: string) => catalog.some(e => `${e.category}/${e.id}` === key && e.category === category);
  const preferred: string[] = [];
  if (category === 'hair' && /side[ -]ponytail|ponytail.*\bside\b/.test(text)) preferred.push('hair/tail_side_ponytail', 'hair/long_wavy_shoulder', 'hair/long_blunt_bangs');
  else if (category === 'hair' && /shoulder[ -]length|shoulder length/.test(text)) preferred.push('hair/long_wavy_shoulder', 'hair/medium_wolf_cut', ...(text.includes('braid') ? ['hair/braid_makima_low'] : []));
  if (category === 'tops' && /button[ -]?down|collar/.test(text)) preferred.push('tops/school_long_sleeve_shirt');
  if (category === 'bottoms' && /high[ -]?waist/.test(text) && /trouser|pants/.test(text)) preferred.push('bottoms/high_waist_pants', 'bottoms/formal_wide_slacks');
  if (category === 'feet' && /dress shoes?|formal shoes?/.test(text)) preferred.push('feet/loafers');
  if (category === 'bands') preferred.push('bands/belt');
  const match = category ? matchInventoryTemplate({ type, slot: belt ? 'band' : type, style: text, hairDescriptor: type === 'wig' ? component.originalAI?.hairDescriptor ?? undefined : undefined }, body) : null;
  const candidates = [...new Set([...preferred, ...(match?.template_key ? [match.template_key] : []), ...(match?.alternatives ?? [])])].filter(exists).slice(0, 3);
  const key = choice?.template && exists(choice.template) ? choice.template : candidates[0];
  const savedHex = (value: unknown) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : undefined;
  const confirmedColor = savedHex(choice?.color) ?? (component.source === 'user' ? savedHex(component.value.colors[0]) : undefined);
  const scanned = component.value.colors.map(savedHex).find(Boolean);
  const reported = /(?:^|\n)\s*Reported colors:\s*([^\r\n]*)/i.exec(component.value.notes ?? '')?.[1]?.split(',')[0] ?? '';
  const color = confirmedColor ?? scanned ?? colorFromWords(reported) ?? colorFromWords(component.value.name) ?? '#808080';
  return { key, alternatives: candidates, color, lowConfidence: true };
}
