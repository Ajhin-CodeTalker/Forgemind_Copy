import AsyncStorage from '@react-native-async-storage/async-storage';
import type { InventorySetData, OwnedAttire } from '../types/owned-attire';

// Temporary device-local metadata. The inventory server does not persist sets yet.
const key = (account: string, id: string) => `@forgemind:inventory-set:v1:${encodeURIComponent(account.toLowerCase())}:${id}`;
const appearanceKey = (account: string, id: string) => `@forgemind:inventory-appearance:v1:${encodeURIComponent(account.toLowerCase())}:${id}`;
export async function saveInventoryAppearance(account: string, id: string, appearance: OwnedAttire['confirmedAppearance']): Promise<void> {
  if (appearance) await AsyncStorage.setItem(appearanceKey(account, id), JSON.stringify(appearance));
  else await AsyncStorage.removeItem(appearanceKey(account, id));
}
export async function saveInventorySet(account: string, id: string, data: InventorySetData): Promise<void> {
  await AsyncStorage.setItem(key(account, id), JSON.stringify(data));
}
export async function withInventorySets(account: string, items: OwnedAttire[]): Promise<OwnedAttire[]> {
  return Promise.all(items.map(async item => {
    const [raw, appearanceRaw] = await Promise.all([AsyncStorage.getItem(key(account, item.attire_id)), AsyncStorage.getItem(appearanceKey(account, item.attire_id))]);
    let result: OwnedAttire = !raw && item.auto_categorized_style === 'local scan unavailable' ? { ...item, kind: 'unsure' } : item;
    try { if (raw) result = { ...result, ...JSON.parse(raw) }; } catch { /* Ignore damaged metadata. */ }
    try {
      const appearance = appearanceRaw && JSON.parse(appearanceRaw);
      if (appearance && typeof appearance.template === 'string' && /^#[0-9a-f]{6}$/i.test(appearance.color)) result = { ...result, confirmedAppearance: appearance };
    } catch { /* Ignore damaged metadata. */ }
    return result;
  }));
}
