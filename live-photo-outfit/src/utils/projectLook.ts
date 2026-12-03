import type { BaseBodySelection } from '../constants/bodyType';
import type { OwnedAttire } from '../types/owned-attire';
import type { ReferenceReview } from '../types/referenceExtraction';
import type { DemoTemplate } from '../data/demoTemplates.generated';
import { getColorFromName, getItemColor, type OutfitState } from './outfitStore';
import { matchInventoryTemplate } from './inventoryTemplateMatcher';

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
  if (review?.confirmed) for (const component of review.components) {
    const match = matchInventoryTemplate({ slot: component.value.type, type: component.value.type, color: referenceColor(component.value.colors[0] ?? component.costumeAI?.primary_color), style: `${component.value.name} ${component.value.style}` }, body);
    const choice = outfit?.referenceSelections?.[component.id];
    const entry = find(choice?.template) ?? find(match.template_key);
    if (!match.slot || !entry) { missing.push(component.value.name); continue; }
    if (outfit?.showReferenceLook) {
      const slot = `reference:${component.id}`;
      entries.set(slot, { slot, entry, color: choice?.color ?? match.color, group: displaySlot(match.slot) });
    }
  }
  for (const [slot, worn] of Object.entries(outfit?.pieces ?? {})) {
    const item = worn.on && worn.itemId ? items.find(candidate => candidate.attire_id === worn.itemId) : undefined;
    if (!item) continue;
    const match = matchInventoryTemplate({ slot, type: item.auto_categorized_type, color: worn.color, style: `${item.original_input_text} ${item.auto_categorized_style}` }, body);
    const entry = find(match.template_key);
    if (match.slot && entry) {
      const key = displaySlot(match.slot);
      for (const [id, existing] of entries) if (existing.group === key) entries.delete(id);
      const color = worn.source === 'item' ? getItemColor(item.auto_categorized_color, item.original_input_text || '') ?? '#808080' : worn.color;
      entries.set(key, { slot: key, entry, color, group: key });
    }
  }
  for (const [slot, selected] of Object.entries(outfit?.templateSelections ?? {})) {
    if (selected.on === false || !items.some(item => item.attire_id === selected.itemId)) continue;
    const match = matchInventoryTemplate(selected.piece, body);
    const entry = find(selected.template && find(selected.template) ? selected.template : match.template_key);
    if (entry) {
      const key = displaySlot(slot);
      for (const [id, existing] of entries) if (existing.group === key) entries.delete(id);
      entries.set(key, { slot: key, entry, color: /^#[0-9a-f]{6}$/i.test(selected.color ?? '') ? selected.color! : match.color, group: key });
    }
  }
  const layerOrder: Record<string, number> = { top: 0, bottom: 0, skirt: 0, feet: 0, hands: 1, outer: 2, cape: 3, hair: 4, accessory: 5 };
  return { entries: [...entries.values()].sort((a, b) => (layerOrder[a.group] ?? 1) - (layerOrder[b.group] ?? 1)), missing };
}
