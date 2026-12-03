// Node 24's built-in TypeScript stripping runs this without Expo or a device.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PlanningBriefRepository, parsePlanningBudget, validatePlanningBrief } from '../src/utils/planningBriefs.ts';

const today = '2026-10-31';
const input = (overrides = {}) => ({
  character_name: 'Gojo — Season 2', reference_image: 'data:image/jpeg;base64,/9j/2Q==',
  skill_level: 'intermediate', budget: 5000, target_date: '2026-12-01', ...overrides,
});
const memoryStorage = () => {
  const values = new Map();
  return {
    values,
    async getItem(key) { return values.get(key) ?? null; },
    async setItem(key, value) { values.set(key, value); },
    async removeItem(key) { values.delete(key); },
  };
};

test('delete removes only the selected brief, index entry, image, review and brief-scoped looks', async () => {
  const storage = memoryStorage();
  const repository = new PlanningBriefRepository(storage);
  const first = await repository.save('alice', input(), today);
  const second = await repository.save('alice', input({ character_name: 'Keep me' }), today);
  const bob = await repository.save('bob', input(), today);
  const key = '@forgemind:planning-briefs:v1:alice';
  const imageKey = JSON.parse(storage.values.get(key)).briefs.find(b => b.brief_id === first.brief_id).reference_key;
  const reviewKey = `@forgemind:reference:v1:alice:${encodeURIComponent(first.brief_id)}`;
  const looksKey = `@forgemind:outfit:v3:alice:project:${first.brief_id}`;
  storage.values.set(reviewKey, 'brief review');
  storage.values.set(looksKey, 'brief saved looks');
  storage.values.set('@forgemind:outfit:v3:alice:project:real-project', 'linked project looks');
  storage.values.set('@forgemind:outfit:v3:alice:wardrobe', 'wardrobe');
  const before = new Map(storage.values);
  await repository.delete(' ALICE ', first.brief_id);
  assert.deepEqual(await repository.list('alice'), [second]);
  assert.deepEqual(await repository.list('bob'), [bob]);
  assert.deepEqual(JSON.parse(storage.values.get(key)).briefs.map(b => b.brief_id), [second.brief_id]);
  for (const removed of [imageKey, reviewKey, looksKey]) assert.equal(storage.values.has(removed), false, removed);
  for (const [entry, value] of before) {
    if (![key, imageKey, reviewKey, looksKey].includes(entry)) assert.equal(storage.values.get(entry), value, entry);
  }
  const after = new Map(storage.values);
  await repository.delete('alice', first.brief_id);
  await repository.delete('alice', 'missing');
  assert.deepEqual(storage.values, after);
});

test('deletion shares save queue and deleting the last brief leaves a readable empty index', async () => {
  const repository = new PlanningBriefRepository(memoryStorage());
  const first = await repository.save('alice', input(), today);
  const [second] = await Promise.all([
    repository.save('alice', input({ character_name: 'Second' }), today),
    repository.delete('alice', first.brief_id),
  ]);
  assert.deepEqual(await repository.list('alice'), [second]);
  await repository.delete('alice', second.brief_id);
  assert.deepEqual(await repository.list('alice'), []);
});

test('failed delete restores brief data and allows retry', async () => {
  for (const failAt of ['remove', 'index']) {
    const storage = memoryStorage();
    let fail = false;
    const repository = new PlanningBriefRepository({
      ...storage,
      async removeItem(key) {
        if (fail && failAt === 'remove' && key.includes(':reference:')) throw new Error('Removal failed');
        await storage.removeItem(key);
      },
      async setItem(key, value) {
        if (fail && failAt === 'index' && !key.includes(':image:')) throw new Error('Index failed');
        await storage.setItem(key, value);
      },
    });
    const saved = await repository.save('alice', input(), today);
    const before = new Map(storage.values);
    fail = true;
    await assert.rejects(repository.delete('alice', saved.brief_id));
    assert.deepEqual(storage.values, before);
    assert.deepEqual(await repository.list('alice'), [saved]);
    fail = false;
    await repository.delete('alice', saved.brief_id);
    assert.deepEqual(await repository.list('alice'), []);
  }
});

