import labels from '../data/colorLabels.json';
import { hexToLab, deltaE } from './colorSpace';

/** Display labels always follow the hex, including after a user correction. */
export function getColorName(_paletteId: string | undefined, hex: string): string {
  // Find nearest by Lab distance
  const targetLab = hexToLab(hex);
  let nearest = labels[0];
  let minDist = deltaE(targetLab, hexToLab(nearest.hex));
  for (const color of labels.slice(1)) {
    const dist = deltaE(targetLab, hexToLab(color.hex));
    if (dist < minDist) {
      minDist = dist;
      nearest = color;
    }
  }
  return nearest.name;
}

/** One swatch per display name; prefer the higher known share, otherwise first. */
export function getColorSwatches(colors: { hex: string; share?: number }[]) {
  const swatches = new Map<string, { hex: string; share?: number; name: string }>();
  for (const color of colors) {
    const name = getColorName(undefined, color.hex);
    const previous = swatches.get(name);
    if (!previous || (color.share !== undefined && (previous.share === undefined || color.share > previous.share))) {
      swatches.set(name, { ...color, name });
    }
  }
  return [...swatches.values()];
}
