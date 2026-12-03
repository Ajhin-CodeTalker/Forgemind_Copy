// Use already installed sibling dependencies without modifying this worktree's config.
const path = require('node:path');
const fs = require('node:fs');
const cp = require('node:child_process');
const root = path.resolve(__dirname, '..');
const deps = path.resolve(root, '../forgemind-mobile/node_modules');
const ts = require(path.join(deps, 'typescript'));
const config = JSON.parse(fs.readFileSync(path.join(root, 'tsconfig.json'), 'utf8'));
config.include = ['src/**/*.ts', 'src/**/*.tsx', 'App.tsx', 'index.ts'];
config.extends = path.join(deps, 'expo/tsconfig.base.json');
config.compilerOptions = { ...config.compilerOptions, paths: {
  '*': [path.join(deps, '*')], react: [path.join(deps, '@types/react/index.d.ts')],
  'react-native': [path.join(deps, 'react-native/types/index.d.ts')],
  'react/*': [path.join(deps, '@types/react/*')],
}, typeRoots: [path.join(deps, '@types')] };
const parsed = ts.parseJsonConfigFileContent(config, ts.sys, root);
const changed = ['src/screens/cosplayer/ReferenceReviewScreen.tsx', 'src/utils/outfitPhoto.ts', 'src/types/outfitPhoto.ts'];
const added = ['src/components/FrameworkLearningPanel.tsx', 'src/services/FrameworkLearningService.ts', 'src/utils/frameworkLearning.ts'];
function check(baseline) {
  const host = ts.createCompilerHost(parsed.options);
  const read = host.readFile.bind(host);
  if (baseline) {
    const originals = new Map(changed.map(file => [path.resolve(root, file).toLowerCase(), cp.execFileSync('git', ['show', `HEAD:${file}`], { cwd: root, encoding: 'utf8' })]));
    host.readFile = file => originals.get(path.resolve(file).toLowerCase()) ?? read(file);
  }
  const roots = parsed.fileNames.filter(file => !baseline || !added.some(addedFile => path.resolve(root, addedFile).toLowerCase() === path.resolve(file).toLowerCase()));
  const program = ts.createProgram(roots, parsed.options, host);
  return ts.getPreEmitDiagnostics(program).map(d => ({ file: d.file ? path.relative(root, d.file.fileName).replaceAll('\\', '/') : '', code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, '\n') }));
}
const baseline = check(true), current = check(false);
const signature = d => JSON.stringify(d);
const before = new Set(baseline.map(signature));
const introduced = current.filter(d => !before.has(signature(d)));
const result = { baseline: baseline.length, current: current.length, introduced };
console.log(JSON.stringify(result, null, 2));
if (introduced.length) process.exitCode = 1;
