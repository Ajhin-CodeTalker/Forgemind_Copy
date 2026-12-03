import { recordSpend, setActualTotal, validateState, type ProjectPlanState } from './engine';

export interface Expense { id: string; slot_id: string; amount: number; label: string; deleted: boolean }
/** The append-only ledger retains every revision, including expense deletion. */
export function addExpense(state: ProjectPlanState, slotId: string, amount: number, label: string) {
  if (!Number.isSafeInteger(amount) || amount <= 0 || !label.trim() || label.length > 300) throw Error('Invalid expense');
  const next = recordSpend(state, slotId, amount);
  next.expenses = [...(state.expenses ?? []), { id: `expense-v${state.ledger_version + 1}`, slot_id: slotId, amount, label: label.trim(), deleted: false }];
  validateState(next); return next;
}
export function changeExpense(state: ProjectPlanState, id: string, amount: number | null, label?: string) {
  validateState(state);
  const expense = state.expenses?.find(e => e.id === id && !e.deleted);
  if (!expense || amount !== null && (!Number.isSafeInteger(amount) || amount <= 0) || label !== undefined && (!label.trim() || label.length > 300)) throw Error('Invalid expense edit');
  const total = state.slots[expense.slot_id].spent - expense.amount + (amount ?? 0);
  if (total < 0) throw Error('Actual total was corrected; reconcile expenses before editing this record');
  // Validate the replacement total with the revised itemized records together.
  const next = setActualTotal({...state,expenses:undefined}, expense.slot_id, total);
  next.expenses = state.expenses!.map(e => e.id === id ? { ...e, amount: amount ?? e.amount, label: label?.trim() ?? e.label, deleted: amount === null } : e);
  validateState(next); return next;
}
