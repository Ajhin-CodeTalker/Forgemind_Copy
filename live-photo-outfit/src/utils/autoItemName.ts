import type { AttireCategory } from '../types/owned-attire';
export function typeFromName(name: string): AttireCategory | null {
  const s = name.toLowerCase();
  if (/\b(wig\d*|hair)\b/.test(s)) return 'wig';
  if (/\b(boots?|shoes?|sneakers?|footwear)\b/.test(s)) return 'footwear';
  if (/\b(pants\d*|trousers?\d*|shorts|skirt|leggings|bottom)\b/.test(s)) return 'bottom';
  if (/\b(shirt|clothing|t-shirt|longsleeve|polo|tunic|jacket|coat|hoodie|blouse|top|cloak|outwear|oversized|crop|blazer|dress|gown)\b/.test(s)) return 'top';
  if (/\b(belt|gloves?|accessory|crown|armor)\b/.test(s)) return 'accessory';
  return null;
}
export function autoItemName(type: string, colorName: string, style: string): string {
  const usefulColor = /unclear|unknown|gray|grey/i.test(colorName) ? '' : colorName;
  const usefulStyle = /unknown|unclear|categorization-failed/i.test(style) ? '' : style.split(',')[0].trim();
  const label = type === 'footwear' ? 'shoes' : type === 'other' ? 'item' : type;
  return [usefulColor, usefulStyle, label].filter(Boolean).join(' ').replace(/\b\w/g, letter => letter.toUpperCase());
}
