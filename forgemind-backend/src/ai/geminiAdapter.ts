import config from './geminiConfig.json';
import { cloudTransport } from './dispatchPolicy';

/** Sole source of the model identifier. Placeholder only; awaiting user tests. */
const candidate = config.candidates[config.activeCandidate as keyof typeof config.candidates];
if (!candidate) throw new Error('Invalid Gemini candidate selection');
export const GEMINI_CONFIG = Object.freeze(candidate);
export const GEMINI_MAX_CALLS = 10;
export interface GeminiCallState { calls: number; busy: boolean; windowStartedAt?: number }
export const PROVIDER_CALL_WINDOW_MS = 60000;
/** Bound paid attempts per minute, without permanently disabling a running server. */
export function refreshCallWindow(state:GeminiCallState,now=Date.now()) {
  if(state.windowStartedAt===undefined)state.windowStartedAt=now;
  else if(!state.busy&&now-state.windowStartedAt>=PROVIDER_CALL_WINDOW_MS){state.calls=0;state.windowStartedAt=now;}
}
// Shared by all production routers; isolated state may be supplied by offline tests.
const processCalls: GeminiCallState = { calls: 0, busy: false };
export function isVlmEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.FORGEMIND_VLM_ENABLED === 'true' && Boolean(env.FORGEMIND_VLM_API_KEY?.trim());
}
/** Merely constructs the transport. No request occurs until it is invoked. */
export function configuredGeminiTransport(env: NodeJS.ProcessEnv = process.env): GeminiTransport | undefined {
  return isVlmEnabled(env) ? cloudTransport(env) : undefined;
}
export type GeminiResult =
  | { ok: true; data: unknown; attempts: number }
  | { ok: false; code: 'service_busy' | 'provider_error' | 'vlm_invalid_response'; message: string; attempts: number };
export interface GeminiResponse {
  status: number;
  headers: { get(name: string): string | null };
  json(): Promise<unknown>;
  body?: { cancel(): Promise<void> } | null;
}
export type GeminiTransport = (url: string, init: {
  method: 'POST'; headers: Record<string, string>; body: string; signal?: AbortSignal;
}) => Promise<GeminiResponse>;

function retryDelay(value: string | null, retry: number, now: number): number {
  const backoff = 2000 * 2 ** retry;
  if (!value?.trim()) return backoff;
  const seconds = /^\d+(?:\.\d+)?$/.test(value.trim()) ? Number(value) : NaN;
  const requested = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(value) - now;
  return Number.isFinite(requested) ? Math.max(backoff, requested) : backoff;
}

/** Single generateContent boundary; exceptions and provider bodies never escape. */
export async function generateContent(payload: unknown, options: {
  apiKey: string;
  transport: GeminiTransport;
  sleep?: (milliseconds: number) => Promise<void>;
  now?: () => number;
  signal?: AbortSignal;
  callState?: GeminiCallState;
}): Promise<GeminiResult> {
  const state = options.callState ?? processCalls;
  refreshCallWindow(state,(options.now??Date.now)());
  const busy = (attempts: number): GeminiResult => ({
    ok: false, code: 'service_busy', message: 'Model service is busy. Please try again later.', attempts,
  });
  if (state.busy || state.calls >= GEMINI_MAX_CALLS) return busy(0);
  state.busy = true;
  const sleep = options.sleep ?? (async (ms: number) => {
    // Chunk long Retry-After delays to avoid Node's timer overflow shortening them.
    while (ms > 0) {
      const chunk = Math.min(ms, 2_147_483_647);
      await new Promise<void>(resolve => setTimeout(resolve, chunk));
      ms -= chunk;
    }
  });
  const failure = (attempts: number): GeminiResult => ({
    ok: false, code: 'provider_error', message: 'Model service request failed.', attempts,
  });
  let attempts = 0;
  try {
    const body = JSON.stringify(payload);
    for (let retry = 0; retry <= 2; retry++) {
      if (options.signal?.aborted) return failure(attempts);
      if (state.calls >= GEMINI_MAX_CALLS) return busy(attempts);
      state.calls++;
      attempts++;
      const response = await options.transport(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_CONFIG.model)}:generateContent`,
        { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': options.apiKey }, body, signal: options.signal },
      );
      if (response.status >= 200 && response.status < 300) {
        try { return { ok: true, data: await response.json(), attempts }; }
        catch { return { ok: false, code: 'vlm_invalid_response', message: 'Model service returned an invalid clothing description.', attempts }; }
      }
      // Never read or log error response bodies, even on the final attempt.
      try { await response.body?.cancel(); } catch { /* discard only */ }
      // Log rate-limit headers for diagnosis
      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After');
        const limitRemaining = response.headers.get('x-ratelimit-remaining');
        const limitReset = response.headers.get('x-ratelimit-reset');
        console.warn('[gemini-rate-limit]', JSON.stringify({
          retry_after: retryAfter,
          limit_remaining: limitRemaining,
          limit_reset: limitReset,
          attempt: retry + 1
        }));
      }
      if (response.status !== 429 && response.status !== 503) return failure(attempts);
      if (retry === 2) return {
        ok: false, code: 'service_busy', message: 'Model service is busy. Please try again later.', attempts,
      };
      await sleep(retryDelay(response.headers.get('Retry-After'), retry, (options.now ?? Date.now)()));
    }
  } catch { return failure(attempts); }
  finally { state.busy = false; }
  return failure(attempts);
}

