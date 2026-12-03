/** Platform-independent color-wheel math. */
export function wheelSize(width: number): number { return Math.max(1, Math.min(width - 48, 240)); }
export function colorFromWheel(x: number, y: number, size: number, brightness: number): string {
  const dx = x - size / 2, dy = y - size / 2;
  const hue = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
  const saturation = Math.min(1, Math.hypot(dx, dy) / (size / 2));
  const value = Math.max(0, Math.min(1, brightness));
  const chroma = value * saturation, sector = hue / 60, second = chroma * (1 - Math.abs(sector % 2 - 1));
  const rgb = sector < 1 ? [chroma, second, 0] : sector < 2 ? [second, chroma, 0] : sector < 3 ? [0, chroma, second] : sector < 4 ? [0, second, chroma] : sector < 5 ? [second, 0, chroma] : [chroma, 0, second];
  return '#' + rgb.map(v => Math.round((v + value - chroma) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
