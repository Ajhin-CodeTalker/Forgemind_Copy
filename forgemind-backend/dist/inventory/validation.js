"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryValidationError = void 0;
exports.validateItemIdentity = validateItemIdentity;
class InventoryValidationError extends Error {
}
exports.InventoryValidationError = InventoryValidationError;
function validateItemIdentity(input, partial = false) {
    if (!partial || input.original_input_text !== undefined) {
        if (typeof input.original_input_text !== 'string' || !input.original_input_text.trim() || input.original_input_text.trim().toLowerCase() === 'null')
            throw new InventoryValidationError('Enter an item name or description.');
    }
    if (!partial || input.auto_categorized_type !== undefined) {
        if (typeof input.auto_categorized_type !== 'string' || !input.auto_categorized_type.trim() || input.auto_categorized_type.trim().toLowerCase() === 'null')
            throw new InventoryValidationError('Choose an item category.');
    }
}
//# sourceMappingURL=validation.js.map