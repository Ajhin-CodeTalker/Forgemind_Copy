/**
 * Test outfit extractor determinism and validation.
 */

import { extractOutfit } from '../src/ai/outfitExtractor.ts';
import { loadAndValidateOutfit } from '../src/types/extractedOutfit.ts';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const paletteJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/outfitPalette.json'), 'utf-8'));
const keywordsJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/outfitKeywords.json'), 'utf-8'));

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void | Promise<void>) {
  Promise.resolve(fn())
    .then(() => {
      passed++;
      console.log(`✓ ${name}`);
    })
    .catch((err: Error) => {
      failed++;
      console.error(`❌ ${name}: ${err.message}`);
    });
}

/**
 * Generate test image with solid color.
 */
function generateSolidColorImage(width: number, height: number, r: number, g: number, b: number): Buffer {
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    rgba[i * 4] = r;
    rgba[i * 4 + 1] = g;
    rgba[i * 4 + 2] = b;
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}

/**
 * Generate test image with vertical color bands (simulating outfit regions).
 */
function generateOutfitImage(width: number, height: number): Buffer {
  const rgba = Buffer.alloc(width * height * 4);
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;
      const yNorm = y / height;
      
      // Wig: 0-15% yellow
      if (yNorm < 0.15) {
        rgba[offset] = 255; // R
        rgba[offset + 1] = 255; // G
        rgba[offset + 2] = 0; // B
      }
      // Top: 15-50% red
      else if (yNorm < 0.50) {
        rgba[offset] = 255;
        rgba[offset + 1] = 0;
        rgba[offset + 2] = 0;
      }
      // Bottom: 50-85% blue
      else if (yNorm < 0.85) {
        rgba[offset] = 0;
        rgba[offset + 1] = 0;
        rgba[offset + 2] = 255;
      }
      // Shoes: 85-100% black
      else {
        rgba[offset] = 0;
        rgba[offset + 1] = 0;
        rgba[offset + 2] = 0;
      }
      
      rgba[offset + 3] = 255; // Alpha
    }
  }
  
  return rgba;
}

console.log('=== Extractor Determinism (run twice, byte-identical JSON) ===');
test('Determinism: solid red 512x512', () => {
  const rgba = generateSolidColorImage(512, 512, 255, 0, 0);
  
  const result1 = extractOutfit(512, 512, rgba);
  const result2 = extractOutfit(512, 512, rgba);
  
  const json1 = JSON.stringify(result1);
  const json2 = JSON.stringify(result2);
  
  if (json1 !== json2) {
    console.log('Result 1:', json1);
    console.log('Result 2:', json2);
    throw new Error('Not deterministic');
  }
});

test('Determinism: outfit bands 512x512', () => {
  const rgba = generateOutfitImage(512, 512);
  
  const result1 = extractOutfit(512, 512, rgba);
  const result2 = extractOutfit(512, 512, rgba);
  
  const json1 = JSON.stringify(result1);
  const json2 = JSON.stringify(result2);
  
  if (json1 !== json2) {
    throw new Error('Not deterministic');
  }
  
  console.log('  Extracted outfit:', json1.slice(0, 200) + '...');
});

test('Determinism: non-square 1920x1080', () => {
  const rgba = generateSolidColorImage(1920, 1080, 0, 128, 255);
  
  const result1 = extractOutfit(1920, 1080, rgba);
  const result2 = extractOutfit(1920, 1080, rgba);
  
  const json1 = JSON.stringify(result1);
  const json2 = JSON.stringify(result2);
  
  if (json1 !== json2) {
    throw new Error('Not deterministic');
  }
});

console.log('=== Validation ===');
test('Extracted outfit passes validation', () => {
  const rgba = generateOutfitImage(512, 512);
  const outfit = extractOutfit(512, 512, rgba);
  
  // Should not throw
  loadAndValidateOutfit(outfit, paletteJson, keywordsJson);
});

test('Extracted outfit has exactly 5 slots', () => {
  const rgba = generateSolidColorImage(256, 256, 100, 100, 100);
  const outfit = extractOutfit(256, 256, rgba);
  
  const slotKeys = Object.keys(outfit.slots);
  if (slotKeys.length !== 5) {
    throw new Error(`Expected 5 slots, got ${slotKeys.length}`);
  }
  
  const requiredSlots = ['top', 'bottom', 'shoes', 'gloves', 'wig'];
  for (const slot of requiredSlots) {
    if (!(slot in outfit.slots)) {
      throw new Error(`Missing slot: ${slot}`);
    }
  }
});

test('Color IDs are from palette', () => {
  const rgba = generateOutfitImage(256, 256);
  const outfit = extractOutfit(256, 256, rgba);
  
  const paletteIds = new Set(paletteJson.colors.map((c: any) => c.id));
  
  for (const [slot, data] of Object.entries(outfit.slots)) {
    if (data.color !== null && !paletteIds.has(data.color)) {
      throw new Error(`Slot ${slot} has invalid color ID: ${data.color}`);
    }
  }
});

test('Confidence is low/medium/high', () => {
  const rgba = generateSolidColorImage(128, 128, 50, 50, 50);
  const outfit = extractOutfit(128, 128, rgba);
  
  const validConfidence = ['low', 'medium', 'high'];
  for (const [slot, data] of Object.entries(outfit.slots)) {
    if (!validConfidence.includes(data.confidence)) {
      throw new Error(`Slot ${slot} has invalid confidence: ${data.confidence}`);
    }
  }
});

console.log('=== Known Weak Cases (documented limits) ===');
test('Small image (64x64) still deterministic', () => {
  const rgba = generateSolidColorImage(64, 64, 200, 100, 50);
  
  const result1 = extractOutfit(64, 64, rgba);
  const result2 = extractOutfit(64, 64, rgba);
  
  const json1 = JSON.stringify(result1);
  const json2 = JSON.stringify(result2);
  
  if (json1 !== json2) {
    throw new Error('Not deterministic for small image');
  }
});

test('Cropped image (missing regions)', () => {
  // Simulate cropped image: only top 30% of body visible
  const rgba = generateSolidColorImage(512, 200, 255, 0, 0);
  
  const outfit = extractOutfit(512, 200, rgba);
  
  // Should still produce valid outfit (even if not accurate)
  loadAndValidateOutfit(outfit, paletteJson, keywordsJson);
});

// Run all tests
setTimeout(() => {
  console.log('=== Summary ===');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  
  if (failed === 0) {
    console.log('ALL TESTS PASSED');
    process.exit(0);
  } else {
    console.log(`${failed} TEST(S) FAILED`);
    process.exit(1);
  }
}, 100);
