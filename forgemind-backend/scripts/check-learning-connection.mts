import { pool } from '../src/db.ts';
import { config } from '../src/config.ts';

export function redactError(error: unknown) {
  const record = error as { code?: string; message?: string };
  let message = String(record?.message ?? 'Unknown error');
  for (const secret of [process.env.DB_PASSWORD, process.env.DB_URL, process.env.DATABASE_URL, process.env.FORGEMIND_VLM_API_KEY]) {
    if (secret) message = message.split(secret).join('[REDACTED]');
  }
  message = message.replace(/postgres(?:ql)?:\/\/[^\s]+/gi, '[REDACTED CONNECTION STRING]');
  return { code: record?.code ?? 'UNKNOWN', message };
}
try {
  if (config.db.user !== 'forgemind_app') throw new Error('Configured DB_USER is not forgemind_app; no connection attempted.');
  const result = await pool.query({ text: 'SELECT 1 AS ok, current_user AS role', query_timeout: 5000 });
  if (result.rows[0]?.ok !== 1 || result.rows[0]?.role !== 'forgemind_app') throw new Error('Unexpected connection identity or SELECT 1 result');
  console.log('EXECUTED-AND-VERIFIED: fresh environment; SELECT 1 succeeded as forgemind_app.');
} catch (error) {
  console.error(JSON.stringify({ status: 'EXECUTED-BUT-FAILED', ...redactError(error) }));
  process.exitCode = 1;
} finally { await pool.end(); }
