/** Budget plans use authenticated /planning routes with local account/project links. */
export function validatePlanningCapabilities(value: unknown): { budgetPlanning: boolean } {
  if (!value || typeof (value as { budgetPlanning?: unknown }).budgetPlanning !== 'boolean') {
    throw new Error('Invalid planning capabilities.');
  }
  return value as { budgetPlanning: boolean };
}

export const planningCapabilities = validatePlanningCapabilities({ budgetPlanning: true });
