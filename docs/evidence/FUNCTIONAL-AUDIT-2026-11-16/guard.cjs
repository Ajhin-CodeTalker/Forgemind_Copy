// Test process only. Permit loopback fixture servers; reject external providers and DB ports.
const net = require('node:net');
const { syncBuiltinESMExports } = require('node:module');
function check(host, port) {
  if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host) || ['5432', '5433', '3306', '6379', '3000', '5000', '5055', '8081'].includes(String(port))) {
    throw new Error('Core tests blocked network access: only local HTTP fixtures are allowed.');
  }
}
const originalConnect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  // net.createConnection passes an already normalized [options, callback] array.
  const values = Array.isArray(args[0]) ? args[0] : args;
  const normalized = typeof values[0] === 'object' && values[0] !== null ? values[0] :
    typeof values[0] === 'string' && !/^\d+$/.test(values[0]) ? { path: values[0] } :
    { port: values[0], host: typeof values[1] === 'string' ? values[1] : 'localhost' };
  if (normalized.path) throw new Error('Core tests blocked a local socket connection.');
  check(normalized.host || 'localhost', normalized.port);
  return originalConnect.apply(this, args);
};
if (globalThis.fetch) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = function (input, ...args) {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
    check(url.hostname, url.port);
    // Prevent an allowed fixture from redirecting a test to an external endpoint.
    return originalFetch(input, { ...args[0], redirect: 'error' });
  };
}
syncBuiltinESMExports();
