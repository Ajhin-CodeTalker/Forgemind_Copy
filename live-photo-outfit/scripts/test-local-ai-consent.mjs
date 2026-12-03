import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function load(relative, mocks = {}, globals = {}) {
  const filename = path.join(root, relative);
  const source = fs.readFileSync(filename, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React } }).outputText;
  const module = { exports: {} };
  const localRequire = name => {
    if (Object.hasOwn(mocks, name)) return mocks[name];
    if (name.startsWith('.') && name.endsWith('.json')) return JSON.parse(fs.readFileSync(path.resolve(path.dirname(filename), name), 'utf8'));
    if (name.startsWith('.')) return load(path.relative(root, path.resolve(path.dirname(filename), `${name}.ts`)), mocks, globals);
    return require(name);
  };
  vm.runInNewContext(compiled, { exports: module.exports, module, require: localRequire, console, process, AbortController, ...globals }, { filename });
  return module.exports;
}
const { LocalAiConsentRepository, LocalAiConsentSession } = load('src/utils/localAiConsent.ts');
if (process.argv.includes('--existing-photo-tests')) {
  load('scripts/test-photo-consent.ts');
  load('scripts/test-outfit-photo.ts');
}

function storage() {
  const values = new Map();
  return { getItem: async key => values.get(key) ?? null, setItem: async (key, value) => { values.set(key, value); } };
}
function harness(platform, disk = storage(), account = 'a@example.test') {
  const posts = [];
  class RecordingXHR {
    upload = {};
    open(method, url) { this.method = method; this.url = url; }
    send(body) {
      posts.push({ method: this.method, url: this.url, fields: body.fields.map(([name]) => name) });
      this.status = 200; this.responseText = '{}'; this.onload();
    }
    abort() { this.onabort?.(); }
  }
  class RecordingFormData { fields = []; append(...args) { this.fields.push(args); } }
  // Run the REAL mobile extraction service with a recording XHR. Never use a network.
  const { extractReference } = load('src/services/ReferenceExtractionService.ts', {
    '@react-native-async-storage/async-storage': disk,
    'react-native': { Platform: { OS: platform } },
    '../utils/referenceReviews': { ReferenceReviewRepository: class {}, validateResult: () => {} },
    '../config/extraction.json': { port: 5055 },
  }, {
    process: { env: { EXPO_PUBLIC_EXTRACTION_URL: 'http://recording.invalid:5055' } },
    XMLHttpRequest: RecordingXHR,
    FormData: RecordingFormData,
    fetch: async () => ({ blob: async () => ({ recordingOnly: true }) }),
  });
  const repo = new LocalAiConsentRepository(disk);
  let asks = 0, manuals = 0;
  const session = new LocalAiConsentSession(repo, account, {
    ask: () => { asks++; }, manual: () => { manuals++; },
    upload: () => extractReference('data:image/png;base64,AA==', new AbortController().signal, () => {}),
  });
  return { session, repo, posts, disk, asks: () => asks, manuals: () => manuals };
}

