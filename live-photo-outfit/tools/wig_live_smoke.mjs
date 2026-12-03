import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const out = path.resolve((process.env.FORGE_LIVE_OUT || 'docs/evidence/wig-app/live') + (process.env.WIRE_FORCE_FAILURE ? '/forced-failure' : ''));
await mkdir(out, { recursive: true });
console.log('Launching Chrome');
const browser = await puppeteer.launch({
  protocolTimeout: 60000,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
});
console.log('Chrome launched');
process.on('SIGINT', async () => { await browser.close(); process.exit(130); });
let page = await browser.newPage();
page.setDefaultTimeout(20000);
console.log('Page created');
const evidence = { console: [], errors: [], results: [] };
const configure = async page => {
  await page.setViewport({ width: 1280, height: 1000, hasTouch: true });
  page.on('console', message => { if (message.type() === 'error') evidence.console.push(message.text()); });
  page.on('pageerror', error => evidence.errors.push(error.message));
  // Block backend access without request interception, which disables browser caching.
  const client = await page.createCDPSession();
  await client.send('Network.enable');
  await client.send('Network.setBlockedURLs', { urls: ['*:3000/*', '*:5000/*'] });
};
await configure(page);
await page.evaluateOnNewDocument(() => {
  window.__forgeLoadedFiles = [];
  window.addEventListener('forge:garment-loaded', event => { window.__forgeLoadedFiles.push(event.detail.file); });
});
console.log('Page configured');
await page.evaluateOnNewDocument(() => {
  if (localStorage.getItem('@wearing:fixture-initialized')) return;
  const email = 'wearing-a@example.test';
  const user = { user_id: '00000000-0000-4000-8000-000000000001', email, password_hash: '', display_name: 'Wearing Test', is_cosplayer: true, is_organizer: false, base_body_selection: 'female', is_holder_verified: false, verification_status: 'not_submitted', organizer_role: null };
  const base = { user_id: user.user_id, client_id: null, entry_method: 'text', entry_language: 'english', photo_urls: [], auto_categorized_style: '', flexibility_tag: 'as-is-only', condition_rating: 5, condition_photo_history: [], availability_status: 'free', committed_to_project_id: null, original_project_ref: null, reserved_trade_id: null, acquired_date: '2026-10-31', acquisition_cost: 0, notes: '', version: 1, created_at: '2026-10-31T12:00:00Z', updated_at: '2026-10-31T12:00:00Z' };
  const items = [
    ['shirt', 'White shirt', 'top', 'white'], ['pants', 'Black pants', 'bottom', 'black'],
    ['boots', 'Black boots', 'footwear', 'black'], ['silver-wig', 'Silver wig', 'wig', 'silver'],
    ['red-wig', 'Red wig', 'wig', 'red'], ['blindfold', 'Blindfold', 'accessory', 'black'],
    ['gloves', 'Black gloves', 'accessory', 'black'],
  ].map(([attire_id, original_input_text, auto_categorized_type, auto_categorized_color]) => ({ ...base, attire_id, original_input_text, auto_categorized_type, auto_categorized_color }));
  const slots = Object.fromEntries(['wig', 'top', 'bottom', 'gloves', 'shoes'].map(slot => [slot, { present: true, color: slot === 'wig' ? 'silver' : slot === 'top' ? 'white' : 'black', keywords: [], confidence: 'medium' }]));
  const extracted_outfit = { version: '1.0.0', slots, unmapped: ['blindfold'] };
  const project = { project_id: 'wearing-project', user_id: email, character_id: 'wearing-character', variant_id: '', project_name: 'Wearing verification project', stated_budget: 5000, stated_skill_level: 'intermediate', start_date: '2026-10-31', target_completion_date: '2026-12-01', linked_event_id: null, opted_in_readiness_sharing: false, status: 'planning', created_at: base.created_at, updated_at: base.updated_at, extracted_outfit };
  localStorage.setItem('@forgemind:active_session', JSON.stringify(user));
  localStorage.setItem('@forgemind:data_consent', JSON.stringify({ accepted: true }));
  localStorage.setItem('@forgemind:owned_attire:' + email, JSON.stringify(items));
  localStorage.setItem('@forgemind:projects:v1:' + encodeURIComponent(email), JSON.stringify({ version: 1, projects: [project], tasks: [], budgetItems: [], milestones: [] }));
  localStorage.setItem('@forgemind:characters:' + email, JSON.stringify([{ id: 'wearing-character', user_id: email, name: 'Wearing test character', series: 'Test fixture', targetColors: ['white', 'black'], styleTags: [], created_at: base.created_at, updated_at: base.updated_at, extracted_outfit }]));
  localStorage.setItem('@wearing:fixture-initialized', '1');
});

