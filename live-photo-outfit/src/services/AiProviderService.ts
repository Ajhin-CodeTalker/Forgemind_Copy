/**
 * AiProviderService
 * Fetches the current AI provider from backend /health endpoint.
 * Cached per session to avoid repeated requests.
 */

import { API_BASE_URL } from '../config/api';

export type AiProvider = 'gemini' | 'groq' | 'unknown';

let cachedProvider: AiProvider | null = null;

/**
 * Gets the active AI provider from backend.
 * Returns 'unknown' if backend unavailable or aiProvider field missing.
 * Caches result for session duration.
 */
export async function getAiProvider(): Promise<AiProvider> {
  // Return cached value if available
  if (cachedProvider !== null) {
    return cachedProvider;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      return 'unknown';
    }

    const data = await response.json();
    const provider = data.aiProvider;

    if (provider === 'gemini' || provider === 'groq') {
      cachedProvider = provider;
      return provider;
    }

    // aiProvider field missing or invalid value
    return 'unknown';
  } catch (error) {
    // Network error, timeout, or abort
    return 'unknown';
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Clears the cached provider value.
 * Useful for testing or when provider changes at runtime.
 */
export function clearProviderCache(): void {
  cachedProvider = null;
}