for (const platform of ['web', 'android']) {
  test(`${platform}: no upload before choice`, async () => {
    const h = harness(platform); await h.session.start();
    assert.equal(h.asks(), 1); assert.equal(h.posts.length, 0);
  });
  test(`${platform}: decline saves preference, enters manual, zero uploads`, async () => {
    const h = harness(platform); await h.session.start(); await h.session.choose('declined');
    assert.equal(h.posts.length, 0); assert.equal(h.manuals(), 1);
    assert.equal(await h.repo.read('a@example.test'), 'declined');
  });
  test(`${platform}: allow and fast double tap produce exactly one actual service POST`, async () => {
    const h = harness(platform); await h.session.start();
    await Promise.all([h.session.choose('allowed'), h.session.choose('allowed')]);
    assert.equal(h.posts.length, 1);
    assert.equal(h.posts[0].method, 'POST');
    assert.equal(h.posts[0].url, 'http://recording.invalid:5055/api/extract-reference');
    assert.deepEqual(h.posts[0].fields, ['image']);
    assert.equal(await h.repo.read('a@example.test'), 'allowed');
  });
  test(`${platform}: remembered allowed uploads once without asking`, async () => {
    const h = harness(platform); await h.repo.write('a@example.test', 'allowed');
    await Promise.all([h.session.start(), h.session.start()]);
    assert.equal(h.asks(), 0); assert.equal(h.posts.length, 1);
  });
  test(`${platform}: remembered declined stays manual with zero uploads`, async () => {
    const h = harness(platform); await h.repo.write('a@example.test', 'declined'); await h.session.start();
    assert.equal(h.asks(), 0); assert.equal(h.manuals(), 1); assert.equal(h.posts.length, 0);
  });
  test(`${platform}: account A preference does not apply to B`, async () => {
    const a = harness(platform); await a.repo.write('a@example.test', 'allowed');
    const b = harness(platform, a.disk, 'b@example.test'); await b.session.start();
    assert.equal(b.asks(), 1); assert.equal(b.posts.length, 0);
  });
  test(`${platform}: preference survives new repository and session`, async () => {
    const a = harness(platform); await a.repo.write('a@example.test', 'allowed');
    const restarted = harness(platform, a.disk); await restarted.session.start();
    assert.equal(restarted.asks(), 0); assert.equal(restarted.posts.length, 1);
  });
  test(`${platform}: reset to Ask shows consent again`, async () => {
    const a = harness(platform); await a.repo.write('a@example.test', 'allowed'); await a.repo.write('a@example.test', 'ask');
    const reset = harness(platform, a.disk); await reset.session.start();
    assert.equal(reset.asks(), 1); assert.equal(reset.posts.length, 0);
  });
  test(`${platform}: failed preference save sends nothing`, async () => {
    const h = harness(platform, { getItem: async () => null, setItem: async () => { throw new Error('disk full'); } });
    await h.session.start(); await assert.rejects(h.session.choose('allowed'));
    assert.equal(h.posts.length, 0);
  });
  test(`${platform}: closed attempt cannot send or affect next account`, async () => {
    const h = harness(platform); await h.repo.write('a@example.test', 'allowed');
    const pending = h.session.start(); h.session.close(); await pending;
    assert.equal(h.posts.length, 0);
  });
}

test('corrupt preference fails closed', async () => {
  const h = harness('web', { getItem: async () => 'broken', setItem: async () => {} });
  await assert.rejects(h.session.start()); assert.equal(h.posts.length, 0);
});
test('expired screen attempt does not resume upload after choice storage resolves', async () => {
  let finish;
  const h = harness('web', { getItem: async () => null, setItem: () => new Promise(resolve => { finish = resolve; }) });
  await h.session.start(); const pending = h.session.choose('allowed');
  h.session.close(); finish(); await pending; assert.equal(h.posts.length, 0);
});

test('consent modal scrolls body but keeps both action buttons outside scroll area', () => {
  const rn = Object.fromEntries(['Modal', 'View', 'Text', 'TouchableOpacity', 'ScrollView'].map(name => [name, name]));
  const { ConfirmationModal } = load('src/components/ConfirmationModal.tsx', {
    'react-native': { ...rn, StyleSheet: { create: value => value } },
    '@expo/vector-icons': { Ionicons: 'Ionicons' },
    '../theme': { typography: { h2: {}, body: {} }, spacing: { xl: 24, lg: 16, md: 12, xs: 4 }, borderRadius: { lg: 12 } },
    '../contexts/ThemeContext': { useTheme: () => ({ themeColors: {} }) },
  });
  let allowed = 0, declined = 0;
  const tree = ConfirmationModal({ visible: true, title: 'Consent', message: 'Long body',
    confirmText: 'Allow and continue', cancelText: 'No, enter by hand', scrollable: true, stackedActions: true,
    onConfirm: () => { allowed++; }, onCancel: () => { declined++; } });
  const found = [];
  function walk(node, parents = []) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(child => walk(child, parents)); return; }
    found.push({ node, parents });
    walk(node.props?.children, [...parents, node.type]);
  }
  walk(tree);
  assert.equal(found.filter(({ node }) => node.type === 'ScrollView').length, 1);
  const buttons = found.filter(({ node }) => node.type === 'TouchableOpacity');
  assert.equal(buttons.length, 2);
  assert.equal(buttons.some(({ parents }) => parents.includes('ScrollView')), false);
  buttons.forEach(({ node }) => node.props.onPress());
  assert.equal(allowed, 1); assert.equal(declined, 1);
  assert.equal(typeof tree.props.onRequestClose, 'function');
});


