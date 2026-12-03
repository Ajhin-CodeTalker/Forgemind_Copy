/** RGB histograms and foreground fill from a center crop, shared by photo matching tests. */
export function photoFeatures(rgba: ArrayLike<number>): number[] | null {
  const bins = Array(12).fill(0); let count = 0, seen = 0, edges = 0, pairs = 0;
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    seen++; const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
    if ((i / 4) % 80 !== 0) { pairs++; if (Math.abs(r - rgba[i - 4]) + Math.abs(g - rgba[i - 3]) + Math.abs(b - rgba[i - 2]) > 90) edges++; }
    if (rgba[i + 3] < 128 || Math.max(r, g, b) - Math.min(r, g, b) < 24 || Math.max(r, g, b) < 32) continue;
    count++; bins[Math.min(3, Math.floor(r / 64))]++; bins[4 + Math.min(3, Math.floor(g / 64))]++; bins[8 + Math.min(3, Math.floor(b / 64))]++;
  }
  return count ? [...bins.map(n => n / count), count / Math.max(1, seen), edges / Math.max(1, pairs)] : null;
}
export interface PhotoIndexEntry { label: string; features: number[] }
export function nearestPhoto(features: number[], index: PhotoIndexEntry[]) {
  const neighbors: { label: string; distance: number }[] = [];
  for (const candidate of index) {
    if (candidate.features.length !== features.length) continue;
    const distance = Math.sqrt(features.reduce((sum, value, i) => sum + (value - candidate.features[i]) ** 2, 0) / features.length);
    neighbors.push({ label: candidate.label, distance });
  }
  const close = neighbors.sort((a, b) => a.distance - b.distance).slice(0, 5).filter(n => n.distance <= 0.16);
  if (!close.length) return null;
  const labels = new Map<string, { count: number; distance: number }>();
  for (const item of close) { const current = labels.get(item.label) ?? { count: 0, distance: 0 }; current.count++; current.distance += item.distance; labels.set(item.label, current); }
  const ranked = [...labels.entries()].sort((a, b) => b[1].count - a[1].count || a[1].distance / a[1].count - b[1].distance / b[1].count);
  return { label: ranked[0][0], distance: ranked[0][1].distance / ranked[0][1].count, confidence: ranked[0][1].count / close.length };
}
