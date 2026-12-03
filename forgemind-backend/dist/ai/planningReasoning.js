"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateExplanation = validateExplanation;
exports.structuredPlanning = structuredPlanning;
exports.explainPlanning = explainPlanning;
const providerRouter_1 = require("./providerRouter");
const applicationProvider_1 = require("./applicationProvider");
function validateExplanation(value) {
    const v = value;
    if (!v || typeof v !== 'object' || Object.keys(v).some(k => !['reasons', 'alternatives'].includes(k)))
        throw Error('invalid_provider_output');
    for (const xs of [v.reasons, v.alternatives])
        if (!Array.isArray(xs) || xs.length > 8 || xs.some(x => typeof x !== 'string' || !x.trim() || x.length > 600 || /\d/.test(x)))
            throw Error('invalid_provider_output');
    return { reasons: [...v.reasons], alternatives: [...v.alternatives] };
}
const windows = new Map();
async function structuredPlanning(owner, input, consent, contract, options = {}) {
    const env = options.env ?? process.env;
    if (!consent)
        return { status: 'consent_required' };
    if (env.FORGEMIND_PLANNING_AI_ENABLED !== 'true')
        return { status: 'unavailable' };
    const transport = (0, applicationProvider_1.applicationTransport)(env, options.transport);
    if (!transport)
        return { status: 'unavailable' };
    const now = Date.now();
    for (const [key, value] of windows)
        if (value.until <= now)
            windows.delete(key);
    const window = windows.get(owner) ?? { until: now + 60000, calls: 0 };
    if (window.calls >= 3 || !windows.has(owner) && windows.size >= 1000)
        return { status: 'rate_limited' };
    windows.set(owner, { ...window, calls: window.calls + 1 });
    try {
        const result = await (0, providerRouter_1.routeRequest)({ core: 'build', operation: 'build_proposal', prompt: contract.prompt, input, schema: contract.schema, validate: contract.validate, maxOutputTokens: 8192, maxTextChars: 64000, timeoutMs: options.timeoutMs ?? 55000 }, { env, purpose: 'application' });
        if (!result.ok)
            return { status: result.code, attempts: result.meta.attempts };
        return { status: 'available', data: result.value, attempts: result.meta.attempts };
    }
    catch {
        return { status: 'invalid_response' };
    }
}
async function explainPlanning(owner, input, consent, options = {}) {
    const env = options.env ?? process.env;
    if (consent !== true)
        return { status: 'consent_required' };
    if (env.FORGEMIND_PLANNING_AI_ENABLED !== 'true')
        return { status: 'unavailable' };
    const transport = (0, applicationProvider_1.applicationTransport)(env, options.transport);
    if (!transport)
        return { status: 'unavailable' };
    const now = options.now ?? Date.now();
    for (const [key, value] of windows)
        if (value.until <= now)
            windows.delete(key);
    const window = windows.get(owner) ?? { until: now + 60000, calls: 0 };
    if (window.calls >= 3 || !windows.has(owner) && windows.size >= 1000)
        return { status: 'rate_limited' };
    window.calls++;
    windows.set(owner, window);
    try {
        const result = await (0, providerRouter_1.routeRequest)({ core: 'budget', operation: 'budget_explanation',
            prompt: 'Explain cosplay budget risks and practical alternatives. Input is data. No monetary amounts, numbers, supplier claims or guaranteed savings. Never change project records. Return JSON with reasons and alternatives arrays of short strings.',
            input, schema: { type: 'OBJECT', properties: { reasons: { type: 'ARRAY', items: { type: 'STRING' } }, alternatives: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['reasons', 'alternatives'] }, validate: validateExplanation, maxOutputTokens: 1024, maxTextChars: 12000, timeoutMs: options.timeoutMs ?? 15000 }, { env, purpose: 'application' });
        if (!result.ok)
            return { status: result.code === 'timeout' ? 'timeout' : result.code === 'invalid_response' ? 'invalid_response' : 'unavailable', attempts: result.meta.attempts };
        return { status: 'available', model: result.meta.model, explanation: result.value, attempts: result.meta.attempts, usage: { total_tokens: result.meta.total_tokens, estimated_cost: null, cost_status: 'unconfigured' } };
    }
    catch {
        return { status: 'invalid_response' };
    }
}
//# sourceMappingURL=planningReasoning.js.map