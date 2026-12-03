/** Inspect encoded bytes instead of relabeling HEIC/PNG as JPEG. No network upload. */
export function imageMime(base64: string): string | null {
  if (base64.startsWith('/9j/')) return 'image/jpeg';
  if (base64.startsWith('iVBORw0KGgo')) return 'image/png';
  // RIFF....WEBP
  if (base64.startsWith('UklGR') && atob(base64.slice(0, 24)).slice(8, 12) === 'WEBP') return 'image/webp';
  return null;
}
export function checkedImageData(base64: string, maxBytes: number) {
  if (!base64 || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64) || base64.length % 4) throw Error('The selected image could not be decoded.');
  const mime = imageMime(base64), bytes = base64.length * 3 / 4 - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0);
  if (!mime) throw Error('This image encoding is unsupported. Export HEIC/AVIF to JPEG or PNG, then choose it again.');
  if (bytes > maxBytes) throw Error(`The image exceeds ${Math.floor(maxBytes / 1024)} KB. Export a smaller JPEG or PNG and try again.`);
  return `data:${mime};base64,${base64}`;
}
