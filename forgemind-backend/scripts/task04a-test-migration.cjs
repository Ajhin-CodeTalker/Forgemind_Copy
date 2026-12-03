// No development writes. Every candidate DDL/fixture write is rolled back.
const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto');
const {manifest,connect}=require('./task04a-backup.cjs');
const proof=require('../../forgemind-mobile/docs/evidence/task04a-backup-proof.json');
const migration=require('../migrations/031_connected_projects');
let up,down;migration.up({sql:s=>up=s});migration.down({sql:s=>down=s});
const result={status:'RUNNING',target:'forgemind_task04a_clone_20261109',rollback_only:true,tests:[],hashes:{up:crypto.createHash('sha256').update(up).digest('hex'),down:crypto.createHash('sha256').update(down).digest('hex')}};
const added={projects:['client_project_alias','revision'],tasks:['client_task_alias','component_id','origin','task_type','due_date','required_materials','required_tools','superseded_at','superseded_reason','history','revision']};
const quote=n=>'"'+n.replaceAll('"','""')+'"';
async function business(c,tables,remove=false){const rows=[];for(const t of tables){const columns=remove?(added[t.table.split('.')[1]]||[]):[];const r=await c.query(`SELECT count(*)::text AS count,md5(coalesce(string_agg((to_jsonb(t)-$1::text[])::text,E'\\n' ORDER BY (to_jsonb(t)-$1::text[])::text),'')) AS digest FROM ${t.table.split('.').map(quote).join('.')} t`,[columns]);rows.push({table:t.table,...r.rows[0]});}return rows;}
async function main(){
 assert.equal(proof.status,'PASS');
 const pool=connect(result.target),rpool=connect('forgemind_task04a_restore_20261109');
 const c=await pool.connect();let transaction=false;
 const test=async(name,fn)=>{await fn();result.tests.push({name,status:'PASS'});console.log('PASS '+name)};
 const bad=async(fn,pattern)=>{await c.query('SAVEPOINT negative');let error;try{await fn();await c.query('SET CONSTRAINTS ALL IMMEDIATE');}catch(e){error=e;}await c.query('ROLLBACK TO SAVEPOINT negative');await c.query('RELEASE SAVEPOINT negative');assert.ok(error,'Expected rejection');if(pattern)assert.match(error.message,pattern);};
 const scalar=async(sql,args)=>Object.values((await c.query(sql,args)).rows[0])[0];
 const snapshot=p=>scalar('SELECT connected_project_snapshot($1)',[p]);
 try{
  assert.equal(await scalar('SELECT current_database()'),result.target);
  const initial=await manifest(c);assert.deepEqual(initial,proof.baseline);
  result.baseline={tables:initial.rows.length,records:initial.rows.reduce((n,r)=>n+Number(r.count),0)};
  const oldBusiness=await business(c,initial.rows);
  result.legacy_conflicts=(await c.query(`SELECT
   (SELECT count(*) FROM (SELECT project_id FROM planning_plans WHERE project_id IS NOT NULL GROUP BY project_id HAVING count(*)>1) x)::int AS duplicate_canonical_budget_links,
   (SELECT count(*) FROM planning_plans b JOIN projects p USING(project_id) WHERE b.owner_user_id<>p.user_id)::int AS foreign_budget_links,
   (SELECT count(*) FROM projects p JOIN variants v USING(variant_id) WHERE p.character_id<>v.character_id)::int AS mismatched_catalog_pairs,
   (SELECT count(*) FROM (SELECT p.owner_user_id,l.after_state->'resources'->>'local_project_id' AS alias FROM planning_plans p JOIN planning_ledger l ON l.plan_id=p.id AND l.version=1 WHERE l.after_state->'resources'->>'local_project_id' IS NOT NULL GROUP BY p.owner_user_id,l.after_state->'resources'->>'local_project_id' HAVING count(*)>1) x)::int AS ambiguous_local_correlations`)).rows[0];
  await c.query('BEGIN');transaction=true;
  await test('failed migration transaction restores schema and records',async()=>{
   await c.query('SAVEPOINT failure');await c.query(up);
   await assert.rejects(c.query('SELECT 1/0'));
   await c.query('ROLLBACK TO SAVEPOINT failure');await c.query('RELEASE SAVEPOINT failure');
   assert.deepEqual(await manifest(c),initial);
  });
  await test('duplicate legacy canonical budget links stop migration without deleting them',async()=>{
   const p=(await c.query('SELECT project_id,user_id FROM projects LIMIT 1')).rows[0];assert.ok(p);
   await c.query('SAVEPOINT duplicatefixture');
   await c.query("INSERT INTO planning_plans(owner_user_id,project_id,currency,budget_total,contingency) VALUES($1,$2,'PHP',100,0),($1,$2,'PHP',100,0)",[p.user_id,p.project_id]);
   await bad(()=>c.query(up),/duplicate canonical project budgets/);
   assert.ok(Number(await scalar('SELECT count(*) FROM planning_plans WHERE project_id=$1',[p.project_id]))>=2);
   await c.query('ROLLBACK TO SAVEPOINT duplicatefixture');await c.query('RELEASE SAVEPOINT duplicatefixture');
  });
  await test('mismatched legacy catalog pairs stop migration without mapping guesses',async()=>{
   await c.query('SAVEPOINT catalogfixture');
   const pair=(await c.query('SELECT p.project_id,v.character_id FROM projects p CROSS JOIN variants v WHERE p.character_id<>v.character_id LIMIT 1')).rows[0];assert.ok(pair);
   await c.query('UPDATE projects SET character_id=$1 WHERE project_id=$2',[pair.character_id,pair.project_id]);
   await bad(()=>c.query(up),/unresolved project character/);
   await c.query('ROLLBACK TO SAVEPOINT catalogfixture');await c.query('RELEASE SAVEPOINT catalogfixture');
  });
  await test('foreign legacy budget ownership stops migration without reassignment',async()=>{
   await c.query('SAVEPOINT ownerfixture');
   const row=(await c.query('SELECT p.project_id,u.user_id FROM projects p CROSS JOIN users u WHERE p.user_id<>u.user_id LIMIT 1')).rows[0];
   await c.query("INSERT INTO planning_plans(owner_user_id,project_id,currency,budget_total,contingency) VALUES($1,$2,'PHP',100,0)",[row.user_id,row.project_id]);
   await bad(()=>c.query(up),/unresolved budget ownership/);
   await c.query('ROLLBACK TO SAVEPOINT ownerfixture');await c.query('RELEASE SAVEPOINT ownerfixture');
  });
  await test('ambiguous legacy local correlations remain unlinked with complete financial history',async()=>{
   await c.query('SAVEPOINT ambiguousfixture');
   const old=(await c.query('SELECT p.owner_user_id,l.after_state FROM planning_plans p JOIN planning_ledger l ON l.plan_id=p.id AND l.version=1 LIMIT 1')).rows[0];assert.ok(old);
   const ids=[];const state={...old.after_state,resources:{...old.after_state.resources,local_project_id:'task04a-ambiguous'}};
   for(let i=0;i<2;i++){
    const id=await scalar('INSERT INTO planning_plans(owner_user_id,currency,budget_total,contingency) VALUES($1,$2,$3,$4) RETURNING id',[old.owner_user_id,state.currency,state.budget_total,state.contingency]);ids.push(id);
    await c.query("INSERT INTO planning_ledger(plan_id,version,kind,after_state,reason,actor_user_id) VALUES($1,1,'create',$2,'Task04A ambiguous fixture',$3)",[id,JSON.stringify(state),old.owner_user_id]);
   }
   await c.query(up);
   const rows=(await c.query('SELECT p.project_id,l.after_state FROM planning_plans p JOIN planning_ledger l ON l.plan_id=p.id WHERE p.id=ANY($1)',[ids])).rows;
   assert.equal(rows.length,2);for(const row of rows){assert.equal(row.project_id,null);assert.deepEqual(row.after_state,state);}
   await c.query('ROLLBACK TO SAVEPOINT ambiguousfixture');await c.query('RELEASE SAVEPOINT ambiguousfixture');
  });
  await c.query(up);await c.query('SAVEPOINT pristine');
  await test('all existing records and financial snapshots survive exact migration',async()=>{
   assert.deepEqual(await business(c,initial.rows,true),oldBusiness);
   assert.equal(Number(await scalar("SELECT count(*) FROM tasks WHERE origin<>'legacy' OR component_id IS NOT NULL OR history<>'[]' OR revision<>1")),0);
  });
  const users=(await c.query('SELECT user_id FROM users ORDER BY user_id LIMIT 2')).rows;assert.equal(users.length,2);
  const owner=users[0].user_id,other=users[1].user_id;
  const createProject=async(alias,user=owner)=>scalar("INSERT INTO projects(user_id,project_name,stated_skill_level,start_date,client_project_alias) VALUES($1,'Task04A fictional original','beginner','2026-11-09',$2) RETURNING project_id",[user,alias]);
  let p,p2,component,task,manual,unfinished,unrelated;
  await test('original projects allow null catalog references and distinct ownership',async()=>{p=await createProject('task04a-original');p2=await createProject('task04a-other-project',other);assert.ok(p&&p2);});
  await test('project alias duplicates are owner scoped',async()=>{await bad(()=>createProject('task04a-original'),/duplicate/);await createProject('task04a-original',other);});
  await test('invalid catalog FK and variant pair rejected',async()=>{
   await bad(()=>c.query('UPDATE projects SET character_id=$1 WHERE project_id=$2',[crypto.randomUUID(),p]),/foreign key/);
   const pair=(await c.query('SELECT c.character_id,v.variant_id FROM characters c CROSS JOIN variants v WHERE c.character_id<>v.character_id LIMIT 1')).rows[0];
   await bad(()=>c.query('UPDATE projects SET character_id=$1,variant_id=$2 WHERE project_id=$3',[pair.character_id,pair.variant_id,p]),/foreign key/);
  });
  const brief=async(id=crypto.randomUUID(),o=owner,proj=p,alias='task04a-brief',tools=[])=>c.query("INSERT INTO project_briefs(brief_id,project_id,owner_user_id,client_brief_alias,character_description,tools) VALUES($1,$2,$3,$4,'Original character description only',$5)",[id,proj,o,alias,JSON.stringify(tools)]);
  await test('brief must have a distinct identity and matching project owner',async()=>{await bad(()=>brief(p),/check constraint/);await bad(()=>brief(crypto.randomUUID(),other),/foreign key/);});
  await test('description-only linked brief supports optional image and bounded resources',async()=>{await brief();assert.equal(await scalar('SELECT reference_metadata->>\'storage\' FROM project_briefs WHERE project_id=$1',[p]),'none');});
  await test('one brief per project and bounded JSON validated',async()=>{
   await bad(()=>brief(),/duplicate/);
   await bad(()=>c.query('UPDATE project_briefs SET tools=$1 WHERE project_id=$2',[JSON.stringify([12]),p]),/check constraint/);
   await bad(()=>c.query('UPDATE project_briefs SET tools=$1 WHERE project_id=$2',[JSON.stringify(['x'.repeat(501)]),p]),/check constraint/);
   await bad(()=>c.query('UPDATE project_briefs SET reference_metadata=$1 WHERE project_id=$2',[JSON.stringify({schema_version:1,storage:'device_only',image_data:'forbidden'}),p]),/check constraint/);
   await bad(()=>c.query('UPDATE project_briefs SET review_metadata=$1 WHERE project_id=$2',[JSON.stringify({schema_version:2}),p]),/check constraint/);
  });
  await test('name-only image-metadata-only and text-plus-image briefs are representable without image bytes',async()=>{
   for(const [alias,name,description,metadata] of [['name','Original mage','',{schema_version:1,storage:'none'}],['image','','',{schema_version:1,storage:'device_only',mime_type:'image/png',width:256,height:256,byte_length:512}],['both','Original mage','Custom cape',{schema_version:1,storage:'device_only'}]]){
    const project=await createProject('entry-'+alias);
    await c.query('INSERT INTO project_briefs(project_id,owner_user_id,client_brief_alias,character_name,character_description,reference_metadata) VALUES($1,$2,$3,$4,$5,$6)',[project,owner,'brief-'+alias,name,description,JSON.stringify(metadata)]);
   }
  });
  const comp=async(alias,approach='MAKE',proj=p)=>scalar("INSERT INTO project_components(project_id,client_component_alias,component_name,category,ownership_status,approach) VALUES($1,$2,'Task04A custom cape','top','missing',$3) RETURNING component_id",[proj,alias,approach]);
  await test('multiple stable custom components support all four build approaches',async()=>{component=await comp('custom-cape');for(const a of ['BUY','ALTER','COMMISSION'])await comp('custom-'+a,a);assert.equal(Number(await scalar('SELECT count(*) FROM project_components WHERE project_id=$1',[p])),4);});
  await test('component alias and correction validation prevent duplicates and malformed edits',async()=>{await bad(()=>comp('custom-cape'),/duplicate/);await bad(()=>c.query('UPDATE project_components SET user_corrections=$1 WHERE component_id=$2',[JSON.stringify([{}]),component]),/check constraint/);await bad(()=>c.query("UPDATE project_components SET client_component_alias='changed' WHERE component_id=$1",[component]),/immutable/);});
  const addTask=async(alias,compId=component,proj=p,origin='generated')=>scalar("INSERT INTO tasks(project_id,task_description,task_order,component_id,client_task_alias,origin) VALUES($1,'Task04A plan work',1,$2,$3,$4) RETURNING task_id",[proj,compId,alias,origin]);
  await test('task identities associate only with components in the same project',async()=>{task=await addTask('task04a-generated');manual=await addTask('task04a-manual',null,p,'manual');await bad(()=>addTask('foreign',component,p2),/foreign key/);await bad(()=>addTask('task04a-generated'),/duplicate/);});
  await test('same-project dependencies support validation and reject cycles',async()=>{
   await c.query('INSERT INTO project_task_dependencies VALUES($1,$2,$3)',[p,task,manual]);
   await bad(()=>c.query('INSERT INTO project_task_dependencies VALUES($1,$2,$3)',[p,manual,task]),/cyclic/);
   const t=await addTask('other-task',null,p2,'manual');await bad(()=>c.query('INSERT INTO project_task_dependencies VALUES($1,$2,$3)',[p,task,t]),/foreign key/);
  });
  await test('supersession cannot silently skip reason or task status',async()=>{await bad(()=>c.query('UPDATE tasks SET superseded_at=now() WHERE task_id=$1',[task]),/check constraint/);await bad(()=>c.query('UPDATE tasks SET history=$1 WHERE task_id=$2',[JSON.stringify([{at:'bad',status:'completed',reason:'bad'}]),task]),/check constraint/);});
  await test('task history and component corrections are validated and append only',async()=>{
   const history=[{at:'2026-11-10T00:00:00Z',status:'pending',reason:'Explicit fixture completion'}];
   await c.query("UPDATE tasks SET status='completed',actual_completion_date='2026-11-10',history=$1 WHERE task_id=$2",[JSON.stringify(history),task]);
   await bad(()=>c.query("UPDATE tasks SET history='[]' WHERE task_id=$1",[task]),/append only/);
   const edits=[{at:'2026-11-10T00:00:00Z',previous:{component_name:'Task04A custom cape'},proposed:{component_name:'Reviewed custom cape'}}];
   await c.query("UPDATE project_components SET component_name='Reviewed custom cape',user_corrections=$1 WHERE component_id=$2",[JSON.stringify(edits),component]);
   await bad(()=>c.query("UPDATE project_components SET user_corrections='[]' WHERE component_id=$1",[component]),/append only/);
  });
  await test('unfinished and unrelated generated tasks can coexist with completed and manual work',async()=>{
   unfinished=await addTask('task04a-unfinished');
   await c.query("UPDATE tasks SET due_date='2026-12-01',required_materials='[\"Fabric\"]',required_tools='[\"Scissors\"]' WHERE task_id=$1",[unfinished]);
   const otherComponent=await scalar("SELECT component_id FROM project_components WHERE project_id=$1 AND client_component_alias='custom-BUY'",[p]);
   unrelated=await addTask('task04a-unrelated',otherComponent);
  });
  const decision=async(status,before,after,proposal='task04a-proposal',actor=owner,affected=null)=>{
   const changed=(section,id)=>after[section].filter(a=>JSON.stringify(before[section].find(b=>b[id]===a[id]))!==JSON.stringify(a)).map(a=>a[id]).sort();
   return c.query('INSERT INTO project_change_decisions(proposal_id,project_id,actor_user_id,affected_component_ids,affected_task_ids,previous_values,proposed_values,reason,base_project_revision,status) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[proposal,p,actor,JSON.stringify(affected??changed('components','component_id')),JSON.stringify(changed('tasks','task_id')),JSON.stringify(before),JSON.stringify(after),'Reviewed Task04A component change',before.project.revision,status]);
  };
  let before=await snapshot(p),after=structuredClone(before);after.components.find(x=>x.component_id===component).approach='BUY';after.components.find(x=>x.component_id===component).revision++;after.project.revision++;
  await test('accepted decision without matching writes fails deferred atomic check',async()=>{await bad(()=>decision('accepted',before,after),/must commit together/);assert.deepEqual(await snapshot(p),before);});
  await test('rejection is recorded without project mutations',async()=>{await decision('rejected',before,after,'task04a-reject');await c.query('SET CONSTRAINTS ALL IMMEDIATE');await c.query('SET CONSTRAINTS ALL DEFERRED');assert.deepEqual(await snapshot(p),before);});
  await test('rejected decision plus mutation fails atomically',async()=>{await bad(async()=>{await decision('rejected',before,after,'task04a-bad-reject');await c.query("UPDATE project_components SET approach='BUY' WHERE component_id=$1",[component]);},/rejected proposal changed project/);});
  await test('wrong actor stale revision and hidden affected IDs rejected',async()=>{
   await bad(()=>decision('accepted',before,after,'foreign',other),/stale or foreign/);
   const stale=structuredClone(before);stale.project.revision--;await bad(()=>decision('accepted',stale,after,'stale'),/stale/);
   await bad(()=>decision('accepted',before,after,'hidden',owner,[]),/affected IDs/);
  });
  await test('proposals cannot replace completed or manually created task records',async()=>{
   for(const id of [task,manual]){
    const altered=structuredClone(before);altered.tasks.find(x=>x.task_id===id).task_description='Unapproved replacement';
    await bad(()=>decision('accepted',before,altered,'replace-'+id),/must preserve completed manual and legacy/);
   }
  });
  await test('approved component edit and decision validate together without touching tasks',async()=>{
   await decision('accepted',before,after);await c.query("UPDATE project_components SET approach='BUY' WHERE component_id=$1",[component]);await c.query('SET CONSTRAINTS ALL IMMEDIATE');await c.query('SET CONSTRAINTS ALL DEFERRED');
   assert.deepEqual(await snapshot(p),after);assert.deepEqual((await snapshot(p)).tasks,before.tasks);assert.equal((await snapshot(p)).components.find(x=>x.component_id===component).component_id,component);
  });
  await test('duplicate acceptance and decision rewriting rejected',async()=>{const now=await snapshot(p);await bad(()=>decision('rejected',now,now),/duplicate/);await bad(()=>c.query("UPDATE project_change_decisions SET status='rejected' WHERE project_id=$1",[p]),/immutable/);});
  await test('approved task supersession retains completed manual unrelated records and appends buying work',async()=>{
   const current=await snapshot(p),next=structuredClone(current);
   const replaced=next.tasks.find(t=>t.task_id===unfinished);
   replaced.status='skipped';replaced.superseded_at='2026-11-10T00:00:00+00:00';replaced.superseded_reason='Reviewed MAKE to BUY change';replaced.revision++;
   replaced.history=[{at:'2026-11-10T00:00:00Z',status:'pending',reason:'Superseded by reviewed approach change'}];
   const fresh={...structuredClone(current.tasks.find(t=>t.task_id===unfinished)),task_id:crypto.randomUUID(),task_description:'Buy custom cape',task_order:2,client_task_alias:'task04a-buy',task_type:'BUY',revision:1,due_date:null,required_materials:[],required_tools:[]};
   next.tasks.push(fresh);next.tasks.sort((a,b)=>a.task_id.localeCompare(b.task_id));next.project.revision+=2;
   await decision('accepted',current,next,'task04a-supersede');
   await c.query("UPDATE tasks SET status='skipped',superseded_at=$1,superseded_reason=$2,history=$3 WHERE task_id=$4",[replaced.superseded_at,replaced.superseded_reason,JSON.stringify(replaced.history),unfinished]);
   await c.query("INSERT INTO tasks(task_id,project_id,task_description,task_order,component_id,client_task_alias,origin,task_type) VALUES($1,$2,'Buy custom cape',2,$3,'task04a-buy','generated','BUY')",[fresh.task_id,p,component]);
   await c.query('SET CONSTRAINTS ALL IMMEDIATE');await c.query('SET CONSTRAINTS ALL DEFERRED');
   const saved=await snapshot(p);assert.deepEqual(saved,next);
   for(const id of [task,manual,unrelated])assert.deepEqual(saved.tasks.find(t=>t.task_id===id),current.tasks.find(t=>t.task_id===id));
   assert.equal(new Set(saved.tasks.map(t=>t.task_id)).size,saved.tasks.length);after=next;
  });
  await test('budget owner and unique canonical relationship protect financial links',async()=>{
   await c.query("INSERT INTO planning_plans(owner_user_id,project_id,currency,budget_total,contingency) VALUES($1,$2,'PHP',500000,50000)",[owner,p]);
   await c.query("INSERT INTO planning_plans(owner_user_id,project_id,currency,budget_total,contingency) VALUES($1,$2,'PHP',1,0)",[other,p2]);
   await bad(()=>c.query("INSERT INTO planning_plans(owner_user_id,project_id,currency,budget_total,contingency) VALUES($1,$2,'PHP',1,0)",[owner,p2]),/duplicate|foreign key/);
   // A separate canonical project is required to isolate ownership from uniqueness.
   const own=await createProject('budget-owner-only');await bad(()=>c.query("INSERT INTO planning_plans(owner_user_id,project_id,currency,budget_total,contingency) VALUES($1,$2,'PHP',1,0)",[other,own]),/foreign key/);
   await bad(()=>c.query("INSERT INTO planning_plans(owner_user_id,project_id,currency,budget_total,contingency) VALUES($1,$2,'PHP',1,0)",[owner,p]),/duplicate/);
  });
  await test('explicit owner and client-alias match can link an existing plan without rewriting its ledger',async()=>{
   const old=(await c.query("SELECT p.id,p.owner_user_id,l.after_state->'resources'->>'local_project_id' AS alias FROM planning_plans p JOIN planning_ledger l ON l.plan_id=p.id AND l.version=1 WHERE p.project_id IS NULL AND l.after_state->'resources'->>'local_project_id' IS NOT NULL LIMIT 1")).rows[0];assert.ok(old);
   const project=await createProject(old.alias,old.owner_user_id);
   const history=await scalar("SELECT md5(string_agg(to_jsonb(l)::text,E'\\n' ORDER BY version)) FROM planning_ledger l WHERE plan_id=$1",[old.id]);
   await c.query('UPDATE planning_plans SET project_id=$1 WHERE id=$2 AND owner_user_id=$3',[project,old.id,old.owner_user_id]);
   assert.equal(await scalar('SELECT project_id FROM planning_plans WHERE id=$1',[old.id]),project);
   assert.equal(await scalar("SELECT md5(string_agg(to_jsonb(l)::text,E'\\n' ORDER BY version)) FROM planning_ledger l WHERE plan_id=$1",[old.id]),history);
  });
  await test('populated down refuses to destroy original projects briefs tasks or decisions',async()=>{await bad(()=>c.query(down),/down refused/);assert.deepEqual(await snapshot(p),after);});
  await c.query('ROLLBACK TO SAVEPOINT pristine');await c.query('RELEASE SAVEPOINT pristine');
  await test('empty candidate down restores original schema and all records',async()=>{await c.query(down);assert.deepEqual(await manifest(c),initial);});
  await c.query('ROLLBACK');transaction=false;
  await test('outer rollback leaves clone baseline intact',async()=>assert.deepEqual(await manifest(c),initial));
  await test('independent restore database remains unchanged',async()=>assert.deepEqual(await manifest(rpool),proof.baseline));
  result.status='PASS';
 }finally{if(transaction)await c.query('ROLLBACK');c.release();await pool.end();await rpool.end();}
}
main().catch(e=>{result.status='FAIL';result.error=e.message;console.error(e.message);process.exitCode=1}).finally(()=>fs.writeFileSync('../forgemind-mobile/docs/evidence/task04a-migration-tests.json',JSON.stringify(result,null,2)));
