import { providerConfig } from './providerConfig';
import { groqCredentialSource, groqVisionCompatibility } from './groqCredentials';
import { providerEligibility } from './providerEligibility';
import geminiConfig from './geminiConfig.json';

/** No network, credential values, quota probe or client-supplied billing classification. */
export function costumeAvailability(env: NodeJS.ProcessEnv = process.env) {
  const selected = env.FORGEMIND_AI_PROVIDER ?? 'gemini';
  const provider = selected === 'groq' || selected === 'gemini' ? selected : 'unknown';
  const credentialConfigured = provider === 'groq' ? groqCredentialSource(env) !== null :
    provider === 'gemini' && Boolean(env.FORGEMIND_VLM_API_KEY?.trim());
  const base = { provider, credentialConfigured, billing: 'unknown' as const, mode: 'online' as const, canAnalyze: false };
  if (provider === 'unknown') return { ...base, state: 'provider_not_registered', modelCompatibility: 'unverified' };
  let config;
  try { config = providerConfig(env, 'application'); }
  catch { return { ...base, state: 'disabled', modelCompatibility: 'unverified' }; }
  if (provider === 'gemini' && env.FORGEMIND_VLM_ENABLED !== 'true') return { ...base, state: 'disabled', modelCompatibility: 'unverified' };
  if (!credentialConfigured) return { ...base, state: 'provider_not_configured', modelCompatibility: 'unverified' };
  const modelCompatibility = provider === 'groq' ? groqVisionCompatibility(config.groqVisionModel) : 'documented';
  if (modelCompatibility !== 'documented') return { ...base, state: 'unsupported_capability', modelCompatibility };
  const geminiModel = geminiConfig.candidates[geminiConfig.activeCandidate as keyof typeof geminiConfig.candidates].model;
  const eligibility = providerEligibility(provider, provider === 'groq' ? config.groqVisionModel : geminiModel, env);
  const available = eligibility.eligible && eligibility.liveDispatchEnabled;
  return { ...base, billing: eligibility.billing, state: available ? 'available' : 'billing_blocked',
    canAnalyze: available, modelCompatibility, eligibilityEvidence: eligibility.evidence };
}
