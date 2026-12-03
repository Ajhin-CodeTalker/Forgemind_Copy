/** Runs AuthService's real cached-account load and save methods with isolated storage. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const values = new Map<string, string>();
const storage = {
  getItem: async (key: string) => values.get(key) ?? null,
  setItem: async (key: string, value: string) => { values.set(key, value); },
};
const source = fs.readFileSync('src/services/AuthService.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
const exportsObject: Record<string, any> = {};
const requireMock = (name: string) => {
  if (name === '@react-native-async-storage/async-storage') return { __esModule: true, default: storage };
  if (name === 'react-native') return { Platform: { OS: 'web' } };
  return {};
};
vm.runInNewContext(compiled, { exports: exportsObject, require: requireMock, console, __DEV__: false });
const { AuthService } = exportsObject;
const legacy = { user_id: 'test-user', email: 'test@example.test', display_name: 'Test', password_hash: '', base_body_selection: 'female', body_size_slider: 0.75 };
values.set('@forgemind:accounts', JSON.stringify([legacy]));
values.set('@forgemind:active_session', JSON.stringify(legacy));
(async () => {
  const accounts = await AuthService.getAccounts();
  const active = await AuthService.getActiveSession();
  assert.equal(accounts[0].user_id, legacy.user_id);
  assert.equal(active.user_id, legacy.user_id);
  assert.equal('body_size_slider' in accounts[0], false);
  assert.equal('body_size_slider' in active, false);
  await AuthService.updateUser(active);
  assert.equal(JSON.parse(values.get('@forgemind:accounts')!)[0].body_size_slider, undefined);
  assert.equal(JSON.parse(values.get('@forgemind:active_session')!).body_size_slider, undefined);
  console.log('PASS actual account load and update ignore legacy field');
})().catch((err) => { console.error(err); process.exitCode = 1; });
