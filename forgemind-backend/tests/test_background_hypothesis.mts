/**
 * Background hypothesis tests on CURRENT extractor (before spec-compliance fix).
 * Tests synthetic images and border-strip analysis on real images.
 */

import { extractOutfit } from '../src/ai/outfitExtractor';
import { hexToRgb } from '../src/utils/colorSpace';

/**
 * 3a. Generate synthetic test images
 */
function generateSyntheticImage(
  width: number,
  height: number,
  backgroundColor: string,
  figureBands: { y0: number; y1: number; color: string }[]
): Buffer {
  const rgba = Buffer.alloc(width * height * 4);
  
  const [bgR, bgG, bgB] = hexToRgb(backgroundColor);
  
  // Fill with background
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;
      rgba[offset] = bgR;
      rgba[offset + 1] = bgG;
      rgba[offset + 2] = bgB;
      rgba[offset + 3] = 255;
    }
  }
  
  // Draw figure bands (narrow vertical strip in center)
  const figureLeft = Math.floor(width * 0.35);
  const figureRight = Math.floor(width * 0.65);
  
  for (const band of figureBands) {
    const y0 = Math.floor(band.y0 * height);
    const y1 = Math.floor(band.y1 * height);
    const [r, g, b] = hexToRgb(band.color);
    
    for (let y = y0; y < y1; y++) {
      for (let x = figureLeft; x < figureRight; x++) {
        const offset = (y * width + x) * 4;
        rgba[offset] = r;
        rgba[offset + 1] = g;
        rgba[offset + 2] = b;
        rgba[offset + 3] = 255;
      }
    }
  }
  
  return rgba;
}

/**
 * 3b. Extract border strip dominant color
 */
function extractBorderStripColor(width: number, height: number, rgba: Buffer, stripWidth: number): string {
  const pixels: Array<[number, number, number]> = [];
  
  // Left strip
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < stripWidth; x++) {
      const offset = (y * width + x) * 4;
      pixels.push([rgba[offset], rgba[offset + 1], rgba[offset + 2]]);
    }
  }
  
  // Right strip
  for (let y = 0; y < height; y++) {
    for (let x = width - stripWidth; x < width; x++) {
      const offset = (y * width + x) * 4;
      pixels.push([rgba[offset], rgba[offset + 1], rgba[offset + 2]]);
    }
  }
  
  // Average color
  let sumR = 0, sumG = 0, sumB = 0;
  for (const [r, g, b] of pixels) {
    sumR += r;
    sumG += g;
    sumB += b;
  }
  
  const count = pixels.length;
  const avgR = Math.floor(sumR / count);
  const avgG = Math.floor(sumG / count);
  const avgB = Math.floor(sumB / count);
  
  return `rgb(${avgR},${avgG},${avgB})`;
}

console.log('=== 3a. SYNTHETIC IMAGE TESTS (CURRENT EXTRACTOR) ===\n');

// Test (i): Light background, dark figure
const synth1 = generateSyntheticImage(278, 676, '#F0F0F0', [
  { y0: 0.00, y1: 0.15, color: '#2C1810' }, // wig: dark brown
  { y0: 0.15, y1: 0.50, color: '#1A1A2E' }, // top: dark blue
  { y0: 0.50, y1: 0.85, color: '#16213E' }, // bottom: navy
  { y0: 0.85, y1: 1.00, color: '#0F0F0F' }, // shoes: black
]);
const result1 = extractOutfit(278, 676, synth1);
console.log('(i) Light background (#F0F0F0), dark figure:');
console.log(`  top: ${result1.slots.top.present ? result1.slots.top.color : 'none'}`);
console.log(`  bottom: ${result1.slots.bottom.present ? result1.slots.bottom.color : 'none'}`);
console.log(`  wig: ${result1.slots.wig.present ? result1.slots.wig.color : 'none'}`);
console.log(`  shoes: ${result1.slots.shoes.present ? result1.slots.shoes.color : 'none'}`);
console.log('');

// Test (ii): Dark background, light figure
const synth2 = generateSyntheticImage(278, 676, '#1A1A1A', [
  { y0: 0.00, y1: 0.15, color: '#FFD700' }, // wig: gold
  { y0: 0.15, y1: 0.50, color: '#FFFFFF' }, // top: white
  { y0: 0.50, y1: 0.85, color: '#E0E0E0' }, // bottom: light gray
  { y0: 0.85, y1: 1.00, color: '#C0C0C0' }, // shoes: silver
]);
const result2 = extractOutfit(278, 676, synth2);
console.log('(ii) Dark background (#1A1A1A), light figure:');
console.log(`  top: ${result2.slots.top.present ? result2.slots.top.color : 'none'}`);
console.log(`  bottom: ${result2.slots.bottom.present ? result2.slots.bottom.color : 'none'}`);
console.log(`  wig: ${result2.slots.wig.present ? result2.slots.wig.color : 'none'}`);
console.log(`  shoes: ${result2.slots.shoes.present ? result2.slots.shoes.color : 'none'}`);
console.log('');

// Test (iii): Wider background, figure colors different from background
const synth3 = generateSyntheticImage(800, 1200, '#8B4513', [
  { y0: 0.00, y1: 0.15, color: '#00CED1' }, // wig: turquoise
  { y0: 0.15, y1: 0.50, color: '#FF6347' }, // top: tomato
  { y0: 0.50, y1: 0.85, color: '#32CD32' }, // bottom: lime green
  { y0: 0.85, y1: 1.00, color: '#4169E1' }, // shoes: royal blue
]);
const result3 = extractOutfit(800, 1200, synth3);
console.log('(iii) Background wider (#8B4513 saddle brown), colorful figure:');
console.log(`  top: ${result3.slots.top.present ? result3.slots.top.color : 'none'}`);
console.log(`  bottom: ${result3.slots.bottom.present ? result3.slots.bottom.color : 'none'}`);
console.log(`  wig: ${result3.slots.wig.present ? result3.slots.wig.color : 'none'}`);
console.log(`  shoes: ${result3.slots.shoes.present ? result3.slots.shoes.color : 'none'}`);
console.log('');

console.log('=== 3b. BORDER STRIP ANALYSIS (PLACEHOLDER - NO REAL IMAGES) ===\n');
console.log('No real images exist. Cannot perform border strip analysis.');
console.log('The claimed smoke test images (luck-voltia_reference_*.jpg) do not exist in assets.');
