"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dispatchPolicy = dispatchPolicy;
exports.assertDispatchAllowed = assertDispatchAllowed;
exports.cloudTransport = cloudTransport;
const providerEligibility_1 = require("./providerEligibility");
const groqCredentials_1 = require("./groqCredentials");
function dispatchPolicy(env = process.env) {
    return {
        allowPaid: env.AI_ALLOW_PAID_PROVIDERS === 'true',
        allowPaidFallback: env.AI_ALLOW_PAID_FALLBACK === 'true',
        requireApproval: env.AI_PAID_REQUESTS_REQUIRE_APPROVAL !== 'false',
    };
}
/** Server-owned classification only; keys, model names and request fields prove no billing tier.
 * Only the owner-confirmed free Groq development allowance can dispatch.
 * Unknown remains blocked even if paid flags are enabled. No approval API is added here.
 */
function assertDispatchAllowed(billing, env = process.env, fallback = false) {
    if (billing === 'free')
        return;
    // Development is free-tier-only. Legacy paid flags cannot authorize paid usage.
    // Preserve flag parsing for compatibility, but never use it to grant dispatch.
    void env;
    void fallback;
    throw new Error('ai_dispatch_blocked');
}
/** Sole live cloud transport. Recheck at dispatch, including retries. Injected mocks bypass no live guard. */
function cloudTransport(env = process.env) {
    return async (url, init) => {
        const eligibility = (0, providerEligibility_1.dispatchEligibility)(url, init.body, env);
        assertDispatchAllowed(eligibility.billing, env);
        if (!eligibility.eligible || !eligibility.liveDispatchEnabled)
            throw new Error('ai_dispatch_blocked');
        if ((init.headers.Authorization ?? init.headers.authorization) !== `Bearer ${(0, groqCredentials_1.groqApiKey)(env)}`)
            throw new Error('ai_dispatch_blocked');
        return fetch(url, { ...init, redirect: 'error' });
    };
}
//# sourceMappingURL=dispatchPolicy.js.map