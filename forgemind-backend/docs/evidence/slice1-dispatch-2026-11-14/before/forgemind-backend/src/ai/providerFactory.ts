import { providerConfig } from './providerConfig';
import { GeminiProvider } from './providers/geminiProvider';
import { GroqProvider } from './providers/groqProvider';
import type { GeminiTransport, GeminiCallState } from './geminiAdapter';
/** No request fields enter this factory. Tests inject transport; enabled application calls use fetch. */
export function createProvider(options:{env?:NodeJS.ProcessEnv;purpose?:'application'|'offline-test';transport?:GeminiTransport;callState?:GeminiCallState;sleep?:(ms:number)=>Promise<void>;image?:boolean}={}) {
  const env=options.env??process.env, config=providerConfig(env,options.purpose);
  if(config.provider==='groq') {
    // For offline tests, require explicit transport injection
    if(options.purpose==='offline-test'&&!options.transport)throw Error('offline_transport_required');
    // For application, use real fetch transport
    const transport=options.transport??(options.purpose==='application'?(url,init)=>fetch(url,init):undefined);
    if(!transport)throw Error('groq_transport_missing');
    // Select model based on whether image is present
    const model=options.image?config.groqVisionModel:config.groqTextModel;
    return new GroqProvider({apiKey:env.GROQ_API_KEY,model,transport,callState:options.callState});
  }
  return new GeminiProvider({apiKey:env.FORGEMIND_VLM_API_KEY,transport:options.transport,callState:options.callState,sleep:options.sleep});
}