const url = 'http://127.0.0.1:8097';
evidence.url = url;
evidence.fixture = 'Declared cached account/inventory and confirmed review fixtures; no analysis service; external HTTP blocked.';
await page.setRequestInterception(true);
page.on('request', request => {
  if (process.env.WIRE_FORCE_FAILURE && /\/wigs\/.*\.glb/.test(decodeURIComponent(request.url()))) {
    (evidence.forcedFailures ??= []).push(request.url());
    return process.env.FORGE_PARSE_FAILURE ? request.respond({status:200,contentType:'model/gltf-binary',body:Buffer.from('INVALID_GLTF_FIXTURE')}) : request.abort();
  }
  return request.url().startsWith(url) || /^(data|blob):/.test(request.url()) ? request.continue() : request.abort();
});
await page.evaluateOnNewDocument(() => {
  if (localStorage.getItem('@finish1:review-fixture')) return;
  const review = { version: 1, briefId: 'wearing-project', referenceImage: '', confirmed: true, result: null, deletedComponents: [],
    components: ['top', 'wig', 'bottom', 'shoes', 'gloves'].map(type => ({ id: type, originalAI: null, source: 'user', userCorrections: [],
      value: { type, name: type, colors: [type === 'wig' ? '#EF4444' : '#FFFFFF'], style: '', material: '', notes: '', plan: type === 'top' ? 'own' : 'buy' } })) };
  localStorage.setItem('@forgemind:reference:v1:wearing-a%40example.test:wearing-project', JSON.stringify(review));
  localStorage.setItem('@finish1:review-fixture', '1');
});

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const inspect = () => page.evaluate(() => {
  const canvas = document.querySelector('canvas');
  let root;
  window.dispatchEvent(new CustomEvent('forge:inspect-wigs', { detail: { capture: scene => { root = scene; } } }));
  if (!root) return { error: 'No development scene probe' };
  const wigs = [], fallbacks = [];
  root.traverse(node => {
    if (node.userData.proceduralWig) fallbacks.push({ vertices: node.geometry.getAttribute('position').count, visible: node.visible, vertexColors: node.material.vertexColors });
    if (!node.userData.blenderWig) return;
    const colors = [], meshes = [];
    node.traverse(mesh => {
      if (!mesh.isMesh) return;
      colors.push(mesh.material.color.getHexString());
      meshes.push({ name: mesh.name, weights: !!mesh.geometry.getAttribute('_sway') });
    });
    wigs.push({ id: node.userData.wigId, parent: node.parent?.name, colors, meshes, displacement: node.userData.wigDisplacement.value, world: node.matrixWorld.elements.slice() });
  });
  return { wigs, fallbacks, canvas: true };
});
try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  const project = await page.waitForFunction(() => [...document.querySelectorAll('div,span')].find(e => e.childElementCount === 0 && e.textContent.trim() === 'Wearing verification project'), { timeout: 90000 });
  await project.asElement().click();
  await page.waitForSelector('[aria-label="Wear Silver wig"]', { timeout: 60000 });
  const clickLabel = async label => { await page.waitForSelector(`[aria-label="${label}"]`); await page.$eval(`[aria-label="${label}"]`, e => e.click()); await pause(350); };
  const clickText = async text => { await page.evaluate(text => { const e = [...document.querySelectorAll('div,span')].find(e => e.childElementCount === 0 && e.textContent.trim().toLowerCase() === text); if (!e) throw Error('Missing ' + text); e.click(); }, text); await pause(500); };
  await clickLabel('Target look');
  await clickLabel('Wear Silver wig');
  const manifest = JSON.parse(await (await import('node:fs/promises')).readFile('src/data/wigsManifest.json', 'utf8'));
  evidence.wigs = [];
  for (const gender of ['male', 'female']) {
    await clickText(gender);
    evidence.blockedNotSelectable = await page.evaluate(() => ![...document.querySelectorAll('[aria-label]')].some(e => /^Wig (ponytail|spiky)/.test(e.getAttribute('aria-label'))));
    assert(evidence.blockedNotSelectable);
    for (const entry of manifest.filter(row => row.gender === gender && (!process.env.WIG_ONLY_IDS || process.env.WIG_ONLY_IDS.split(',').includes(row.id)))) {
      try {
        await clickLabel('Wig ' + entry.label);
        if (process.env.WIRE_FORCE_FAILURE) {
          await pause(2000);
          const state = await inspect();
          assert.equal(state.wigs.length, 0);
          assert(state.fallbacks.some(row => row.visible && row.vertices > 0));
          assert(await page.$('canvas'));
          evidence.wigs.push({ id: entry.id, forcedFailure: true, fallbackCanvas: true, state });
          continue;
        }
        await page.waitForFunction(id => {
          let found = false;
          window.dispatchEvent(new CustomEvent('forge:inspect-wigs', { detail: { capture: root => root.traverse(node => { if (node.userData.wigId === id) found = true; }) } }));
          return found;
        }, { timeout: 60000 }, entry.id);
        const initial = await inspect();
        assert.equal(initial.wigs.length, 1);
        assert.equal(initial.wigs[0].parent, 'head');
        const input = await page.waitForSelector('[aria-label="Custom wig color"]');
        await input.focus(); await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control'); await page.keyboard.type('#12ab34');
        await input.evaluate(e => { const button = [...e.parentElement.querySelectorAll('div,span')].find(e => e.childElementCount === 0 && e.textContent.trim().toLowerCase() === 'apply color'); button.click(); });
        await pause(600);
        const tinted = await inspect();
        assert(tinted.wigs[0].colors.every(color => color === '12ab34'));
        const samples = [];
        for (let i = 0; i < 8; i++) { await pause(250); samples.push((await inspect()).wigs[0].displacement); }
        assert(Math.max(...samples) - Math.min(...samples) > 0.0001);
        assert(samples.every(value => Math.abs(value) <= 0.0015));
        await clickLabel('Wig sway'); await pause(1800);
        const off = await inspect(); assert(Math.abs(off.wigs[0].displacement) < 1e-7);
        await clickLabel('Wig sway');
        await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await pause(1800);
        const reduced = await inspect(); assert(Math.abs(reduced.wigs[0].displacement) < 1e-7);
        await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
        await pause(500);
        const canvas = await page.$('canvas');
        const screenshot = `${entry.id}.png`;
        await canvas.screenshot({ path: path.join(out, screenshot) });
        await clickLabel('Show Wig'); await pause(300);
        assert.equal((await inspect()).wigs.length, 0);
        await clickLabel('Show Wig'); await pause(600);
        assert.equal((await inspect()).wigs[0].id, entry.id);
        await clickLabel('Wig Procedural'); await pause(300);
        const fallback = await inspect();
        assert.equal(fallback.wigs.length, 0);
        assert(fallback.fallbacks.some(row => row.visible && row.vertices > 0));
        await clickLabel('Wig ' + entry.label); await pause(500);
        await clickText('two-tone'); await pause(400);
        const gradient = await inspect();
        assert.equal(gradient.wigs.length, 0);
        assert(gradient.fallbacks.some(row => row.visible && row.vertexColors));
        await clickText('none'); await pause(500);
        evidence.wigs.push({ id: entry.id, gender, loads: true, attached: initial.wigs[0].parent, recolor: tinted.wigs[0].colors, sway: samples, toggleOff: off.wigs[0].displacement, reducedMotion: reduced.wigs[0].displacement, hideShow: true, proceduralFallback: true, screenshot, state: initial });
      } catch (error) { evidence.wigs.push({ id: entry.id, failure: String(error), state: await inspect() }); }
      await writeFile(path.join(out, 'smoke.json'), JSON.stringify(evidence, null, 2));
    }
  }
  evidence.status = evidence.wigs.some(row => row.failure) ? 'FAILED' : 'PASS';
} catch (error) { evidence.status = 'FAILED'; evidence.failure = String(error); }
await page.screenshot({ path: path.join(out, 'app-smoke.png'), fullPage: true });
await writeFile(path.join(out, 'dom.txt'), await page.evaluate(() => document.body.innerText));
evidence.browserNetworkErrors = evidence.console.filter(line => /^Failed to load resource:/.test(line));
evidence.appConsoleErrors = evidence.console.filter(line => !/^Failed to load resource:/.test(line));
await writeFile(path.join(out, 'smoke.json'), JSON.stringify(evidence, null, 2));
console.log(evidence.status, evidence.failure ?? '', 'appErrors=' + (evidence.errors.length + evidence.appConsoleErrors.length));
await browser.close();


