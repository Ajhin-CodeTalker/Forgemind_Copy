#!/usr/bin/env node
/**
 * DIAG-2 STEP D: Browser reproduction test
 * 
 * Tests 3D canvas rendering on the web build, capturing:
 * - Console messages (all levels)
 * - Exceptions and rejections
 * - WebGL context events
 * - Failed network requests
 * - Canvas pixel analysis
 */

import puppeteer from 'puppeteer-core';
import { writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SHOTS_DIR = path.join(__dirname, 'shots');

async function findChrome() {
  const paths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  
  for (const p of paths) {
    try {
      const fs = await import('fs/promises');
      await fs.access(p);
      return p;
    } catch {}
  }
  throw new Error('Chrome or Edge not found');
}

async function testBrowser(version, baseUrl = 'http://localhost:8081') {
  console.log(`\n=== Testing ${version} ===\n`);
  
  const executablePath = await findChrome();
  console.log(`Using browser: ${executablePath}`);
  
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
    ],
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  
  const logs = [];
  const errors = [];
  const failedRequests = [];
  
  // Capture console messages
  page.on('console', msg => {
    logs.push({ type: msg.type(), text: msg.text() });
  });
  
  // Capture page errors
  page.on('pageerror', error => {
    errors.push({ type: 'pageerror', message: error.message, stack: error.stack });
  });
  
  // Capture unhandled rejections
  page.on('requestfailed', request => {
    const url = request.url();
    if (url.includes('.glb') || url.includes('assets')) {
      failedRequests.push({
        url,
        method: request.method(),
        failure: request.failure()?.errorText || 'unknown',
      });
    }
  });
  
  // Capture response failures
  page.on('response', response => {
    if (!response.ok() && (response.url().includes('.glb') || response.url().includes('assets'))) {
      failedRequests.push({
        url: response.url(),
        status: response.status(),
        statusText: response.statusText(),
      });
    }
  });
  
  try {
    console.log(`Navigating to ${baseUrl}...`);
    await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 60000 });
    console.log('Page loaded.\n');
    
    // Wait a bit for React to hydrate
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Seed localStorage with a test session to bypass login
    await page.evaluate(() => {
      const testSession = {
        uid: 'test-user-123',
        email: 'test@example.com',
        username: 'testuser',
        displayName: 'Test User',
        role: 'cosplayer',
        token: 'test-token',
      };
      localStorage.setItem('userSession', JSON.stringify(testSession));
      localStorage.setItem('hasCompletedOnboarding', 'true');
    });
    
    console.log('Seeded test session. Reloading...');
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Try to navigate to Profile -> 3D Preview Test
    console.log('Looking for Profile or 3D Preview navigation...');
    
    const currentUrl = page.url();
    console.log(`Current URL: ${currentUrl}`);
    
    // Try direct navigation to Preview3DTestScreen
    console.log('Trying direct URL to 3D test screen...');
    try {
      await page.goto(`${baseUrl}/preview-3d-test`, { waitUntil: 'networkidle0', timeout: 10000 });
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch {
      console.log('Direct navigation to /preview-3d-test failed. Trying /profile...');
      try {
        await page.goto(`${baseUrl}/profile`, { waitUntil: 'networkidle0', timeout: 10000 });
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch {
        console.log('Direct navigation failed. Staying on root.');
      }
    }
    let canvasFound = false;
    try {
      await page.waitForSelector('canvas', { timeout: 5000 });
      canvasFound = true;
      console.log('Canvas element found on page.');
    } catch {
      console.log('No canvas found immediately. Trying to navigate...');
      
      // Try clicking through to get to a 3D screen
      // This is best-effort navigation
      try {
        // Look for any button/link containing "3D", "Preview", or "Test"
        const navButton = await page.evaluateHandle(() => {
          const buttons = Array.from(document.querySelectorAll('button, a, [role="button"]'));
          return buttons.find(b => 
            b.textContent?.match(/(3D|Preview|Test|Profile)/i)
          );
        });
        
        if (navButton) {
          await navButton.click();
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          // Try again for canvas
          try {
            await page.waitForSelector('canvas', { timeout: 5000 });
            canvasFound = true;
            console.log('Canvas found after navigation.');
          } catch {}
        }
      } catch (navError) {
        console.log('Navigation attempt failed:', navError.message);
      }
    }
    
    if (!canvasFound) {
      console.log('\n⚠️  Could not find canvas element. Testing root page instead.');
    }
    
    // Wait for any 3D rendering to complete
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Analyze canvas if present
    let canvasAnalysis = null;
    try {
      canvasAnalysis = await page.evaluate(() => {
        const canvas = document.querySelector('canvas');
        if (!canvas) return null;
        
        const rect = canvas.getBoundingClientRect();
        const ctx = canvas.getContext('2d');
        if (!ctx) return { rect, error: 'No 2D context' };
        
        try {
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const pixels = imageData.data;
          
          let blackPixels = 0;
          const totalPixels = canvas.width * canvas.height;
          
          for (let i = 0; i < pixels.length; i += 4) {
            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];
            
            if (r < 16 && g < 16 && b < 16) {
              blackPixels++;
            }
          }
          
          const blackPercentage = (blackPixels / totalPixels) * 100;
          
          return {
            rect: { width: rect.width, height: rect.height, top: rect.top, left: rect.left },
            canvasSize: { width: canvas.width, height: canvas.height },
            blackPercentage: blackPercentage.toFixed(2),
            totalPixels,
            blackPixels,
            verdict: blackPercentage > 98 ? 'BLACK' : 'RENDERS',
          };
        } catch (e) {
          return { rect, error: e.message };
        }
      });
      
      console.log('\n--- Canvas Analysis ---');
      if (canvasAnalysis) {
        console.log(JSON.stringify(canvasAnalysis, null, 2));
      }
    } catch (err) {
      console.log('Canvas analysis failed:', err.message);
    }
    
    // Take screenshot
    const screenshotPath = path.join(SHOTS_DIR, `${version}_main.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`\nScreenshot saved: ${screenshotPath}`);
    
    // Check for error boundary
    const errorBoundary = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return text.includes('Something went wrong') || text.includes('Error');
    });
    
    // WebGL context state
    const webglState = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (!canvas) return { error: 'No canvas' };
      
      const gl = canvas.getContext('webgl') || canvas.getContext('webgl2');
      if (!gl) return { error: 'No WebGL context' };
      
      return {
        isContextLost: gl.isContextLost(),
        version: gl.getParameter(gl.VERSION),
        renderer: gl.getParameter(gl.RENDERER),
        vendor: gl.getParameter(gl.VENDOR),
      };
    });
    
    console.log('\n--- WebGL State ---');
    console.log(JSON.stringify(webglState, null, 2));
    
    console.log('\n--- Console Logs (last 20) ---');
    logs.slice(-20).forEach(log => {
      console.log(`[${log.type}] ${log.text}`);
    });
    
    console.log('\n--- Errors ---');
    if (errors.length > 0) {
      errors.forEach(err => {
        console.log(`[${err.type}] ${err.message}`);
        if (err.stack) console.log(err.stack.substring(0, 500));
      });
    } else {
      console.log('No errors captured.');
    }
    
    console.log('\n--- Failed Requests ---');
    if (failedRequests.length > 0) {
      failedRequests.forEach(req => {
        console.log(JSON.stringify(req, null, 2));
      });
    } else {
      console.log('No failed requests.');
    }
    
    console.log('\n--- Error Boundary ---');
    console.log(errorBoundary ? 'Error boundary fallback VISIBLE' : 'No error boundary fallback');
    
    // Save detailed log
    const logPath = path.join(__dirname, `${version}_log.json`);
    await writeFile(logPath, JSON.stringify({
      version,
      canvasAnalysis,
      webglState,
      errorBoundary,
      logs: logs.slice(-50),
      errors,
      failedRequests,
      url: page.url(),
      timestamp: new Date().toISOString(),
    }, null, 2));
    console.log(`\nDetailed log saved: ${logPath}`);
    
    return { canvasAnalysis, webglState, errorBoundary, errors, failedRequests, logs };
    
  } finally {
    await browser.close();
  }
}

async function main() {
  console.log('DIAG-2 Browser Reproduction Test\n');
  console.log('Using Metro server at http://localhost:8081\n');
  
  try {
    const results = await testBrowser('CURRENT');
    
    console.log('\n=== Test Complete ===');
    
    if (results.canvasAnalysis) {
      console.log(`Canvas verdict: ${results.canvasAnalysis.verdict || 'UNKNOWN'}`);
      console.log(`Black pixels: ${results.canvasAnalysis.blackPercentage}%`);
    }
    
  } catch (error) {
    console.error('\n=== Test Failed ===');
    console.error(error);
    process.exit(1);
  }
}

main();
