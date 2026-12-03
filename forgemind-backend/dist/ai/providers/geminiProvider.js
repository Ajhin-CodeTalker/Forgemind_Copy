"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiProvider = void 0;
const geminiAdapter_1 = require("../geminiAdapter");
const schema_1 = require("./schema");
const boundedTransport_1 = require("./boundedTransport");
const answerCache_1 = require("../answerCache");
class GeminiProvider {
    options;
    constructor(options) {
        this.options = options;
    }
    async generateStructured(r, signal) {
        const start = Date.now();
        const meta = { provider: 'gemini', model: geminiAdapter_1.GEMINI_CONFIG.model, attempts: 0, elapsedMs: 0, total_tokens: null, estimated_cost: null, cost_status: 'unknown' };
        const fail = (code) => ({ ok: false, code, meta: { ...meta, elapsedMs: Date.now() - start } });
        if (signal?.aborted)
            return fail('canceled');
        // Cache lookup
        const imageHash = r.image ? (0, answerCache_1.generateHash)(Buffer.from(r.image.base64, 'base64')) : undefined;
        const cacheKey = (0, answerCache_1.getCacheKey)(r.core || 'unknown', r.prompt + JSON.stringify(r.input), imageHash);
        const cached = (0, answerCache_1.getCachedAnswer)(cacheKey);
        if (cached) {
            return { ok: true, value: cached, meta: { ...meta, elapsedMs: Date.now() - start, total_tokens: 0, cost_status: 'unknown' } };
        }
        if (!this.options.apiKey?.trim())
            return fail('not_configured');
        if (!Number.isInteger(r.maxOutputTokens) || r.maxOutputTokens < 1 || r.maxOutputTokens > 16384)
            return fail('invalid_response');
        try {
            const payload = { systemInstruction: { parts: [{ text: r.prompt }] }, contents: [{ role: 'user', parts: [{ text: JSON.stringify(r.input) }, ...(r.image ? [{ inline_data: { mime_type: r.image.mime, data: r.image.base64 } }] : [])] }], generationConfig: { responseMimeType: 'application/json', responseSchema: (0, schema_1.geminiSchema)(r.schema), maxOutputTokens: r.maxOutputTokens } };
            (0, boundedTransport_1.boundedBody)(payload);
            return await (0, boundedTransport_1.deadline)(async (abort) => {
                let transportError;
                let lastStatus = 0;
                const transport = (0, boundedTransport_1.boundedTransport)(this.options.transport);
                const result = await (0, geminiAdapter_1.generateContent)(payload, { apiKey: this.options.apiKey, signal: abort, callState: this.options.callState,
                    transport: async (url, init) => {
                        meta.attempts++;
                        try {
                            const response = await transport(url, init);
                            lastStatus = response.status;
                            return { ...response, json: async () => { try {
                                    return await response.json();
                                }
                                catch (e) {
                                    transportError = e;
                                    throw e;
                                } } };
                        }
                        catch (e) {
                            transportError = e;
                            throw e;
                        }
                    }, sleep: this.options.sleep ?? (ms => (0, boundedTransport_1.abortableSleep)(ms, abort)) });
                meta.attempts = result.attempts;
                if (transportError instanceof boundedTransport_1.ProviderFailure)
                    throw transportError;
                if (abort.aborted)
                    throw new boundedTransport_1.ProviderFailure('canceled');
                if (!result.ok)
                    return fail(lastStatus === 401 || lastStatus === 403 ? 'authentication_failed' : lastStatus === 404 ? 'model_unavailable' : lastStatus === 503 ? 'provider_unavailable' : result.code === 'service_busy' ? 'rate_limited' : result.code === 'vlm_invalid_response' ? 'invalid_response' : 'provider_unavailable');
                const data = result.data, c = data?.candidates?.[0];
                if (data?.promptFeedback?.blockReason || c?.safetyRatings?.some((v) => v.blocked))
                    return fail('refused');
                if (!c || data.candidates.length !== 1 || c.finishReason !== 'STOP')
                    return fail('invalid_response');
                if (c.content?.parts?.some((p) => !p.thought && Object.keys(p).some(k => !['text', 'thought'].includes(k))))
                    return fail('invalid_response');
                const raw = c.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? '').join('') ?? '';
                if (raw.length > (r.maxTextChars ?? 64000))
                    return fail('output_too_large');
                const value = JSON.parse(raw);
                if (r.schema.properties)
                    (0, schema_1.validateSchema)(value, r.schema);
                const accepted = r.validate(value);
                const tokens = data.usageMetadata?.totalTokenCount;
                meta.total_tokens = Number.isSafeInteger(tokens) && tokens >= 0 ? tokens : null;
                (0, answerCache_1.setCachedAnswer)(cacheKey, accepted);
                return { ok: true, value: accepted, meta: { ...meta, elapsedMs: Date.now() - start } };
            }, Math.min(r.timeoutMs ?? 20000, 60000), signal);
        }
        catch (e) {
            return fail(e instanceof boundedTransport_1.ProviderFailure ? e.code : 'invalid_response');
        }
    }
}
exports.GeminiProvider = GeminiProvider;
//# sourceMappingURL=geminiProvider.js.map