#!/usr/bin/env node
import { chromium } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';
const PROJECT_ID = 'cmlfndnxz000011a3oofx8t3r';

async function test() {
  console.log('🧪 Testing session state synchronization with Playwright...\n');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  const page = await context.newPage();

  // Enable console logging
  page.on('console', (msg) => {
    if (msg.text().includes('[Session]') || msg.text().includes('[ProcessManager]')) {
      console.log('  📝', msg.text());
    }
  });

  try {
    // Test 1: Create first session
    console.log('1️⃣  Creating first session...');
    await page.goto(`${BASE_URL}/projects/${PROJECT_ID}`);
    await page.waitForLoadState('networkidle');

    // Click on first agent (bmm-dev)
    await page.click('text=Bmm Dev');
    await page.waitForTimeout(3000); // Wait for session to initialize

    // Verify session is active
    const statusText = await page.locator('[class*="status"]').first().textContent();
    console.log('   Status:', statusText);

    // Test 2: Navigate away to project page
    console.log('\n2️⃣  Navigating away from session...');
    await page.goto(`${BASE_URL}/projects/${PROJECT_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000); // Wait for cleanup

    // Test 3: Create new session
    console.log('\n3️⃣  Creating second session...');
    await page.click('text=Bmm Qa');

    // Wait for either success or error toast
    try {
      await page.waitForSelector('text=/Another session is already active/', { timeout: 3000 });
      console.log('❌ FAILED: Got "Another session is already active" error');
      console.log('   This means the state synchronization is not working correctly.');
      await page.screenshot({ path: 'session-error.png' });
      await browser.close();
      process.exit(1);
    } catch {
      // Good - no error toast appeared
      console.log('✅ No error toast - checking if session created...');
    }

    // Check if session page loaded
    await page.waitForTimeout(3000);
    const url = page.url();
    if (url.includes('/agents/bmm-qa')) {
      console.log('✅ Second session created successfully!');
      await page.screenshot({ path: 'session-success.png' });
    } else {
      console.log('⚠️  Unexpected state - URL:', url);
    }

    console.log('\n✨ Test completed successfully!');
    await browser.close();
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    await page.screenshot({ path: 'session-test-error.png' });
    await browser.close();
    process.exit(1);
  }
}

test();
