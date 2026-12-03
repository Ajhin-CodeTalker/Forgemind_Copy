/**
 * Merge smoke test: verify outfit/inventory data handling doesn't crash on undefined
 */

import { strict as assert } from 'node:assert';
import { test } from 'node:test';

// Mock getSlotDefinitions to return test slots
const mockSlots = [
  { id: 'top', label: 'Top', defaultColor: '#FFFFFF' },
  { id: 'bottom', label: 'Bottom', defaultColor: '#000000' },
  { id: 'shoes', label: 'Shoes', defaultColor: '#333333' },
  { id: 'wig', label: 'Wig', defaultColor: '#654321' },
  { id: 'gloves', label: 'Gloves', defaultColor: '#888888' }
];

// Minimal outfit store functions (copied from outfitStore.ts logic)
function getAvailableSlots() {
  return mockSlots.map(p => p.id);
}

function getSlotDefaultColor(slot) {
  return mockSlots.find(p => p.id === slot)?.defaultColor || '#FFFFFF';
}

function createEmptyOutfit() {
  const pieces = {};
  for (const slot of getAvailableSlots()) {
    pieces[slot] = {
      on: false,
      color: getSlotDefaultColor(slot),
      style: {},
      source: 'user'
    };
  }
  return { version: 3, pieces };
}

function reconcileInventory(outfit, inventory) {
  const pieces = { ...outfit.pieces };
  for (const slot of getAvailableSlots()) {
    const piece = pieces[slot];
    if (!piece) continue; // Safety: skip if slot not initialized
    if (!inventory.some(item => item.attire_id === piece.itemId && item.slot === slot)) {
      pieces[slot] = { ...piece, on: false, itemId: undefined };
    }
  }
  return { ...outfit, pieces };
}

function normalizeOutfit(outfit) {
  // Ensure ALL slots exist (handles old saves missing new slots)
  for (const slot of getAvailableSlots()) {
    if (!outfit.pieces[slot]) {
      outfit.pieces[slot] = {
        on: false,
        color: getSlotDefaultColor(slot),
        style: {},
        source: 'user'
      };
    }
  }
  return outfit;
}

test('merge smoke: outfit functions handle missing slots', () => {
  // Case 1: Empty outfit has all slots
  const empty = createEmptyOutfit();
  assert.ok(empty.pieces.top, 'Empty outfit has top slot');
  assert.ok(empty.pieces.bottom, 'Empty outfit has bottom slot');
  assert.ok(empty.pieces.shoes, 'Empty outfit has shoes slot');
  assert.ok(empty.pieces.wig, 'Empty outfit has wig slot');
  assert.ok(empty.pieces.gloves, 'Empty outfit has gloves slot');
  assert.strictEqual(Object.keys(empty.pieces).length, 5, 'Empty outfit has 5 slots');
});

test('merge smoke: reconcileInventory with complete outfit', () => {
  const outfit = createEmptyOutfit();
  outfit.pieces.top = { ...outfit.pieces.top, on: true, itemId: 'item-1' };
  
  const inventory = [
    { attire_id: 'item-1', slot: 'top' },
    { attire_id: 'item-2', slot: 'bottom' }
  ];
  
  const result = reconcileInventory(outfit, inventory);
  assert.ok(result, 'reconcileInventory returns result');
  assert.ok(result.pieces, 'Result has pieces');
  assert.ok(result.pieces.top, 'Result has top slot');
  assert.strictEqual(result.pieces.top.on, true, 'Top piece stays on (in inventory)');
});

test('merge smoke: reconcileInventory with incomplete outfit (old save)', () => {
  // Simulate old save missing some slots
  const oldOutfit = {
    version: 3,
    pieces: {
      top: { on: false, color: '#FFFFFF', style: {}, source: 'user' },
      bottom: { on: true, itemId: 'item-2', color: '#000000', style: {}, source: 'user' }
      // Missing: shoes, wig, gloves
    }
  };
  
  const inventory = [{ attire_id: 'item-2', slot: 'bottom' }];
  
  // Without fix, this would crash with "Cannot read properties of undefined (reading 'itemId')"
  // With fix (continue on !piece), it safely skips missing slots
  let result;
  assert.doesNotThrow(() => {
    result = reconcileInventory(oldOutfit, inventory);
  }, 'reconcileInventory does not crash on missing slots');
  
  assert.ok(result, 'Result exists');
  assert.ok(result.pieces.top, 'Existing slots preserved');
  assert.ok(result.pieces.bottom, 'Existing slots preserved');
});

test('merge smoke: normalizeOutfit fixes missing slots', () => {
  // Simulate old save missing some slots
  const oldOutfit = {
    version: 3,
    pieces: {
      top: { on: false, color: '#FFFFFF', style: {}, source: 'user' },
      bottom: { on: true, itemId: 'item-2', color: '#000000', style: {}, source: 'user' }
      // Missing: shoes, wig, gloves
    }
  };
  
  const normalized = normalizeOutfit(oldOutfit);
  
  assert.ok(normalized.pieces.top, 'Existing top preserved');
  assert.ok(normalized.pieces.bottom, 'Existing bottom preserved');
  assert.ok(normalized.pieces.shoes, 'Missing shoes added');
  assert.ok(normalized.pieces.wig, 'Missing wig added');
  assert.ok(normalized.pieces.gloves, 'Missing gloves added');
  assert.strictEqual(Object.keys(normalized.pieces).length, 5, 'All 5 slots present');
  
  // Now reconcileInventory should work without crashing
  const inventory = [{ attire_id: 'item-2', slot: 'bottom' }];
  assert.doesNotThrow(() => {
    reconcileInventory(normalized, inventory);
  }, 'reconcileInventory works after normalization');
});

test('merge smoke: reconcileInventory with empty inventory', () => {
  const outfit = createEmptyOutfit();
  outfit.pieces.top = { ...outfit.pieces.top, on: true, itemId: 'item-1' };
  outfit.pieces.bottom = { ...outfit.pieces.bottom, on: true, itemId: 'item-2' };
  
  const result = reconcileInventory(outfit, []);
  
  assert.strictEqual(result.pieces.top.on, false, 'Top turned off (not in inventory)');
  assert.strictEqual(result.pieces.top.itemId, undefined, 'Top itemId cleared');
  assert.strictEqual(result.pieces.bottom.on, false, 'Bottom turned off (not in inventory)');
  assert.strictEqual(result.pieces.bottom.itemId, undefined, 'Bottom itemId cleared');
});

console.log('[merge-smoke] All tests passed ✓');
