/**
 * DEBUG: Show exactly what pixels each region captures
 */

const width = 512;
const height = 512;

const regions = {
  wig: { y0: 0.00, y1: 0.15 },
  top: { y0: 0.15, y1: 0.50 },
  bottom: { y0: 0.50, y1: 0.85 },
  shoes: { y0: 0.85, y1: 1.00 },
};

console.log('Image: 512x512, top half (0-256) RED, bottom half (256-512) BLUE');
console.log('');
console.log('CONFIG regions (normalized y0-y1):');
for (const [name, r] of Object.entries(regions)) {
  const y0Px = Math.floor(r.y0 * height);
  const y1Px = Math.ceil(r.y1 * height);
  
  const inRed = y0Px < 256;
  const inBlue = y1Px > 256;
  const mixed = inRed && inBlue;
  
  console.log(`  ${name.padEnd(7)} y=${y0Px.toString().padStart(3)}-${y1Px.toString().padStart(3)} (${r.y0.toFixed(2)}-${r.y1.toFixed(2)})  ${mixed ? '⚠️  MIXED RED+BLUE' : (inRed ? 'RED only' : 'BLUE only')}`);
}
