/**
 * Verify extractor determinism by importing compiled JS.
 */

import { extractOutfit } from '../dist/ai/outfitExtractor.js';

// Generate simple test image
function generateSolidImage(width, height, r, g, b) {
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    rgba[i * 4] = r;
    rgba[i * 4 + 1] = g;
    rgba[i * 4 + 2] = b;
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}

console.log('=== Determinism Check ===');

const rgba = generateSolidImage(256, 256, 255, 0, 0);

const result1 = extractOutfit(256, 256, rgba);
const result2 = extractOutfit(256, 256, rgba);

const json1 = JSON.stringify(result1);
const json2 = JSON.stringify(result2);

if (json1 === json2) {
  console.log('✓ Extractor is deterministic (byte-identical JSON on two runs)');
  console.log('  Sample output:', json1.slice(0, 150) + '...');
  process.exit(0);
} else {
  console.error('❌ NOT DETERMINISTIC');
  console.error('Run 1:', json1);
  console.error('Run 2:', json2);
  process.exit(1);
}
