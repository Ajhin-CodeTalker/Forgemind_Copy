module.exports = async function () {
 const found = await page.evaluate(()=>{
  const element=[...document.querySelectorAll('*')].find(e=>Object.keys(e).some(k=>k.startsWith('__reactFiber$')));
  let fiber=element[Object.keys(element).find(k=>k.startsWith('__reactFiber$'))];
  while(fiber.return)fiber=fiber.return;
  fiber=fiber.stateNode.current;
  const stack=[fiber], seen=new Set();
  while(stack.length){
   const f=stack.pop();if(!f||seen.has(f))continue;seen.add(f);
   stack.push(f.child,f.sibling);
   let h=f.memoizedState;const hooks=new Set();
   while(h&&typeof h==='object'&&!hooks.has(h)){
    hooks.add(h);const value=h.memoizedState;
    const c=value?.context;
    if(c?.schema_version===1&&c?.project?.project_id==='proj-1794221225845-yp1ifs1uxvh')return {
     account:value.account,project:c.project,briefing:c.briefing,description:c.description,tools:c.tools,
     resources:c.resources,preferences:c.preferences,selected_character:c.selected_character,
     confirmed_components:c.confirmed_components,reference:c.reference,inventory:c.inventory,
     budget:{actual_centavos:c.budget.actual_centavos,remaining_centavos:c.budget.remaining_centavos,plan_id:c.budget.plan?.plan.id},planning:c.planning,warnings:c.warnings
    };
    h=h.next;
   }
  }
  return null;
 });
 require('assert/strict').ok(found,'Mounted shared context was not found');
 require('fs').writeFileSync('docs/evidence/task03-mounted-context.json',JSON.stringify(found,null,2));
 return {project:found.project.project_id,brief:found.briefing.brief_id,tools:found.tools,description:found.description,consent:found.reference.local_consent,components:found.confirmed_components.length,tasks:found.planning.tasks.length,budget:found.budget};
};
