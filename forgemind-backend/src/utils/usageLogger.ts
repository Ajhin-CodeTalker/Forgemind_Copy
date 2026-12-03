/**
 * Minimal usage logging for thesis measurement.
 * Logs AI operation outcomes without content.
 */

import { promises as fs } from 'fs';
import path from 'path';

export interface UsageLogEntry {
  timestamp: string;
  stage: 'costume_analysis' | 'budget_planning' | 'task_planning';
  provider: 'gemini' | 'groq' | 'unknown';
  model: string | null;
  part?: string; // e.g., 'part_2', 'part_3' for purpose-based key selection
  status: number; // HTTP status code
  outcome: 'success' | 'rate_limited' | 'invalid_response' | 'error';
  latency_ms: number;
  retryAfter?: string | null;
}

const LOG_DIR = path.join(process.cwd(), 'logs');
const LOG_FILE = path.join(LOG_DIR, 'ai-usage.jsonl');

/**
 * Log an AI operation outcome for later analysis.
 * Does not throw - logs errors to console instead.
 */
export async function logAiUsage(entry: UsageLogEntry): Promise<void> {
  try {
    await fs.mkdir(LOG_DIR, { recursive: true });
    const line = JSON.stringify(entry) + '\n';
    await fs.appendFile(LOG_FILE, line, 'utf8');
  } catch (error) {
    console.error('[usage-logger] Failed to log usage:', error instanceof Error ? error.message : 'unknown error');
  }
}
