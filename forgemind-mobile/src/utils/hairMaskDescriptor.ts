import { deltaE, hexToLab, labToHex, rgbToHex } from './colorSpace';
import { getColorName } from './colorNames';

export type HairLength = 'short' | 'chin' | 'shoulder' | 'long';
export type HairStyle = 'straight' | 'bob' | 'ponytail' | 'spiky' | 'twin-tail' | 'wavy-curly';
export interface HairDescriptor { colorHex: string; colorName: string; tipHex?: string; length: HairLength; style: HairStyle; confidence: 'low' }

/** Measure only pixels selected by a caller-provided hair mask. Heuristic results require review. */
export function describeHairMask(rgba: ArrayLike<number>, mask: ArrayLike<number>, width: number, height: number, imageHeightOverWidth = height / width): HairDescriptor | null {
  try {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 8 || height < 8 || rgba.length < width * height * 4 || mask.length < width * height) return null;
    const points: number[] = [];
    for (let i = 0; i < width * height; i++) if (mask[i] && rgba[i * 4 + 3] >= 128) points.push(i);
    if (points.length < Math.max(16, width * height * .002)) return null;
    const xs = points.map(i => i % width), ys = points.map(i => Math.floor(i / width));
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const rows = Array.from({length: y1-y0+1}, () => [] as number[]);
    for (const i of points) rows[Math.floor(i / width) - y0].push(i % width);
    const bins = new Map<string, { lab: [number, number, number]; count: number }>();
    for (const i of points) {
      const lab = hexToLab(rgbToHex(rgba[i*4], rgba[i*4+1], rgba[i*4+2]));
      const key = lab.map(v => Math.round(v / 12)).join(',');
      const previous = bins.get(key);
      if (previous) { previous.lab = previous.lab.map((v, j) => (v * previous.count + lab[j]) / (previous.count + 1)) as [number,number,number]; previous.count++; }
      else bins.set(key, {lab, count: 1});
    }
    const ranked = [...bins.values()].sort((a,b) => b.count-a.count);
    const colorHex = labToHex(...ranked[0].lab);
    const bottom = points.filter(i => Math.floor(i / width) >= y0 + (y1-y0)*.75);
    let tipHex: string | undefined;
    if (bottom.length >= 16) {
      const avg = bottom.reduce((sum, i) => {const lab=hexToLab(rgbToHex(rgba[i*4],rgba[i*4+1],rgba[i*4+2]));return sum.map((v,j)=>v+lab[j]);}, [0,0,0]).map(v=>v/bottom.length) as [number,number,number];
      if (deltaE(ranked[0].lab, avg) >= 20) tipHex = labToHex(...avg);
    }
    const aspect = ((y1-y0+1) / height) / Math.max(1 / width, (x1-x0+1) / width) * imageHeightOverWidth;
    const length: HairLength = aspect < .8 ? 'short' : aspect < 1.1 ? 'chin' : aspect < 1.5 ? 'shoulder' : 'long';
    const lower = rows.slice(Math.floor(rows.length*.55));
    const split = lower.filter(row => {if (row.length < 4) return false; const sorted=[...row].sort((a,b)=>a-b); return sorted.some((x,i)=>i>0 && x-sorted[i-1] > (x1-x0+1)*.18);}).length / Math.max(1,lower.length);
    const widths = rows.map(row => row.length ? Math.max(...row)-Math.min(...row)+1 : 0);
    const variation = widths.slice(1).reduce((s,v,i)=>s+Math.abs(v-widths[i]),0) / Math.max(1,widths.length*(x1-x0+1));
    const style: HairStyle = split > .45 ? 'twin-tail' : variation > .14 ? 'spiky' : length === 'chin' ? 'bob' : 'straight';
    return {colorHex, colorName:getColorName(undefined,colorHex), ...(tipHex ? {tipHex} : {}), length, style, confidence:'low'};
  } catch { return null; }
}
