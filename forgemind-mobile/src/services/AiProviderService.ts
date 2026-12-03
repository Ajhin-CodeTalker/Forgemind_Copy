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
export async function getAiProvider(operation:'costume'|'photo'='costume'): Promise<AiProvider> {
  // The legacy /fromphoto route is explicitly Gemini-only; global selection
  // applies to /costume-analysis. Consent must name the actual destination.
  if(operation==='photo')return 'gemini';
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

export type CostumeAvailabilityState = 'available' | 'disabled' | 'provider_not_configured' | 'provider_not_registered' | 'billing_blocked' | 'unsupported_capability' | 'temporarily_unavailable' | 'mock';
export interface CostumeAvailability {
  state: CostumeAvailabilityState;
  provider: AiProvider;
  canAnalyze: boolean;
  message: string;
}

const availabilityMessages: Record<CostumeAvailabilityState, string> = {
  available: 'Online analysis is available under the approved provider policy. Live response quality is not guaranteed.',
  disabled: 'Online analysis is disabled in this environment. Manual entry remains available.',
  provider_not_configured: 'No approved AI provider is currently configured for this analysis. Manual entry remains available.',
  provider_not_registered: 'The selected analysis provider is not supported by this application. Manual entry remains available.',
  billing_blocked: 'Online AI analysis is disabled to protect your API credits. Billing eligibility is unverified; continue with manual entry.',
  unsupported_capability: 'The configured model is not verified for attire-image analysis. Manual entry remains available.',
  temporarily_unavailable: 'Analysis availability could not be checked. Refresh the status later or continue with manual entry.',
  mock: 'Mock analysis mode is active. Results are test fixtures, not live AI analysis.',
};

/** Only sanitized backend metadata can describe availability; never infer it from a key or provider name. */
export function parseCostumeAvailability(value: unknown): CostumeAvailability {
  const data = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  let state: CostumeAvailabilityState = typeof data.state === 'string' && Object.prototype.hasOwnProperty.call(availabilityMessages, data.state)
    ? data.state as CostumeAvailabilityState : 'temporarily_unavailable';
  const provider: AiProvider = data.provider === 'groq' || data.provider === 'gemini' ? data.provider : 'unknown';
  if (state === 'available' && (data.billing !== 'free' || data.mode !== 'online')) state = 'billing_blocked';
  if (state === 'available' && (provider === 'unknown' || data.modelCompatibility !== 'documented' || data.credentialConfigured !== true || data.canAnalyze !== true)) state = 'temporarily_unavailable';
  if (state === 'mock' && (data.mode !== 'mock' || data.canAnalyze !== true || provider === 'unknown')) state = 'temporarily_unavailable';
  return { state, provider, canAnalyze: state === 'available' || state === 'mock', message: availabilityMessages[state] };
}

/** Local backend metadata only. This does not probe any external provider or consume quota. */
export async function getCostumeAvailability(signal?: AbortSignal): Promise<CostumeAvailability> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  const timeout = setTimeout(abort, 5000);
  try {
    if (signal?.aborted) return parseCostumeAvailability(null);
    const response = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal, headers: { 'Cache-Control': 'no-cache' } });
    if (!response.ok) return parseCostumeAvailability(null);
    const data = await response.json();
    return parseCostumeAvailability(data?.aiCostumeAnalysis);
  } catch { return parseCostumeAvailability(null); }
  finally { clearTimeout(timeout); signal?.removeEventListener('abort', abort); }
}
