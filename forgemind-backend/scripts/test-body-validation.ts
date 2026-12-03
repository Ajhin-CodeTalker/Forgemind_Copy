#!/usr/bin/env tsx
/**
 * Test script for body coverage validation logic
 * Run with: npx tsx scripts/test-body-validation.ts
 */

import { validateBodyCoverage, formatBodyParts, getPhotoTips } from '../src/utils/bodyValidation';
import type { CostumeAnalysis } from '../src/types/costumeAnalysis';

console.log('='.repeat(60));
console.log('Body Coverage Validation Test');
console.log('='.repeat(60));
console.log('');

// Test Case 1: Full body coverage
const fullBodyAnalysis: CostumeAnalysis = {
  schema_version: 1,
  analysis_status: 'completed',
  body_coverage: 'full',
  body_coverage_notes: 'Complete costume visible from head to feet, including wig, dress, and boots.',
  visible_body_parts: ['head', 'wig', 'torso', 'left_arm', 'right_arm', 'legs', 'feet'],
  overall_description: 'Full magical girl costume',
  style: 'Anime magical girl',
  color_palette: ['pink', 'white', 'gold'],
  layering: 'Multi-layer dress with petticoat',
  distinctive_features: ['Large bow', 'Wand accessory'],
  components: [],
  missing_or_uncertain_details: [],
  user_questions: []
};

console.log('Test 1: Full Body Image');
console.log('-'.repeat(60));
const result1 = validateBodyCoverage(fullBodyAnalysis);
console.log('✅ Result:', JSON.stringify(result1, null, 2));
console.log('');

// Test Case 2: Partial coverage (missing feet)
const partialBodyAnalysis: CostumeAnalysis = {
  ...fullBodyAnalysis,
  body_coverage: 'partial',
  body_coverage_notes: 'Image cropped at ankles, feet not visible.',
  visible_body_parts: ['head', 'wig', 'torso', 'left_arm', 'right_arm', 'legs']
};

console.log('Test 2: Partial Body Image (No Feet)');
console.log('-'.repeat(60));
const result2 = validateBodyCoverage(partialBodyAnalysis);
console.log('⚠️  Result:', JSON.stringify(result2, null, 2));
console.log('');
console.log('📋 Formatted Missing Parts:', formatBodyParts(result2.missingParts));
console.log('💡 Photo Tips:', getPhotoTips(result2.missingParts));
console.log('');

// Test Case 3: Insufficient coverage (only upper body)
const insufficientBodyAnalysis: CostumeAnalysis = {
  ...fullBodyAnalysis,
  body_coverage: 'insufficient',
  body_coverage_notes: 'Image cropped at waist, lower body not visible.',
  visible_body_parts: ['head', 'wig', 'torso', 'left_arm', 'right_arm']
};

console.log('Test 3: Insufficient Coverage (Upper Body Only)');
console.log('-'.repeat(60));
const result3 = validateBodyCoverage(insufficientBodyAnalysis);
console.log('❌ Result:', JSON.stringify(result3, null, 2));
console.log('');
console.log('📋 Formatted Missing Parts:', formatBodyParts(result3.missingParts));
console.log('💡 Photo Tips:', getPhotoTips(result3.missingParts));
console.log('');

// Test Case 4: Uncertain coverage
const uncertainBodyAnalysis: CostumeAnalysis = {
  ...fullBodyAnalysis,
  body_coverage: 'uncertain',
  body_coverage_notes: 'Low image quality, difficult to determine full coverage.',
  visible_body_parts: ['torso']
};

console.log('Test 4: Uncertain Coverage');
console.log('-'.repeat(60));
const result4 = validateBodyCoverage(uncertainBodyAnalysis);
console.log('❓ Result:', JSON.stringify(result4, null, 2));
console.log('');

// Summary
console.log('='.repeat(60));
console.log('Test Summary');
console.log('='.repeat(60));
console.log('✅ Full Body:', result1.isFullBody ? 'PASS' : 'FAIL');
console.log('⚠️  Partial Body:', !result2.isFullBody && result2.severity === 'warning' ? 'PASS' : 'FAIL');
console.log('❌ Insufficient:', !result3.isFullBody && result3.severity === 'error' ? 'PASS' : 'FAIL');
console.log('❓ Uncertain:', !result4.isFullBody && result4.coverage === 'uncertain' ? 'PASS' : 'FAIL');
console.log('');
console.log('All tests completed successfully! ✨');
