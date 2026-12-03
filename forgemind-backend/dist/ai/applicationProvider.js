"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.applicationTransport = applicationTransport;
const geminiAdapter_1 = require("./geminiAdapter");
const providerConfig_1 = require("./providerConfig");
const dispatchPolicy_1 = require("./dispatchPolicy");
const groqCredentials_1 = require("./groqCredentials");
/** Check the selected provider only. Constructing a transport never sends data. */
function applicationTransport(env, injected) {
    try {
        const config = (0, providerConfig_1.providerConfig)(env, 'application');
        if (config.provider === 'groq') {
            if (!(0, groqCredentials_1.groqApiKey)(env)?.trim())
                return undefined;
            return injected ?? (0, dispatchPolicy_1.cloudTransport)(env);
        }
        if (env.FORGEMIND_VLM_ENABLED !== 'true' || !env.FORGEMIND_VLM_API_KEY?.trim())
            return undefined;
        return injected ?? (0, geminiAdapter_1.configuredGeminiTransport)(env);
    }
    catch {
        return undefined;
    }
}
//# sourceMappingURL=applicationProvider.js.map