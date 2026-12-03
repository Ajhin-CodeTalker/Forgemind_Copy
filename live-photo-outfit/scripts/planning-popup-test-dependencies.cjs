// Read-only compatibility adapter for the existing recording-hook test harness.
// Supplies its two newly introduced screen dependencies, without editing that test.
const vm = require('node:vm');
const fs = require('node:fs');
const ts = require('typescript');
const run = vm.runInThisContext;
const consentModule = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/constants/consentText.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, { exports: consentModule.exports, module: consentModule });
vm.runInThisContext = function (code, options) {
  const compiled = run.call(this, code, options);
  if (options?.filename !== 'src/components/BudgetGuidancePanel.tsx') return compiled;
  return (exports, module, requireMock) => compiled(exports, module, name => {
    if (name === '../services/AiProviderService') return { getAiProvider: async () => 'unknown' };
    if (name === '../constants/consentText') return consentModule.exports;
    return requireMock(name);
  });
};
