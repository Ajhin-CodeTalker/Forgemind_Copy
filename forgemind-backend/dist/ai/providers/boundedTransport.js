"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_RESPONSE_BYTES = exports.MAX_REQUEST_BYTES = exports.ProviderFailure = void 0;
exports.boundedBody = boundedBody;
exports.boundedTransport = boundedTransport;
exports.deadline = deadline;
exports.abortableSleep = abortableSleep;
const dispatchPolicy_1 = require("../dispatchPolicy");
class ProviderFailure extends Error {
    code;
    constructor(code) {
        super(code);
        this.code = code;
    }
}
exports.ProviderFailure = ProviderFailure;
exports.MAX_REQUEST_BYTES = 2 * 1024 * 1024, exports.MAX_RESPONSE_BYTES = 512 * 1024;
function boundedBody(value) {
    const body = JSON.stringify(value);
    if (Buffer.byteLength(body) > exports.MAX_REQUEST_BYTES)
        throw new ProviderFailure('request_too_large');
    return body;
}
/** Read streams before parsing. JSON-only legacy test doubles remain supported. */
function boundedTransport(transport = (0, dispatchPolicy_1.cloudTransport)()) {
    return async (url, init) => {
        if (Buffer.byteLength(init.body) > exports.MAX_REQUEST_BYTES)
            throw new ProviderFailure('request_too_large');
        const response = await transport(url, init);
        return { status: response.status, headers: response.headers, body: response.body, json: async () => {
                const body = response.body;
                if (!body?.getReader) {
                    const value = await response.json();
                    if (Buffer.byteLength(JSON.stringify(value)) > exports.MAX_RESPONSE_BYTES)
                        throw new ProviderFailure('output_too_large');
                    return value;
                }
                const reader = body.getReader();
                let size = 0;
                const chunks = [];
                const abort = () => { void reader.cancel().catch(() => { }); };
                init.signal?.addEventListener('abort', abort, { once: true });
                try {
                    while (true) {
                        if (init.signal?.aborted)
                            throw new ProviderFailure('canceled');
                        const { done, value } = await reader.read();
                        if (done)
                            break;
                        size += value.byteLength;
                        if (size > exports.MAX_RESPONSE_BYTES)
                            throw new ProviderFailure('output_too_large');
                        chunks.push(Buffer.from(value));
                    }
                    if (init.signal?.aborted)
                        throw new ProviderFailure('canceled');
                    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
                }
                finally {
                    init.signal?.removeEventListener('abort', abort);
                    void reader.cancel().catch(() => { });
                    reader.releaseLock();
                }
            } };
    };
}
async function deadline(work, ms, parent) {
    const controller = new AbortController();
    let timer;
    let abort = () => { };
    const stopped = new Promise((_, reject) => {
        abort = () => { controller.abort(); reject(new ProviderFailure('canceled')); };
        if (parent?.aborted) {
            abort();
            return;
        }
        parent?.addEventListener('abort', abort, { once: true });
        timer = setTimeout(() => { controller.abort(); reject(new ProviderFailure('timeout')); }, ms);
    });
    try {
        return await Promise.race([stopped, Promise.resolve().then(() => { if (controller.signal.aborted)
                throw new ProviderFailure('canceled'); return work(controller.signal); })]);
    }
    finally {
        if (timer)
            clearTimeout(timer);
        parent?.removeEventListener('abort', abort);
        controller.abort();
    }
}
function abortableSleep(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal.aborted) {
            reject(new ProviderFailure('canceled'));
            return;
        }
        const abort = () => { clearTimeout(timer); reject(new ProviderFailure('canceled')); };
        const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, Math.min(ms, 2147483647));
        signal.addEventListener('abort', abort, { once: true });
    }).then(() => ms > 2147483647 ? abortableSleep(ms - 2147483647, signal) : undefined);
}
//# sourceMappingURL=boundedTransport.js.map