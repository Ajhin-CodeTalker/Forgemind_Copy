"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.groqCredentialSource = groqCredentialSource;
exports.groqApiKey = groqApiKey;
exports.groqVisionCompatibility = groqVisionCompatibility;
/** Compatibility only. Existing credentials retain precedence; nothing is copied or logged. */
function groqCredentialSource(env = process.env) {
    if (env.GROQ_API_KEY?.trim())
        return 'GROQ_API_KEY';
    if (env.FORGEMIND_GROQ_UPDATED_API_KEY?.trim())
        return 'FORGEMIND_GROQ_UPDATED_API_KEY';
    return null;
}
function groqApiKey(env = process.env) {
    const source = groqCredentialSource(env);
    return source ? env[source] : undefined;
}
/** Historical project vision evidence, not a claim of current account entitlement. */
function groqVisionCompatibility(model) {
    if (model === 'qwen/qwen3.8-27b')
        return 'documented';
    if (model.startsWith('openai/gpt-oss-'))
        return 'unsupported';
    return 'unverified';
}
//# sourceMappingURL=groqCredentials.js.map