import type { BaseBodySelection } from '../constants/bodyType';
import type { OwnedAttire } from '../types/owned-attire';
import type { ReferenceReview } from '../types/referenceExtraction';
import type { DemoTemplate } from '../data/demoTemplates.generated';
import { getColorFromName, getItemColor, type OutfitState } from './outfitStore';
import { matchInventoryTemplate } from './inventoryTemplateMatcher';
import { referenceTemplateMatch } from './referenceTemplateMatch';

const displaySlot = (slot: string) => ({ wig: 'hair', shoes: 'feet', gloves: 'hands', prop: 'accessory', band: 'accessory' } as Record<string, string>)[slot] ?? slot;
export function referenceColor(value: string | undefined) {
  if (!value) return undefined;
  const direct = getColorFromName(value);
  if (direct) return direct;
  if (/\b(blond|blonde)\b/i.test(value)) return '#E6C65B';
  for (const word of value.toLowerCase().split(/[^a-z]+/)) {
    const color = getColorFromName(word);
    if (color) return color;
  }
  return undefined;
}
export function projectLook(body: BaseBodySelection, outfit: OutfitState | null, review: ReferenceReview | null, items: OwnedAttire[], catalog: DemoTemplate[]) {
  const entries = new Map<string, { slot: string; entry: DemoTemplate; color: string; group: string }>();
  const missing: string[] = [];
  const find = (key: string | null | undefined) => catalog.find(candidate => `${candidate.category}/${candidate.id}` === key);
  if (review && (review.confirmed || outfit?.showReferenceLook)) for (const component of review.components) {
    const match = referenceTemplateMatch(component, body, catalog, outfit?.referenceSelections?.[component.id]);
    if (!match.key) missing.push(component.value.name);
  }
  for (const [slot, worn] of Object.entries(outfit?.pieces ?? {})) {
    const item = worn.on && worn.itemId ? items.find(candidate => candidate.attire_id === worn.itemId) : undefined;
    if (!item) continue;
    const match = matchInventoryTemplate({ slot, type: item.auto_categorized_type, color: worn.color, style: `${item.original_input_text} ${item.auto_categorized_style}` }, body);
    const entry = find(item.confirmedAppearance?.template) ?? find(match.template_key);
    if (match.slot && entry) {
      const key = displaySlot(match.slot);
      for (const [id, existing] of entries) if (existing.group === key) entries.delete(id);
      const color = item.confirmedAppearance?.color ?? (worn.source === 'item' ? getItemColor(item.auto_categorized_color, item.original_input_text || '') ?? '#808080' : worn.color);
      entries.set(key, { slot: key, entry, color, group: key });
    }
  }
  for (const [slot, selected] of Object.entries(outfit?.templateSelections ?? {})) {
    if (selected.on === false || !items.some(item => item.attire_id === selected.itemId)) continue;
    const match = matchInventoryTemplate(selected.piece, body);
    const item = items.find(candidate => candidate.attire_id === selected.itemId);
    const entry = find(selected.source === 'user' ? selected.template : item?.confirmedAppearance?.template) ?? find(selected.template) ?? find(match.template_key);
    if (entry) {
      const key = displaySlot(slot);
      for (const [id, existing] of entries) if (existing.group === key) entries.delete(id);
      const savedColor = selected.source === 'user' ? selected.color : item?.confirmedAppearance?.color ?? selected.color;
      entries.set(key, { slot: key, entry, color: /^#[0-9a-f]{6}$/i.test(savedColor ?? '') ? savedColor! : match.color, group: key });
    }
  }
  if (outfit?.showReferenceLook && review) {
    const cleared = new Set<string>();
    for (const component of review.components) {
      const match = referenceTemplateMatch(component, body, catalog, outfit.referenceSelections?.[component.id]);
      const entry = find(match.key);
      if (!entry) continue;
      const group = ({ bands: 'accessory', tops: 'top', bottoms: 'bottom', skirts: 'skirt', outer: 'outer', feet: 'feet', hair: 'hair', hands: 'hands' } as Record<string, string>)[entry.category] ?? displaySlot(component.value.type);
      if (!cleared.has(group)) { for (const [id, existing] of entries) if (existing.group === group) entries.delete(id); cleared.add(group); }
      const slot = `reference:${component.id}`;
      entries.set(slot, { slot, entry, color: match.color, group });
    }
  }
  const layerOrder: Record<string, number> = { top: 0, bottom: 0, skirt: 0, feet: 0, hands: 1, outer: 2, cape: 3, hair: 4, accessory: 5 };
  return { entries: [...entries.values()].sort((a, b) => (layerOrder[a.group] ?? 1) - (layerOrder[b.group] ?? 1)), missing };
}
