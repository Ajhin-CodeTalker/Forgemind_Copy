"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.providerConfig = providerConfig;
function providerConfig(env = process.env, purpose = 'application') {
    const provider = env.FORGEMIND_AI_PROVIDER ?? 'gemini';
    if (!['gemini', 'groq'].includes(provider))
        throw Error('invalid_provider_configuration');
    // Block Groq in production regardless of flags
    if (provider === 'groq' && env.NODE_ENV === 'production')
        throw Error('groq_disabled_in_production');
    // For application purpose, require explicit enable flag (offline-test requires transport injection)
    if (provider === 'groq' && purpose === 'application' && env.FORGEMIND_GROQ_ENABLED !== 'true')
        throw Error('groq_disabled');
    if (provider === 'groq' && purpose === 'offline-test' && env.FORGEMIND_GROQ_ENABLED !== 'true')
        throw Error('groq_disabled');
    // Model selection: text vs vision
    const groqTextModel = env.FORGEMIND_GROQ_TEXT_MODEL ?? 'openai/gpt-oss-120b';
    const groqVisionModel = env.FORGEMIND_GROQ_VISION_MODEL ?? 'qwen/qwen3.8-27b';
    return { provider: provider, groqTextModel, groqVisionModel };
}
//# sourceMappingURL=providerConfig.js.map