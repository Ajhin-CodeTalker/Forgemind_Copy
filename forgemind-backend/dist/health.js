"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isVlmKeyConfigured = isVlmKeyConfigured;
exports.createHealthHandler = createHealthHandler;
const errors_1 = require("./db/errors");
const geminiAdapter_1 = require("./ai/geminiAdapter");
const providerConfig_1 = require("./ai/providerConfig");
const costumeAvailability_1 = require("./ai/costumeAvailability");
const assistant_1 = require("./planning/assistant");
/** Presence only. This does not verify the key, model, billing or service readiness. */
function isVlmKeyConfigured(env = process.env) {
    return Boolean(env.FORGEMIND_VLM_API_KEY?.trim());
}
function createHealthHandler(options) {
    return async (_req, res) => {
        res.setHeader('Cache-Control', 'no-store');
        const aiAssistant = (0, assistant_1.assistantAvailability)(options.env ?? process.env);
        const aiCostumeAnalysis = (0, costumeAvailability_1.costumeAvailability)(options.env ?? process.env);
        const vlmKeyConfigured = (options.keyConfigured ?? isVlmKeyConfigured)();
        const vlmEnabled = (options.vlmEnabled ?? geminiAdapter_1.isVlmEnabled)();
        let aiProvider = 'unknown';
        try {
            const config = (0, providerConfig_1.providerConfig)(options.env ?? process.env, 'application');
            aiProvider = config.provider;
        }
        catch {
            // Provider config error, leave as unknown
        }
        if (options.dbPasswordInvalid()) {
            return res.status(503).json({ status: 'error', db: 'unavailable', vlmKeyConfigured, vlmEnabled, aiProvider, photoProvider: 'gemini', aiCostumeAnalysis, aiAssistant });
        }
        try {
            await options.checkDatabase();
            return res.json({ status: 'ok', db: 'ok', vlmKeyConfigured, vlmEnabled, aiProvider, photoProvider: 'gemini', aiCostumeAnalysis, aiAssistant });
        }
        catch (err) {
            const classification = (0, errors_1.classifyDbError)(err);
            options.logDatabaseFailure?.(classification.logReason);
            return res.status(503).json({ status: 'error', db: 'unavailable', vlmKeyConfigured, vlmEnabled, aiProvider, photoProvider: 'gemini', aiCostumeAnalysis, aiAssistant });
        }
    };
}
//# sourceMappingURL=health.js.map