const fs=require('fs'),path=require('path'),ts=require('typescript'),{execFileSync,spawnSync}=require('child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'docs/evidence/figma-step1');
const git=['-c',`safe.directory=${root.replaceAll('\\','/')}`];
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const original=fs.readFileSync(path.join(out,'CHANGELOG.before.md')),current=fs.readFileSync(path.join(root,'CHANGELOG.md'));
const changelogTailPreserved=current.subarray(current.length-original.length).equals(original);
const button=read('src/components/buttons/Button.tsx');
const buttonExistingChangesPreserved=['minWidth: 0','flexShrink: 1',"textAlign: 'center'"].every(text=>button.includes(text))&&button.match(/flexShrink: 1/g).length===2;
const checks=[];
for(const file of ['src/components/buttons/Button.tsx','src/components/inputs/Input.tsx','src/components/cards/Card.tsx','src/components/badges/StatusBadge.tsx']){
 const before=file.endsWith('Button.tsx')?fs.readFileSync(path.join(out,'Button.before.tsx.txt'),'utf8'):execFileSync('git',[...git,'show',`HEAD:${file}`],{cwd:root,encoding:'utf8'});
 const props=text=>{const src=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true);return src.statements.filter(s=>ts.isInterfaceDeclaration(s)||ts.isTypeAliasDeclaration(s)).map(s=>s.getText(src).replace(/\s+/g,' ')).join('\n');};
 checks.push({file,publicDeclarationsUnchanged:props(before)===props(read(file))});
}
function diagnostics(phase){return read(`docs/evidence/figma-step1/${phase}-tsc.txt`).split(/\r?\n/).filter(l=>/error TS\d+:/.test(l)).map(line=>{const m=line.match(/^(.*?)\((\d+),(\d+)\): error (TS\d+): (.*)$/);return{file:m[1],line:+m[2],code:m[4],message:m[5]};});}
const before=diagnostics('before'),after=diagnostics(fs.existsSync(path.join(out,'final-tsc.txt'))?'final':'after');
const count=items=>{const result={};for(const item of items){const key=item.file+':'+item.code;result[key]=(result[key]||0)+1;}return result;};
const a=count(before),b=count(after),newDiagnostics=Object.keys(b).filter(k=>(b[k]||0)>(a[k]||0)).map(key=>({key,before:a[key]||0,after:b[key]}));
const diff1=spawnSync('git',['diff','--no-index','--','docs/evidence/figma-step1/Button.before.tsx.txt','src/components/buttons/Button.tsx'],{cwd:root,encoding:'utf8'});
const diff2=spawnSync('git',['diff','--no-index','--','docs/evidence/figma-step1/CHANGELOG.before.md','CHANGELOG.md'],{cwd:root,encoding:'utf8'});
fs.writeFileSync(path.join(out,'STEP1-BUTTON-CHANGELOG.diff'),diff1.stdout+'\n'+diff2.stdout);
fs.writeFileSync(path.join(out,'ALL-SOURCE-CHANGES.diff'),execFileSync('git',[...git,'diff','--','src/theme','src/components/buttons/Button.tsx','src/components/inputs/Input.tsx','src/components/cards/Card.tsx','src/components/badges/StatusBadge.tsx'],{cwd:root,encoding:'utf8'}));
const result={changelogTailByteIdentical:changelogTailPreserved,buttonExistingChangesPreserved,componentDeclarations:checks,tsc:{before:before.length,after:after.length,newFileCodeDiagnostics:newDiagnostics,comparison:'Same file/diagnostic-code multiplicities; existing color literal mismatch wording and colors.ts line number shift reflect changed tokens. Raw full diagnostics retained.'}};
fs.writeFileSync(path.join(out,'final-audit.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
if(!changelogTailPreserved||!buttonExistingChangesPreserved||checks.some(c=>!c.publicDeclarationsUnchanged)||newDiagnostics.length)process.exitCode=1;