test('project without a brief link shows consent before missing-link error and offers manual entry', async () => {
  const states = [], refs = [], effects = [];
  let cursor = 0, refCursor = 0, mounted = false;
  const react = {
    createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
    useState: initial => { const i = cursor++; if (!(i in states)) states[i] = initial; return [states[i], v => { states[i] = typeof v === 'function' ? v(states[i]) : v; }]; },
    useRef: initial => { const i = refCursor++; return refs[i] ??= { current: initial }; },
    useEffect: fn => { if (!mounted) effects.push(fn); },
  };
  const relative = 'src/screens/cosplayer/ReferenceReviewScreen.tsx';
  const ast = ts.createSourceFile(relative, fs.readFileSync(path.join(root, relative), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const mocks = {};
  for (const item of ast.statements) {
    if (!ts.isImportDeclaration(item)) continue;
    const names = item.importClause?.namedBindings?.elements ?? [];
    mocks[item.moduleSpecifier.text] = Object.fromEntries(names.map(n => [n.name.text, n.name.text]));
  }
  Object.assign(mocks, {
    react,
    'react-native': { View: 'View', Text: 'Text', StyleSheet: { create: v => v } },
    '../../theme': { typography: {}, spacing: {}, borderRadius: {}, layout: {} },
    '../../contexts/UserContext': { useUser: () => ({ user: { email: 'test@example.test' } }) },
    '../../contexts/ThemeContext': { useTheme: () => ({ themeColors: {} }) },
    '../../contexts/OwnedAttireContext': { useOwnedAttire: () => ({ items: [] }) },
    '../../constants/consentText': load('src/constants/consentText.ts'),
    '../../utils/localAiConsent': { LocalAiConsentSession },
    '../../services/LocalAiConsentService': { localAiConsent: new LocalAiConsentRepository(storage()) },
    '../../services/PlanningBriefService': { planningBriefs: { list: async () => { throw new Error('Must not look up a project ID as a brief'); } } },
    '../../services/ReferenceExtractionService': { extractReference: async () => { throw new Error('Must not upload without a brief'); }, referenceReviews: { load: async () => null } },
    '../../utils/referenceReviews': { newReview: (briefId, referenceImage) => ({ briefId, referenceImage, components: [], deletedComponents: [] }) },
    '../../utils/warningMessages': { groupWarnings: () => [] },
  });
  const { ReferenceReviewScreen } = load(relative, mocks);
  const { ReferenceReviewProjectScreen } = load('src/screens/cosplayer/ReferenceReviewProjectScreen.tsx', {
    react,
    'react-native': { View: 'View', Text: 'Text', StyleSheet: { create: v => v } },
    './ReferenceReviewScreen': { ReferenceReviewScreen },
    '../../components': { Button: 'Button' },
    '../../contexts/ProjectsContext': { useProjects: () => ({ projects: [{ project_id: 'project-only' }], setReferenceBrief: () => { throw new Error('Must not invent a brief link'); } }) },
    '../../theme': { colors: {}, typography: {}, spacing: {} },
  });
  const wrapper = ReferenceReviewProjectScreen({ projectId: 'project-only', onSaved() {} });
  const child = wrapper.props.children[0].props.children[0];
  assert.equal(child.props.briefId, undefined);
  assert.equal(child.props.projectId, 'project-only');
  // The wrapper and inner screen have separate React hook state in production.
  states.length = 0; refs.length = 0; effects.length = 0; refCursor = 0;
  cursor = 0;
  const outer = ReferenceReviewScreen(child.props);
  const render = () => { cursor = 0; refCursor = 0; const tree = outer.type(outer.props); mounted = true; return tree; };
  const nodes = tree => { const all = []; const walk = n => { if (Array.isArray(n)) return n.forEach(walk); if (!n || typeof n !== 'object') return; all.push(n); walk(n.props?.children); }; walk(tree); return all; };
  render(); effects.forEach(fn => fn());
  await new Promise(resolve => setImmediate(resolve));
  let tree = render();
  const modal = nodes(tree).find(n => n.type === 'ConfirmationModal');
  assert.equal(modal.props.visible, true);
  assert.equal(nodes(tree).some(n => n.props?.accessibilityRole === 'alert'), false);
  modal.props.onConfirm();
  await new Promise(resolve => setImmediate(resolve));
  tree = render();
  assert.match(nodes(tree).find(n => n.props?.accessibilityRole === 'alert').props.children.join(''), /no valid saved brief link/);
  const manual = nodes(tree).find(n => n.props?.title === 'Enter pieces manually');
  assert.ok(manual); manual.props.onPress();
  assert.equal(nodes(render()).some(n => n.props?.accessibilityRole === 'alert'), false);
});
