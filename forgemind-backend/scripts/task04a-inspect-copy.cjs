const fs=require('fs');
const {manifest,connect}=require('./task04a-backup.cjs');
(async()=>{
 const a=connect('forgemind_dev'),b=connect('forgemind_task04a_clone_20261109');
 try {
  const [source,clone]=await Promise.all([manifest(a),manifest(b)]);
  const differences={};
  for(const key of ['rows','schema','constraints']){
   const old=new Set(source[key].map(x=>JSON.stringify(x))),now=new Set(clone[key].map(x=>JSON.stringify(x)));
   differences[key]={source_only:source[key].filter(x=>!now.has(JSON.stringify(x))),clone_only:clone[key].filter(x=>!old.has(JSON.stringify(x)))};
  }
  fs.writeFileSync('../forgemind-mobile/docs/evidence/task04a-copy-differences.json',JSON.stringify(differences,null,2));
  console.log(JSON.stringify(differences,null,2));
 } finally {await a.end();await b.end();}
})().catch(e=>{console.error(e.code||e.message);process.exitCode=1});
