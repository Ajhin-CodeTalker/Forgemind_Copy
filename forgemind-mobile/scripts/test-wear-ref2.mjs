import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createEmptyOutfit, getStorageKey, loadOutfit, saveOutfit } from '../src/utils/outfitStore.ts';
const storage = () => { const data = new Map(); return { async getItem(k) { return data.get(k) ?? null; }, async setItem(k,v) { data.set(k,v); }, async removeItem(k) { data.delete(k); } }; };
const project = id => ({ type: 'project', projectId: id, accountId: 'alice@example.com' });
test('project appearance is shared across screen readers and survives reload', async () => {
  const store = storage(), scope = project('one');
  const outfit = { ...createEmptyOutfit(), body: 'female', showReferenceLook: true, templateSelections: { hair: { itemId: 'wig', piece: { type: 'wig', color: 'black' } } } };
  await saveOutfit(store, scope, outfit);
  for (const screen of ['overview', 'dashboard', 'planning preview', 'review']) {
    const loaded = await loadOutfit(store, project('one'));
    assert.equal(loaded.body, 'female', screen);
    assert.equal(loaded.templateSelections.hair.itemId, 'wig', screen);
    assert.equal(loaded.showReferenceLook, true, screen);
  }
  assert.notEqual(getStorageKey(scope), getStorageKey(project('two')));
  assert.equal((await loadOutfit(store, project('two'))).showReferenceLook, undefined);
});
test('reference switch persists on and off separately for each project', async () => {
  const store = storage(), a = project('one'), b = project('two');
  await saveOutfit(store, a, { ...createEmptyOutfit(), showReferenceLook: true });
  await saveOutfit(store, b, { ...createEmptyOutfit(), showReferenceLook: false });
  await saveOutfit(store, a, { ...await loadOutfit(store, a), showReferenceLook: false });
  assert.equal((await loadOutfit(store, a)).showReferenceLook, false);
  await saveOutfit(store, b, { ...await loadOutfit(store, b), showReferenceLook: true });
  assert.equal((await loadOutfit(store, b)).showReferenceLook, true);
  assert.equal((await loadOutfit(store, a)).showReferenceLook, false);
});

test('dashboard, review and planning preview use the same project outfit panel', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  assert.match(read('src/screens/cosplayer/ProjectDashboardScreen.tsx'), /OwnedOutfitPanel accountId=\{user\?\.email\} projectId=\{projectId\}/);
  assert.match(read('src/screens/cosplayer/ProjectPlanningScreen.tsx'), /OwnedOutfitPanel accountId=\{user\?\.email\} projectId=\{project\?\.project_id/);
  assert.match(read('src/screens/cosplayer/ReferenceReviewScreen.tsx'), /OwnedOutfitPanel accountId=\{account\} projectId=\{projectId \?\? briefId\}/);
  assert.match(read('src/components/OwnedOutfitPanel.tsx'), /useOutfit\(initialBody, projectId, accountId, items\)/);
});
