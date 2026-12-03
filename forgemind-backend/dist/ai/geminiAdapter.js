"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROVIDER_CALL_WINDOW_MS = exports.GEMINI_MAX_CALLS = exports.GEMINI_CONFIG = void 0;
exports.refreshCallWindow = refreshCallWindow;
exports.isVlmEnabled = isVlmEnabled;
exports.configuredGeminiTransport = configuredGeminiTransport;
exports.generateContent = generateContent;
const geminiConfig_json_1 = __importDefault(require("./geminiConfig.json"));
const dispatchPolicy_1 = require("./dispatchPolicy");
/** Sole source of the model identifier. Placeholder only; awaiting user tests. */
const candidate = geminiConfig_json_1.default.candidates[geminiConfig_json_1.default.activeCandidate];
if (!candidate)
    throw new Error('Invalid Gemini candidate selection');
exports.GEMINI_CONFIG = Object.freeze(candidate);
exports.GEMINI_MAX_CALLS = 10;
exports.PROVIDER_CALL_WINDOW_MS = 60000;
/** Bound paid attempts per minute, without permanently disabling a running server. */
function refreshCallWindow(state, now = Date.now()) {
    if (state.windowStartedAt === undefined)
        state.windowStartedAt = now;
    else if (!state.busy && now - state.windowStartedAt >= exports.PROVIDER_CALL_WINDOW_MS) {
        state.calls = 0;
        state.windowStartedAt = now;
    }
}
// Shared by all production routers; isolated state may be supplied by offline tests.
const processCalls = { calls: 0, busy: false };
function isVlmEnabled(env = process.env) {
    return env.FORGEMIND_VLM_ENABLED === 'true' && Boolean(env.FORGEMIND_VLM_API_KEY?.trim());
}
/** Merely constructs the transport. No request occurs until it is invoked. */
function configuredGeminiTransport(env = process.env) {
    return isVlmEnabled(env) ? (0, dispatchPolicy_1.cloudTransport)(env) : undefined;
}
function retryDelay(value, retry, now) {
    const backoff = 2000 * 2 ** retry;
    if (!value?.trim())
        return backoff;
    const seconds = /^\d+(?:\.\d+)?$/.test(value.trim()) ? Number(value) : NaN;
    const requested = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(value) - now;
    return Number.isFinite(requested) ? Math.max(backoff, requested) : backoff;
}
/** Single generateContent boundary; exceptions and provider bodies never escape. */
async function generateContent(payload, options) {
    const state = options.callState ?? processCalls;
    refreshCallWindow(state, (options.now ?? Date.now)());
    const busy = (attempts) => ({
        ok: false, code: 'service_busy', message: 'Model service is busy. Please try again later.', attempts,
    });
    if (state.busy || state.calls >= exports.GEMINI_MAX_CALLS)
        return busy(0);
    state.busy = true;
    const sleep = options.sleep ?? (async (ms) => {
        // Chunk long Retry-After delays to avoid Node's timer overflow shortening them.
        while (ms > 0) {
            const chunk = Math.min(ms, 2_147_483_647);
            await new Promise(resolve => setTimeout(resolve, chunk));
            ms -= chunk;
        }
    });
    const failure = (attempts) => ({
        ok: false, code: 'provider_error', message: 'Model service request failed.', attempts,
    });
    let attempts = 0;
    try {
        const body = JSON.stringify(payload);
        for (let retry = 0; retry <= 2; retry++) {
            if (options.signal?.aborted)
                return failure(attempts);
            if (state.calls >= exports.GEMINI_MAX_CALLS)
                return busy(attempts);
            state.calls++;
            attempts++;
            const response = await options.transport(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(exports.GEMINI_CONFIG.model)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': options.apiKey }, body, signal: options.signal });
            if (response.status >= 200 && response.status < 300) {
                try {
                    return { ok: true, data: await response.json(), attempts };
                }
                catch {
                    return { ok: false, code: 'vlm_invalid_response', message: 'Model service returned an invalid clothing description.', attempts };
                }
            }
            // Never read or log error response bodies, even on the final attempt.
            try {
                await response.body?.cancel();
            }
            catch { /* discard only */ }
            // Log rate-limit headers for diagnosis
            if (response.status === 429) {
                const retryAfter = response.headers.get('Retry-After');
                const limitRemaining = response.headers.get('x-ratelimit-remaining');
                const limitReset = response.headers.get('x-ratelimit-reset');
                console.warn('[gemini-rate-limit]', JSON.stringify({
                    retry_after: retryAfter,
                    limit_remaining: limitRemaining,
                    limit_reset: limitReset,
                    attempt: retry + 1
                }));
            }
            if (response.status !== 429 && response.status !== 503)
                return failure(attempts);
            if (retry === 2)
                return {
                    ok: false, code: 'service_busy', message: 'Model service is busy. Please try again later.', attempts,
                };
            await sleep(retryDelay(response.headers.get('Retry-After'), retry, (options.now ?? Date.now)()));
        }
    }
    catch {
        return failure(attempts);
    }
    finally {
        state.busy = false;
    }
    return failure(attempts);
}
//# sourceMappingURL=geminiAdapter.js.map