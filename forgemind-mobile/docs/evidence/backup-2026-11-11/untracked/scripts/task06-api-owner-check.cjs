// Attempts to access only the synthetic plan from the browser acceptance artifact.
const fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict');
if(!/^\d+$/.test(process.argv[2]||''))throw Error('Pass the guarded development acceptance server port.');
const base=`http://127.0.0.1:${process.argv[2]}`;
(async()=>{
 const evidence=JSON.parse(fs.readFileSync('docs/evidence/task06-completion/browser-workflow.json','utf8'));
 const path=evidence.requests.find(r=>/^\/planning\/[0-9a-f-]{36}\/feasibility$/.test(r.path))?.path;
 if(!path)throw Error('No synthetic plan evidence.');const id=path.split('/')[2];
 const call=async(path,body,token)=>{const r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});return {status:r.status,data:await r.json()};};
 const email=`task06-other-${Date.now()}@example.test`,password=crypto.randomBytes(20).toString('hex');
 assert.equal((await call('/auth/register',{email,password,display_name:'Synthetic foreign-owner test',base_body_selection:'female',is_cosplayer:true})).status,201);
 const login=await call('/auth/login',{email,password});assert.equal(login.status,200);const token=login.data.session_token;
 const results=[];
 for(const [name,path,body] of [['foreign feasibility',`/planning/${id}/feasibility`,undefined],['foreign mutation',`/planning/${id}/set_actual_total`,{expected_version:4,slot_id:'component:coat-fixture',amount:0}]]){
  const result=await call(path,body,token);assert.equal(result.status,404);results.push({name,status:'PASS',http_status:result.status});
 }
 fs.writeFileSync('docs/evidence/task06-completion/real-owner-isolation.json',JSON.stringify({results,credentials_logged:false,synthetic_account_retained:true},null,2));console.log('2 PASS real-session foreign owner checks');
})().catch(e=>{console.error(e.name+': '+e.message.slice(0,200));process.exitCode=1});
