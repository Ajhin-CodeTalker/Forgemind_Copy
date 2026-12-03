// Exercise the real app service, with only platform/storage/network replaced.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const ts = require(require.resolve('typescript', { paths: [root, path.resolve(root, '../forgemind-mobile'), path.resolve(root, '../forgemind-backend')] }));
const config = JSON.parse(fs.readFileSync(path.join(root, 'src/config/extraction.json'), 'utf8'));
const source = fs.readFileSync(path.join(root, 'src/services/ReferenceExtractionService.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
async function requestUrl(override) {
  let url;
  const exports = {};
  class XHR {
    upload = {};
    open(method, target) { assert.equal(method, 'POST'); url = target; }
    send() { this.status = 200; this.responseText = '{}'; this.onload(); }
    abort() { this.onabort(); }
  }
  const dependencies = {
    '@react-native-async-storage/async-storage': {},
    'react-native': { Platform: { OS: 'web' } },
    '../utils/referenceReviews': { ReferenceReviewRepository: class {}, validateResult() {} },
    '../config/extraction.json': config,
  };
  const context = {
    exports, require(name) { assert.ok(name in dependencies, `Unexpected import: ${name}`); return dependencies[name]; },
    process: { env: { EXPO_PUBLIC_EXTRACTION_URL: override } },
    XMLHttpRequest: XHR, FormData, fetch: async () => ({ blob: async () => new Blob(['test'], { type: 'image/jpeg' }) }),
  };
  vm.runInNewContext(compiled, context);
  await exports.extractReference('data:image/jpeg;base64,dGVzdA==', new AbortController().signal, () => {});
  return url;
}
(async () => {
  assert.equal(config.port, 5055);
  assert.equal(await requestUrl(undefined), 'http://localhost:5055/api/extract-reference');
  assert.equal(await requestUrl('http://127.0.0.1:5055/'), 'http://127.0.0.1:5055/api/extract-reference');
  const launcher = fs.readFileSync(path.join(root, 'tools/start-extraction.ps1'), 'utf8');
  assert.ok(launcher.includes("'src/config/extraction.json'"));
  assert.ok(launcher.includes('EXTRACTION_PORT = [string]$config.port'));
  console.log('PASS: app default POST http://localhost:5055/api/extract-reference');
  console.log('PASS: explicit extraction URL is preserved');
  console.log('PASS: launcher and app share port 5055');
})().catch(() => { console.error('FAIL: extraction port regression; check app URL and shared config.'); process.exitCode = 1; });
