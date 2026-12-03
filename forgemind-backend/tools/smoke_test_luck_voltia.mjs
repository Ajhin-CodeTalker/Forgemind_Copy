/**
 * S2 SMOKE TEST: Luck Voltia - Fixed ground truth from JSON costume_requirements
 * Ground truth = JSON primary_colors ONLY, NOT extractor output
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import { parseJpegOrientation, applyOrientation } from '../src/utils/exifOrientation.ts';
import { resizeRgba } from '../src/utils/imageProcessing.ts';
import { extractOutfit } from '../src/ai/outfitExtractor.ts';
import { hexToLab, deltaE } from '../src/utils/colorSpace.ts';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const paletteData = require('../src/data/outfitPalette.json');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const imageDir = path.resolve(__dirname, '../../forgemind-ai/chracters_datasets/character_images/luck voltia - black clover');

// Ground truth from luck-voltia_black-bulls.json costume_requirements.primary_colors
const GROUND_TRUTH = {
  wig: ['#c0c0c0', '#e8e8e8'],      // silver, white
  top: ['#000000', '#808080'],       // black, gray
  bottom: ['#000000', '#2c2c2c'],    // black, dark gray
  shoes: ['#000000', '#4a4a4a'],     // black, dark gray
  // gloves: not in JSON, skip
};

/**
 * Shared function: hex -> palette color name (same space extractor uses)
 * Finds closest palette color by deltaE in LAB space
 */
function hexToPaletteColor(hex) {
  const inputLab = hexToLab(hex);
  
  let closestId = null;
  let closestName = 'unknown';
  let minDist = Infinity;
  
  for (const c of paletteData.colors) {
    const paletteLab = hexToLab(c.hex);
    const dist = deltaE(inputLab, paletteLab);
    
    if (dist < minDist) {
      minDist = dist;
      closestId = c.id;
      closestName = c.name;
    }
  }
  
  return { id: closestId, name: closestName, hex };
}

const imageFiles = [
  'luck-voltia_reference_1.jpg',
  'luck-voltia_reference_2.jpg',
  'luck-voltia_reference_3.jpg', // NOT Black Bulls uniform (shirtless)
  'luck-voltia_reference_4.jpg',
  'luck-voltia_reference_5.jpg',
  'luck-voltia_reference_6.jpg', // NOT Black Bulls uniform (all black)
];

// Convert ground truth hex colors to palette names
const gtPalette = {};
for (const [slot, hexes] of Object.entries(GROUND_TRUTH)) {
  gtPalette[slot] = hexes.map(h => hexToPaletteColor(h).id);
}

console.log('=== S2 Luck Voltia Smoke Test ===');
console.log('Ground truth (from JSON costume_requirements.primary_colors):');
for (const [slot, hexes] of Object.entries(GROUND_TRUTH)) {
  const names = hexes.map(h => {
    const p = hexToPaletteColor(h);
    return `${p.name} (${h})`;
  }).join(', ');
  console.log(`  ${slot}: [${names}]`);
}
console.log('');

let totalMatches = 0;
let totalSlots = 0;
const results = [];

for (const fileName of imageFiles) {
  const filePath = path.join(imageDir, fileName);
  
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  ${fileName}: NOT FOUND`);
    continue;
  }
  
  const buffer = fs.readFileSync(filePath);
  
  // Decode JPEG
  const decoded = jpeg.decode(buffer);
  let { width, height, data } = decoded;
  
  // Apply EXIF orientation
  const orientation = parseJpegOrientation(buffer);
  if (orientation !== 1) {
    const rotated = applyOrientation(width, height, orientation, data);
    width = rotated.width;
    height = rotated.height;
    data = rotated.rgba;
  }
  
  // Resize
  const resized = resizeRgba(width, height, data, 512);
  
  // Extract
  const outfit = extractOutfit(resized.width, resized.height, resized.rgba);
  
  console.log(`\n📸 ${fileName}`);
  console.log(`   Dimensions: ${width}x${height} → ${resized.width}x${resized.height}`);
  
  // Compare per slot
  const imageResults = [];
  for (const slot of ['wig', 'top', 'bottom', 'shoes']) {
    const extractedColor = outfit.slots[slot]?.color;
    const gtColors = gtPalette[slot];
    
    if (!gtColors) continue;
    
    const match = gtColors.includes(extractedColor);
    
    const extractedName = extractedColor 
      ? paletteData.colors.find(c => c.id === extractedColor)?.name || 'unknown'
      : 'none';
    
    const gtNames = gtColors
      .map(id => paletteData.colors.find(c => c.id === id)?.name || 'unknown')
      .join(' OR ');
    
    const status = match ? '✓' : '✗';
    console.log(`   ${slot.padEnd(7)} ${status}  extracted=${extractedName.padEnd(15)} gt=[${gtNames}]`);
    
    if (match) totalMatches++;
    totalSlots++;
    
    imageResults.push({ slot, match, extractedColor, extractedName });
  }
  
  results.push({ fileName, imageResults });
}

console.log('\n=== Overall Match Rate ===');
const accuracy = totalSlots > 0 ? (totalMatches / totalSlots * 100).toFixed(1) : 0;
console.log(`${totalMatches}/${totalSlots} slots matched (${accuracy}%)`);

console.log('\n=== Per-Slot Summary ===');
const slotStats = { wig: { match: 0, total: 0 }, top: { match: 0, total: 0 }, bottom: { match: 0, total: 0 }, shoes: { match: 0, total: 0 } };

for (const { imageResults } of results) {
  for (const { slot, match } of imageResults) {
    if (slotStats[slot]) {
      slotStats[slot].total++;
      if (match) slotStats[slot].match++;
    }
  }
}

for (const [slot, stats] of Object.entries(slotStats)) {
  const rate = stats.total > 0 ? (stats.match / stats.total * 100).toFixed(1) : 0;
  console.log(`${slot.padEnd(7)}: ${stats.match}/${stats.total} (${rate}%)`);
}

console.log('\n=== Failures ===');
for (const { fileName, imageResults } of results) {
  const failures = imageResults.filter(r => !r.match);
  if (failures.length > 0) {
    console.log(`${fileName}:`);
    for (const { slot, extractedName } of failures) {
      const gtNames = gtPalette[slot]
        .map(id => paletteData.colors.find(c => c.id === id)?.name || 'unknown')
        .join(' OR ');
      console.log(`  ${slot}: got ${extractedName}, expected [${gtNames}]`);
    }
  }
}

console.log('\n=== Smoke Test Complete ===');
