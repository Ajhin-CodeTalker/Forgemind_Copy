import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const out = 'docs/evidence/wig-app';
const lines = file => {
  const bytes = fs.readFileSync(file);
  return bytes.toString(bytes[0] === 255 && bytes[1] === 254 ? 'utf16le' : 'utf8').split(/\r?\n/).filter(line => line.includes('error TS')).map(line => line.replace(/\(\d+,\d+\)/, '(line,column)'));
};
const before = lines('docs/evidence/wire-garments/typecheck-finish-final.txt');
const after = lines(process.argv.find(arg => arg.startsWith('--typecheck='))?.slice('--typecheck='.length) ?? out + '/typecheck.txt');
fs.writeFileSync(out + '/typecheck-comparison.json', JSON.stringify({ baseline: before.length, current: after.length, added: after.filter(line => !before.includes(line)), removed: before.filter(line => !after.includes(line)) }, null, 2));
if (process.argv.includes('--compare-only')) process.exit(0);
// Same baseline assertions, separate output: prior evidence is preserved.
const runtime = fs.readFileSync('tools/test_wire_runtime.mts', 'utf8').replace('docs/evidence/wire-garments/runtime-regression.json', out + '/runtime-regression.json');
fs.writeFileSync('tools/wig-runtime-baseline.mts', runtime);
const results = [];
for (const [name, args] of [
  ['runtime', ['--import', 'tsx', 'tools/wig-runtime-baseline.mts']],
  ['planning', ['--test', 'scripts/test-planning-briefs.mjs']],
  ['pure-compile', ['node_modules/typescript/bin/tsc', '-p', 'src/utils/__tests__/tsconfig.pure.json']],
  ['pure', ['src/utils/__tests__/run-pure-logic-tests.mjs']],
]) {
  const result = spawnSync(process.execPath, args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  fs.writeFileSync(`${out}/${name}.txt`, (result.stdout ?? '') + (result.stderr ?? ''));
  results.push({ name, exitCode: result.status, error: result.error?.message });
  console.log(name, result.status);
}
fs.writeFileSync(out + '/regressions.json', JSON.stringify(results, null, 2));
