import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';
import type { ItemDescription } from '../utils/itemSuggestion';

/** Called only after the user confirms this particular photo send. */
export async function describeItemPhoto(uri: string): Promise<ItemDescription> {
  const token = await AsyncStorage.getItem('@forgemind:session_token');
  if (!token) throw Error('Sign in to analyze the photo.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const privatePhoto = uri.startsWith(`${API_BASE_URL.replace(/\/+$/, '')}/inventory/photos/`);
    const photo = await fetch(uri, { headers: privatePhoto ? { Authorization: `Bearer ${token}` } : undefined, signal: controller.signal });
    if (!photo.ok) throw Error('Photo unavailable.');
    const blob = await photo.blob();
    const form = new FormData();
    form.append('image', blob, blob.type === 'image/png' ? 'item.png' : 'item.jpg');
    form.append('consent', 'true'); form.append('itemPhoto', 'true');
    const response = await fetch(`${API_BASE_URL}/api/outfit/item-photo`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form, signal: controller.signal });
    if (!response.ok) throw Error('AI scan unavailable; review saved details.');
    const value = await response.json();
    const d = value?.description;
    if (value?.status !== 'available' || !d || !['wig', 'top', 'bottom', 'shoes', 'accessory'].includes(d.category) || typeof d.colorName !== 'string' || !/^#[0-9a-f]{6}$/i.test(d.colorHex) || typeof d.length !== 'string' || typeof d.style !== 'string' || (d.tipColorHex !== null && !/^#[0-9a-f]{6}$/i.test(d.tipColorHex)) || (d.tipColorHex === null) !== (d.tipColorName === null)) throw Error('AI scan unavailable; review saved details.');
    return { category: d.category, colorName: d.colorName, colorHex: d.colorHex, tipColorName: d.tipColorName, tipColorHex: d.tipColorHex, hair: d.category === 'wig' ? { length: d.length, style: d.style, bangs: 'unknown' } : null, confidence: 0.5 };
  } catch { throw Error('AI scan unavailable; review saved details.'); }
  finally { clearTimeout(timer); }
}
