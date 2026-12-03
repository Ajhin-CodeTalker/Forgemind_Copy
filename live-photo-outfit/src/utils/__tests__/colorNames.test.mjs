import { strict as assert } from 'node:assert';
import { getColorName } from '../colorNames.ts';

export function runTests() {
  console.log('--- colorNames.getColorName ---');
  
  // Known palette ID
  const whiteName = getColorName('white', '#FFFFFF');
  assert.equal(whiteName, 'White', 'Known palette_id white should return White');
  
  const blackName = getColorName('black', '#000000');
  assert.equal(blackName, 'Black', 'Known palette_id black should return Black');
  
  // Edited hex with no palette_id - nearest match
  // #3A281C is dark brown, should match "Dark Gray" #404040 or "Brown" #92400E
  const unknownDark = getColorName(undefined, '#3A281C');
  assert.ok(['Dark Gray', 'Brown', 'Dark Red'].includes(unknownDark), 
    `Dark brown hex should match a dark palette entry, got: ${unknownDark}`);
  
  // Test no colors case
  const noColors = getColorName(undefined, '#FF0000');
  assert.ok(noColors.length > 0, 'Should return a name even with no palette_id');
  
  console.log(`PASS  Known white id -> ${whiteName}`);
  console.log(`PASS  Known black id -> ${blackName}`);
  console.log(`PASS  Unknown dark hex -> ${unknownDark}`);
  console.log(`PASS  No palette_id still returns name: ${noColors}`);
}
