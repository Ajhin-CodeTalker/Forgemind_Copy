"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addExpense = addExpense;
exports.changeExpense = changeExpense;
const engine_1 = require("./engine");
/** The append-only ledger retains every revision, including expense deletion. */
function addExpense(state, slotId, amount, label) {
    if (!Number.isSafeInteger(amount) || amount <= 0 || !label.trim() || label.length > 300)
        throw Error('Invalid expense');
    const next = (0, engine_1.recordSpend)(state, slotId, amount);
    next.expenses = [...(state.expenses ?? []), { id: `expense-v${state.ledger_version + 1}`, slot_id: slotId, amount, label: label.trim(), deleted: false }];
    (0, engine_1.validateState)(next);
    return next;
}
function changeExpense(state, id, amount, label) {
    (0, engine_1.validateState)(state);
    const expense = state.expenses?.find(e => e.id === id && !e.deleted);
    if (!expense || amount !== null && (!Number.isSafeInteger(amount) || amount <= 0) || label !== undefined && (!label.trim() || label.length > 300))
        throw Error('Invalid expense edit');
    const total = state.slots[expense.slot_id].spent - expense.amount + (amount ?? 0);
    if (total < 0)
        throw Error('Actual total was corrected; reconcile expenses before editing this record');
    // Validate the replacement total with the revised itemized records together.
    const next = (0, engine_1.setActualTotal)({ ...state, expenses: undefined }, expense.slot_id, total);
    next.expenses = state.expenses.map(e => e.id === id ? { ...e, amount: amount ?? e.amount, label: label?.trim() ?? e.label, deleted: amount === null } : e);
    (0, engine_1.validateState)(next);
    return next;
}
//# sourceMappingURL=expenses.js.map