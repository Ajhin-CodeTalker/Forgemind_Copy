import type { GeminiTransport, GeminiCallState } from '../geminiAdapter';
import {refreshCallWindow} from '../geminiAdapter';
import type { AIProvider, StructuredRequest, ProviderResult, ProviderMeta, ProviderError } from './types';
import { canonicalSchema, validateSchema } from './schema';
import { boundedBody, boundedTransport, deadline, ProviderFailure } from './boundedTransport';
import { generateHash, getCacheKey, getCachedAnswer, setCachedAnswer } from '../answerCache';
const processState: GeminiCallState = {calls:0,busy:false};
export class GroqProvider implements AIProvider {
  constructor(private readonly options: { apiKey?: string; model: string; transport?: GeminiTransport; callState?: GeminiCallState }) {}
  async generateStructured<T>(r: StructuredRequest<T>, signal?: AbortSignal): Promise<ProviderResult<T>> {
    const start=Date.now(), state=this.options.callState??processState;
    refreshCallWindow(state,start);
    const meta: ProviderMeta={provider:'groq',model:this.options.model,attempts:0,elapsedMs:0,total_tokens:null,estimated_cost:null,cost_status:'unknown'};
    const fail=(code:ProviderError,retryAfterMs?:number):ProviderResult<T>=>({ok:false,code,meta:{...meta,elapsedMs:Date.now()-start},...(retryAfterMs===undefined?{}:{retryAfterMs})});
    if(signal?.aborted)return fail('canceled');

    // Cache lookup
    const imageHash = r.image ? generateHash(Buffer.from(r.image.base64, 'base64')) : undefined;
    const cacheKey = getCacheKey(r.core || 'unknown', r.prompt + JSON.stringify(r.input), imageHash);
    const cached = getCachedAnswer(cacheKey);
    if (cached) {
      return { ok: true, value: cached as T, meta: { ...meta, elapsedMs: Date.now() - start, total_tokens: 0, cost_status: 'unknown' } };
    }

    if(!this.options.apiKey?.trim())return fail('not_configured');
    if(!/^[a-zA-Z0-9][a-zA-Z0-9/._-]{0,119}$/.test(this.options.model))return fail('model_unavailable');
    if(state.busy||state.calls>=10)return fail('rate_limited');
    state.busy=true;
    try {
      if(!Number.isInteger(r.maxOutputTokens)||r.maxOutputTokens<1||r.maxOutputTokens>16384) return fail('invalid_response');
      const userContent=r.image?[{type:'text',text:JSON.stringify(r.input)},{type:'image_url',image_url:{url:`data:${r.image.mime};base64,${r.image.base64}`}}]:JSON.stringify(r.input);
      const schema=canonicalSchema(r.schema);
      // JSON-object mode guarantees syntax only and let schema-invalid attire
      // answers reach our validators. The configured Qwen model supports strict
      // structured output. Retain both server validators after constrained generation.
      const costumeVision=!!r.image&&r.operation==='costume_analysis';
      const prompt=r.prompt;
      const body=boundedBody({model:this.options.model,stream:false,n:1,max_completion_tokens:r.maxOutputTokens,
        ...(this.options.model.startsWith('openai/gpt-oss-') ? {reasoning_effort:'low',include_reasoning:false} : {}),
        ...(costumeVision&&this.options.model.startsWith('qwen/')?{reasoning_effort:'none'}:{}),
        messages:[{role:'system',content:prompt},{role:'user',content:userContent}],
        response_format:{type:'json_schema',json_schema:{name:r.operation,strict:true,schema}}});
      return await deadline(async abort=>{
        state.calls++;meta.attempts=1;
        const response=await boundedTransport(this.options.transport)('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${this.options.apiKey}`},body,signal:abort});
        if(response.status<200||response.status>=300){
          let errorCode:string|null=null;
          if(response.status===400){
            const data=await response.json().catch(()=>null) as any;
            if(typeof data?.error?.code==='string'&&/^[a-z_]{1,80}$/.test(data.error.code))errorCode=data.error.code;
            // Structural diagnostics only; never log error.message or failed_generation text.
            let generationParseable=false;let generationRoot:string|null=null;
            if(typeof data?.error?.failed_generation==='string'&&data.error.failed_generation.length<=100000){try{const failed=JSON.parse(data.error.failed_generation);generationParseable=true;generationRoot=failed===null?'null':Array.isArray(failed)?'array':typeof failed;}catch{}}
            console.warn('[groq-provider-rejection]',JSON.stringify({status:response.status,code:errorCode,operation:r.operation,format:'json_schema',generation_parseable:generationParseable,generation_root:generationRoot}));

          }
          // Log rate-limit headers for diagnosis
          if(response.status===429){
            const retryAfter=response.headers.get('Retry-After');
            const limitRemaining=response.headers.get('x-ratelimit-remaining');
            const limitReset=response.headers.get('x-ratelimit-reset');
            const limitLimit=response.headers.get('x-ratelimit-limit');
            console.warn('[groq-rate-limit]',JSON.stringify({
              operation:r.operation,
              model:this.options.model,
              retry_after:retryAfter,
              limit_remaining:limitRemaining,
              limit_reset:limitReset,
              limit_limit:limitLimit
            }));
          }
          void response.body?.cancel().catch(()=>{});
          const retry=response.headers.get('Retry-After');
          const delay=retry && /^\d+(\.\d+)?$/.test(retry)?Number(retry)*1000:retry?Math.max(0,Date.parse(retry)-Date.now()):NaN;
          return fail(response.status===429?'rate_limited':response.status===401||response.status===403?'authentication_failed':response.status===404?'model_unavailable':errorCode==='json_validate_failed'?'invalid_response':errorCode==='context_length_exceeded'?'request_too_large':response.status===400?'unsupported_capability':'provider_unavailable',Number.isFinite(delay)?delay:undefined);
        }
        const data=await response.json() as any, choices=data?.choices;
        if(abort.aborted)throw new ProviderFailure('canceled');
        if(!Array.isArray(choices)||choices.length!==1)return fail('invalid_response');
        const c=choices[0];if(c.message?.refusal)return fail('refused');
        if(c.finish_reason==='length')return fail('output_too_large');
        if(c.finish_reason!=='stop'||c.message?.tool_calls||typeof c.message?.content!=='string')return fail('invalid_response');
        if(c.message.content.length>(r.maxTextChars??64000))return fail('output_too_large');
        let accepted:T;
        let validationStage='json';
        try {const value=JSON.parse(c.message.content);validationStage='schema';validateSchema(value,r.schema);validationStage='contract';accepted=r.validate(value);}
        catch{
          // Structural diagnostics only: never log the image, response or user text.
          console.warn('[groq-response-validation]',JSON.stringify({operation:r.operation,stage:validationStage,format:'json_schema'}));
          return fail('invalid_response');
        }
        const tokens=data.usage?.total_tokens;
        meta.total_tokens=Number.isSafeInteger(tokens)&&tokens>=0?tokens:null;
        setCachedAnswer(cacheKey, accepted);
        return {ok:true,value:accepted,meta:{...meta,elapsedMs:Date.now()-start}} as ProviderResult<T>;
      },Math.min(r.timeoutMs??20000,60000),signal);
    }catch(e){return fail(e instanceof ProviderFailure?e.code:e instanceof SyntaxError?'invalid_response':'provider_unavailable');}
    finally{state.busy=false;}
  }
}
