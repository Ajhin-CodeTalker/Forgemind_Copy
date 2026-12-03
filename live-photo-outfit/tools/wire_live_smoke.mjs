import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const out = path.resolve((process.env.FORGE_LIVE_OUT || 'docs/evidence/wire-garments/live') + (process.env.WIRE_FORCE_FAILURE ? '/forced-failure' : ''));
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
  if (process.env.WIRE_FORCE_FAILURE && /Top_.*Male.*glb/.test(decodeURIComponent(request.url()))) {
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

try {
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>document.body.innerText.includes('Wearing verification project'),{timeout:90000});
 const h=await page.waitForFunction(()=>[...document.querySelectorAll('div,span')].find(e=>e.childElementCount===0&&e.textContent.trim()==='Wearing verification project'));
 await h.asElement().click();
 await page.waitForSelector('[aria-label="Wear White shirt"]',{timeout:60000});
 await page.waitForFunction(()=>!document.body.innerText.includes('Loading 3D body'),{timeout:60000});
 evidence.canvasCount=await page.evaluate(()=>document.querySelectorAll('canvas').length);
 const clickLabel=async label=>{await page.waitForFunction(label=>{const e=document.querySelector(`[aria-label="${label}"]`);return e&&e.getAttribute('aria-disabled')!=='true';},{timeout:10000},label);await page.$eval(`[aria-label="${label}"]`,e=>e.click());await new Promise(resolve=>setTimeout(resolve,350));};
 const clickText=async text=>{await page.evaluate(text=>{const e=[...document.querySelectorAll('div,span')].find(e=>e.childElementCount===0&&e.textContent.trim().toLowerCase()===text.toLowerCase());if(!e)throw Error('Missing '+text);e.click();},text);};
 await clickLabel('Target look');
 for(const name of ['White shirt','Black pants','Black boots','Black gloves']) await clickLabel('Wear '+name);
 const manifest=JSON.parse(await (await import('node:fs/promises')).readFile('src/data/garmentsManifest.json','utf8'));
 evidence.garments=[];
 for(const gender of ['male','female']) {
   await clickText(gender);
   for(const entry of manifest.filter(e=>e.gender===gender && (!process.env.WIRE_FORCE_FAILURE || e.id==='top-tshirt') && (!process.env.WIRE_ONLY_IDS || process.env.WIRE_ONLY_IDS.split(',').includes(e.id)))) {
     try {
       const show='Show '+({top:'Top',bottom:'Bottom',shoes:'Shoes',gloves:'Gloves'})[entry.slot];
       if(await page.$eval(`[aria-label="${show}"]`,e=>e.textContent.includes('Hidden'))) await clickLabel(show);
       await clickLabel('Garment '+entry.label);
       if (entry.status === 'ready' && !process.env.WIRE_FORCE_FAILURE) await page.waitForFunction(file => window.__forgeLoadedFiles?.includes(file), {timeout:20000}, entry.file);
       await page.waitForFunction(label=>document.querySelector(`[aria-label="${label}"]`),{},show);
       await clickLabel(show);
       await page.waitForFunction(label=>document.querySelector(`[aria-label="${label}"]`)?.textContent.includes('Hidden'),{},show);
       await clickLabel(show);
       await page.waitForFunction(label=>document.querySelector(`[aria-label="${label}"]`)?.textContent.includes('Shown'),{},show);
       const input=await page.waitForSelector(`[aria-label="Custom ${entry.slot} color"]`);
       await input.focus();await page.keyboard.down('Control');await page.keyboard.press('KeyA');await page.keyboard.up('Control');await page.keyboard.type('#12ab34');
       await input.evaluate(e=>{const button=[...e.parentElement.querySelectorAll('div,span')].find(e=>e.childElementCount===0&&e.textContent.trim().toLowerCase()==='apply color');if(!button)throw Error('Apply missing');button.click();});
       await page.waitForFunction(({slot})=>document.body.innerText.includes('Color: #12ab34')||document.body.innerText.includes('Color: #12AB34'),{}, {slot:entry.slot});
       await page.waitForFunction(()=>document.querySelector('canvas')!==null);
       await new Promise(resolve=>setTimeout(resolve,300));
       const canvas=await page.$('canvas');
       await canvas.screenshot({path:path.join(out,`${gender}-${entry.id}.png`)});
       evidence.garments.push({gender,id:entry.id,status:entry.status,actualAssetLoaded:entry.status==='ready'&&!process.env.WIRE_FORCE_FAILURE,uiSelectHideShow:'RAN',recolor:'INPUT_APPLIED_VISUAL_REVIEW_REQUIRED',fit:entry.fitStatus,fitEvidence:entry.fitEvidence,errors:evidence.errors.length});
     }catch(error){evidence.garments.push({gender,id:entry.id,error:String(error),switches:await page.$$eval('[role="switch"]',es=>es.map(e=>({label:e.getAttribute('aria-label'),checked:e.getAttribute('aria-checked'),disabled:e.getAttribute('aria-disabled')})))});}
     await writeFile(path.join(out,'smoke.json'),JSON.stringify(evidence,null,2));
   }
 }
 evidence.status='OPENED_PROJECT';
} catch(error) { evidence.status='FAILED';evidence.failure=String(error); }
await page.screenshot({path:path.join(out,'app-smoke.png'),fullPage:true});
await writeFile(path.join(out,'dom.txt'),await page.evaluate(()=>document.body.innerText));
await writeFile(path.join(out,'smoke.json'),JSON.stringify(evidence,null,2));
console.log(evidence.status,evidence.failure??'', 'errors='+evidence.errors.length);
await browser.close();
