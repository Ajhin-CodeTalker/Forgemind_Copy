/** Choose the most common colorful pixels from the central image area. */
export function dominantPhotoColor(rgba: ArrayLike<number>): string | null {
  const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
    if (rgba[i + 3] < 128 || Math.max(r, g, b) - Math.min(r, g, b) < 24 || Math.max(r, g, b) < 32) continue;
    const key = [r, g, b].map(v => Math.floor(v / 32)).join(',');
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    bucket.count++; bucket.r += r; bucket.g += g; bucket.b += b; buckets.set(key, bucket);
  }
  const best = [...buckets.values()].sort((a, b) => b.count - a.count)[0];
  return best ? '#' + [best.r, best.g, best.b].map(v => Math.round(v / best.count).toString(16).padStart(2, '0')).join('').toUpperCase() : null;
}
