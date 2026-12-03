/**
 * DEBUG: Full pipeline step-by-step
 */

import { resizeRgba } from '../src/utils/imageProcessing.ts';
import { extractOutfit } from '../src/ai/outfitExtractor.ts';

// Generate simple red/blue image
const width = 512;
const height = 512;
const rgba = Buffer.alloc(width * height * 4);

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const offset = (y * width + x) * 4;
    
    if (y < height / 2) {
      rgba[offset] = 255; // RED
      rgba[offset + 1] = 0;
      rgba[offset + 2] = 0;
    } else {
      rgba[offset] = 0; // BLUE
      rgba[offset + 1] = 0;
      rgba[offset + 2] = 255;
    }
    rgba[offset + 3] = 255;
  }
}

console.log('1. Original image: 512x512, top=RED, bottom=BLUE');

// Step 2: Resize (should be no-op since already 512)
const resized = resizeRgba(width, height, rgba, 512);
console.log(`2. After resize: ${resized.width}x${resized.height}`);

// Check a few sample pixels
console.log('3. Sample pixels after resize:');
console.log(`   Pixel at y=100 (should be RED):`, 
  resized.rgba[( 100 * resized.width + 256) * 4],
  resized.rgba[(100 * resized.width + 256) * 4 + 1],
  resized.rgba[(100 * resized.width + 256) * 4 + 2]
);
console.log(`   Pixel at y=400 (should be BLUE):`, 
  resized.rgba[(400 * resized.width + 256) * 4],
  resized.rgba[(400 * resized.width + 256) * 4 + 1],
  resized.rgba[(400 * resized.width + 256) * 4 + 2]
);

// Step 3: Extract
const outfit = extractOutfit(width, height, rgba);
console.log('4. Extractor results:');
console.log(`   bottom: color=${outfit.slots.bottom.color}, confidence=${outfit.slots.bottom.confidence}`);
