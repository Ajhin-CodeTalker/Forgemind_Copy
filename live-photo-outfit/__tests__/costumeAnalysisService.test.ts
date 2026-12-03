/**
 * Mobile costume analysis service tests
 * Tests provider neutrality (accept gemini or groq) and 503 fallback_to_manual handling
 */

import { requestCostumeAnalysis } from '../src/services/CostumeAnalysisService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PhotoSendConsent } from '../src/types/outfitPhoto';

// Mock dependencies
jest.mock('@react-native-async-storage/async-storage');
jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));

// Mock OutfitPhotoService
jest.mock('../src/services/OutfitPhotoService', () => ({
  sendHostedReference: jest.fn(),
}));

// Mock utils
jest.mock('../src/utils/costumeAnalysis', () => ({
  validateCostumeAnalysis: jest.fn((x) => x),
}));

jest.mock('../src/utils/referenceImage', () => ({
  checkedImageData: jest.fn((base64, max) => `data:image/jpeg;base64,${base64}`),
}));

jest.mock('../src/utils/planningBriefs', () => ({
  MAX_REFERENCE_BYTES: 5242880,
}));

jest.mock('../src/utils/outfitPhoto', () => ({
  assertSendConsent: jest.fn((consent: PhotoSendConsent) => {
    if (consent.aiProcessing !== 'consent' || consent.storageUse !== 'consent') {
      throw new Error('Consent required');
    }
  }),
}));

const { sendHostedReference } = require('../src/services/OutfitPhotoService');

describe('CostumeAnalysisService - Provider Neutrality', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue('test-token');
  });

  const validInput = {
    image: 'data:image/jpeg;base64,dGVzdA==',
    skill: 'beginner',
    tools: ['scissors', 'sewing machine'],
    consent: { aiProcessing: 'consent' as const, storageUse: 'consent' as const },
    signal: new AbortController().signal,
  };

  test('accepts gemini provider', async () => {
    sendHostedReference.mockImplementation((_path: string, _data: FormData, _signal: AbortSignal, validator: (value: unknown) => unknown) => {
      return Promise.resolve(validator({
        status: 'available',
        provider: 'gemini',
        analysis: { components: [] },
      }));
    });

    const result = await requestCostumeAnalysis(validInput);
    expect(result).toEqual({ components: [] });
  });

  test('accepts groq provider', async () => {
    sendHostedReference.mockImplementation((_path: string, _data: FormData, _signal: AbortSignal, validator: (value: unknown) => unknown) => {
      return Promise.resolve(validator({
        status: 'available',
        provider: 'groq',
        analysis: { components: [] },
      }));
    });

    const result = await requestCostumeAnalysis(validInput);
    expect(result).toEqual({ components: [] });
  });

  test('rejects unknown provider', async () => {
    sendHostedReference.mockImplementation((_path: string, _data: FormData, _signal: AbortSignal, validator: (value: unknown) => unknown) => {
      return Promise.resolve(validator({
        status: 'available',
        provider: 'unknown',
        analysis: { components: [] },
      }));
    });

    await expect(requestCostumeAnalysis(validInput)).rejects.toThrow('Costume analysis unavailable. Enter pieces manually.');
  });
});

describe('CostumeAnalysisService - Fallback Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue('test-token');
  });

  const validInput = {
    image: 'data:image/jpeg;base64,dGVzdA==',
    skill: 'beginner',
    tools: ['scissors'],
    consent: { aiProcessing: 'consent' as const, storageUse: 'consent' as const },
    signal: new AbortController().signal,
  };

  test('handles 503 fallback_to_manual status', async () => {
    sendHostedReference.mockImplementation((_path: string, _data: FormData, _signal: AbortSignal, validator: (value: unknown) => unknown) => {
      return Promise.resolve(validator({
        status: 'fallback_to_manual',
      }));
    });

    await expect(requestCostumeAnalysis(validInput)).rejects.toThrow('AI busy or unavailable. Enter pieces manually.');
  });

  test('handles unavailable status', async () => {
    sendHostedReference.mockImplementation((_path: string, _data: FormData, _signal: AbortSignal, validator: (value: unknown) => unknown) => {
      return Promise.resolve(validator({
        status: 'unavailable',
      }));
    });

    await expect(requestCostumeAnalysis(validInput)).rejects.toThrow('Costume analysis unavailable. Enter pieces manually.');
  });
});

describe('CostumeAnalysisService - Consent Enforcement', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue('test-token');
  });

  const validImage = 'data:image/jpeg;base64,dGVzdA==';

  test('consent decline sends nothing', async () => {
    const input = {
      image: validImage,
      skill: 'beginner',
      tools: ['scissors'],
      consent: { aiProcessing: 'decline' as const, storageUse: 'consent' as const },
      signal: new AbortController().signal,
    };

    await expect(requestCostumeAnalysis(input)).rejects.toThrow('Consent required');
    expect(sendHostedReference).not.toHaveBeenCalled();
  });
});

console.log('Mobile costume analysis service tests complete');
