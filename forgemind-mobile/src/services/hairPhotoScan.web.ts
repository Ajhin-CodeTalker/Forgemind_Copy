import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';
import extraction from '../config/extraction.json';
import { describeHairMask, type HairDescriptor } from '../utils/hairMaskDescriptor';
import type { HairMask } from './hairPhotoScan';

async function pixels(uri: string, mask: HairMask): Promise<HairDescriptor | null> {
  if (mask.encoding !== 'base64-bitset-msb' || mask.width !== 64 || mask.height !== 64) return null;
  const bytes = atob(mask.data);
  if (bytes.length !== 512) return null;
  const bits = new Uint8Array(4096);
  for (let i = 0; i < bits.length; i++) bits[i] = (bytes.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1;
  const image = new Image(); image.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Photo unavailable')); image.src = uri; });
  const canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 64;
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, 64, 64);
  return describeHairMask(ctx.getImageData(0, 0, 64, 64).data, bits, 64, 64, image.naturalHeight / image.naturalWidth);
}
export async function describeReferenceHair(uri: string, mask: HairMask | null | undefined): Promise<HairDescriptor | null> {
  try { return mask ? await pixels(uri, mask) : null; } catch { return null; }
}
export async function scanInventoryHair(uri: string): Promise<HairDescriptor | null> {
  let objectUrl: string | undefined;
  try {
    const isPrivate = uri.startsWith(`${API_BASE_URL.replace(/\/+$/, '')}/inventory/photos/`);
    const token = isPrivate ? await AsyncStorage.getItem('@forgemind:session_token') : null;
    if (isPrivate && !token) return null;
    const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const photo = await fetch(uri, {headers: token ? {Authorization: `Bearer ${token}`} : undefined, signal: controller.signal});
      if (!photo.ok) return null;
      const blob = await photo.blob(); objectUrl = URL.createObjectURL(blob);
      const form = new FormData(); form.append('image', blob, 'inventory.jpg');
      const base = (process.env.EXPO_PUBLIC_EXTRACTION_URL || `http://localhost:${extraction.port}`).replace(/\/$/, '');
      const response = await fetch(`${base}/api/extract-inventory-hair`, {method:'POST', body:form, signal:controller.signal});
      if (!response.ok) return null;
      const result = await response.json();
      return result.hair_mask ? await pixels(objectUrl, result.hair_mask) : null;
    } finally { clearTimeout(timer); }
  } catch { return null; } finally { if (objectUrl) URL.revokeObjectURL(objectUrl); }
}
