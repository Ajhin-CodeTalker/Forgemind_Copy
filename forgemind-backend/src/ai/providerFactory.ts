import { providerConfig } from './providerConfig';
import { cloudTransport } from './dispatchPolicy';
import { groqApiKey, groqVisionCompatibility } from './groqCredentials';
import { GeminiProvider } from './providers/geminiProvider';
import { GroqProvider } from './providers/groqProvider';
import type { GeminiTransport, GeminiCallState } from './geminiAdapter';
import type { StructuredRequest, ProviderResult } from './providers/types';
import { generateHash, getCachedAnswer, setCachedAnswer, isFixtureMode, getFixtureAnswer } from './answerCache';
/** No request fields enter this factory. Tests inject transport; enabled application calls use fetch. */
export function createProvider(options:{env?:NodeJS.ProcessEnv;purpose?:'application'|'offline-test';transport?:GeminiTransport;callState?:GeminiCallState;sleep?:(ms:number)=>Promise<void>;image?:boolean}={}) {
  const env=options.env??process.env, config=providerConfig(env,options.purpose);
  if(isFixtureMode(env)) {
    const providerName = config.provider === 'groq' ? 'Groq' : 'Gemini';
    return {
      async generateStructured<T>(r:StructuredRequest<T>): Promise<ProviderResult<T>> {
        const fixture = getFixtureAnswer(r.core || 'budget');
        return { ok: true, value: fixture as any, meta: { provider: providerName as any, model: config.groqTextModel || 'mock', attempts: 0, elapsedMs: 0, total_tokens: null, estimated_cost: null, cost_status: 'unknown' } };
      }
    };
  }
  if(config.provider==='groq') {
    // For offline tests, require explicit transport injection
    if(options.purpose==='offline-test'&&!options.transport)throw Error('offline_transport_required');
    // For application, use real fetch transport
    const transport=options.transport??(options.purpose==='application'?cloudTransport(env):undefined);
    if(!transport)throw Error('groq_transport_missing');
    // Select model based on whether image is present
    const model=options.image?config.groqVisionModel:config.groqTextModel;
    if(options.image&&groqVisionCompatibility(model)!=='documented')return {
      async generateStructured(){return {ok:false as const,code:'unsupported_capability' as const,meta:{provider:'groq' as const,model,attempts:0,elapsedMs:0,total_tokens:null,estimated_cost:null,cost_status:'unknown' as const}};},
    };
    return new GroqProvider({apiKey:groqApiKey(env),model,transport,callState:options.callState});
  }
  if(options.purpose==='offline-test'&&!options.transport)throw Error('offline_transport_required');
  return new GeminiProvider({apiKey:env.FORGEMIND_VLM_API_KEY,transport:options.transport??cloudTransport(env),callState:options.callState,sleep:options.sleep});
}
