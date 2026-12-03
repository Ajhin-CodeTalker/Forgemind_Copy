import type { Project, Task, BudgetLineItem } from '../types/projects';
import type { PlanningBrief } from '../types/planningBrief';
import type { ReferenceReview } from '../types/referenceExtraction';
import type { OwnedAttire } from '../types/owned-attire';
import type { BudgetPlan } from './budgetGuidance';
import type { AiChoice } from './localAiConsent';
import { matchComponentResources } from './componentResources';
import { referenceReviewCurrent } from './referenceRecovery';

export interface SharedProjectSources {
  selectedCharacter?: { character_id: string; name: string; variant_name?: string; source: 'catalog' | 'custom' } | null;
  sourceErrors?: string[];
  account: string; backendUserId?: string; project: Project; brief: PlanningBrief | null;
  review: ReferenceReview | null; inventory: OwnedAttire[]; inventoryLoaded: boolean; inventoryOffline: boolean;
  budget: BudgetPlan | null; localBudget: BudgetLineItem[]; tasks: Task[]; consent: AiChoice | null; event: unknown;
}
/** A derived read model only. Unknowns stay null; it is never saved as another store. */
export function assembleProjectContext(s: SharedProjectSources) {
  if (!s.account || s.project.user_id.toLowerCase() !== s.account.toLowerCase()) throw new Error('Project does not belong to this account.');
  if (s.selectedCharacter && s.selectedCharacter.character_id !== (s.project.custom_character_id || s.project.character_id)) throw new Error('Character belongs to another project selection.');
  if (s.brief && (s.brief.brief_id !== s.project.reference_brief_id || s.brief.project_id && s.brief.project_id !== s.project.project_id)) throw new Error('Project and brief links disagree.');
  if (s.review && s.review.briefId !== s.project.reference_brief_id) throw new Error('Components belong to another brief.');
  const currentReference = referenceReviewCurrent(s.brief, s.review);
  if (s.budget?.plan.owner_user_id && s.budget.plan.owner_user_id !== s.backendUserId) throw new Error('Budget belongs to another account.');
  if (s.budget?.plan.project_id && s.budget.plan.project_id !== s.project.backend_project_id) throw new Error('Budget belongs to another backend project.');
  const inventory = s.inventory.filter(i => i.user_id === s.backendUserId || i.user_id.toLowerCase() === s.account.toLowerCase());
  const tasks = s.tasks.filter(t => t.project_id === s.project.project_id);
  const localBudget = s.localBudget.filter(b => b.project_id === s.project.project_id);
  const warnings = [!s.brief && 'Missing saved brief. Open Brief to save or repair it.',
    !s.project.backend_project_id && 'This local project has no verified backend project UUID. Budget is linked on this device only.',
    !s.inventoryLoaded && 'Inventory is loading.', s.inventoryOffline && 'Inventory is cached and may be out of date.',
    !!s.budget && localBudget.some(b => b.actual_amount > 0) && 'Legacy local expenses are separate from the guidance ledger; they are not added again.', !currentReference && 'Reference changed. Old components are preserved but excluded from confirmed planning until reviewed for the new image.', ...(s.sourceErrors ?? [])].filter((x): x is string => !!x);
  const actual = s.budget ? Object.values(s.budget.state.slots).reduce((n, b) => n + b.spent, 0) : null;
  const result = {
    schema_version: 1, account_identity:{email:s.account,user_id:s.backendUserId??null}, project: s.project, briefing: s.brief, selected_character: s.selectedCharacter ?? null,
    description: s.brief?.character_name ?? s.project.custom_character_name ?? null,
    preferences: s.brief?.preferences ?? [], resources: s.brief?.available_resources ?? (s.project.owned_items ? [s.project.owned_items] : []),
    tools: s.brief?.available_tools ?? [], event: s.event,
    reference: { brief_id: s.project.reference_brief_id ?? null, image: s.brief?.reference_image || null, local_consent: s.consent, hosted_consent: 'required_per_send' },
    review: s.review && !currentReference ? { ...s.review, confirmed: false } : s.review, detected_components: currentReference ? s.review?.result?.components ?? [] : [], confirmed_components: s.review?.confirmed && currentReference ? s.review.components : [],
    component_corrections: s.review?.components.map(c => ({ component_id: c.id, corrections: c.userCorrections })) ?? [],
    inventory, inventory_loaded: s.inventoryLoaded, inventory_offline: s.inventoryOffline,
    quantities: null, missing_resources: null,
    budget: { plan: s.budget, legacy_local_entries: localBudget, actual_centavos: actual,
      remaining_centavos: actual === null || !s.budget ? null : s.budget.state.budget_total - actual },
    planning: { tasks, approaches: s.review?.confirmed && currentReference ? s.review.components.map(c => ({ component_id: c.id, approach: c.value.plan })) : [],
      dependencies: tasks.map(t => ({ task_id: t.task_id, dependencies: t.dependencies ?? [] })),
      durations: tasks.map(t => ({ task_id: t.task_id, hours: t.estimated_time_hours ?? null })),
      requirements: tasks.map(t => ({ task_id: t.task_id, materials: t.required_materials ?? [], tools: t.required_tools ?? [] })) }, warnings,
  };
  // Exact local revision token. Never send this token or image data to an AI provider.
  const resource_matches=matchComponentResources(result.confirmed_components,inventory,s.project.project_id,result.tools);
  return { ...structuredClone(result), resource_matches, revision: JSON.stringify({...result,resource_matches}) };
}
export type SharedProjectContext = ReturnType<typeof assembleProjectContext>;
