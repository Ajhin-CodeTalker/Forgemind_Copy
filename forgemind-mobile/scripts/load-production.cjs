// Test-only loader: transpile production TypeScript in memory, in one JS realm.
// No emitted files, React runtime, database, downloads or model calls.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const ts = require('typescript');
const cache = new Map();
function load(filename) {
  filename = path.resolve(filename);
  if (!fs.existsSync(filename) || fs.statSync(filename).isDirectory()) filename = fs.existsSync(filename + '.ts') ? filename + '.ts' : path.join(filename, 'index.ts');
  if (cache.has(filename)) return cache.get(filename);
  if (filename.endsWith('.json')) return JSON.parse(fs.readFileSync(filename, 'utf8'));
  const module = { exports: {} }; cache.set(filename, module.exports);
  const local = createRequire(filename);
  const requireSource = name => name.startsWith('.') ? load(path.resolve(path.dirname(filename), name)) : local(name);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
  } }).outputText;
  vm.runInThisContext(`(function(exports,module,require,__filename,__dirname){${code}\n})`, { filename })(module.exports, module, requireSource, filename, path.dirname(filename));
  cache.set(filename, module.exports); return module.exports;
}
module.exports = { load, mock: (filename, value) => cache.set(path.resolve(filename), value) };
