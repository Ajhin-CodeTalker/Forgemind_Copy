import { configuredGeminiTransport, type GeminiTransport } from './geminiAdapter';
import { providerConfig } from './providerConfig';

/** Check the selected provider only. Constructing a transport never sends data. */
export function applicationTransport(env: NodeJS.ProcessEnv, injected?: GeminiTransport): GeminiTransport | undefined {
  try {
    const config = providerConfig(env, 'application');
    if (config.provider === 'groq') {
      if (!env.GROQ_API_KEY?.trim()) return undefined;
      return injected ?? ((url, init) => fetch(url, init));
    }
    if (env.FORGEMIND_VLM_ENABLED !== 'true' || !env.FORGEMIND_VLM_API_KEY?.trim()) return undefined;
    return injected ?? configuredGeminiTransport(env);
  } catch { return undefined; }
}
