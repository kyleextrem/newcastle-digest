/**
 * Packing Slip Print Verification Script
 * 
 * This script tests the packing slip print functionality with real order data.
 * It generates PDFs of packing slips to verify the layout is correct.
 * 
 * Prerequisites:
 * - PREVIEW_URL: The Vercel preview deployment URL
 * - SHOP_ADMIN_EMAIL: An authorized admin email
 * - AUTH_SESSION_TOKEN: A valid auth session token (from browser DevTools after signing in)
 * - ORDER_IDS: Comma-separated list of order IDs to test
 * 
 * Usage:
 *   PREVIEW_URL=... AUTH_SESSION_TOKEN=... ORDER_IDS=... npx tsx test-packing-slip.ts
 */

import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const PREVIEW_URL = process.env.PREVIEW_URL || 'https://newcastle-digest-git-cursor-fix-pack-6e844a-kyleextrem-projects.vercel.app';
const AUTH_SESSION_TOKEN = process.env.AUTH_SESSION_TOKEN;
const ORDER_IDS = (process.env.ORDER_IDS || '').split(',').filter(Boolean);

async function main() {
  console.log('🚀 Starting packing slip verification...\n');

  if (!AUTH_SESSION_TOKEN) {
    console.log('❌ AUTH_SESSION_TOKEN not provided.');
    console.log('\nTo get the auth token:');
    console.log('1. Visit the preview URL and sign in to /shop/admin');
    console.log('2. Open browser DevTools → Application/Storage → Cookies');
    console.log('3. Copy the value of the "authjs.session-token" cookie');
    console.log('4. Run this script with AUTH_SESSION_TOKEN=<token>\n');
    process.exit(1);
  }

  if (ORDER_IDS.length === 0) {
    console.log('❌ ORDER_IDS not provided.');
    console.log('\nTo get order IDs:');
    console.log('1. Visit the preview URL and sign in to /shop/admin/orders');
    console.log('2. Click on any order to see its ID in the URL');
    console.log('3. Run this script with ORDER_IDS=<uuid1>,<uuid2>,...\n');
    process.exit(1);
  }

  mkdirSync('/opt/cursor/artifacts', { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  
  // Set auth cookie
  await context.addCookies([
    {
      name: 'authjs.session-token',
      value: AUTH_SESSION_TOKEN,
      domain: new URL(PREVIEW_URL).hostname,
      path: '/',
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
    },
  ]);

  let successCount = 0;
  let failureCount = 0;

  for (const orderId of ORDER_IDS) {
    const packingSlipUrl = `${PREVIEW_URL}/shop/admin/orders/${orderId}/packing-slip`;
    console.log(`\n📄 Testing order ${orderId}...`);
    console.log(`   URL: ${packingSlipUrl}`);

    try {
      const page = await context.newPage();
      
      // Navigate to packing slip
      const response = await page.goto(packingSlipUrl, { waitUntil: 'networkidle' });
      
      if (!response || response.status() !== 200) {
        console.log(`   ❌ Failed to load: HTTP ${response?.status() || 'unknown'}`);
        failureCount++;
        await page.close();
        continue;
      }

      // Check for auth redirect
      const currentUrl = page.url();
      if (currentUrl.includes('/sign-in')) {
        console.log('   ❌ Redirected to sign-in (auth failed)');
        failureCount++;
        await page.close();
        continue;
      }

      // Wait for content to load
      await page.waitForSelector('h1:has-text("Packing slip")', { timeout: 5000 });

      // Verify key elements are present
      const checks = {
        'Logo': await page.locator('img[alt="Newcastle Digest"]').count() > 0,
        'Store name': await page.locator('text=Newcastle Digest').count() > 0,
        'Packing slip heading': await page.locator('h1:has-text("Packing slip")').count() > 0,
        'Order number': await page.locator('text=/Order \\d+/').count() > 0,
        'Order date': await page.locator('text=/\\d{1,2} \\w+ \\d{4}/').count() > 0,
        'Ship to section': await page.locator('h2:has-text("Ship to")').count() > 0,
        'Items table': await page.locator('table').count() > 0,
        'Print button hidden': await page.locator('button:has-text("Print")').isVisible() === false || 
                                await page.locator('button:has-text("Print")').count() === 0 ||
                                await page.evaluate(() => {
                                  const btn = document.querySelector('button');
                                  return btn ? window.getComputedStyle(btn.closest('.print\\\\:hidden') || btn).display === 'none' : true;
                                }),
      };

      console.log('   ✅ Page loaded successfully');
      for (const [check, passed] of Object.entries(checks)) {
        console.log(`   ${passed ? '✅' : '❌'} ${check}`);
      }

      const allChecks = Object.values(checks).every(Boolean);
      if (!allChecks) {
        console.log('   ⚠️  Some checks failed');
      }

      // Take screenshot
      const screenshotPath = `/opt/cursor/artifacts/packing-slip-${orderId}-screen.png`;
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`   📸 Screenshot saved: ${screenshotPath}`);

      // Generate PDF with print styles
      const pdfPath = `/opt/cursor/artifacts/packing-slip-${orderId}.pdf`;
      await page.emulateMedia({ media: 'print' });
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '15mm', right: '15mm', bottom: '15mm', left: '15mm' },
      });
      console.log(`   📄 PDF saved: ${pdfPath}`);

      successCount++;
      await page.close();
    } catch (error) {
      console.log(`   ❌ Error: ${error instanceof Error ? error.message : String(error)}`);
      failureCount++;
    }
  }

  await browser.close();

  console.log('\n' + '='.repeat(60));
  console.log(`\n✅ Successful: ${successCount}`);
  console.log(`❌ Failed: ${failureCount}`);
  console.log(`\n📁 Artifacts saved to: /opt/cursor/artifacts/`);
  
  if (successCount > 0) {
    console.log('\n✅ Verification complete! Check the PDFs and screenshots.');
  }

  process.exit(failureCount > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
