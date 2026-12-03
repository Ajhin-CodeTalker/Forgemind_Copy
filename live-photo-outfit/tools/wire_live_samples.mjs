import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const out = path.resolve(process.env.FORGE_LIVE_OUT || 'docs/evidence/wire-garments/live');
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
page.on('request', request => request.url().startsWith(url) || /^(data|blob):/.test(request.url()) ? request.continue() : request.abort());
await page.evaluateOnNewDocument(() => {
  if (localStorage.getItem('@finish1:review-fixture')) return;
  const review = { version: 1, briefId: 'wearing-project', referenceImage: '', confirmed: true, result: null, deletedComponents: [],
    components: ['top', 'wig', 'bottom', 'shoes', 'gloves'].map(type => ({ id: type, originalAI: null, source: 'user', userCorrections: [],
      value: { type, name: type, colors: [type === 'wig' ? '#EF4444' : '#FFFFFF'], style: '', material: '', notes: '', plan: type === 'top' ? 'own' : 'buy' } })) };
  localStorage.setItem('@forgemind:reference:v1:wearing-a%40example.test:wearing-project', JSON.stringify(review));
  localStorage.setItem('@finish1:review-fixture', '1');
});

const clickLabel=async label=>{await page.waitForFunction(label=>{const e=document.querySelector('[aria-label="'+label+'"]');return e&&e.getAttribute('aria-disabled')!=='true';},{timeout:15000},label);await page.$eval('[aria-label="'+label+'"]',e=>e.click());await new Promise(r=>setTimeout(r,400));};
const clickText=async text=>{await page.evaluate(text=>{const e=[...document.querySelectorAll('div,span')].find(e=>e.childElementCount===0&&e.textContent.trim().toLowerCase()===text.toLowerCase());if(!e)throw Error('Missing '+text);e.click();},text);await new Promise(r=>setTimeout(r,400));};
try {
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>document.body.innerText.includes('Wearing verification project'),{timeout:90000});
 await clickText('Wearing verification project');await page.waitForSelector('[aria-label="Wear White shirt"]');
 await clickLabel('Target look');
 for(const name of ['White shirt','Black pants','Black boots','Black gloves'])await clickLabel('Wear '+name);
 evidence.samples=[];
 const samples=JSON.parse(await (await import('node:fs/promises')).readFile('docs/evidence/wire-garments/sample-presets.json','utf8'));
 for(const sample of samples){
  await clickText(sample.gender);
  for(const [slot,setting] of Object.entries(sample.slots)){
   const label='Show '+slot[0].toUpperCase()+slot.slice(1);
   const hidden=await page.$eval('[aria-label="'+label+'"]',e=>e.textContent.includes('Hidden'));
   if(hidden!==!setting.on)await clickLabel(label);
   if(!setting.on)continue;
   if(setting.garment)await clickLabel('Garment '+setting.garment);
   const input=await page.waitForSelector('[aria-label="Custom '+slot+' color"]');
   await input.focus();await page.keyboard.down('Control');await page.keyboard.press('KeyA');await page.keyboard.up('Control');await page.keyboard.type(setting.color);
   await input.evaluate(e=>{const b=[...e.parentElement.querySelectorAll('div,span')].find(e=>e.childElementCount===0&&e.textContent.trim().toLowerCase()==='apply color');if(!b)throw Error('Apply missing');b.click();});
   await new Promise(r=>setTimeout(r,400));
  }
  await new Promise(r=>setTimeout(r,700));
  await (await page.$('canvas')).screenshot({path:path.join(out,'sample-'+sample.id+'.png')});
  evidence.samples.push({id:sample.id,label:'rough silhouette, single flat color',fit:'Rest exports verified; per-garment measured status in manifest; blocked female dress/top uses fallback',missing:sample.missing});
 }
 evidence.status='SAMPLES_CAPTURED';
}catch(error){evidence.status='FAILED';evidence.failure=String(error);}
await writeFile(path.join(out,'samples.json'),JSON.stringify(evidence,null,2));console.log(evidence.status,evidence.failure??'');await browser.close();
