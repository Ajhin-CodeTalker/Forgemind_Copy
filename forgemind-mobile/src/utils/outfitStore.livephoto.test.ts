/**
 * Test live-photo-outfit v3 format compatibility
 * Bug D - Real data reproduction test
 */

import { loadOutfit, saveOutfit, type StorageAdapter, type OutfitScope } from './outfitStore';
import livePhotoV3Fixture from '../../tests/fixtures/outfit_live_photo_v3.json';

// Mock storage adapter
class MockStorage implements StorageAdapter {
  private store: Map<string, string> = new Map();

  async getItem(key: string): Promise<string | null> {
    return this.store.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.store.set(key, value);
  }

  async removeItem(key: string): Promise<void> {
    this.store.delete(key);
  }

  getAll(): Record<string, string> {
    return Object.fromEntries(this.store.entries());
  }
}

describe('live-photo-outfit v3 compatibility', () => {
  const TEST_SCOPE: OutfitScope = {
    type: 'project',
    projectId: 'test-project',
    accountId: 'test@example.com'
  };

  test('REPRODUCE BUG D: live-photo v3 format fails to load', async () => {
    const storage = new MockStorage();
    const key = '@forgemind:outfit:v3:test%40example.com:project:test-project';
    
    // Store the exact fixture from live-photo-outfit
    await storage.setItem(key, JSON.stringify(livePhotoV3Fixture));
    
    // This should FAIL with the original code
    await expect(loadOutfit(storage, TEST_SCOPE)).rejects.toThrow();
    
    console.log('✅ Bug reproduced: live-photo v3 format throws error');
  });

  test('AFTER FIX: live-photo v3 format loads successfully', async () => {
    const storage = new MockStorage();
    const key = '@forgemind:outfit:v3:test%40example.com:project:test-project';
    
    await storage.setItem(key, JSON.stringify(livePhotoV3Fixture));
    
    // After fix, this should succeed
    const outfit = await loadOutfit(storage, TEST_SCOPE);
    
    // Verify migration happened correctly
    expect(outfit.version).toBe(3);
    expect(outfit.body).toBe('male');
    expect(outfit.showReferenceLook).toBe(false); // Should default to false
    expect(outfit.referenceSelections).toEqual({}); // Should default to empty
    expect(outfit.templateSelections).toEqual({}); // Should default to empty
    expect(outfit.itemSelections).toEqual({}); // Should default to empty
    
    // Verify pieces were migrated
    expect(outfit.pieces.top).toBeDefined();
    expect(outfit.pieces.bottom).toBeDefined();
    expect(outfit.pieces.shoes).toBeDefined();
    expect(outfit.pieces.gloves).toBeDefined();
    
    // Verify wig -> hair slot mapping
    expect(outfit.pieces.hair).toBeDefined();
    expect(outfit.pieces.wig).toBeUndefined();
    
    // Verify colors were converted from hex
    expect(outfit.pieces.top.color).toMatch(/^#[0-9A-F]{6}$/); // Still hex format
    
    // Verify history was preserved
    expect(outfit.history).toBeDefined();
    expect(outfit.history!.length).toBeGreaterThan(0);
    
    // Verify backup was created
    const allKeys = storage.getAll();
    const backupKey = `${key}:backup-livephoto`;
    expect(allKeys[backupKey]).toBeDefined();
    
    console.log('✅ Live-photo v3 format loads successfully after migration');
  });

  test('already-migrated value loads unchanged', async () => {
    const storage = new MockStorage();
    const key = '@forgemind:outfit:v3:test%40example.com:project:test-project';
    
    // Load and migrate once
    await storage.setItem(key, JSON.stringify(livePhotoV3Fixture));
    const first = await loadOutfit(storage, TEST_SCOPE);
    
    // Load again - should not re-migrate
    const second = await loadOutfit(storage, TEST_SCOPE);
    
    expect(second).toEqual(first);
    
    console.log('✅ Already-migrated value loads unchanged');
  });
});
