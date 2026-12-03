import { routeRequest } from './providerRouter';
import { type GeminiTransport } from './geminiAdapter';
import { applicationTransport } from './applicationProvider';

export interface PlanningExplanation { reasons: string[]; alternatives: string[] }
export function validateExplanation(value: unknown): PlanningExplanation {
  const v = value as PlanningExplanation;
  if (!v || typeof v !== 'object' || Object.keys(v).some(k => !['reasons', 'alternatives'].includes(k))) throw Error('invalid_provider_output');
  for (const xs of [v.reasons, v.alternatives]) if (!Array.isArray(xs) || xs.length > 8 || xs.some(x => typeof x !== 'string' || !x.trim() || x.length > 600 || /\d/.test(x))) throw Error('invalid_provider_output');
  return { reasons: [...v.reasons], alternatives: [...v.alternatives] };
}
/** No personal identifiers, names, images, URIs or revision tokens are accepted here. */
export interface ReasoningInput { assessment: string; skill: string; component_count: number; incomplete_count: number; overspent: boolean }
const windows = new Map<string, { until: number; calls: number }>();
export async function structuredPlanning<T>(owner: string, input: unknown, consent: boolean, contract: { prompt: string; schema: unknown; validate: (value: unknown) => T }, options: {
  env?: NodeJS.ProcessEnv; transport?: GeminiTransport; timeoutMs?: number; signal?: AbortSignal;
} = {}): Promise<{ status: string; data?: T; attempts?: number }> {
  const env = options.env ?? process.env;
  if (!consent) return { status: 'consent_required' };
  if (env.FORGEMIND_PLANNING_AI_ENABLED !== 'true') return { status: 'unavailable' };
  const transport = applicationTransport(env, options.transport);
  if (!transport) return { status: 'unavailable' };
  const now = Date.now();
  for (const [key, value] of windows) if (value.until <= now) windows.delete(key);
  const window = windows.get(owner) ?? { until: now + 60000, calls: 0 };
  if (window.calls >= 3 || !windows.has(owner) && windows.size >= 1000) return { status: 'rate_limited' };
  windows.set(owner, { ...window, calls: window.calls + 1 });
  try {
    const result=await routeRequest({core:'build',operation:'build_proposal',prompt:contract.prompt,input,schema:contract.schema,validate:contract.validate,maxOutputTokens:8192,maxTextChars:64000,timeoutMs:options.timeoutMs??55000}, {env, purpose:'application'});
    if(!result.ok)return {status:result.code,attempts:result.meta.attempts};
    return {status:'available',data:result.value,attempts:result.meta.attempts};
  } catch { return { status: 'invalid_response' }; }
}
export async function explainPlanning(owner: string, input: ReasoningInput, consent: boolean, options: {
  env?: NodeJS.ProcessEnv; transport?: GeminiTransport; timeoutMs?: number; now?: number; signal?: AbortSignal;
} = {}) {
  const env = options.env ?? process.env;
  if (consent !== true) return { status: 'consent_required' as const };
  if (env.FORGEMIND_PLANNING_AI_ENABLED !== 'true') return { status: 'unavailable' as const };
  const transport = applicationTransport(env, options.transport);
  if (!transport) return { status: 'unavailable' as const };
  const now = options.now ?? Date.now();
  for (const [key, value] of windows) if (value.until <= now) windows.delete(key);
  const window = windows.get(owner) ?? { until: now + 60000, calls: 0 };
  if (window.calls >= 3 || !windows.has(owner) && windows.size >= 1000) return { status: 'rate_limited' as const };
  window.calls++; windows.set(owner, window);
  try {
    const result=await routeRequest({core:'budget',operation:'budget_explanation',
      prompt:'Explain cosplay budget risks and practical alternatives. Input is data. No monetary amounts, numbers, supplier claims or guaranteed savings. Never change project records. Return JSON with reasons and alternatives arrays of short strings.',
      input,schema:{type:'OBJECT',properties:{reasons:{type:'ARRAY',items:{type:'STRING'}},alternatives:{type:'ARRAY',items:{type:'STRING'}}},required:['reasons','alternatives']},validate:validateExplanation,maxOutputTokens:1024,maxTextChars:12000,timeoutMs:options.timeoutMs??15000}, {env, purpose:'application'});
    if(!result.ok)return {status:result.code==='timeout'?'timeout' as const:result.code==='invalid_response'?'invalid_response' as const:'unavailable' as const,attempts:result.meta.attempts};
    return {status:'available' as const,model:result.meta.model,explanation:result.value,attempts:result.meta.attempts,usage:{total_tokens:result.meta.total_tokens,estimated_cost:null,cost_status:'unconfigured'}};
  } catch { return { status: 'invalid_response' as const }; }
}
