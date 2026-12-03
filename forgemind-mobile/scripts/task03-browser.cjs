// Interactive acceptance runner. Uses an existing browser installation; no install.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const readline = require('node:readline');
(async () => {
  global.browser = await chromium.launch({ headless: true });
  global.context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  global.page = await context.newPage();
  global.errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:8081');
  await page.waitForTimeout(2000);
  console.log('BROWSER_READY');
  const input = readline.createInterface({ input: process.stdin });
  for await (const line of input) {
    try { console.log(JSON.stringify(await eval(`(async()=>{${line}})()`))); }
    catch (e) { console.log(JSON.stringify({ error: e.message })); }
  }
  await browser.close();
})();
