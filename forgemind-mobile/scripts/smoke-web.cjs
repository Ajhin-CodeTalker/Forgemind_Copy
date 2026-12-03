const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const base = process.env.SMOKE_WEB_URL || 'http://localhost:8081/';
const timeout = Number(process.env.SMOKE_WEB_TIMEOUT_MS || 60000);
const bad = /Unable to resolve|Bundling failed|SyntaxError|Internal Server Error/i;
function request(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.setTimeout(timeout, () => req.destroy(new Error('request timed out')));
    req.on('error', reject);
  });
}

(async () => {
  let failed = false;
  try {
    const page = await request(base);
    const match = page.body.match(/<script[^>]+src=["']([^"']+)["']/i);
    if (page.status !== 200 || !match) throw new Error('root page or bundle URL unavailable');
    const bundle = await request(new URL(match[1], base));
    if (bundle.status !== 200 || bad.test(bundle.body.slice(0, 3000))) throw new Error(`bundle status ${bundle.status} or compile error`);
    console.log('PASS Metro web bundle');
  } catch (error) {
    failed = true;
    console.log(`FAIL Metro web bundle: ${error.message}`);
  }
  const locations = [process.env.CHROME_PATH, process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'), process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'], 'Google/Chrome/Application/chrome.exe'), process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe')].filter(Boolean);
  const chrome = locations.find((location) => fs.existsSync(location));
  if (!chrome) console.log('SKIP Chrome DOM: Chrome not found');
  else {
    const result = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--dump-dom', '--virtual-time-budget=15000', base], { encoding: 'utf8', timeout, maxBuffer: 10 * 1024 * 1024 });
    const dom = result.stdout || '';
    const root = dom.match(/<div[^>]+id=["']root["'][^>]*>([\s\S]*?)<\/body>/i);
    const visible = root && root[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '').replace(/<[^>]*>/g, '');
    if (result.status === 0 && visible && /[A-Za-z0-9]/.test(visible) && !bad.test(dom) && !/LogBox|redbox/i.test(dom)) console.log('PASS Chrome DOM content');
    else { failed = true; console.log('FAIL Chrome DOM content'); }
  }
  process.exitCode = failed ? 1 : 0;
})();
