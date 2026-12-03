const fs = require('node:fs');
function parse(path) {
 const b=fs.readFileSync(path), s=b.toString(b[0]===255&&b[1]===254?'utf16le':'utf8').replace(/^\uFEFF/,''), a=[];
 for(const line of s.split(/\r?\n/)) {
  const m=line.match(/^(.+)\((\d+),(\d+)\): error TS(\d+): (.*)$/);
  if(m) a.push({file:m[1].replace(/\\/g,'/'),line:+m[2],column:+m[3],code:+m[4],message:m[5]});
  else if(a.length&&line.trim()) a[a.length-1].message+=' '+line.trim();
 } return a;
}
const evidenceDir=process.env.FORGEMIND_UI_EVIDENCE_DIR||'docs/evidence/task04b';
const before=parse('docs/evidence/task04-baseline-mobile-types.txt'), after=parse(evidenceDir+'/typecheck.txt');
const key=d=>JSON.stringify([d.file,d.code,d.message.replace(/\s+/g,' ').trim()]);
function difference(a,b,keyer=key) {
 const bag=new Map(); for(const d of b) bag.set(keyer(d),(bag.get(keyer(d))||0)+1);
 return a.filter(d=>{const n=bag.get(keyer(d))||0;if(!n)return true;bag.set(keyer(d),n-1);return false;});
}
const exactKey=d=>JSON.stringify([d.file,d.line,d.column,d.code,d.message.replace(/\s+/g,' ').trim()]);
const result={baseline_count:before.length,current_count:after.length,added:difference(after,before),removed:difference(before,after),
 exact_added:difference(after,before,exactKey),exact_removed:difference(before,after,exactKey),
 comparison:'file, code and complete normalized message, with multiplicity; source-location changes separately reported',
 location_changes:after.filter(d=>!before.some(o=>key(o)===key(d)&&o.line===d.line&&o.column===d.column)).map(d=>({file:d.file,code:d.code,current_line:d.line,baseline_lines:before.filter(o=>key(o)===key(d)).map(o=>o.line)}))};
fs.writeFileSync(evidenceDir+'/typecheck-comparison.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
if(before.length!==50||after.length!==50||result.added.length||result.removed.length)process.exitCode=1;
