"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.costumeAvailability = costumeAvailability;
const providerConfig_1 = require("./providerConfig");
const groqCredentials_1 = require("./groqCredentials");
const providerEligibility_1 = require("./providerEligibility");
const geminiConfig_json_1 = __importDefault(require("./geminiConfig.json"));
/** No network, credential values, quota probe or client-supplied billing classification. */
function costumeAvailability(env = process.env) {
    const selected = env.FORGEMIND_AI_PROVIDER ?? 'gemini';
    const provider = selected === 'groq' || selected === 'gemini' ? selected : 'unknown';
    const credentialConfigured = provider === 'groq' ? (0, groqCredentials_1.groqCredentialSource)(env) !== null :
        provider === 'gemini' && Boolean(env.FORGEMIND_VLM_API_KEY?.trim());
    const base = { provider, credentialConfigured, billing: 'unknown', mode: 'online', canAnalyze: false };
    if (provider === 'unknown')
        return { ...base, state: 'provider_not_registered', modelCompatibility: 'unverified' };
    let config;
    try {
        config = (0, providerConfig_1.providerConfig)(env, 'application');
    }
    catch {
        return { ...base, state: 'disabled', modelCompatibility: 'unverified' };
    }
    if (provider === 'gemini' && env.FORGEMIND_VLM_ENABLED !== 'true')
        return { ...base, state: 'disabled', modelCompatibility: 'unverified' };
    if (!credentialConfigured)
        return { ...base, state: 'provider_not_configured', modelCompatibility: 'unverified' };
    const modelCompatibility = provider === 'groq' ? (0, groqCredentials_1.groqVisionCompatibility)(config.groqVisionModel) : 'documented';
    if (modelCompatibility !== 'documented')
        return { ...base, state: 'unsupported_capability', modelCompatibility };
    const geminiModel = geminiConfig_json_1.default.candidates[geminiConfig_json_1.default.activeCandidate].model;
    const eligibility = (0, providerEligibility_1.providerEligibility)(provider, provider === 'groq' ? config.groqVisionModel : geminiModel, env);
    const available = eligibility.eligible && eligibility.liveDispatchEnabled;
    return { ...base, billing: eligibility.billing, state: available ? 'available' : 'billing_blocked',
        canAnalyze: available, modelCompatibility, eligibilityEvidence: eligibility.evidence };
}
//# sourceMappingURL=costumeAvailability.js.map