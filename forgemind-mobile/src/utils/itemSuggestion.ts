import { matchInventoryTemplate, type TemplateBody } from './inventoryTemplateMatcher';

export interface ItemDescription {
  category: 'top' | 'bottom' | 'shoes' | 'accessory' | 'wig';
  colorName: string;
  colorHex?: string | null;
  tipColorName?: string | null;
  tipColorHex?: string | null;
  hair?: { length: string; style: string; bangs: string } | null;
  confidence: number;
}

/** Map the model's words to existing assets; a validated photo tint takes precedence. */
export function suggestDescribedItem(description: ItemDescription, body: TemplateBody, scannedColor?: string, storedStyle?: string) {
  const hair = description.hair;
  const name = [description.colorName, hair?.length, hair?.style, description.category].filter(Boolean).join(' ');
  const base = [scannedColor, description.colorHex].find(value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value));
  const tip = typeof description.tipColorHex === 'string' && /^#[0-9a-f]{6}$/i.test(description.tipColorHex) ? description.tipColorHex : undefined;
  const match = matchInventoryTemplate({ type: description.category, color: base ?? description.colorName, manualColor: base, style: `${storedStyle ?? ''} ${name}` }, body);
  const keys = description.category === 'wig'
    ? match.alternatives ?? []
    : [match.template_key, ...(match.alternatives ?? [])];
  const options = Array.from(new Set(keys.filter((key): key is string => !!key))).slice(0, 3);
  return { name, category: description.category, color: match.color, tipColor: tip, options,
    lowConfidence: description.category === 'wig' || description.confidence < 0.75 || match.tier !== 'close' };
}