test('budget accepts zero and centavos and rejects partial or invalid numbers', () => {
  for (const value of ['', '-1', 'NaN', 'Infinity', '5000abc', '1e3', '1,000', '10.999', '10000000000']) {
    assert.equal(parsePlanningBudget(value), null, value);
  }
  assert.equal(parsePlanningBudget('0'), 0);
  assert.equal(parsePlanningBudget(' 1234.50 '), 1234.5);
});

test('brief requires all five inputs and a real date that has not passed', () => {
  for (const override of [
    { character_name: ' ' }, { reference_image: '' }, { reference_image: 'blob:expired' },
    { reference_image: 'data:image/jpeg;base64,xyz' },
    { reference_image: `data:image/jpeg;base64,${'A'.repeat(1400000)}` },
    { skill_level: 'unknown' }, { budget: NaN }, { budget: -1 }, { budget: 10.999 },
    { target_date: '2026-02-29' }, { target_date: '2026-10-30' },
  ]) assert.throws(() => validatePlanningBrief(input(override), today));
  assert.doesNotThrow(() => validatePlanningBrief(input({ budget: 0, target_date: today }), today));
  assert.doesNotThrow(() => validatePlanningBrief(input({ target_date: '2028-02-29' }), today));
  assert.doesNotThrow(() => validatePlanningBrief(input({ skill_level: 'expert' }), today));
  assert.doesNotThrow(() => validatePlanningBrief(input({ reference_image: '', reference_mode: 'manual' }), today));
});

test('brief and reference survive reopening; records are isolated by account', async () => {
  const storage = memoryStorage();
  const first = new PlanningBriefRepository(storage);
  const saved = await first.save('alice@example.com', input(), today);
  const reopened = new PlanningBriefRepository(storage);
  assert.deepEqual(await reopened.list('alice@example.com'), [saved]);
  assert.equal((await reopened.list(' ALICE@example.com '))[0].brief_id, saved.brief_id);
  assert.deepEqual(await reopened.list('bob@example.com'), []);
  assert.throws(() => reopened.save('', input(), today), /Sign in/);
});

test('updating a brief preserves identity and creation date without duplicates', async () => {
  const repository = new PlanningBriefRepository(memoryStorage());
  const before = await repository.save('alice', input(), today);
  const after = await repository.save('alice', input({ budget: 4200 }), today, before.brief_id);
  assert.equal(after.brief_id, before.brief_id);
  assert.equal(after.created_at, before.created_at);
  assert.equal(after.budget, 4200);
  assert.equal((await repository.list('alice')).length, 1);
  await assert.rejects(repository.save('bob', input(), today, before.brief_id), /could not be found/);
});

test('concurrent saves do not overwrite each other', async () => {
  const repository = new PlanningBriefRepository(memoryStorage());
  await Promise.all(Array.from({ length: 6 }, (_, i) => repository.save('alice', input({ character_name: `Look ${i}` }), today)));
  assert.equal((await repository.list('alice')).length, 6);
});

test('corrupt or unknown saved data fails visibly and is not overwritten', async () => {
  for (const raw of ['{bad json', '{"version":2,"briefs":[]}', '{"version":1,"briefs":[{}]}']) {
    const storage = memoryStorage();
    const key = '@forgemind:planning-briefs:v1:alice';
    storage.values.set(key, raw);
    const repository = new PlanningBriefRepository(storage);
    await assert.rejects(repository.list('alice'));
    await assert.rejects(repository.save('alice', input(), today));
    assert.equal(storage.values.get(key), raw);
  }
});

test('failed storage writes report failure and allow a subsequent retry', async () => {
  const storage = memoryStorage();
  let fail = true;
  const repository = new PlanningBriefRepository({
    getItem: storage.getItem,
    async setItem(key, value) {
      if (fail) throw new Error('Storage full');
      await storage.setItem(key, value);
    },
  });
  await assert.rejects(repository.save('alice', input(), today), /Storage full/);
  assert.deepEqual(await repository.list('alice'), []);
  fail = false;
  await repository.save('alice', input(), today);
  assert.equal((await repository.list('alice')).length, 1);
});

test('expired briefs remain readable but need a new target date before saving', async () => {
  const repository = new PlanningBriefRepository(memoryStorage());
  const saved = await repository.save('alice', input({ target_date: today }), today);
  assert.equal((await repository.list('alice')).length, 1);
  await assert.rejects(repository.save('alice', saved, '2026-11-01', saved.brief_id), /today or later/);
});

