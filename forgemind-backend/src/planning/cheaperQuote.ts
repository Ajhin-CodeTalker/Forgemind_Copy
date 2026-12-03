import { editPlannedCost, validateState, type ProjectPlanState } from './engine';

/** Alternative total quote; spent money is sunk, never counted as recoverable savings. */
export function applyCheaperQuote(state: ProjectPlanState, slotId: string, total: number) {
  validateState(state);
  const slot = state.slots[slotId];
  if (!slot || slot.bought || slot.planned === null || !Number.isSafeInteger(total) || total < 0 || total >= slot.planned || total < slot.spent) throw Error('invalid_alternative_quote');
  return editPlannedCost(state, slotId, total);
}
