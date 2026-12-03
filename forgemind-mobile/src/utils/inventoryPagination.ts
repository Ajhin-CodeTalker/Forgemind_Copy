/** Clamp the requested page as records change, without dropping any records. */
export function inventoryPage<T>(items: readonly T[], requestedPage: number) {
  const pageSize = 5;
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.max(1, Math.min(pages, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1));
  const offset = (page - 1) * pageSize;
  const visible = items.slice(offset, offset + pageSize);
  return { items: visible, total, pages, page, start: total ? offset + 1 : 0, end: offset + visible.length };
}
