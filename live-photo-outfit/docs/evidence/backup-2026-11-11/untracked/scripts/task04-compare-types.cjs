const fs=require('fs');
const bytes=fs.readFileSync('docs/evidence/task04-baseline-mobile-types.txt');
const output=bytes.toString(bytes[0]===255&&bytes[1]===254?'utf16le':'utf8').replace(/^\uFEFF/,'');
const current=[];
for(const line of output.split(/\r?\n/)){
 const match=line.match(/^(.+)\((\d+),(\d+)\): error TS(\d+): (.*)$/);
 if(match)current.push({file:match[1].replace(/\\/g,'/'),line:Number(match[2]),code:Number(match[4]),message:match[5]});
 else if(current.length&&line.trim())current[current.length-1].message+=' '+line.trim();
}
const previous=require('../docs/evidence/task03-typecheck-comparison.json').current_diagnostics;
const key=d=>JSON.stringify({...d,message:d.message.replace(/\s+/g,' ').trim()});
const oldSet=new Set(previous.map(key)), newSet=new Set(current.map(key));
const result={previous_count:previous.length,current_count:current.length,added:current.filter(d=>!oldSet.has(key(d))),removed:previous.filter(d=>!newSet.has(key(d))),comparison:'file, line, TS code, and whitespace-normalized complete message'};
fs.writeFileSync('docs/evidence/task04-typecheck-comparison.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
if(current.length!==50||result.added.length||result.removed.length)process.exitCode=1;
