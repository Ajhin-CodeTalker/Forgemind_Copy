#!/usr/bin/env node
import { readFileSync } from 'fs';

const response = JSON.parse(readFileSync('docs/evidence/fix-8081-parse/response-inosuke.json', 'utf-8'));

console.log('Response structure:');
console.log(`  schema_version: ${response.schema_version}`);
console.log(`  mode: ${response.mode}`);
console.log(`  method: ${response.method}`);
console.log(`  components: ${response.components.length} items`);
console.log(`  warnings: ${response.warnings.length} items`);

// Reproduce app validation from referenceReviews.ts line 10-12
console.log('\nValidating (app rules):');
try {
  if (!response || response.schema_version !== 1) {
    throw new Error('schema_version must be 1');
  }
  console.log('  ✓ schema_version === 1');
  
  if (response.mode !== 'full') {
    throw new Error('mode must be "full"');
  }
  console.log('  ✓ mode === "full"');
  
  if (!['pose', 'segmentation', 'fallback'].includes(response.method)) {
    throw new Error(`method must be 'pose', 'segmentation' or 'fallback', got '${response.method}'`);
  }
  console.log('  ✓ method in ["pose", "segmentation", "fallback"]');
  
  if (!Array.isArray(response.components) || response.components.length !== 6) {
    throw new Error('components must be array of 6');
  }
  console.log('  ✓ components.length === 6');
  
  if (!Array.isArray(response.warnings)) {
    throw new Error('warnings must be array');
  }
  console.log('  ✓ warnings is array');
  
  console.log('\n✅ All validation passed');
} catch (error) {
  console.log(`\n❌ VALIDATION FAILED: ${error.message}`);
  process.exit(1);
}
