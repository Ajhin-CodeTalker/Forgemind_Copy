// Compare actual diagnostics against committed HEAD without checking out or
// overwriting any source. Existing dependencies and compiler options are reused.
const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const cwd = process.cwd();
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
const changed = git('diff', '--name-only', 'HEAD').trim().split(/\r?\n/).filter(f => /\.tsx?$/.test(f));
const untracked = new Set(git('ls-files', '--others', '--exclude-standard').trim().split(/\r?\n/).filter(Boolean).map(f => path.resolve(cwd, f).toLowerCase()));
const originals = new Map(changed.map(f => [path.resolve(cwd, f).toLowerCase(), git('show', `HEAD:${f}`)]));
const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile);
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, cwd);
function check(baseline) {
  const host = ts.createCompilerHost({ ...parsed.options, noEmit: true, incremental: false });
  const read = host.readFile;
  if (baseline) host.readFile = f => originals.get(path.resolve(f).toLowerCase()) ?? read(f);
  const roots = baseline ? parsed.fileNames.filter(f => !untracked.has(path.resolve(f).toLowerCase())) : parsed.fileNames;
  const program = ts.createProgram(roots, { ...parsed.options, noEmit: true, incremental: false }, host);
  const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program)];
  return diagnostics.map(d => ({ file: d.file ? path.relative(cwd, d.file.fileName).replace(/\\/g, '/') : '',
    line: d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start).line + 1 : null,
    code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, '\n') })).sort((a,b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
}
const baseline = check(true); global.gc?.();
const current = check(false);
const oldSet = new Set(baseline.map(d => JSON.stringify(d))), newSet = new Set(current.map(d => JSON.stringify(d)));
const added = current.filter(d => !oldSet.has(JSON.stringify(d))), removed = baseline.filter(d => !newSet.has(JSON.stringify(d)));
const result = { baseline_count: baseline.length, current_count: current.length, added, removed, current_diagnostics: current };
fs.mkdirSync('docs/evidence/task02', { recursive: true });
fs.writeFileSync('docs/evidence/task02/typecheck-comparison.json', JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ baseline_count: baseline.length, current_count: current.length, added, removed }, null, 2));
// Existing failures remain a failing check, even when no regression is added.
process.exitCode = current.length ? 1 : 0;
