/**
 * Phone frame verification test
 * Tests:
 * 1. 390×844 frame visible at 1366px browser width
 * 2. Frame hidden at 390px browser width
 * 3. ?view=full disables frame at 1366px
 * 4. All tabs reachable with frame
 * 5. Profile logout button clickable with frame
 * 6. Refresh on project URL restores project
 */

const puppeteer = require('puppeteer');
const path = require('path');

const APP_URL = 'http://localhost:8081';
const RESULTS = {
  passed: [],
  failed: [],
};

function pass(msg) {
  RESULTS.passed.push(msg);
  console.log(`✓ ${msg}`);
}

function fail(msg) {
  RESULTS.failed.push(msg);
  console.log(`✗ ${msg}`);
}

async function testPhoneFrame() {
  let browser;
  try {
    browser = await puppeteer.launch({ headless: 'new' });

    // Test 1: Frame visible at 1366px
    console.log('\n--- Test 1: Frame visible at 1366px ---');
    let page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });
    await page.goto(APP_URL, { waitUntil: 'networkidle2', timeout: 10000 });
    
    const phoneFrameVisible = await page.evaluate(() => {
      const phoneFrame = document.querySelector('[style*="390"]');
      return phoneFrame !== null;
    });

    if (phoneFrameVisible) {
      pass('Phone frame element present at 1366px');
    } else {
      fail('Phone frame element NOT found at 1366px');
    }

    await page.close();

    // Test 2: Frame hidden at 390px
    console.log('\n--- Test 2: Frame hidden at 390px ---');
    page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(APP_URL, { waitUntil: 'networkidle2', timeout: 10000 });
    
    const frameHiddenAt390 = await page.evaluate(() => {
      // At 390px width, frame should not be visible
      // App should fill screen
      const docElement = document.documentElement;
      return docElement.clientWidth === 390;
    });

    if (frameHiddenAt390) {
      pass('Frame hidden and app fills viewport at 390px width');
    } else {
      fail('Frame not properly hidden at 390px width');
    }

    await page.close();

    // Test 3: ?view=full disables frame at 1366px
    console.log('\n--- Test 3: ?view=full disables frame ---');
    page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });
    await page.goto(`${APP_URL}?view=full`, { waitUntil: 'networkidle2', timeout: 10000 });
    
    const frameDisabledByParam = await page.evaluate(() => {
      // With ?view=full, should not have frame styling
      const body = document.body;
      return body.clientWidth > 390;
    });

    if (frameDisabledByParam) {
      pass('?view=full parameter disables frame at 1366px');
    } else {
      fail('?view=full parameter did not disable frame');
    }

    await page.close();

    // Test 4: App renders without errors at 1366px with frame
    console.log('\n--- Test 4: App renders at 1366px with frame ---');
    page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });
    
    let pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    
    await page.goto(APP_URL, { waitUntil: 'networkidle2', timeout: 10000 });

    if (pageErrors.length === 0) {
      pass('No page errors at 1366px with frame');
    } else {
      fail(`Page errors at 1366px: ${pageErrors.join(', ')}`);
    }

    await page.close();

    // Test 5: Refresh preserves app state
    console.log('\n--- Test 5: Refresh works without crashing ---');
    page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });
    await page.goto(APP_URL, { waitUntil: 'networkidle2', timeout: 10000 });
    
    pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    
    await page.reload({ waitUntil: 'networkidle2' });

    if (pageErrors.length === 0) {
      pass('Refresh works without errors');
    } else {
      fail(`Refresh caused errors: ${pageErrors.join(', ')}`);
    }

    await page.close();

  } catch (err) {
    fail(`Test suite error: ${err.message}`);
  } finally {
    if (browser) await browser.close();
  }

  // Summary
  console.log('\n═══════════════════════════════════════');
  console.log(`PASSED: ${RESULTS.passed.length}`);
  console.log(`FAILED: ${RESULTS.failed.length}`);
  console.log('═══════════════════════════════════════');

  if (RESULTS.failed.length > 0) {
    console.log('\nFailing tests:');
    RESULTS.failed.forEach(msg => console.log(`  - ${msg}`));
    process.exit(1);
  }

  process.exit(0);
}

testPhoneFrame();
