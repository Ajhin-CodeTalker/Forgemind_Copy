import type { BudgetPlan, BudgetFeasibility } from './budgetGuidance';
import type { ReferenceReview } from '../types/referenceExtraction';

/** Read-only uncertainty overlay; historical prices and ledger entries remain intact. */
export function currentBudgetAssessment(plan:BudgetPlan,review:ReferenceReview|null,result:BudgetFeasibility):BudgetFeasibility {
  const components=review?.confirmed?review.components:[];
  const ids=new Set(components.map(c=>`component:${c.id}`));
  const changed=components.filter(c=>c.userCorrections.some(edit=>edit.previous.material!==c.value.material||JSON.stringify(edit.previous.resourceRequirements??null)!==JSON.stringify(c.value.resourceRequirements??null)));
  const missing=components.filter(c=>!plan.state.slots[`component:${c.id}`]);
  const removed=Object.keys(plan.state.slots).filter(id=>id.startsWith('component:')&&!ids.has(id));
  if(review?.confirmed&&!changed.length&&!missing.length&&!removed.length)return result;
  const unresolved=[...new Set([...changed.map(c=>`component:${c.id}`),...missing.map(c=>`component:${c.id}`),...removed])];
  const actual=Object.values(plan.state.slots).reduce((sum,s)=>sum+s.spent,0);
  return {...result,analysis:{...result.analysis,assessment:actual>plan.state.budget_total?'exceeds':'unknown',
    estimated_total:{min:actual,max:null,incomplete_components:[...new Set([...result.analysis.estimated_total.incomplete_components,...unresolved])]},
    shortfall:Math.max(0,actual-plan.state.budget_total),risks:[...result.analysis.risks,
      !review?.confirmed?'Current-reference components are not confirmed; historical budget is preserved.':'',
      changed.length?'Materials or quantities changed. Historical prices are not verified for these requirements; review current prices.':'',
      missing.length?'New components have no allocation or verified cost. Review allocation updates.':'',
      removed.length?'Removed components retain financial history. Review allocations and outstanding costs.':'',
    ].filter(Boolean)}};
}
