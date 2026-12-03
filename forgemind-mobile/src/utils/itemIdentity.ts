import { getColorName } from './colorNames';

export function displayColorWords(value: string): string {
  return value.replace(/#[0-9a-f]{6}\b/gi, hex => getColorName(undefined, hex));
}

export function itemIdentityError(name: unknown, category: unknown): string | null {
  if (typeof name !== 'string' || !name.trim() || name.trim().toLowerCase() === 'null') return 'Enter an item name or description.';
  if (typeof category !== 'string' || !category.trim() || category.trim().toLowerCase() === 'null') return 'Choose an item category.';
  return null;
}
export function ownedItemLabel(item: { original_input_text?: string | null; auto_categorized_color?: string | null; auto_categorized_type?: string | null; notes?: string | null }): string {
  const meaningful = (v?: string | null) => typeof v === 'string' && v.trim() && !['null', 'unclear'].includes(v.trim().toLowerCase()) ? v.trim() : '';
  const backfilledTitle = item.notes?.match(/^Backfilled from listing: (.+) \([0-9a-f-]{36}\)$/i)?.[1];
  return displayColorWords(meaningful(item.original_input_text) || meaningful(backfilledTitle) || [meaningful(item.auto_categorized_color), meaningful(item.auto_categorized_type)].filter(Boolean).join(' ') || 'Unnamed item');
}
