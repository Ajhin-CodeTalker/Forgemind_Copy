module.exports = async function () {
  const results = [];
  for (const [action, amount, expected] of [
    ['Set actual spending total', '500', 'Actual spending: PHP 500.00'],
    ['Add expense', '300', 'Actual spending: PHP 800.00'],
    ['Set actual spending total', '1000', 'Actual spending: PHP 1000.00'],
    ['Set confirmed price', '1200', 'Confirmed price: PHP 1200.00'],
    ['Set spending ceiling', '4000', 'spending ceiling PHP 4000.00'],
  ]) {
    await page.getByLabel('Amount for Task03 cape in pesos', { exact: true }).fill(amount);
    await page.getByText(action, { exact: true }).click();
    await page.getByText('Save to my project', { exact: true }).click();
    await page.waitForFunction(s => document.body.innerText.includes(s), expected);
    results.push({ action, amount, status: 'PASS', expected });
  }
  require('fs').writeFileSync('docs/evidence/task03-budget-ui.json', JSON.stringify(results, null, 2));
  return results;
};
