// Synthetic pixels only. Calls the existing HTTP route; never reads user images or DB data.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { PNG } = require('pngjs');
let server;
let base = 'http://127.0.0.1:3000';
if (process.argv.includes('--isolated')) {
  // Mount the production router only; no index.ts, DB imports or maintenance jobs.
  require('dotenv').config();
  require('ts-node/register');
  const express = require('express');
  const { createPhotoRouter } = require('../src/ai/photoRouter.ts');
  const { configuredGeminiTransport } = require('../src/ai/geminiAdapter.ts');
  const transport = configuredGeminiTransport();
  const app = express();
  app.use('/api/outfit', createPhotoRouter({
    ...(transport ? { transport: async (url, init) => {
      const response = await transport(url, { ...init, signal: AbortSignal.timeout(30000) });
      console.log(`EXECUTED-VERIFIED: provider HTTP status ${response.status}.`);
      return response;
    } } : {}),
  }));
  server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  base = `http://127.0.0.1:${server.address().port}`;
}
const image = new PNG({ width: 256, height: 256 });
for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
  let rgb = [255, 255, 255];
  // Deliberately simple, fictional block figure: blue shirt, black pants, red hair.
  if (x >= 100 && x < 156 && y >= 25 && y < 55) rgb = [200, 30, 30];
  if (x >= 106 && x < 150 && y >= 55 && y < 80) rgb = [240, 200, 150];
  if (x >= 75 && x < 181 && y >= 80 && y < 145) rgb = [30, 80, 220];
  if (((x >= 95 && x < 123) || (x >= 133 && x < 161)) && y >= 145 && y < 230) rgb = [25, 25, 25];
  const i = (y * 256 + x) * 4;
  image.data.set([...rgb, 255], i);
}
const form = new FormData();
form.set('image', new Blob([PNG.sync.write(image)], { type: 'image/png' }), 'synthetic-block-figure.png');
form.set('characterArtOnly', 'true');
form.set('consent', 'true');
form.set('body', 'Male');
try {
  const response = await fetch(`${base}/api/outfit/fromphoto`, {
    method: 'POST', body: form, signal: AbortSignal.timeout(90000),
  });
  const data = await response.json();
  console.log(`EXECUTED-VERIFIED: synthetic HTTP photo request returned ${response.status}.`);
  const codes = ['vlm_not_configured', 'service_busy', 'vlm_invalid_response', 'internal_error'];
  if (response.ok && data.schema_version === 1 && data.slots) {
    console.log('EXECUTED-VERIFIED: real hosted photo answer passed the backend resolver.');
    console.log(JSON.stringify({ schema_version: data.schema_version, body: data.body, slots: data.slots }));
  } else {
    console.log(`EXECUTED-VERIFIED: error code ${codes.includes(data.error?.code) ? data.error.code : 'other'}.`);
    console.log('UNVERIFIED: successful hosted photo answer.');
    process.exitCode = 1;
  }
} catch {
  console.error('UNVERIFIED: hosted photo answer; HTTP request failed or timed out.');
  process.exitCode = 1;
} finally {
  if (server) await new Promise(resolve => server.close(resolve));
}
