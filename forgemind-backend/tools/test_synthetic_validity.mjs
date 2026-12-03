/**
 * S3 SYNTHETIC VALIDITY TEST
 * Generate figures with known band colors, print TRUE pixel colors vs extractor results
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { PNG } from 'pngjs';
import { extractOutfit } from '../src/ai/outfitExtractor.ts';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const paletteData = require('../src/data/outfitPalette.json');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate figure with distinct band colors on specified background
 * Returns { rgba, trueBands: { wig, top, bottom, shoes } }
 */
function generateFigure(width, height, bgR, bgG, bgB, padding = 0) {
  const rgba = Buffer.alloc(width * height * 4);
  
  // Fill background
  for (let i = 0; i < width * height; i++) {
    rgba[i * 4] = bgR;
    rgba[i * 4 + 1] = bgG;
    rgba[i * 4 + 2] = bgB;
    rgba[i * 4 + 3] = 255;
  }
  
  // Figure region (with padding)
  const figX0 = padding;
  const figX1 = width - padding;
  const figY0 = padding;
  const figY1 = height - padding;
  const figH = figY1 - figY0;
  
  // True band colors (distinct)
  const bands = {
    wig:    { r: 255, g: 0,   b: 0   }, // red
    top:    { r: 0,   g: 255, b: 0   }, // green
    bottom: { r: 0,   g: 0,   b: 255 }, // blue
    shoes:  { r: 255, g: 255, b: 0   }, // yellow
  };
  
  // Paint bands in figure region
  for (let y = figY0; y < figY1; y++) {
    for (let x = figX0; x < figX1; x++) {
      const offset = (y * width + x) * 4;
      const yNorm = (y - figY0) / figH;
      
      let color;
      if (yNorm < 0.15) {
        color = bands.wig;
      } else if (yNorm < 0.50) {
        color = bands.top;
      } else if (yNorm < 0.85) {
        color = bands.bottom;
      } else {
        color = bands.shoes;
      }
      
      rgba[offset] = color.r;
      rgba[offset + 1] = color.g;
      rgba[offset + 2] = color.b;
      rgba[offset + 3] = 255;
    }
  }
  
  return { rgba, trueBands: bands, figRegion: { x0: figX0, x1: figX1, y0: figY0, y1: figY1 } };
}

/**
 * Convert RGB to hex
 */
function rgbToHex(r, g, b) {
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Get palette color name from RGB
 */
function rgbToPaletteName(r, g, b) {
  const hex = rgbToHex(r, g, b);
  // Simple closest match (no deltaE needed for synthetic colors)
  let closest = paletteData.colors[0];
  let minDist = Infinity;
  
  for (const c of paletteData.colors) {
    const cR = parseInt(c.hex.slice(1, 3), 16);
    const cG = parseInt(c.hex.slice(3, 5), 16);
    const cB = parseInt(c.hex.slice(5, 7), 16);
    
    const dist = Math.abs(r - cR) + Math.abs(g - cG) + Math.abs(b - cB);
    if (dist < minDist) {
      minDist = dist;
      closest = c;
    }
  }
  
  return closest.name;
}

console.log('=== S3 Synthetic Validity Test ===\n');

const cases = [
  { name: 'Light background (white)', bgR: 255, bgG: 255, bgB: 255, padding: 0 },
  { name: 'Dark background (black)', bgR: 0, bgG: 0, bgB: 0, padding: 0 },
  { name: 'Mid background (gray)', bgR: 128, bgG: 128, bgB: 128, padding: 0 },
  { name: '15% padding all sides', bgR: 255, bgG: 255, bgB: 255, padding: Math.floor(512 * 0.15) },
  { name: 'Cropped (top half only)', bgR: 255, bgG: 255, bgB: 255, padding: 0, crop: { y0: 0, y1: 256 } },
];

for (const testCase of cases) {
  const { name, bgR, bgG, bgB, padding, crop } = testCase;
  
  let width = 512;
  let height = 512;
  
  const { rgba, trueBands, figRegion } = generateFigure(width, height, bgR, bgG, bgB, padding || 0);
  
  // Apply crop if specified
  let croppedRgba = rgba;
  if (crop) {
    const cropH = crop.y1 - crop.y0;
    croppedRgba = Buffer.alloc(width * cropH * 4);
    for (let y = 0; y < cropH; y++) {
      for (let x = 0; x < width; x++) {
        const srcOffset = ((y + crop.y0) * width + x) * 4;
        const dstOffset = (y * width + x) * 4;
        croppedRgba[dstOffset] = rgba[srcOffset];
        croppedRgba[dstOffset + 1] = rgba[srcOffset + 1];
        croppedRgba[dstOffset + 2] = rgba[srcOffset + 2];
        croppedRgba[dstOffset + 3] = rgba[srcOffset + 3];
      }
    }
    height = cropH;
  }
  
  // Extract
  const outfit = extractOutfit(width, height, croppedRgba);
  
  console.log(`\n📊 ${name}`);
  console.log(`   Background: RGB(${bgR}, ${bgG}, ${bgB})`);
  console.log(`   Figure region: x=${figRegion.x0}-${figRegion.x1}, y=${figRegion.y0}-${figRegion.y1}`);
  console.log(`   Dimensions: ${width}x${height}`);
  console.log('');
  
  // Compare each slot
  for (const slot of ['wig', 'top', 'bottom', 'shoes']) {
    const trueColor = trueBands[slot];
    const trueHex = rgbToHex(trueColor.r, trueColor.g, trueColor.b);
    const trueName = rgbToPaletteName(trueColor.r, trueColor.g, trueColor.b);
    
    const extractedColor = outfit.slots[slot]?.color;
    const extractedName = extractedColor 
      ? paletteData.colors.find(c => c.id === extractedColor)?.name || 'unknown'
      : 'none';
    
    const match = (extractedName === trueName) ? '✓' : '✗';
    
    console.log(`   ${slot.padEnd(7)} ${match}  TRUE=${trueHex} (${trueName.padEnd(10)})  EXTRACTED=${extractedName}`);
  }
}

console.log('\n=== Analysis ===');
console.log('If failures occur:');
console.log('- Light/dark/mid background failures → background estimation issue (file: outfitExtractor.ts:estimateBackground)');
console.log('- Padding case failures → masking/bbox issue (file: outfitExtractor.ts:maskBackground, extractRegionColors)');
console.log('- Cropped case failures → region bounds issue (file: outfitExtractor.ts CONFIG.regions)');
console.log('');
console.log('=== Test Complete ===');
