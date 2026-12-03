// Preload for provider-only regression suites; any attempted network access fails the run.
let attempts = 0;
const deny = () => { attempts++; throw Error('offline_test_network_forbidden'); };
globalThis.fetch = deny;
require('node:http').request = deny;
require('node:http').get = deny;
require('node:https').request = deny;
require('node:https').get = deny;
const net = require('node:net');
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const options = net._normalizeArgs(Array.isArray(args[0]) ? args[0] : args)[0];
  // tsx uses a local named pipe for its loader. This is IPC, not a provider request.
  if (typeof options.path === 'string' &&
      (options.path.startsWith('\\\\.\\pipe\\') || options.path.startsWith('\\\\?\\pipe\\'))) {
    return connect.apply(this, args);
  }
  return deny();
};
process.on('exit', () => {
  if (attempts) { process.stderr.write(`Unexpected network attempts: ${attempts}\n`); process.exitCode = 1; }
});
