import { strict as assert } from 'node:assert';
import { suggestDescribedItem } from '../src/utils/itemSuggestion';
const description = { category: 'wig' as const, colorName: 'dark blue', hair: { length: 'unknown', style: 'unknown', bangs: 'unknown' }, confidence: 0.4 };
for (const body of ['female', 'male'] as const) {
  const long = suggestDescribedItem(description, body, undefined, 'Long');
  assert.equal(long.options.length, 3);
  assert.ok(long.options.every(key => !key.includes('short')));
  const ponytail = suggestDescribedItem({ ...description, hair: { ...description.hair, style: 'side ponytail', length: 'shoulder' } }, body);
  assert.ok(ponytail.options.some(key => key.includes('ponytail')));
  const tint = suggestDescribedItem({ ...description, colorHex: '#102060', tipColorHex: '#2688ff' }, body);
  assert.equal(tint.color.toLowerCase(), '#102060');
  assert.equal(tint.tipColor, '#2688ff');
  const invalid = suggestDescribedItem({ ...description, colorHex: 'bad', tipColorHex: '#xyzxyz' }, body);
  assert.equal(invalid.tipColor, undefined);
  assert.notEqual(invalid.color, 'bad');
}
console.log('Item descriptor mapping passed.');
