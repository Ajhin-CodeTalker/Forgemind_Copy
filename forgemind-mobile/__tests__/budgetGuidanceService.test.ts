/**
 * Mobile budget guidance service tests
 * Tests 503 fallback_to_manual handling for planning reasoning endpoints
 */

import { planningRequest } from '../src/services/BudgetGuidanceService';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock dependencies
jest.mock('@react-native-async-storage/async-storage');

// Mock fetchWithTimeout
jest.mock('../src/services/http', () => ({
  fetchWithTimeout: jest.fn(),
  REQUEST_TIMEOUT_MS: 10000,
}));

// Mock config
jest.mock('../src/config/api', () => ({
  API_BASE_URL: 'http://localhost:3000',
  REQUEST_TIMEOUT_MS: 10000,
}));

const { fetchWithTimeout } = require('../src/services/http');

describe('BudgetGuidanceService - Fallback Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue('test-token');
  });

  test('handles 503 fallback_to_manual from AI provider', async () => {
    fetchWithTimeout.mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ status: 'fallback_to_manual' }),
    });

    await expect(planningRequest('/analyze', 'POST', { test: true }))
      .rejects.toThrow('AI busy or unavailable. Budget guidance unavailable.');
  });

  test('handles successful response', async () => {
    fetchWithTimeout.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ version: 1, analysis: { assessment: 'feasible' } }),
    });

    const result = await planningRequest('/analyze', 'POST', { test: true });
    expect(result).toEqual({ version: 1, analysis: { assessment: 'feasible' } });
  });

  test('handles generic 503 error', async () => {
    fetchWithTimeout.mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: 'service_unavailable' }),
    });

    await expect(planningRequest('/analyze', 'POST', { test: true }))
      .rejects.toThrow('service unavailable');
  });

  test('handles 409 version conflict', async () => {
    fetchWithTimeout.mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ error: 'version_conflict' }),
    });

    await expect(planningRequest('/test', 'POST', { test: true }))
      .rejects.toThrow('version conflict. Reload the plan before trying again.');
  });
});

console.log('Mobile budget guidance service tests complete');
