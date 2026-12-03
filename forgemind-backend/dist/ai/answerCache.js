"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateHash = generateHash;
exports.getCacheKey = getCacheKey;
exports.getCachedAnswer = getCachedAnswer;
exports.setCachedAnswer = setCachedAnswer;
exports.isFixtureMode = isFixtureMode;
exports.getFixtureAnswer = getFixtureAnswer;
const node_crypto_1 = __importDefault(require("node:crypto"));
// In-memory cache for the current process lifetime
const cache = new Map();
function generateHash(input) {
    return node_crypto_1.default.createHash('sha256').update(input).digest('hex');
}
function getCacheKey(core, prompt, imageHash) {
    const parts = [core, prompt, imageHash || 'no-image'].filter(Boolean);
    return generateHash(parts.join(':'));
}
function getCachedAnswer(key) {
    const entry = cache.get(key);
    if (!entry)
        return null;
    return entry.answer;
}
function setCachedAnswer(key, answer) {
    cache.set(key, {
        hash: key,
        answer,
        timestamp: Date.now(),
    });
}
/**
 * Fixture mode: returns pre-defined mock answers for development without network calls.
 * Enabled by setting FORGEMIND_AI_MODE=fixture in environment.
 */
function isFixtureMode(env = process.env) {
    return env.FORGEMIND_AI_MODE === 'fixture';
}
function getFixtureAnswer(core) {
    // Return a standardized mock fixture for each core
    switch (core) {
        case 'budget':
            return { total_estimate: 100, breakdown: [{ item: 'fabric', cost: 100 }] };
        case 'character':
            return { name: 'Test Character', traits: ['brave'] };
        case 'attire':
            return { components: [{ name: 'Test Top', category: 'shirt' }] };
        case 'build':
            return { steps: [{ order: 1, action: 'sew' }] };
        default:
            return { status: 'mock' };
    }
}
//# sourceMappingURL=answerCache.js.map