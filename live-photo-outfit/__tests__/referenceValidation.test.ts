import { validateResult } from '../src/utils/referenceReviews';
import type { ReferenceResult } from '../src/types/referenceExtraction';

const validSegmentationResponse: ReferenceResult = {
  schema_version: 1,
  mode: 'full',
  method: 'segmentation',
  image: { width: 337, height: 330 },
  components: [
    { type: 'wig', zone: [0.4, 0.0, 0.6, 0.2], colors: [], style: null, candidates: [], band: 'low', warnings: ['No mask'] },
    { type: 'top', zone: [0.4, 0.2, 0.6, 0.5], colors: [], style: null, candidates: [], band: 'low', warnings: [] },
    { type: 'gloves', zone: [0.3, 0.4, 0.7, 0.6], colors: [], style: null, candidates: [], band: 'low', warnings: [] },
    { type: 'bottom', zone: [0.4, 0.5, 0.6, 0.8], colors: [{ hex: '#3A281C', palette_id: 'gray-dark', share: 0.92814 }], style: 'leggings', candidates: [{ label: 'leggings', score: 27.17 }], band: 'low', warnings: [] },
    { type: 'shoes', zone: [0.4, 0.8, 0.6, 1.0], colors: [], style: null, candidates: [], band: 'low', warnings: [] },
    { type: 'accessory', zone: [0.4, 0.1, 0.6, 0.3], colors: [], style: null, candidates: [], band: 'low', warnings: [] }
  ],
  warnings: []
};

const validPoseResponse: ReferenceResult = {
  ...validSegmentationResponse,
  method: 'pose'
};

const validFallbackResponse: ReferenceResult = {
  ...validSegmentationResponse,
  method: 'fallback'
};

describe('validateResult', () => {
  test('accepts method=segmentation', () => {
    expect(() => validateResult(validSegmentationResponse)).not.toThrow();
  });

  test('accepts method=pose', () => {
    expect(() => validateResult(validPoseResponse)).not.toThrow();
  });

  test('accepts method=fallback', () => {
    expect(() => validateResult(validFallbackResponse)).not.toThrow();
  });

  test('accepts empty candidates', () => {
    expect(() => validateResult(validSegmentationResponse)).not.toThrow();
  });

  test('accepts empty colors', () => {
    const response = { ...validSegmentationResponse };
    response.components[3] = { ...response.components[3], colors: [] };
    expect(() => validateResult(response)).not.toThrow();
  });

  test('accepts null style', () => {
    expect(() => validateResult(validSegmentationResponse)).not.toThrow();
  });

  test('rejects invalid method', () => {
    const bad = { ...validSegmentationResponse, method: 'unknown' as any };
    expect(() => validateResult(bad)).toThrow('Unreadable analysis response');
  });

  test('rejects wrong schema_version', () => {
    const bad = { ...validSegmentationResponse, schema_version: 2 };
    expect(() => validateResult(bad)).toThrow('Unreadable analysis response');
  });

  test('rejects wrong mode', () => {
    const bad = { ...validSegmentationResponse, mode: 'baseline' as any };
    expect(() => validateResult(bad)).toThrow('Unreadable analysis response');
  });

  test('rejects 5 components', () => {
    const bad = { ...validSegmentationResponse, components: validSegmentationResponse.components.slice(0, 5) };
    expect(() => validateResult(bad)).toThrow('Unreadable analysis response');
  });

  test('rejects invalid zone', () => {
    const bad = { ...validSegmentationResponse };
    bad.components[0] = { ...bad.components[0], zone: [0.4, 0.2, 0.3, 0.5] }; // x0 > x1
    expect(() => validateResult(bad)).toThrow('Unreadable component');
  });

  test('rejects malformed color', () => {
    const bad = { ...validSegmentationResponse };
    bad.components[3] = { ...bad.components[3], colors: [{ hex: 'red', palette_id: 'red', share: 1 }] };
    expect(() => validateResult(bad)).toThrow('Unreadable component');
  });
});
