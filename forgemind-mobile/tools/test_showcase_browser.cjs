// Offline browser rendering evidence. No backend, accounts or AI are used.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const root = path.resolve('../showcase-export-2026-11-21');
const out = path.resolve(process.argv[2] || 'docs/showcase');
fs.mkdirSync(path.join(out, 'renders'), { recursive: true });
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 1050 }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.showcaseReady === true, { timeout: 120000 });
  const entries = await page.evaluate(() => window.showcase.entries);
  const results = [], tiles = [];
  for (const entry of entries) {
    const item = { ...entry, views: [], errors: [] };
    try {
      await page.evaluate(id => window.showcase.show(id), entry.id);
      for (const view of ['front', 'side', 'back']) {
        await page.evaluate(v => window.showcase.setView(v), view);
        const file = path.join(out, 'renders', `${entry.id.replace(/[^a-z0-9_-]/gi, '_')}-${view}.png`);
        const bytes = await page.locator('canvas').screenshot({ path: file });
        item.views.push(file); tiles.push({ label: `${entry.id} ${view}`, data: bytes.toString('base64') });
      }
    } catch (e) { item.errors.push(String(e)); }
    results.push(item);
    fs.writeFileSync(path.join(out, 'browser-results.json'), JSON.stringify({ results, errors }, null, 2));
    console.log(`${entry.id}: ${item.errors.length ? item.errors[0] : 'rendered three views'}`);
  }
  for (let i = 0; i < tiles.length; i += 36) {
    const batch = tiles.slice(i, i + 36);
    const png = await page.evaluate(async items => {
      const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = Math.ceil(items.length / 6) * 195;
      const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = '#111'; ctx.font = '9px sans-serif';
      for (let j = 0; j < items.length; j++) { const image = new Image(); image.src = `data:image/png;base64,${items[j].data}`; await image.decode(); const x = j % 6 * 150, y = Math.floor(j / 6) * 195; ctx.drawImage(image, x, y, 150, 175); ctx.fillText(items[j].label.slice(0, 25), x + 2, y + 188); }
      return canvas.toDataURL('image/png').split(',')[1];
    }, batch);
    fs.writeFileSync(path.join(out, `contact-sheet-${String(i / 36 + 1).padStart(2, '0')}.png`), Buffer.from(png, 'base64'));
  }
  await browser.close();
  console.log(JSON.stringify({ pieces: results.length, failed: results.filter(r => r.errors.length).length, pageErrors: errors.length, screenshots: tiles.length }));
  if (results.some(r => r.errors.length) || errors.length || results.length !== entries.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
