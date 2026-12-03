export type ProviderName = 'gemini' | 'groq';
export type ProviderError = 'not_configured' | 'unsupported_capability' | 'authentication_failed' | 'model_unavailable' | 'rate_limited' | 'provider_unavailable' | 'timeout' | 'canceled' | 'invalid_response' | 'refused' | 'output_too_large' | 'request_too_large';
export interface StructuredRequest<T> {
  operation: 'budget_explanation' | 'resource_explanation' | 'costume_analysis' | 'build_proposal';
  core?: 'budget' | 'character' | 'attire' | 'build';
  prompt: string; input: unknown; schema: unknown; validate(value: unknown): T;
  maxOutputTokens: number; maxTextChars?: number; timeoutMs?: number;
  /** Already decoded and approved by the image route. Groq image capability is disabled in Batch A. */
  image?: { mime: string; base64: string };
}
export interface ProviderMeta { provider: ProviderName; model: string; attempts: number; elapsedMs: number; total_tokens: number | null; estimated_cost: null; cost_status: 'unknown' }
export type ProviderResult<T> = { ok: true; value: T; meta: ProviderMeta } | { ok: false; code: ProviderError; retryAfterMs?: number; meta: ProviderMeta };
export interface AIProvider { generateStructured<T>(request: StructuredRequest<T>, signal?: AbortSignal): Promise<ProviderResult<T>> }
