"use strict";
/**
 * Minimal usage logging for thesis measurement.
 * Logs AI operation outcomes without content.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logAiUsage = logAiUsage;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const LOG_DIR = path_1.default.join(process.cwd(), 'logs');
const LOG_FILE = path_1.default.join(LOG_DIR, 'ai-usage.jsonl');
/**
 * Log an AI operation outcome for later analysis.
 * Does not throw - logs errors to console instead.
 */
async function logAiUsage(entry) {
    try {
        await fs_1.promises.mkdir(LOG_DIR, { recursive: true });
        const line = JSON.stringify(entry) + '\n';
        await fs_1.promises.appendFile(LOG_FILE, line, 'utf8');
    }
    catch (error) {
        console.error('[usage-logger] Failed to log usage:', error instanceof Error ? error.message : 'unknown error');
    }
}
//# sourceMappingURL=usageLogger.js.map