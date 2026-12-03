const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const phase = process.argv[2] || 'before';
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'docs/evidence/figma-step1');
fs.mkdirSync(out, { recursive: true });
// The existing planning fixture writes an older task's evidence. Redirect only
// that exact output, in child test processes, preserving the user's file.
if (process.env.FORGEMIND_STEP1_REDIRECT === '1') {
  const write = fs.writeFileSync;
  fs.writeFileSync = function(file, ...args) {
    if (typeof file === 'string' && file.replaceAll('\\', '/') === 'docs/evidence/task06-completion/replanning-before-after.json') {
      file = path.join(out, `${process.env.FORGEMIND_STEP1_PHASE}-replanning-before-after.json`);
    }
    return write.call(this, file, ...args);
  };
} else {
  const checks = [
    ['tsc', ['node_modules/typescript/bin/tsc', '--noEmit', '--pretty', 'false']],
    ['pure-compile', ['node_modules/typescript/bin/tsc', '-p', 'src/utils/__tests__/tsconfig.pure.json']],
    ['test-pure', ['src/utils/__tests__/run-pure-logic-tests.mjs']],
    ['foundation-ui', ['--test', 'scripts/test-foundation-ui.mjs']],
    ['four-core-planning', ['--test', 'scripts/test-four-core-planning.mjs']],
    ['web-linking', ['--test', 'scripts/test-web-linking.mjs']],
  ];
  const results = [];
  for (const [name, args] of checks) {
    const result = spawnSync(process.execPath, ['--require', __filename, ...args], {
      cwd: root, encoding: 'utf8', timeout: 120000,
      env: { ...process.env, FORGEMIND_STEP1_REDIRECT: '1', FORGEMIND_STEP1_PHASE: phase },
    });
    const output = `${result.stdout || ''}${result.stderr || ''}${result.error || ''}`;
    fs.writeFileSync(path.join(out, `${phase}-${name}.txt`), output);
    const diagnostics = output.split(/\r?\n/).filter(line => /error TS\d+:/.test(line));
    results.push({ name, exit: result.status, diagnostics: diagnostics.length, error: result.error?.message, summary: output.split(/\r?\n/).filter(line => /^# (tests|pass|fail)|passed|failed/i.test(line)).slice(-6) });
    console.log(JSON.stringify(results.at(-1)));
  }
  fs.writeFileSync(path.join(out, `${phase}-checks.json`), JSON.stringify(results, null, 2));
}
