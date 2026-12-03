import type { CostumeAnalysis } from './costumeAnalysis';

/** Review aid only: no pixels are inspected and absence is never called detection. */
export function costumeCoverage(analysis: CostumeAnalysis) {
  const groups = [
    { name: 'Head and hair', types: ['wig'], words: /\b(hat|headband|headpiece|mask|helmet|hair|wig|crown)\b/i },
    { name: 'Upper garments and layers', types: ['top'], words: /\b(coat|jacket|shirt|robe|vest|cape|dress|bodice|sleeve)\b/i },
    { name: 'Waist and lower garments', types: ['bottom'], words: /\b(pants|trousers|skirt|sash|belt|waist|shorts|hakama)\b/i },
    { name: 'Hands and footwear', types: ['gloves', 'shoes'], words: /\b(gloves|boots|shoes|sandals|socks|legwear|gauntlets)\b/i },
    { name: 'Accessories and props', types: ['accessory'], words: /\b(bag|weapon|prop|sword|jewelry|pendant|bow|ribbon)\b/i },
  ];
  return groups.map(group => ({
    name: group.name,
    pieces: analysis.components.filter(piece => group.types.includes(piece.review_type) ||
      group.words.test(`${piece.category} ${piece.component_name}`)).map(piece => piece.component_name),
  }));
}
