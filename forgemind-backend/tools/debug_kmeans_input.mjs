/**
 * DEBUG: Show what pixels are fed into k-means for bottom region
 */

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

// Manually extract pixels from bottom region (50-85%)
const y0 = Math.floor(0.50 * height); // 256
const y1 = Math.ceil(0.85 * height);  // 436

let redPixels = 0;
let bluePixels = 0;
let otherPixels = 0;

for (let y = y0; y < y1 && y < height; y++) {
  for (let x = 0; x < width; x++) {
    const offset = (y * width + x) * 4;
    const alpha = rgba[offset + 3];
    
    if (alpha === 0) continue;
    
    const r = rgba[offset];
    const g = rgba[offset + 1];
    const b = rgba[offset + 2];
    
    if (r === 255 && g === 0 && b === 0) {
      redPixels++;
    } else if (r === 0 && g === 0 && b === 255) {
      bluePixels++;
    } else {
      otherPixels++;
    }
  }
}

const totalPixels = redPixels + bluePixels + otherPixels;

console.log(`Bottom region (50-85%): y=${y0}-${y1}`);
console.log(`  RED pixels:   ${redPixels} (${(redPixels/totalPixels*100).toFixed(1)}%)`);
console.log(`  BLUE pixels:  ${bluePixels} (${(bluePixels/totalPixels*100).toFixed(1)}%)`);
console.log(`  OTHER pixels: ${otherPixels}`);
console.log(`  TOTAL: ${totalPixels}`);
console.log('');
console.log('Expected: 100% BLUE (since bottom half starts at y=256)');
console.log('Actual image split: RED at y=0-255, BLUE at y=256-511');
