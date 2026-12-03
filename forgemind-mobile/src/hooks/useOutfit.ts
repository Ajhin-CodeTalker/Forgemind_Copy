/** One account/project outfit, independent of the selected body and camera. */
import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BaseBodySelection } from '../constants/bodyType';
import type { OwnedAttire } from '../types/owned-attire';
import { matchInventoryAsset } from '../utils/inventoryAssetMatch';
import { repairOutfitSelections } from '../utils/repairOutfitSelections';
import { disableOrphanSelections } from '../utils/disableOrphanSelections';
import { recordWornChange, saveNamedLook, switchLook, undoLook } from '../utils/savedLooks';
import {
  type OutfitState, type OutfitScope, getStorageKey, loadOutfit, saveOutfit, clearCorruptedOutfit,
  togglePiece, setPieceColor, setPieceStyle, applyItem, wearFullCostume,
  removeAllPieces, reconcileInventory, getSlotForItem,
} from '../utils/outfitStore';

const queues = new Map<string, Promise<unknown>>();
const listeners = new Map<string, Set<(outfit: OutfitState) => void>>();

export async function updateProjectOutfit<T>(scope: OutfitScope, change: (outfit: OutfitState) => { outfit: OutfitState; value: T }): Promise<T> {
  const key = getStorageKey(scope);
  const operation = (queues.get(key) ?? Promise.resolve()).catch(() => undefined).then(async () => {
    const next = change(await loadOutfit(AsyncStorage, scope));
    await saveOutfit(AsyncStorage, scope, next.outfit);
    listeners.get(key)?.forEach(receive => receive(next.outfit));
    return next.value;
  });
  queues.set(key, operation);
  try { return await operation; } finally { if (queues.get(key) === operation) queues.delete(key); }
}

