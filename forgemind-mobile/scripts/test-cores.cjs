const { spawnSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const guard = path.join(__dirname, 'core-test-network-guard.cjs');
const groups = [
  { name: 'Connected project flow, character matching, planning, budget and recovery', cwd: root, args: [
    '--test', 'scripts/test-core-network-guard.cjs', 'scripts/test-project-workflow.mjs', 'scripts/test-four-core-planning.mjs',
    'scripts/test-budget-guidance.mjs', 'scripts/test-component-planning.mjs',
    'scripts/test-c1a-reference.mjs', 'scripts/test-reference-reviews.mjs',
  ] },
  { name: 'Backend budget reasoning, attire contracts, consent and build proposals (stubbed providers)', cwd: path.join(root, '..', 'forgemind-backend'), args: [
    '--require', 'ts-node/register/transpile-only', '--test',
    'tests/task06-core1.test.ts', 'tests/task07-costume.test.ts', 'tests/task06-build-provider.test.ts',
  ] },
];
let failed = false;
const results = [];
for (const group of groups) {
  console.log('\n' + group.name);
  const result = spawnSync(process.execPath, ['--require', guard, ...group.args], { cwd: group.cwd, encoding: 'utf8', timeout: 90000, maxBuffer: 4 * 1024 * 1024, env: { ...process.env, NODE_ENV: 'test' } });
  process.stdout.write(result.stdout || '');
  process.stderr.write(result.stderr || '');
  if (result.error) console.error(result.error.message);
  const pass = result.status === 0;
  failed ||= !pass;
  results.push({ name: group.name, pass, exit_code: result.status, stdout: result.stdout, stderr: result.stderr, error: result.error?.message });
}
const evidence = path.join(root, 'docs/evidence/core-flow-2026-11-15');
fs.mkdirSync(evidence, { recursive: true });
fs.writeFileSync(path.join(evidence, 'local-tests.json'), JSON.stringify({ at: new Date().toISOString(), network: 'loopback HTTP only; external traffic and standard database ports blocked', results }, null, 2));
console.log(failed ? '\nCore checks failed. See the errors above.' : '\nCore checks passed. No live AI requests or database writes.');
process.exitCode = failed ? 1 : 0;
