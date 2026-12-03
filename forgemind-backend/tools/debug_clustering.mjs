/**
 * DEBUG: Show what k-means is actually doing on synthetic image
 */

import { extractOutfit } from '../src/ai/outfitExtractor.ts';
import { hexToLab, labToHex, deltaE } from '../src/utils/colorSpace.ts';

// Generate simple 2-color vertical image
const width = 512;
const height = 512;
const rgba = Buffer.alloc(width * height * 4);

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const offset = (y * width + x) * 4;
    
    // Top half red, bottom half blue
    if (y < height / 2) {
      rgba[offset] = 255; // R
      rgba[offset + 1] = 0;
      rgba[offset + 2] = 0;
    } else {
      rgba[offset] = 0;
      rgba[offset + 1] = 0;
      rgba[offset + 2] = 255; // B
    }
    rgba[offset + 3] = 255; // Alpha
  }
}

console.log('Generated 512x512 image: top half RED, bottom half BLUE');
console.log('Expected: top region (15-50%) should see RED');
console.log('Expected: bottom region (50-85%) should see BLUE');
console.log('');

const outfit = extractOutfit(width, height, rgba);

console.log('Extractor results:');
console.log('  top:', outfit.slots.top.color, outfit.slots.top.confidence);
console.log('  bottom:', outfit.slots.bottom.color, outfit.slots.bottom.confidence);
