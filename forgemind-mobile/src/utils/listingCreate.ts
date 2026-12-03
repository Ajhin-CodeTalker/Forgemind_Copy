export const ITEM_REQUIRED_MESSAGE = 'Pick an item from your inventory to list.';
export const LISTING_ERROR_MESSAGE = 'Failed to create listing. Please try again.';
export function buildListingItemPayload(type: string, itemId?: string): { item_id?: string } | null {
  if (type === 'commission') return {};
  if (['sell', 'buy', 'trade', 'both'].includes(type)) return itemId?.trim() ? { item_id: itemId.trim() } : null;
  return {};
}
export function listingCreateErrorMessage(body: unknown): string {
  if (body && typeof body === 'object') {
    const data = body as { error?: unknown; message?: unknown };
    if (data.error === 'item_required') return ITEM_REQUIRED_MESSAGE;
    if (typeof data.message === 'string' && data.message.trim()) return data.message;
  }
  return LISTING_ERROR_MESSAGE;
}
