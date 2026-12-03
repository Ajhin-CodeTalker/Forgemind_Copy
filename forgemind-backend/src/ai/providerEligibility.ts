import { groqCredentialSource } from './groqCredentials';
import geminiConfig from './geminiConfig.json';

/** Server-owned development allowance based on the owner's explicit confirmation:
 * selected GROQ_API_KEY uses the free plan with project paid usage disabled.
 * This is owner evidence, not an independent billing/quota attestation.
 * Request fields and permissive environment flags cannot expand the allowance.
 */
export const FREE_TIER_POLICY = Object.freeze({
  freeOnly: true,
  liveDispatchEnabled: true,
  ownerConfirmationDate: '2026-11-15',
});

export const PROVIDER_ELIGIBILITY = Object.freeze([
  Object.freeze({
    provider: 'groq', model: 'qwen/qwen3.8-27b', capability: 'vision',
    credentialSource: 'GROQ_API_KEY',
    claimedTier: 'free-developer', tierEvidence: 'owner-confirmed',
    projectId: null, projectVerified: false, billingVerified: false,
    requestApproved: true, ownerConfirmedPaidDisabled: true, verifiedAt: null, expiresAt: null,
    organizationLimits: Object.freeze({ rpm: 30, rpd: 1000, tpm: 8000, tpd: 200000 }),
    limitEvidence: 'owner-supplied-organization-limits',
    projectLimits: null, quotaEnforcementVerified: false,
  }),
  Object.freeze({ provider: 'groq', model: 'openai/gpt-oss-120b', capability: 'text',
    credentialSource: 'GROQ_API_KEY', claimedTier: 'free-developer', tierEvidence: 'owner-confirmed',
    billingVerified: false, requestApproved: true, ownerConfirmedPaidDisabled: true }),
  Object.freeze({ provider: 'gemini', model: geminiConfig.candidates.primary.model, capability: 'vision',
    billingVerified: false, requestApproved: false }),
  Object.freeze({ provider: 'gemini', model: geminiConfig.candidates.fallback.model, capability: 'vision',
    billingVerified: false, requestApproved: false }),
] as const);

/** Safe status for both availability and the transport boundary. Never exposes keys. */
export function providerEligibility(provider: string, model: string, env: NodeJS.ProcessEnv = process.env) {
  const record = PROVIDER_ELIGIBILITY.find(entry => entry.provider === provider && entry.model === model);
  const sourceMatches = provider !== 'groq' ||
    (record && 'credentialSource' in record && record.credentialSource === groqCredentialSource(env));
  const approved = Boolean(record && sourceMatches && provider === 'groq' &&
    'ownerConfirmedPaidDisabled' in record && record.ownerConfirmedPaidDisabled && record.requestApproved &&
    env.NODE_ENV !== 'production' && env.FORGEMIND_GROQ_BILLING === 'free' &&
    env.FORGEMIND_AI_PROVIDER === 'groq' && env.FORGEMIND_GROQ_ENABLED === 'true');
  return {
    registered: Boolean(record),
    billing: approved ? 'free' as const : 'unknown' as const,
    eligible: approved,
    liveDispatchEnabled: FREE_TIER_POLICY.liveDispatchEnabled,
    evidence: approved ? 'owner-confirmed-free-plan-paid-disabled' : null,
    reason: !record ? 'model_not_registered' : !sourceMatches ? 'credential_scope_unverified' :
      approved ? 'owner_confirmed_free_development' : 'project_billing_unverified',
  };
}

/** Inspect only fixed destinations. Model/URL input can narrow eligibility, never grant it. */
export function dispatchEligibility(url: string, body: string, env: NodeJS.ProcessEnv = process.env) {
  let model = '';
  try { const parsed: unknown = JSON.parse(body); if (parsed && typeof parsed === 'object' &&
    'model' in parsed && typeof parsed.model === 'string') model = parsed.model; } catch { /* fail closed */ }
  const provider = url === 'https://api.groq.com/openai/v1/chat/completions' ? 'groq' : 'unknown';
  return providerEligibility(provider, model, env);
}
