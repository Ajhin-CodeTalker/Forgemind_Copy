import type { SharedProjectContext } from './sharedProjectContext';
import { componentPlanningSignature } from './dynamicPlanning';

export type WorkflowAction = 'brief' | 'review' | 'character' | 'preview' | 'budget' | 'attire' | 'build' | 'context';
export interface WorkflowStep {
  id: WorkflowAction;
  title: string;
  status: 'ready' | 'needs_review' | 'optional' | 'waiting';
  detail: string;
}

/** Read existing records only. Visiting a screen never counts as approval or completion. */
export function projectWorkflow(context: SharedProjectContext) {
  const confirmed = context.confirmed_components.length > 0 && context.review?.confirmed === true;
  const target = context.selected_character?.name || context.briefing?.character_name || context.project.custom_character_name;
  const activeTasks = context.planning.tasks.filter(task => !task.superseded_at);
  const changedComponents = [...new Set(activeTasks.filter(task =>
    task.generated && task.component_id && task.status !== 'completed' && task.status !== 'skipped' &&
    !task.user_edited && !task.locked &&
    (!context.confirmed_components.some(piece => piece.id === task.component_id) ||
      task.planning_signature !== componentPlanningSignature(context, task.component_id))
  ).map(task => task.component_id!))];
  const covered = new Set(activeTasks.filter(task => task.component_id).map(task => task.component_id));
  const missingComponents = context.confirmed_components.filter(piece => !covered.has(piece.id)).map(piece => piece.id);
  const plan = context.budget.plan;
  const missingAllocations = context.confirmed_components.filter(piece => !plan?.state.slots[`component:${piece.id}`]).length;
  const sourceErrors = context.warnings.filter(warning => /unavailable|failed|could not|error/i.test(warning));
  const budgetUnavailable = sourceErrors.some(warning => /budget/i.test(warning));
  const materials = context.confirmed_components.filter(piece => ['make', 'alter'].includes(piece.value.plan) && !piece.value.material.trim());
  const steps: WorkflowStep[] = [
    { id: 'brief', title: 'Save your project brief', status: context.briefing ? 'ready' : 'needs_review',
      detail: context.briefing ? 'Saved description, budget, skill and target date.' : 'Save a description or reference image. Manual entry is available.' },
    { id: 'character', title: 'Choose a character or keep your own design', status: target ? 'ready' : 'optional',
      detail: target ? `Current target: ${target}.` : 'Compare character matches, or describe your own design in the brief.' },
    { id: 'review', title: 'Check and confirm costume pieces', status: !context.briefing ? 'waiting' : confirmed ? 'ready' : 'needs_review',
      detail: confirmed ? `${context.confirmed_components.length} pieces confirmed for the current reference.` : 'Review detected pieces or enter them manually, then confirm. Old reference confirmations cannot be reused.' },
    { id: 'preview', title: 'See your look on the model', status: 'optional',
      detail: 'Compare owned pieces and missing targets. Previewing does not approve resources or change ownership.' },
    { id: 'budget', title: 'Review budget ceilings and spending', status: !confirmed ? 'waiting' : plan && !missingAllocations && !budgetUnavailable ? 'ready' : 'needs_review',
      detail: budgetUnavailable ? 'Saved budget could not be loaded. Open Budget and reload before making changes.' : plan ? `${missingAllocations ? `${missingAllocations} confirmed pieces need allocations. ` : ''}Saved spending: PHP ${(context.budget.actual_centavos! / 100).toFixed(2)}. Ceilings are not supplier prices.` : 'Review suggested ceilings and save. Record costs to test rebalance, raise total, cheaper option and accept overspend.' },
    { id: 'attire', title: 'Review attire and material options', status: 'optional',
      detail: materials.length ? `${materials.length} MAKE/ALTER pieces have no selected material. Only approved catalog entries can be recommended; unavailable prices stay unknown.` : 'Inspect component details and approved catalog materials when needed. Material choice does not approve a task plan.' },
    { id: 'build', title: 'Review approaches and save a task plan', status: !confirmed || !context.inventory_loaded ? 'waiting' : changedComponents.length || missingComponents.length || !activeTasks.length ? 'needs_review' : 'ready',
      detail: !context.inventory_loaded ? 'Wait for inventory to load before preparing a plan.' : changedComponents.length ? `${changedComponents.length} affected pieces need task review. Completed, locked, edited and unrelated work is preserved.` : missingComponents.length ? `${missingComponents.length} pieces have no active tasks. Review the automatically prepared initial plan or prepare a local proposal.` : `${activeTasks.length} active tasks. Edit effort and weekly availability to review dated scheduling.` },
  ];
  const next = !context.briefing ? 'brief' : !confirmed ? 'review' : !context.inventory_loaded ? 'context' : budgetUnavailable || !plan || missingAllocations ? 'budget' : changedComponents.length || missingComponents.length || !activeTasks.length ? 'build' : null;
  return { steps, next: next as WorkflowAction | null, changedComponents, missingComponents, sourceErrors,
    inventoryNote: !context.inventory_loaded ? 'Inventory is loading.' : context.inventory_offline ? 'Inventory is cached. Refresh it before relying on availability.' : `${context.inventory.length} inventory records loaded. Suitability still needs your review.` };
}
