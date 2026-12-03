/**
 * DEBUG: Show estimated background color
 */

// Generate simple red/blue image
const width = 512;
const height = 512;
const rgba = Buffer.alloc(width * height * 4);

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const offset = (y * width + x) * 4;
    
    // Top half red, bottom half blue
    if (y < height / 2) {
      rgba[offset] = 255;
      rgba[offset + 1] = 0;
      rgba[offset + 2] = 0;
    } else {
      rgba[offset] = 0;
      rgba[offset + 1] = 0;
      rgba[offset + 2] = 255;
    }
    rgba[offset + 3] = 255;
  }
}

// Estimate background (copy logic from outfitExtractor.ts)
const borderPixels = [];

// Top edge (RED) and bottom edge (BLUE)
for (let x = 0; x < width; x++) {
  const topOffset = x * 4;
  borderPixels.push([rgba[topOffset], rgba[topOffset + 1], rgba[topOffset + 2]]);
  
  const bottomOffset = ((height - 1) * width + x) * 4;
  borderPixels.push([rgba[bottomOffset], rgba[bottomOffset + 1], rgba[bottomOffset + 2]]);
}

// Left and right edges (mix of red and blue)
for (let y = 1; y < height - 1; y++) {
  const leftOffset = (y * width) * 4;
  borderPixels.push([rgba[leftOffset], rgba[leftOffset + 1], rgba[leftOffset + 2]]);
  
  const rightOffset = (y * width + (width - 1)) * 4;
  borderPixels.push([rgba[rightOffset], rgba[rightOffset + 1], rgba[rightOffset + 2]]);
}

let sumR = 0, sumG = 0, sumB = 0;
for (const [r, g, b] of borderPixels) {
  sumR += r;
  sumG += g;
  sumB += b;
}

const count = borderPixels.length;
const bgR = Math.floor(sumR / count);
const bgG = Math.floor(sumG / count);
const bgB = Math.floor(sumB / count);

console.log('Border pixels composition:');
console.log(`  Top edge: 512 RED pixels`);
console.log(`  Bottom edge: 512 BLUE pixels`);
console.log(`  Left edge: 510 pixels (255 red, 255 blue)`);
console.log(`  Right edge: 510 pixels (255 red, 255 blue)`);
console.log(` Total: ${count} pixels`);
console.log('');
console.log(`Estimated background: RGB(${bgR}, ${bgG}, ${bgB})`);
console.log('');
console.log('Masking threshold: 30 (Manhattan distance)');
console.log(`  Distance from RED (255,0,0): ${Math.abs(255-bgR) + Math.abs(0-bgG) + Math.abs(0-bgB)}`);
console.log(`  Distance from BLUE (0,0,255): ${Math.abs(0-bgR) + Math.abs(0-bgG) + Math.abs(255-bgB)}`);
console.log('');
console.log('Conclusion: If distance < 30, pixel will be MASKED (alpha=0)');
