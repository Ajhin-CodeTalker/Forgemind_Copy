import assert from 'node:assert/strict';
import { validateItemIdentity, InventoryValidationError } from '../src/inventory/validation';
const { assertLocalDatabase } = require('../scripts/local-database-guard.cjs');
let passed = 0;
for (const name of [undefined, null, '', '  ', 'null', 12]) {
  assert.throws(() => validateItemIdentity({ original_input_text: name, auto_categorized_type: 'wig' }), InventoryValidationError); passed++;
}
for (const category of [undefined, null, '', '  ', 'null', 12]) {
  assert.throws(() => validateItemIdentity({ original_input_text: 'My wig', auto_categorized_type: category }), InventoryValidationError); passed++;
}
validateItemIdentity({ original_input_text: 'My wig', auto_categorized_type: 'wig' }); passed++;
validateItemIdentity({}, true); passed++;
assert.throws(() => validateItemIdentity({ auto_categorized_type: '' }, true)); passed++;
const safe = { DB_HOST: 'localhost', DB_NAME: 'example_dev', NODE_ENV: 'development' };
assertLocalDatabase(safe); passed++;
for (const bad of [{ DB_HOST: 'remote' }, { DB_HOST: '::1' }, { NODE_ENV: 'production' }, { NODE_ENV: undefined }, { DB_NAME: 'example' }]) {
  assert.throws(() => assertLocalDatabase({ ...safe, ...bad })); passed++;
}
console.log(`${passed} passed, 0 failed (identity and local database guard; no DB connection)`);
