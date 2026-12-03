const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const net = require('node:net');
const { once } = require('node:events');

test('core test guard refuses external fetch and TCP before opening a connection', () => {
  assert.throws(() => fetch('https://example.invalid/'), /blocked network access/);
  assert.throws(() => net.connect({ host: 'example.invalid', port: 443 }), /blocked network access/);
});
test('core test guard refuses standard database ports on loopback', () => {
  assert.throws(() => net.connect({ host: 'localhost', port: 5432 }), /blocked network access/);
});
test('core test guard permits isolated HTTP fixtures and refuses redirect escapes', async () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/redirect') { res.writeHead(302, { Location: 'https://example.invalid/' }); res.end(); }
    else res.end('TEST ONLY');
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  try {
    const url = 'http://127.0.0.1:' + server.address().port;
    assert.equal(await (await fetch(url)).text(), 'TEST ONLY');
    await assert.rejects(fetch(url + '/redirect'));
  } finally { await new Promise(resolve => server.close(resolve)); }
});
