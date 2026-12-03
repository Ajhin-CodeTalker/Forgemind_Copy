import { matchInventoryTemplate, type MatchPiece } from '../src/utils/inventoryTemplateMatcher';
import { strict as assert } from 'node:assert';
const cases: MatchPiece[] = [
  { slot: 'top', type: 'hoodie', color: 'red' }, { slot: 'outer', type: 'long coat', color: 'black' },
  { slot: 'skirt', type: 'pleated skirt', color: 'navy' }, { slot: 'feet', type: 'knee boots', color: 'black' },
  { slot: 'hands', type: 'gloves', color: 'white' }, { slot: 'hair', type: 'short spiky wig', color: 'blue' },
  { slot: 'hair', type: 'long wig', color: 'yellow' }, { slot: 'top', type: 'dress', color: 'red' },
  { slot: 'cape', type: 'cape', color: 'purple' }, { slot: 'feet', type: 'sneakers', color: 'white' },
  { slot: 'band', type: 'belt', color: 'brown' }, { type: 'unidentified mystery object', color: 'black' },
  { slot: 'armor', type: 'breastplate', color: 'silver' }, { slot: 'head', type: 'crown', color: 'gold' },
];
for (const item of cases) {
  const female = matchInventoryTemplate(item, 'female');
  const male = matchInventoryTemplate(item, 'male');
  if (item.type === 'unidentified mystery object') {
    assert.equal(female.template_key, null);
    assert.equal(male.template_key, null);
  } else if (item.slot !== 'hair') {
    assert.ok(female.template_key, `Female template missing for ${item.type}`);
    assert.ok(male.template_key, `Male template missing for ${item.type}`);
  }
  console.log(JSON.stringify({ input: item.type, female, male, different: female.template_key !== male.template_key }));
}

for (const body of ['female', 'male'] as const) {
  const uncertain = matchInventoryTemplate({ type: 'wig' }, body);
  assert.equal(uncertain.template_key, null);
  assert.equal(uncertain.alternatives?.length, 3);
  assert.equal(uncertain.requiresConfirmation, true);
  const long = matchInventoryTemplate({ type: 'wig', style: 'Long' }, body);
  assert.ok(!long.template_key?.includes('short'));
  assert.ok(long.alternatives?.every(key => !key.includes('short')));
}
