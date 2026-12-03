"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProvider = createProvider;
const providerConfig_1 = require("./providerConfig");
const dispatchPolicy_1 = require("./dispatchPolicy");
const groqCredentials_1 = require("./groqCredentials");
const geminiProvider_1 = require("./providers/geminiProvider");
const groqProvider_1 = require("./providers/groqProvider");
const answerCache_1 = require("./answerCache");
/** No request fields enter this factory. Tests inject transport; enabled application calls use fetch. */
function createProvider(options = {}) {
    const env = options.env ?? process.env, config = (0, providerConfig_1.providerConfig)(env, options.purpose);
    if ((0, answerCache_1.isFixtureMode)(env)) {
        const providerName = config.provider === 'groq' ? 'Groq' : 'Gemini';
        return {
            async generateStructured(r) {
                const fixture = (0, answerCache_1.getFixtureAnswer)(r.core || 'budget');
                return { ok: true, value: fixture, meta: { provider: providerName, model: config.groqTextModel || 'mock', attempts: 0, elapsedMs: 0, total_tokens: null, estimated_cost: null, cost_status: 'unknown' } };
            }
        };
    }
    if (config.provider === 'groq') {
        // For offline tests, require explicit transport injection
        if (options.purpose === 'offline-test' && !options.transport)
            throw Error('offline_transport_required');
        // For application, use real fetch transport
        const transport = options.transport ?? (options.purpose === 'application' ? (0, dispatchPolicy_1.cloudTransport)(env) : undefined);
        if (!transport)
            throw Error('groq_transport_missing');
        // Select model based on whether image is present
        const model = options.image ? config.groqVisionModel : config.groqTextModel;
        if (options.image && (0, groqCredentials_1.groqVisionCompatibility)(model) !== 'documented')
            return {
                async generateStructured() { return { ok: false, code: 'unsupported_capability', meta: { provider: 'groq', model, attempts: 0, elapsedMs: 0, total_tokens: null, estimated_cost: null, cost_status: 'unknown' } }; },
            };
        return new groqProvider_1.GroqProvider({ apiKey: (0, groqCredentials_1.groqApiKey)(env), model, transport, callState: options.callState });
    }
    if (options.purpose === 'offline-test' && !options.transport)
        throw Error('offline_transport_required');
    return new geminiProvider_1.GeminiProvider({ apiKey: env.FORGEMIND_VLM_API_KEY, transport: options.transport ?? (0, dispatchPolicy_1.cloudTransport)(env), callState: options.callState, sleep: options.sleep });
}
//# sourceMappingURL=providerFactory.js.map