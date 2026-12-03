export class InventoryValidationError extends Error {}
export function validateItemIdentity(input: { original_input_text?: unknown; auto_categorized_type?: unknown }, partial = false): void {
  if (!partial || input.original_input_text !== undefined) {
    if (typeof input.original_input_text !== 'string' || !input.original_input_text.trim() || input.original_input_text.trim().toLowerCase() === 'null') throw new InventoryValidationError('Enter an item name or description.');
  }
  if (!partial || input.auto_categorized_type !== undefined) {
    if (typeof input.auto_categorized_type !== 'string' || !input.auto_categorized_type.trim() || input.auto_categorized_type.trim().toLowerCase() === 'null') throw new InventoryValidationError('Choose an item category.');
  }
}
