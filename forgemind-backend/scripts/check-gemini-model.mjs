// Manual text-only preflight. Do not run until separately authorized by the user.
// Uses the same single adapter and configuration as the application.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('dotenv').config();
require('ts-node/register');
const { generateContent, GEMINI_CONFIG } = require('../src/ai/geminiAdapter.ts');

const key = process.env.FORGEMIND_VLM_API_KEY;
if (!key?.trim()) {
  console.error('UNVERIFIED: hosted answer blocked. Set FORGEMIND_VLM_API_KEY in the ignored backend .env; never paste it in chat.');
  process.exitCode = 1;
} else {
  const result = await generateContent({
    contents: [{ role: 'user', parts: [{ text: 'Reply with the single word OK.' }] }],
    generationConfig: { maxOutputTokens: 64 },
  }, {
    apiKey: key,
    transport: (url, init) => fetch(url, {
      ...init, redirect: 'error', signal: AbortSignal.timeout(15000),
    }),
  });
  console.log(`Configured model: ${GEMINI_CONFIG.model} (${GEMINI_CONFIG.status})`);
  console.log(`Attempts: ${result.attempts}`);
  const text = result.ok && result.data?.candidates?.some(candidate =>
    candidate.content?.parts?.some(part => typeof part.text === 'string' && part.text.trim()));
  if (text) {
    console.log('EXECUTED-VERIFIED: hosted text answer received through the backend adapter.');
    // Only print the expected synthetic answer, never arbitrary provider text.
    const exactOK = result.data.candidates.some(candidate => candidate.content?.parts?.some(part => part.text?.trim() === 'OK'));
    console.log(exactOK ? 'EXECUTED-VERIFIED: synthetic answer = OK' : 'EXECUTED-VERIFIED: nonempty answer received; content withheld.');
    console.log('UNVERIFIED: image support and the full app flow.');
  } else {
    console.error(result.ok ? 'FAIL: no text candidate returned.' : `${result.code}: ${result.message}`);
    process.exitCode = 1;
  }
}
