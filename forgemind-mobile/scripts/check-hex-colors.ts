/**
 * Check hex color support for Bug D fix
 * Tests getColorFromName with the 5 hex colors from backup-livephoto
 */

import { getColorFromName } from '../src/utils/outfitStore.js';

const colors = [
  '#3B82F6', // top
  '#1E293B', // bottom
  '#0F172A', // shoes
  '#4B5563', // gloves
  '#000000'  // wig
];

console.log('=== Hex Color Support Test ===');
for (const hex of colors) {
  const result = getColorFromName(hex);
  console.log(`${hex} => ${result ?? 'NULL'} ${result ? '✓' : '✗'}`);
}
console.log('=== End ===');
