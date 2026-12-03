import assert from 'node:assert/strict';
import { correctionFromReview, materialPiecesFromReview, newLearningReferenceId } from '../src/utils/frameworkLearning';
import type { ReferenceReview, ReviewedComponent } from '../src/types/referenceExtraction';
const component = (type: 'top' | 'shoes', color = '#123456'): ReviewedComponent => ({
  id: type, source: 'user', userCorrections: [],
  originalAI: { type, zone: [0, 0, 1, 1], colors: [{ hex: '#AABBCC', share: 1, palette_id: 'x' }], style: null, candidates: [], band: 'low', warnings: [] },
  value: { type, name: 'Private name', notes: 'Private notes', material: 'cotton-twill', colors: [color], style: 'short-sleeve', plan: 'make' },
});
const review: ReferenceReview = { version: 1, briefId: 'brief-123', referenceImage: 'data:image/png;base64,PRIVATE', confirmed: true,
  result: null, components: [component('top')], deletedComponents: [component('shoes')] };
const data = correctionFromReview(review, newLearningReferenceId());
assert.equal(data.predicted.pieces.top.color, '#AABBCC');
assert.equal(data.corrected.pieces.top.color, '#123456');
assert.equal(data.predicted.pieces.footwear.on, true);
assert.equal(data.corrected.pieces.footwear, undefined);
assert.equal(data.corrected.pieces.top.style?.material, 'cotton-twill');
assert.equal(data.confidence, 'low');
assert.equal(/PRIVATE|Private|referenceImage|notes|palette_id/.test(JSON.stringify(data)), false);
assert.deepEqual(materialPiecesFromReview(review), [{ id: 'piece-0', slot: 'top', cues: [] }]);
assert.throws(() => correctionFromReview({ ...review, confirmed: false }, newLearningReferenceId()), /Confirm/);
assert.throws(() => correctionFromReview({ ...review, components: [component('top'), component('top')] }, newLearningReferenceId()), /one top/);
assert.throws(() => correctionFromReview({ ...review, components: [{ ...component('top'), value: { ...component('top').value, colors: [] } }] }, newLearningReferenceId()), /target color/);
assert.equal(correctionFromReview({ ...review, components: [], deletedComponents: [], result: null }, newLearningReferenceId()).confidence, 'unknown');
console.log('Passed: 12 framework learning mapping/privacy assertions');
