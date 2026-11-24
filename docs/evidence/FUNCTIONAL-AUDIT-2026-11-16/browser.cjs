const fs=require('fs'),vm=require('vm'),path=require('path'),{createRequire}=require('module');
const root=process.cwd();process.chdir('forgemind-mobile');
const kind=process.argv[2];
const file=kind==='screens'?'../docs/evidence/DATA-AI-UI-1/browser-check.cjs':'scripts/core-flow-browser.cjs';
let code=fs.readFileSync(file,'utf8').replace(kind==='screens'?"const output = '../docs/evidence/DATA-AI-UI-1/screens';":"const output = 'docs/evidence/core-flow-2026-11-15';",`const output = ${JSON.stringify(path.join(root,'docs/evidence/FUNCTIONAL-AUDIT-2026-11-16',kind))};`);
vm.runInNewContext(code,{require:createRequire(path.resolve('scripts/core-flow-browser.cjs')),process,console,URL,setTimeout});
