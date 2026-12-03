module.exports = async function () {
  const data = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage)
    .filter(k => /projects:v1:|planning-briefs:v1:|reference-review/.test(k) && !k.includes(':image:'))
    .map(k => [k, JSON.parse(localStorage.getItem(k))])));
  require('fs').writeFileSync('docs/evidence/task03-local-records.json', JSON.stringify(data,null,2));
  await page.reload();
  await page.getByText('Project 2026-11-09 - ₱5000',{exact:true}).click();
  await page.getByText('Planning',{exact:true}).click();
  await page.waitForFunction(()=>document.body.innerText.includes('Actual spending: PHP 1000.00'));
  const text = await page.locator('body').innerText();
  require('fs').writeFileSync('docs/evidence/task03-reloaded-planning.txt',text);
  return {reopenedActual1000:text.includes('Actual spending: PHP 1000.00'),remaining4000:text.includes('Remaining budget: PHP 4000.00'),errors};
};
