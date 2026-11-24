const fs=require('fs'),path=require('path'),cp=require('child_process');
const root=process.cwd(),out=path.join(root,'docs/evidence/FUNCTIONAL-AUDIT-2026-11-16');
let guard=fs.readFileSync('forgemind-mobile/scripts/core-test-network-guard.cjs','utf8').replace("'6379'","'6379', '3000', '5000', '5055', '8081'");
fs.writeFileSync(path.join(out,'guard.cjs'),guard);
const excluded=['connected-context','material-catalog','planning-ledger','project-deletion','project-recovery-list'];
const back=fs.readdirSync('forgemind-backend/tests').filter(f=>f.endsWith('.test.ts')&&!excluded.some(x=>f===x+'.test.ts'));
const mobile=['test-acceptance-gaps.mjs','test-budget-guidance.mjs','test-c1a-reference.mjs','test-c3a-reliability.cjs','test-completion-regressions.mjs','test-component-planning.mjs','test-costume-analysis.mjs','test-costume-coverage.mjs','test-deletion-request.mjs','test-event-link.mjs','test-extraction-port.cjs','test-final-ranking-evidence.mjs','test-five-approaches.mjs','test-flow2b.mjs','test-foundation-ui.mjs','test-foundation.mjs','test-history-ui.mjs','test-local-ai-consent.mjs','test-migration.mjs','test-nov13-vision.mjs','test-own-verification.mjs','test-planning-briefs.mjs','test-planning-popup.cjs','test-project-deletion.mjs','test-project-workflow.mjs','test-proposal-history.mjs','test-provider-discovery.cjs','test-reference-reviews.mjs','test-saved-looks.mjs','test-selective-replanning.mjs','test-task06-feasibility.mjs','test-web-linking.mjs'];
const results=[];
function run(name,cwd,cmd,args){const r=cp.spawnSync(cmd,args,{cwd:path.join(root,cwd),encoding:'utf8',timeout:240000,maxBuffer:8000000,env:{...process.env,NODE_ENV:'test',HF_HUB_OFFLINE:'1',TRANSFORMERS_OFFLINE:'1'}});fs.writeFileSync(path.join(out,name+'.txt'),(r.stdout||'')+'\n'+(r.stderr||'')+'\n'+(r.error?.message||''));results.push({name,exit:r.status,error:r.error?.message});fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(name,r.status);}
for(const f of back)run('backend-'+f,'forgemind-backend',process.execPath,['--require',path.join(out,'guard.cjs'),'--require','ts-node/register/transpile-only','--test','tests/'+f]);
for(const f of mobile)run('mobile-'+f,'forgemind-mobile',process.execPath,['--require',path.join(out,'guard.cjs'),'--test','scripts/'+f]);
run('python-safe-tests','forgemind-ai',path.join(root,'forgemind-ai/.venv/Scripts/python.exe'),['-m','pytest','tests','--ignore=tests/test_segmentation_fallback.py','-p','no:cacheprovider','--basetemp',path.join(out,'pytest-tmp'),'--junitxml',path.join(out,'python.xml'),'-q']);
run('backend-types','forgemind-backend',process.execPath,['node_modules/typescript/bin/tsc','--noEmit','-p','tsconfig.json']);
run('mobile-types','forgemind-mobile',process.execPath,['node_modules/typescript/bin/tsc','--noEmit']);
run('mobile-pure','forgemind-mobile','cmd.exe',['/d','/c','npm.cmd run test:pure']);
