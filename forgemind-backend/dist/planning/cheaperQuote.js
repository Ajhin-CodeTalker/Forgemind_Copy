"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyCheaperQuote = applyCheaperQuote;
const engine_1 = require("./engine");
/** Alternative total quote; spent money is sunk, never counted as recoverable savings. */
function applyCheaperQuote(state, slotId, total) {
    (0, engine_1.validateState)(state);
    const slot = state.slots[slotId];
    if (!slot || slot.bought || slot.planned === null || !Number.isSafeInteger(total) || total < 0 || total >= slot.planned || total < slot.spent)
        throw Error('invalid_alternative_quote');
    return (0, engine_1.editPlannedCost)(state, slotId, total);
}
//# sourceMappingURL=cheaperQuote.js.map