test('FLOW-2: reads old status="brief" as "brief_saved" without rewriting the index', async () => {
  const storage = memoryStorage();
  const key = '@forgemind:planning-briefs:v1:alice';
  // Simulate old data with status='brief'
  const oldData = {
    version: 1,
    briefs: [{
      brief_id: 'brief-old-1',
      status: 'brief',
      character_name: 'Hinata',
      reference_key: `${key}:image:brief-old-1:12345`,
      skill_level: 'intermediate',
      budget: 5000,
      target_date: '2026-12-01',
      created_at: '2026-11-01T00:00:00.000Z',
      updated_at: '2026-11-01T00:00:00.000Z',
    }],
  };
  storage.values.set(key, JSON.stringify(oldData));
  storage.values.set(`${key}:image:brief-old-1:12345`, input().reference_image);

  const repository = new PlanningBriefRepository(storage);
  const briefs = await repository.list('alice');

  assert.equal(briefs.length, 1);
  assert.equal(briefs[0].status, 'brief_saved');
  assert.equal(briefs[0].character_name, 'Hinata'); // Kept as hint

  // C1-A: reads preserve legacy metadata; explicit save can normalize the status.
  const stored = JSON.parse(storage.values.get(key));
  assert.equal(stored.briefs[0].status, 'brief');
});

test('FLOW-2: migration is idempotent - safe to run twice', async () => {
  const storage = memoryStorage();
  const key = '@forgemind:planning-briefs:v1:alice';
  const oldData = {
    version: 1,
    briefs: [{
      brief_id: 'brief-old-2',
      status: 'brief',
      character_name: 'Gojo',
      reference_key: `${key}:image:brief-old-2:12345`,
      skill_level: 'advanced',
      budget: 8000,
      target_date: '2027-02-20',
      created_at: '2026-11-01T00:00:00.000Z',
      updated_at: '2026-11-01T00:00:00.000Z',
    }],
  };
  storage.values.set(key, JSON.stringify(oldData));
  storage.values.set(`${key}:image:brief-old-2:12345`, input().reference_image);

  const repository = new PlanningBriefRepository(storage);
  // Run migration twice
  await repository.list('alice');
  const briefsSecond = await repository.list('alice');

  assert.equal(briefsSecond.length, 1);
  assert.equal(briefsSecond[0].status, 'brief_saved');
});

test('FLOW-2: accepts new status values character_chosen and look_confirmed', async () => {
  const repository = new PlanningBriefRepository(memoryStorage());
  const saved = await repository.save('alice', input(), today, undefined, 'character_chosen');
  assert.equal(saved.status, 'character_chosen');

  const briefs = await repository.list('alice');
  assert.equal(briefs[0].status, 'character_chosen');
});

test('FLOW-2: save with project_id links brief to project', async () => {
  const repository = new PlanningBriefRepository(memoryStorage());
  const saved = await repository.save('alice', input(), today, undefined, 'look_confirmed', 'project-uuid-456');

  assert.equal(saved.project_id, 'project-uuid-456');
  assert.equal(saved.status, 'look_confirmed');

  const briefs = await repository.list('alice');
  assert.equal(briefs[0].project_id, 'project-uuid-456');
});

test('references use separate bounded entries and a failed list commit preserves the old brief', async () => {
  const storage = memoryStorage();
  let failIndex = false;
  const repository = new PlanningBriefRepository({
    ...storage,
    async setItem(key, value) {
      if (failIndex && !key.includes(':image:')) throw new Error('List commit failed');
      await storage.setItem(key, value);
    },
  });
  const first = await repository.save('alice', input(), today);
  const index = storage.values.get('@forgemind:planning-briefs:v1:alice');
  assert.equal(index.includes('data:image'), false);
  failIndex = true;
  await assert.rejects(repository.save('alice', input({ reference_image: 'data:image/png;base64,iVBORw0KGgo=', budget: 2000 }), today, first.brief_id), /List commit failed/);
  assert.deepEqual(await repository.list('alice'), [first]);
  assert.equal(storage.values.size, 2); // Failed replacement image was removed.
  failIndex = false;
  const updated = await repository.save('alice', input({ reference_image: 'data:image/png;base64,iVBORw0KGgo=' }), today, first.brief_id);
  assert.equal((await repository.list('alice'))[0].reference_image, updated.reference_image);
  assert.equal(storage.values.size, 3); // C1-A preserves the superseded reference for recovery.
});
