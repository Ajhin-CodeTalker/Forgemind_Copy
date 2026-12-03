import AsyncStorage from '@react-native-async-storage/async-storage';
import type { InventorySetData, OwnedAttire } from '../types/owned-attire';

// Temporary device-local metadata. The inventory server does not persist sets yet.
const key = (account: string, id: string) => `@forgemind:inventory-set:v1:${encodeURIComponent(account.toLowerCase())}:${id}`;
export async function saveInventorySet(account: string, id: string, data: InventorySetData): Promise<void> {
  await AsyncStorage.setItem(key(account, id), JSON.stringify(data));
}
export async function withInventorySets(account: string, items: OwnedAttire[]): Promise<OwnedAttire[]> {
  return Promise.all(items.map(async item => {
    const raw = await AsyncStorage.getItem(key(account, item.attire_id));
    if (!raw) return item.auto_categorized_style === 'local scan unavailable' ? { ...item, kind: 'unsure' } : item;
    try { return { ...item, ...JSON.parse(raw) }; } catch { return item; }
  }));
}
