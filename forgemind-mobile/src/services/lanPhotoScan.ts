import { Platform } from 'react-native';
import { API_BASE_URL } from '../config/api';
import type { AttireCategory } from '../types/owned-attire';
import type { ReferenceResult } from '../types/referenceExtraction';

/** The service is used only after the user allows photo scanning. */
export async function scanOnLan(uri: string): Promise<{ type: AttireCategory; color: string; style: string } | null> {
  const configured = process.env.EXPO_PUBLIC_EXTRACTION_URL;
  const origin = configured || API_BASE_URL.replace(/:\d+\/?$/, ':5055');
  if (Platform.OS !== 'web' && /localhost|127\.0\.0\.1/.test(origin)) return null;
  const data = new FormData();
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob(); data.append('image', blob, 'photo.jpg');
  } else data.append('image', { uri, name: 'photo.jpg', type: 'image/jpeg' } as any);
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(`${origin.replace(/\/$/, '')}/api/extract-reference`, { method: 'POST', body: data, signal: controller.signal });
    if (!response.ok) return null;
    const result = await response.json() as ReferenceResult;
    const component = result.components?.filter(piece => piece.colors?.length).sort((a, b) => Number(!!b.style) - Number(!!a.style) || (b.colors[0]?.share ?? 0) - (a.colors[0]?.share ?? 0))[0];
    if (!component) return null;
    const type: AttireCategory = component.type === 'shoes' ? 'footwear' : component.type === 'gloves' ? 'accessory' : component.type;
    return { type, color: component.colors[0].hex, style: component.style ?? '' };
  } catch { return null; } finally { clearTimeout(timer); }
}
