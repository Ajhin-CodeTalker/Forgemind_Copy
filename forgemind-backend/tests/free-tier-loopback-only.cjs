// For mocked HTTP route tests only. External traffic is denied at fetch and socket boundaries.
let denied = 0;
const forbid = () => { denied++; throw Error('external_network_forbidden'); };
const local = host => host === '127.0.0.1' || host === '::1' || host === '[::1]';
const originalFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  if (url.protocol !== 'http:' || !local(url.hostname)) return forbid();
  // Redirects cannot turn a loopback fixture into an external fetch.
  return originalFetch(input, { ...init, redirect: 'error' });
};
const net = require('node:net');
const originalConnect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const options = net._normalizeArgs(Array.isArray(args[0]) ? args[0] : args)[0];
  const pipe = typeof options.path === 'string' &&
    (options.path.startsWith('\\\\.\\pipe\\') || options.path.startsWith('\\\\?\\pipe\\'));
  if (!pipe && !local(options.host)) return forbid();
  return originalConnect.apply(this, args);
};
process.on('exit', () => {
  if (denied) { process.stderr.write(`Denied external network attempts: ${denied}\n`); process.exitCode = 1; }
});
