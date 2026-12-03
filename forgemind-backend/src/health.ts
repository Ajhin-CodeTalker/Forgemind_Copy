import type { Request, Response } from 'express';
import { classifyDbError } from './db/errors';
import { isVlmEnabled } from './ai/geminiAdapter';
import { providerConfig } from './ai/providerConfig';
import { costumeAvailability } from './ai/costumeAvailability';
import { assistantAvailability } from './planning/assistant';

/** Presence only. This does not verify the key, model, billing or service readiness. */
export function isVlmKeyConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.FORGEMIND_VLM_API_KEY?.trim());
}
export function createHealthHandler(options: {
  dbPasswordInvalid: () => boolean;
  checkDatabase: () => Promise<unknown>;
  keyConfigured?: () => boolean;
  vlmEnabled?: () => boolean;
  logDatabaseFailure?: (reason: string) => void;
  env?: NodeJS.ProcessEnv;
}) {
  return async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const aiAssistant = assistantAvailability(options.env ?? process.env);
    const aiCostumeAnalysis = costumeAvailability(options.env ?? process.env);
    const vlmKeyConfigured = (options.keyConfigured ?? isVlmKeyConfigured)();
    const vlmEnabled = (options.vlmEnabled ?? isVlmEnabled)();
    let aiProvider: 'gemini' | 'groq' | 'unknown' = 'unknown';
    try {
      const config = providerConfig(options.env ?? process.env, 'application');
      aiProvider = config.provider;
    } catch {
      // Provider config error, leave as unknown
    }
    if (options.dbPasswordInvalid()) {
      return res.status(503).json({ status: 'error', db: 'unavailable', vlmKeyConfigured, vlmEnabled, aiProvider, photoProvider:'gemini', aiCostumeAnalysis, aiAssistant });
    }
    try {
      await options.checkDatabase();
      return res.json({ status: 'ok', db: 'ok', vlmKeyConfigured, vlmEnabled, aiProvider, photoProvider:'gemini', aiCostumeAnalysis, aiAssistant });
    } catch (err) {
      const classification = classifyDbError(err);
      options.logDatabaseFailure?.(classification.logReason);
      return res.status(503).json({ status: 'error', db: 'unavailable', vlmKeyConfigured, vlmEnabled, aiProvider, photoProvider:'gemini', aiCostumeAnalysis, aiAssistant });
    }
  };
}
