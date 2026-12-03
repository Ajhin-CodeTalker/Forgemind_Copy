import assert from 'node:assert/strict';
import fs from 'node:fs';

const base = process.env.CORS_TEST_API ?? 'http://localhost:3000';
const rows = [];
for (const origin of ['http://localhost:8081', 'http://localhost:8097', 'http://127.0.0.1:8097']) {
  const health = await fetch(base + '/health', { headers: { Origin: origin } });
  const preflight = await fetch(base + '/auth/login', {
    method: 'OPTIONS',
    headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' },
  });
  rows.push({ origin, health: { status: health.status, allowOrigin: health.headers.get('access-control-allow-origin') }, loginPreflight: { status: preflight.status, allowOrigin: preflight.headers.get('access-control-allow-origin'), credentials: preflight.headers.get('access-control-allow-credentials'), methods: preflight.headers.get('access-control-allow-methods'), headers: preflight.headers.get('access-control-allow-headers') } });
}
for (const origin of ['https://untrusted.example', 'http://localhost:9999']) {
  const response = await fetch(base + '/auth/login', { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' } });
  rows.push({ origin, blocked: response.headers.get('access-control-allow-origin') === null });
}
const out = process.env.CORS_TEST_OUTPUT ?? 'docs/evidence/preview-cors/after.json';
fs.mkdirSync(out.slice(0, out.lastIndexOf('/')), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ base, rows }, null, 2) + '\n');
for (const row of rows) {
  if ('blocked' in row) { assert.equal(row.blocked, true, row.origin); continue; }
  assert.equal(row.health.status, 200, row.origin);
  assert.equal(row.health.allowOrigin, row.origin, row.origin);
  assert.equal(row.loginPreflight.status, 204, row.origin);
  assert.equal(row.loginPreflight.allowOrigin, row.origin, row.origin);
  assert.equal(row.loginPreflight.credentials, 'true', row.origin);
  assert.ok(row.loginPreflight.methods.includes('POST'), row.origin);
  assert.ok(row.loginPreflight.headers.toLowerCase().includes('content-type'), row.origin);
}
console.log('CORS: three preview origins pass health/login preflight; two untrusted origins blocked.');
