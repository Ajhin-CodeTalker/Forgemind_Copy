import type { OwnedAttire } from '../types/owned-attire';
import type { BaseBodySelection } from '../constants/bodyType';
import { getItemColor } from './outfitStore';
import { getColorName } from './colorNames';
import { matchInventoryTemplate } from './inventoryTemplateMatcher';
import { ownedItemLabel } from './itemIdentity';

export function buildItemCheck(items: OwnedAttire[], body: BaseBodySelection) {
  return items.map(item => {
    const name = ownedItemLabel(item);
    const pieces = item.kind === 'set' && item.pieces?.length ? item.pieces : [];
    const match = matchInventoryTemplate({ type: item.auto_categorized_type, color: item.auto_categorized_color, style: `${name} ${item.auto_categorized_style || ''}` }, body);
    const color = getItemColor(item.auto_categorized_color, name);
    const reason = !match.slot ? 'Item type could not be identified.' : !match.template_key ? `No templates are available for ${match.slot}.` : !color ? 'Approximate shape; color not read.' : match.reasons[0] || 'Approximate shape.';
    return { id: item.attire_id, name, slot: match.slot ?? 'Unknown', pieces: pieces.length || (item.kind === 'set' ? '0: treated as one item' : 1), tags: item.auto_categorized_style || 'Not read from photo', template: match.template_key ?? 'No 3D shape yet', color: color ? getColorName(undefined, color) : 'Color not read', wearable: !!match.template_key, reason };
  });
}
export function formatItemCheck(rows: ReturnType<typeof buildItemCheck>): string {
  return ['Item | Slot | Pieces | Shape tags | Template | Color | Wearable | Reason', ...rows.map(row => [row.name,row.slot,row.pieces,row.tags,row.template,row.color,row.wearable ? 'Yes' : 'No',row.reason].join(' | '))].join('\n');
}
