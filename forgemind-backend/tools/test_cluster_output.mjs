/**
 * Test if extractRegionColors returns cluster counts
 */

import { extractOutfit } from '../src/ai/outfitExtractor.ts';

// Simple solid blue image
const width = 512;
const height = 512;
const rgba = Buffer.alloc(width * height * 4);

for (let i = 0; i < width * height; i++) {
  rgba[i * 4] = 0;     // R
  rgba[i * 4 + 1] = 0; // G
  rgba[i * 4 + 2] = 255; // B (blue)
  rgba[i * 4 + 3] = 255; // A
}

console.log('Testing solid BLUE 512x512 image...');

const outfit = extractOutfit(width, height, rgba);

console.log('Result:');
console.log('  top:', outfit.slots.top.color, outfit.slots.top.confidence);
console.log('  bottom:', outfit.slots.bottom.color, outfit.slots.bottom.confidence);

console.log('');
console.log('Expected: all slots should be blue or purple/violet (blue in palette)');
