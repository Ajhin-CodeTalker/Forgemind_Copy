"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.routeRequest = routeRequest;
const providerConfig_1 = require("./providerConfig");
const providerFactory_1 = require("./providerFactory");
/**
 * Enhanced provider router with multi-key fallback.
 * Attempts primary provider, then falls back to alternatives using different API keys.
 */
async function routeRequest(r, options = {}) {
    const env = options.env || process.env;
    const config = (0, providerConfig_1.providerConfig)(env, options.purpose);
    const primaryProvider = config.provider;
    if (options.consentProvider && options.consentProvider !== primaryProvider) {
        throw Error('provider_consent_changed');
    }
    const fallbackProvider = primaryProvider === 'gemini' ? 'groq' : 'gemini';
    const retryableErrors = ['provider_unavailable', 'rate_limited', 'timeout', 'model_unavailable', 'invalid_response'];
    // 1. Try Primary Provider with primary key
    console.log(`[provider-router] Attempting primary provider: ${primaryProvider}`);
    let result = await (0, providerFactory_1.createProvider)({ env, purpose: options.purpose, image: !!r.image }).generateStructured(r);
    // If primary succeeds, return immediately
    if (result.ok) {
        console.log(`[provider-router] Primary provider succeeded: ${primaryProvider}`);
        return result;
    }
    console.warn(`[provider-router] Primary provider failed: ${primaryProvider}, code: ${result.code}`);
    // 2. Try alternative Gemini keys if primary was Gemini and failed with retryable error
    if (primaryProvider === 'gemini' && !options.consentProvider && retryableErrors.includes(result.code)) {
        const alternativeGeminiKeys = [
            env.GEMINI_API_KEY_2,
            env.FORGEMIND_VLM_API_KEY, // This is already primary, but list for completeness
        ].filter(key => key && key.trim() && key !== env.FORGEMIND_VLM_API_KEY);
        for (let i = 0; i < alternativeGeminiKeys.length; i++) {
            const altKey = alternativeGeminiKeys[i];
            console.log(`[provider-router] Trying alternative Gemini key ${i + 1}`);
            const altEnv = { ...env, FORGEMIND_VLM_API_KEY: altKey };
            try {
                const altResult = await (0, providerFactory_1.createProvider)({ env: altEnv, purpose: options.purpose, image: !!r.image }).generateStructured(r);
                if (altResult.ok) {
                    console.log(`[provider-router] Alternative Gemini key ${i + 1} succeeded`);
                    return altResult;
                }
                console.warn(`[provider-router] Alternative Gemini key ${i + 1} failed: ${altResult.code}`);
            }
            catch (error) {
                console.error(`[provider-router] Alternative Gemini key ${i + 1} threw error:`, error);
            }
        }
    }
    // 3. Try alternative Groq keys if primary was Groq and failed with retryable error
    if (primaryProvider === 'groq' && !options.consentProvider && retryableErrors.includes(result.code)) {
        const alternativeGroqKeys = [
            env.FORGEMIND_GROQ_PART_2_API_KEY,
            env.FORGEMIND_GROQ_PART_3_API_KEY,
        ].filter(key => key && key.trim() && key !== env.GROQ_API_KEY);
        for (let i = 0; i < alternativeGroqKeys.length; i++) {
            const altKey = alternativeGroqKeys[i];
            console.log(`[provider-router] Trying alternative Groq key ${i + 1}`);
            const altEnv = { ...env, GROQ_API_KEY: altKey };
            try {
                const altResult = await (0, providerFactory_1.createProvider)({ env: altEnv, purpose: options.purpose, image: !!r.image }).generateStructured(r);
                if (altResult.ok) {
                    console.log(`[provider-router] Alternative Groq key ${i + 1} succeeded`);
                    return altResult;
                }
                console.warn(`[provider-router] Alternative Groq key ${i + 1} failed: ${altResult.code}`);
            }
            catch (error) {
                console.error(`[provider-router] Alternative Groq key ${i + 1} threw error:`, error);
            }
        }
    }
    // 4. Cross-provider fallback REMOVED per task requirements
    // Provider consent boundaries must be preserved. Switching Gemini <-> Groq requires explicit user consent.
    // Same-provider key rotation by purpose is allowed above.
    // 5. All same-provider attempts failed, return original error
    console.error(`[provider-router] All same-provider attempts exhausted, returning original error: ${result.code}`);
    return result;
}
//# sourceMappingURL=providerRouter.js.map