export function useOutfit(bodyType: BaseBodySelection, projectId?: string, accountId?: string, inventory: OwnedAttire[] = []) {
  const scope = useMemo<OutfitScope>(() => projectId
    ? { type: 'project', projectId, accountId }
    : { type: 'body', bodyType, accountId }, [projectId, accountId, bodyType]);
  const key = accountId ? getStorageKey(scope) : '';
  const [state, setState] = useState<{ key: string; outfit: OutfitState | null }>({ key: '', outfit: null });
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [errorState, setError] = useState<{ key: string; message: string } | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    if (!key) return;
    setLoadingKey(key);
    setError(null);
    const subscribers = listeners.get(key) ?? new Set();
    const receive = (outfit: OutfitState) => { if (active) setState({ key, outfit }); };
    subscribers.add(receive); listeners.set(key, subscribers);
    (async () => {
      try {
        await queues.get(key)?.catch(() => undefined);
        let outfit = await loadOutfit(AsyncStorage, scope);
        outfit = await updateProjectOutfit(scope, current => {
          const next = repairOutfitSelections(disableOrphanSelections(current.body ? current : { ...current, body: bodyType }), current.body ?? bodyType);
          return { outfit: next, value: next };
        });
        receive(outfit);
      } catch (error) {
        if (active) setError({ key, message: `Could not load outfit. ${(error as Error).message}` });
      } finally {
        if (active) setLoadingKey(null);
      }
    })();
    return () => { active = false; subscribers.delete(receive); if (!subscribers.size) listeners.delete(key); };
  }, [key, revision, scope, bodyType]);

  const update = useCallback(async <T,>(change: (outfit: OutfitState) => { outfit: OutfitState; value: T }): Promise<T> => {
    if (!key) throw new Error('Sign in to wear your inventory items.');
    try {
      const result = await updateProjectOutfit(scope, change);
      setError(null);
      return result;
    } catch (error) {
      setError({ key, message: `Could not save outfit. ${(error as Error).message}` });
      throw error;
    }
  }, [key, scope, inventory]);

  const transform = (change: (outfit: OutfitState) => OutfitState) => update(outfit => ({ outfit: recordWornChange(outfit, change(outfit)), value: undefined }));
  const outfit = state.key === key && state.outfit ? reconcileInventory(state.outfit, inventory) : null;
  return {
    outfit,
    setBody: (body: BaseBodySelection) => update(outfit => ({ outfit: { ...outfit, body }, value: undefined })),
    setReferenceLook: (showReferenceLook: boolean) => update(outfit => ({ outfit: { ...outfit, showReferenceLook }, value: undefined })),
    setReferenceSelection: (id: string, changes: { template?: string; color?: string }) => update(outfit => ({ outfit: { ...outfit, referenceSelections: { ...outfit.referenceSelections, [id]: { ...outfit.referenceSelections?.[id], ...changes } } }, value: undefined })),
    setTemplateSelections: (change: (current: NonNullable<OutfitState['templateSelections']>) => NonNullable<OutfitState['templateSelections']>) => update(outfit => {
      const templateSelections = change(outfit.templateSelections ?? {});
      const itemSelections = { ...outfit.itemSelections };
      for (const [slot, selection] of Object.entries(templateSelections)) {
        if (selection.on) for (const [key, previous] of Object.entries(itemSelections)) if (key.endsWith(`:${slot}`) && previous.itemId !== selection.itemId && previous.on) itemSelections[key] = { ...previous, on: false };
        itemSelections[`${selection.itemId}:${slot}`] = selection;
      }
      return { outfit: { ...outfit, templateSelections, itemSelections }, value: undefined };
    }),
    saveLook: (name: string) => update(outfit => ({ outfit: saveNamedLook(outfit, name, `look-${Date.now()}`), value: undefined })),
    switchLook: (id: string) => update(outfit => ({ outfit: reconcileInventory(switchLook(outfit, id), inventory), value: undefined })),
    undo: () => update(outfit => ({ outfit: reconcileInventory(undoLook(outfit), inventory), value: undefined })),
    isLoading: !!key && (loadingKey === key || state.key !== key) && errorState?.key !== key,
    error: errorState?.key === key ? errorState.message : null,
    togglePiece: (slot: string, on: boolean) => transform(outfit => {
      const result = togglePiece(outfit, slot, on);
      const key = slot === 'wig' ? 'hair' : slot === 'shoes' ? 'feet' : slot === 'gloves' ? 'hands' : slot;
      const selection = result.templateSelections?.[key];
      return selection && selection.itemId === result.pieces[slot]?.itemId ? { ...result, templateSelections: { ...result.templateSelections, [key]: { ...selection, on } }, itemSelections: { ...result.itemSelections, [`${selection.itemId}:${key}`]: { ...selection, on } } } : result;
    }),
    setColor: (slot: string, color: string) => transform(outfit => setPieceColor(outfit, slot, color)),
    setStyle: (slot: string, name: string, value: string) => transform(outfit => setPieceStyle(outfit, slot, name, value)),
    wearItem: (item: OwnedAttire) => update(outfit => {
      if (!inventory.some(owned => owned.attire_id === item.attire_id)) throw new Error('This item is no longer in your inventory.');
      const result = applyItem(outfit, item.attire_id, getSlotForItem(item) ?? item.auto_categorized_type, item.auto_categorized_color,
        item.original_input_text || `${item.auto_categorized_color} ${item.auto_categorized_type}`);
      const slot = getSlotForItem(item);
      const templateSlot = slot === 'wig' ? 'hair' : slot === 'shoes' ? 'feet' : slot === 'gloves' ? 'hands' : slot;
      const templateSelections = { ...result.outfit.templateSelections };
      const group = (value: string) => ({ outer: 'top', cape: 'top', skirt: 'bottom' } as Record<string, string>)[value] ?? value;
      for (const [key, selection] of Object.entries(templateSelections)) if (templateSlot && group(key) === group(templateSlot) && selection.itemId !== item.attire_id) delete templateSelections[key];
      if (templateSlot && templateSelections[templateSlot]?.itemId === item.attire_id) templateSelections[templateSlot] = { ...templateSelections[templateSlot], on: result.action !== 'removed' };
      else if (templateSlot) delete templateSelections[templateSlot];
      for (const [key, selection] of Object.entries(result.outfit.itemSelections ?? {})) {
        if (selection.itemId !== item.attire_id) continue;
        const savedSlot = key.slice(`${item.attire_id}:`.length);
        if (savedSlot) templateSelections[savedSlot] = { ...selection, on: result.action !== 'removed' };
      }
      // Fallback: if no template selection matched, try matchInventoryAsset
      const itemSelections = { ...result.outfit.itemSelections };
      if (templateSlot) {
        for (const [key, selection] of Object.entries(itemSelections)) if (key.endsWith(`:${templateSlot}`) && selection.on) itemSelections[key] = { ...selection, on: false };
        if (templateSelections[templateSlot]) itemSelections[`${item.attire_id}:${templateSlot}`] = templateSelections[templateSlot];
      }
      let finalOutfit: OutfitState = { ...result.outfit, templateSelections, itemSelections };
      if (templateSlot && !templateSelections[templateSlot]?.itemId) {
        const match = result.action !== 'removed' && result.action !== 'no-slot' ? matchInventoryAsset(item, bodyType) : undefined;
        if (match) {
          finalOutfit = setPieceStyle(finalOutfit, match.slot, 'garment', match.id);
        }
      }
      return { outfit: recordWornChange(outfit, finalOutfit), value: result.message };
    }),
    wearFull: () => transform(outfit => wearFullCostume(outfit, inventory)),
    removeAll: () => transform(outfit => ({ ...removeAllPieces(outfit), templateSelections: Object.fromEntries(Object.entries(outfit.templateSelections ?? {}).map(([slot, selection]) => [slot, { ...selection, on: false }])), itemSelections: Object.fromEntries(Object.entries(outfit.itemSelections ?? {}).map(([key, selection]) => [key, { ...selection, on: false }])) })),
    reload: () => setRevision(value => value + 1),
    startNew: async () => {
      if (!key) throw new Error('Sign in to save an outfit.');
      try {
        await clearCorruptedOutfit(AsyncStorage, scope);
        setError(null);
        setRevision(value => value + 1);
      } catch (error) {
        setError({ key, message: `Could not reset outfit. ${(error as Error).message}` });
        throw error;
      }
    },
  };
}
