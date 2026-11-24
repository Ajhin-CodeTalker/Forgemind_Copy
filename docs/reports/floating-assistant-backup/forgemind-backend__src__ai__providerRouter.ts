import { providerConfig } from './providerConfig';
import { createProvider } from './providerFactory';
import type { StructuredRequest, ProviderResult } from './providers/types';

export async function routeRequest<T>(r: StructuredRequest<T>, options: { env?: NodeJS.ProcessEnv; purpose?: 'application' | 'offline-test' } = {}): Promise<ProviderResult<T>> {
  const env = options.env || process.env;
  const config = providerConfig(env, options.purpose);
  const primaryProvider = config.provider;
  const fallbackProvider = primaryProvider === 'gemini' ? 'groq' : 'gemini';

  // 1. Try Primary Provider
  let result = await createProvider({ env, purpose: options.purpose, image: !!r.image }).generateStructured(r);

  // 2. Fallback if Primary Fails (and it's not a terminal error like 'refused' or 'canceled')
  if (!result.ok && ['provider_unavailable', 'rate_limited', 'timeout', 'model_unavailable'].includes(result.code)) {
    // Attempt fallback with the other provider
    const fallbackEnv = { ...env, FORGEMIND_AI_PROVIDER: fallbackProvider };
    try {
      const fallbackResult = await createProvider({ env: fallbackEnv, purpose: options.purpose, image: !!r.image }).generateStructured(r);
      if (fallbackResult.ok) return fallbackResult;
    } catch {
      // Fallback failed, return original result
    }
  }

  return result;
}
