// Browser-only synthetic account/project fixture; external requests are blocked.
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve('../showcase-web-final2-2026-11-21');
const mime = { '.js':'text/javascript', '.html':'text/html', '.json':'application/json', '.glb':'model/gltf-binary', '.png':'image/png', '.ttf':'font/ttf' };
const server = http.createServer((req, res) => {
  const relative = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/+/, '') || 'index.html';
  const file = path.resolve(root, relative); if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (error, data) => { if (error) { res.writeHead(404).end(); return; } res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }); res.end(data); });
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true, args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] });
  const page = await browser.newPage({ viewport:{ width:1280, height:1000 } }); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => route.request().url().startsWith(origin) || /^(data|blob):/.test(route.request().url()) ? route.continue() : route.abort());
  await page.addInitScript(() => {
    const email = 'showcase-fixture@example.test';
    const user = { user_id:'00000000-0000-4000-8000-000000000001', email, password_hash:'', display_name:'Showcase Fixture', is_cosplayer:true, is_organizer:false, base_body_selection:'female', is_holder_verified:false, verification_status:'not_submitted', organizer_role:null };
    const project = { project_id:'showcase-fixture', user_id:email, character_id:'showcase-character', variant_id:'', project_name:'Showcase fixture project', stated_budget:5000, stated_skill_level:'intermediate', start_date:'2026-10-31', target_completion_date:'2026-12-01', linked_event_id:null, opted_in_readiness_sharing:false, status:'planning', created_at:'2026-10-31T12:00:00Z', updated_at:'2026-10-31T12:00:00Z' };
    localStorage.setItem('@forgemind:active_session', JSON.stringify(user)); localStorage.setItem('@forgemind:data_consent', JSON.stringify({accepted:true}));
    localStorage.setItem('@forgemind:owned_attire:'+email, JSON.stringify([])); localStorage.setItem('@forgemind:projects:v1:'+encodeURIComponent(email), JSON.stringify({version:1,projects:[project],tasks:[],budgetItems:[],milestones:[]}));
    localStorage.setItem('@forgemind:characters:'+email, JSON.stringify([{id:'showcase-character',user_id:email,name:'Showcase character',series:'Fixture',targetColors:[],styleTags:[],created_at:project.created_at,updated_at:project.updated_at}]));
  });
  const result = { origin, errors, steps:[] };
  try {
    await page.goto(origin, { waitUntil:'domcontentloaded', timeout:60000 });
    await page.getByText('Showcase fixture project', { exact:true }).first().waitFor({timeout:45000});
    await page.getByText('Showcase fixture project', { exact:true }).first().click();
    await page.getByText('Showcase templates', { exact:true }).first().waitFor({timeout:60000});
    const hair = page.getByRole('button', {name:'Next hair template'}).first(); await hair.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500); const femaleCanvasBefore = await page.locator('[data-testid="costume-viewer"] canvas').first().screenshot();
    const before = await hair.locator('..').innerText(); await hair.click();
    await page.waitForFunction(old => { const b=[...document.querySelectorAll('[aria-label="Next hair template"]')][0]; return b && b.parentElement.innerText !== old; }, before);
    await page.waitForTimeout(2000); const femaleCanvasAfter = await page.locator('[data-testid="costume-viewer"] canvas').first().screenshot();
    if (femaleCanvasBefore.equals(femaleCanvasAfter)) throw Error('Female canvas did not change after selecting wig');
    result.steps.push({ name:'choose female hair', before, after:await hair.locator('..').innerText() });
    await page.screenshot({path:'docs/showcase/studio-tested-female.png',fullPage:true});
    const male = page.getByRole('radio',{name:'Male',exact:true}).first(); await male.click();
    await page.waitForTimeout(2000); const maleCanvasBefore = await page.locator('[data-testid="costume-viewer"] canvas').first().screenshot(); const maleHair=page.getByRole('button',{name:'Next hair template'}).first(); await maleHair.click();
    await page.waitForTimeout(2000); const maleCanvasAfter = await page.locator('[data-testid="costume-viewer"] canvas').first().screenshot();
    if (maleCanvasBefore.equals(maleCanvasAfter)) throw Error('Male canvas did not change after selecting hair');
    result.steps.push({name:'choose male hair', after:await maleHair.locator('..').innerText()});
    await page.screenshot({path:'docs/showcase/studio-tested-male.png',fullPage:true});
    const female=page.getByRole('radio',{name:'Female',exact:true}).first(); await female.click(); await page.waitForTimeout(1000);
    const restored=await page.getByRole('button',{name:'Next hair template'}).first().locator('..').innerText();
    result.steps.push({name:'restore female selection',after:restored});
    if (!restored.includes(result.steps[0].after.split('\n').find(x => x.includes('/')) ?? '___not_found___')) throw Error('Female showcase selection did not restore');
    if (errors.length) throw Error('Browser page errors: '+errors.join('; '));
    result.status='PASS';
  } catch (error) { result.status='FAIL'; result.failure=String(error.stack || error); try { await page.screenshot({path:'docs/showcase/studio-tested-failure.png',fullPage:true}); result.body=(await page.locator('body').innerText()).slice(0,5000); } catch {} process.exitCode=1; }
  fs.writeFileSync('docs/showcase/studio-browser-tested-results.json',JSON.stringify(result,null,2)); console.log(JSON.stringify(result,null,2)); await browser.close(); server.close();
})().catch(error => {console.error(error); server.close(); process.exitCode=1;});
