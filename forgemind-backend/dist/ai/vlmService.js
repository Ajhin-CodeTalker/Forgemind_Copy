"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VLM_TIMEOUT_MS = exports.MAX_VLM_IMAGE_BYTES = void 0;
exports.describeClothing = describeClothing;
const imageProcessing_1 = require("../utils/imageProcessing");
const vlmAttributes_1 = require("../types/vlmAttributes");
const vlmMapper_1 = require("./vlmMapper");
const outfitResolver_1 = require("./outfitResolver");
const vlmProvider_1 = require("./vlmProvider");
const jpeg = require('jpeg-js');
const { PNG } = require('pngjs');
exports.MAX_VLM_IMAGE_BYTES = 1024 * 1024;
exports.VLM_TIMEOUT_MS = 10_000;
/** Backend function boundary. No hosted implementation or network transport exists. */
async function describeClothing(request, options = {}) {
    const fail = (status, attempts = 0) => ({ ok: false, status, attempts });
    const mode = options.mode ?? process.env.FORGEMIND_VLM_MODE ?? 'off';
    if (mode === 'off')
        return fail('disabled');
    if (mode !== 'stub' && mode !== 'hosted')
        return fail('invalid_mode');
    // Hosted gate always precedes any adapter invocation, including injected stubs.
    if (mode === 'hosted')
        return request?.consentToHostedProcessing === true ? fail('provider_not_configured') : fail('consent_required');
    let attempts = 0;
    let timer;
    const abort = new AbortController();
    try {
        if (!request || !Buffer.isBuffer(request.image) || !request.image.length || request.image.length > exports.MAX_VLM_IMAGE_BYTES)
            return fail('invalid_image');
        const image = Buffer.from(request.image);
        const mime = request.mimeType;
        const dimensions = mime === 'image/png' ? (0, imageProcessing_1.readPngDimensions)(image) : mime === 'image/jpeg' ? (0, imageProcessing_1.readJpegDimensions)(image) : null;
        if (!dimensions || dimensions.some(n => !Number.isInteger(n) || n <= 0) || dimensions[0] * dimensions[1] > 20_000_000)
            return fail('invalid_image');
        try {
            const decoded = mime === 'image/png' ? PNG.sync.read(image) : jpeg.decode(image, { maxResolutionInMP: 20, maxMemoryUsageInMB: 128 });
            if (decoded.width !== dimensions[0] || decoded.height !== dimensions[1])
                return fail('invalid_image');
        }
        catch {
            return fail('invalid_image');
        }
        const timeout = options.timeoutMs ?? exports.VLM_TIMEOUT_MS;
        if (!Number.isFinite(timeout) || timeout <= 0 || timeout > exports.VLM_TIMEOUT_MS)
            return fail('provider_error');
        const provider = options.stub ?? new vlmProvider_1.StubVlmProvider();
        const deadline = new Promise((_, reject) => {
            timer = setTimeout(() => { abort.abort(); reject(new Error('deadline')); }, timeout);
        });
        for (let attempt = 0; attempt < 2; attempt++) {
            attempts++;
            const raw = await Promise.race([provider.generate({ image: Buffer.from(image), mimeType: mime, prompt: vlmProvider_1.CLOTHING_ONLY_PROMPT, signal: abort.signal }), deadline]);
            const parsed = (0, vlmAttributes_1.parseVlmAttributes)(raw);
            if (parsed.ok) {
                const mapped = (0, vlmMapper_1.mapVlmAttributes)(parsed.attributes);
                return { ok: true, status: 'ok', attempts, mapped, resolved: (0, outfitResolver_1.resolveOutfit)(mapped.extracted, request.body ?? 'male') };
            }
            if (attempt === 1)
                return fail(parsed.code, attempts);
        }
        return fail('invalid_output', attempts);
    }
    catch {
        return fail(abort.signal.aborted ? 'timeout' : 'provider_error', attempts);
    }
    finally {
        if (timer)
            clearTimeout(timer);
        abort.abort();
    }
}
//# sourceMappingURL=vlmService.js.map