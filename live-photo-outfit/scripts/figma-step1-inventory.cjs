const fs=require('fs'),path=require('path'),crypto=require('crypto'),ts=require('typescript'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'docs/evidence/figma-step1');
const gitArgs=['-c',`safe.directory=${root.replaceAll('\\','/')}`];
const files=['src/theme/colors.ts','src/theme/typography.ts','src/theme/spacing.ts'];
const changed={};
for(const file of files){
 const old=execFileSync('git',[...gitArgs,'show',`HEAD:${file}`],{cwd:root,encoding:'utf8'}),now=fs.readFileSync(path.join(root,file),'utf8');
 fs.writeFileSync(path.join(out,path.basename(file)+'.before.txt'),old);
 // Tokens are clean at task start; HEAD is their verified baseline.
 function values(text){const src=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true),result={};function walk(n,p=[]){if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.initializer){walk(n.initializer,[n.name.text]);return;}if(ts.isPropertyAssignment(n)){const key=n.name.getText(src).replace(/['"]/g,'');if(ts.isObjectLiteralExpression(n.initializer)){walk(n.initializer,[...p,key]);return;}result[[...p,key].join('.')]=n.initializer.getText(src);return;}ts.forEachChild(n,c=>walk(c,p));}walk(src);return result;}
 const a=values(old),b=values(now);for(const key of Object.keys(b))if(a[key]!==b[key])changed[key]={before:a[key]??null,after:b[key]};
}
const keys=new Set(Object.keys(changed).map(k=>k.split('.').at(-1))),uses=[],components=[];
function walkDir(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const full=path.join(dir,entry.name);if(entry.isDirectory())walkDir(full);else if(/\.[jt]sx?$/.test(full)){
 const text=fs.readFileSync(full,'utf8'),relative=path.relative(root,full).replaceAll('\\','/'),src=ts.createSourceFile(full,text,ts.ScriptTarget.Latest,true);
 function visit(n){if(ts.isPropertyAccessExpression(n)&&keys.has(n.name.text)){const line=src.getLineAndCharacterOfPosition(n.getStart()).line+1;uses.push({file:relative,line,expression:n.getText(src),token:n.name.text});}
 if(ts.isJsxOpeningElement(n)||ts.isJsxSelfClosingElement(n)){if(['Button','TextInputField','TextAreaField','DropdownField','PhotoUploadField','StandardCard','ItemCard','MatchCard','StatusBadge'].includes(n.tagName.getText(src)))components.push({file:relative,line:src.getLineAndCharacterOfPosition(n.getStart()).line+1,component:n.tagName.getText(src)});}ts.forEachChild(n,visit);}visit(src);
 }} }
walkDir(path.join(root,'src'));
fs.writeFileSync(path.join(out,'token-call-sites.json'),JSON.stringify({method:'Conservative AST member-name inventory for every changed token, including aliases c/colors/themeColors and non-theme same-name candidates. No dynamic computed token consumers found by rg. Component callsites included. Not full runtime app acceptance.',changed,uses,components},null,2));
fs.writeFileSync(path.join(out,'TOKEN-CALL-SITES.md'),'# Changed token and component call sites\n\nEvery static candidate is listed; unrelated same-name member accesses are retained conservatively.\n\n'+uses.map(u=>`- ${u.file}:${u.line} — ${u.expression}`).join('\n')+'\n\n## Shared component consumers\n\n'+components.map(u=>`- ${u.file}:${u.line} — ${u.component}`).join('\n')+'\n');
const assets=fs.readdirSync(path.join(root,'assets/figma/foundations')).map(name=>{const file=path.join(root,'assets/figma/foundations',name),bytes=fs.readFileSync(file);let geometry=null;if(name.endsWith('.svg')){const tag=bytes.toString('utf8').match(/<svg\b[^>]*>/)?.[0];geometry={width:tag?.match(/\bwidth="([^"]+)"/)?.[1],height:tag?.match(/\bheight="([^"]+)"/)?.[1],viewBox:tag?.match(/\bviewBox="([^"]+)"/)?.[1]};}return{name,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),geometry,usage:name.endsWith('.svg')?'Archived only; no production callsite in Step 1':name.endsWith('.ttf')?'src/theme/useComponentFont.ts':'Inter redistribution license'};});
fs.writeFileSync(path.join(out,'assets.json'),JSON.stringify(assets,null,2));
console.log(JSON.stringify({changedTokens:Object.keys(changed).length,candidateUses:uses.length,componentUses:components.length,files:new Set(uses.map(u=>u.file)).size,assets:assets.length,emptyAssets:assets.filter(a=>!a.bytes)}));
