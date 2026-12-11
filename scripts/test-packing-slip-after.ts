/**
 * Capture AFTER state with fixes applied
 */

import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const MOCK_ORDER_AFTER_HTML = `
<!DOCTYPE html>
<html lang="en-AU">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Packing slip</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Fira+Mono&family=Montserrat:wght@700;800;900&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      background-color: #faf9f6;
      color: #251f18;
      padding: 20px;
    }
    .container { max-width: 672px; margin: 0 auto; }
    .print-hidden { display: block; }
    @media print {
      @page {
        size: A4;
        margin: 15mm;
      }
      body { background-color: white !important; padding: 0; }
      .print-hidden { display: none !important; }
      section { padding: 0 !important; }
      .container { max-width: 100% !important; }
    }
  </style>
</head>
<body>
  <section style="padding: 1rem 1.5rem; padding-bottom: 4rem; padding-top: 1rem;">
    <div class="container">
      <div class="print-hidden" style="margin-bottom: 2rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem;">
        <a href="#" style="font-family: 'Fira Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; color: #849bff; text-decoration: none;">
          ← Order
        </a>
        <button type="button" style="border-radius: 9999px; background-color: #849bff; padding: 0.625rem 1.25rem; font-family: 'DM Sans', sans-serif; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.2em; color: white; border: none; cursor: pointer;">
          Print
        </button>
      </div>

      <!-- FIXED: Added logo and store name container -->
      <div style="margin-bottom: 1.5rem; display: flex; align-items: center; gap: 1rem;">
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' fill='%23849bff'/%3E%3Ctext x='24' y='30' font-size='20' font-weight='bold' text-anchor='middle' fill='white'%3END%3C/text%3E%3C/svg%3E" alt="Newcastle Digest" style="width: 48px; height: 48px;">
        <div>
          <p style="font-family: 'Fira Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.3em; color: #849bff;">
            Newcastle Digest
          </p>
          <h1 style="margin-top: 0.25rem; font-family: 'Montserrat', sans-serif; font-size: 2.25rem; font-weight: 900; text-transform: uppercase; letter-spacing: -0.05em;">
            Packing slip
          </h1>
        </div>
      </div>
      
      <!-- FIXED: Added order date -->
      <div style="margin-bottom: 2rem;">
        <p style="font-family: 'DM Sans', sans-serif; font-size: 1.125rem; font-weight: 900;">Order 1001</p>
        <p style="margin-top: 0.25rem; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; color: rgba(37, 31, 24, 0.7);">
          11 Dec 2026
        </p>
      </div>

      <div style="margin-top: 2rem; display: grid; grid-template-columns: repeat(2, 1fr); gap: 2rem;">
        <div>
          <h2 style="font-family: 'Fira Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; color: rgba(37, 31, 24, 0.45);">Ship to</h2>
          <address style="margin-top: 0.5rem; font-family: 'DM Sans', sans-serif; font-style: normal; line-height: 1.75;">
            Alex Reader<br>
            12 Hunter Street<br>
            Unit 5<br>
            Newcastle NSW 2300<br>
            Australia
          </address>
        </div>
        <div>
          <h2 style="font-family: 'Fira Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; color: rgba(37, 31, 24, 0.45);">Order</h2>
          <p style="margin-top: 0.5rem; font-family: 'DM Sans', sans-serif; line-height: 1.75;">
            Alex Reader<br>
            alex@example.com
          </p>
        </div>
      </div>

      <table style="margin-top: 2.5rem; width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="border-bottom: 1px solid rgba(37, 31, 24, 0.2); font-family: 'Fira Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; color: rgba(37, 31, 24, 0.45);">
            <th style="padding-top: 0.5rem; padding-bottom: 0.5rem; font-weight: normal;">Item</th>
            <th style="padding-top: 0.5rem; padding-bottom: 0.5rem; font-weight: normal;">SKU</th>
            <th style="padding-top: 0.5rem; padding-bottom: 0.5rem; font-weight: normal;">Qty</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom: 1px solid rgba(37, 31, 24, 0.1); font-family: 'DM Sans', sans-serif;">
            <td style="padding-top: 0.75rem; padding-bottom: 0.75rem; font-weight: 900;">
              Newcastle Digest Tote — Black
            </td>
            <td style="padding-top: 0.75rem; padding-bottom: 0.75rem;">ND-TOTE-BLK</td>
            <td style="padding-top: 0.75rem; padding-bottom: 0.75rem;">2</td>
          </tr>
          <tr style="border-bottom: 1px solid rgba(37, 31, 24, 0.1); font-family: 'DM Sans', sans-serif;">
            <td style="padding-top: 0.75rem; padding-bottom: 0.75rem; font-weight: 900;">
              Newcastle Digest Cap
            </td>
            <td style="padding-top: 0.75rem; padding-bottom: 0.75rem;">ND-CAP</td>
            <td style="padding-top: 0.75rem; padding-bottom: 0.75rem;">1</td>
          </tr>
        </tbody>
      </table>

      <p style="margin-top: 2rem; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; color: rgba(37, 31, 24, 0.7);">
        Shipping $10.00 · Total $80.00
      </p>
    </div>
  </section>
</body>
</html>
`;

async function main() {
  mkdirSync('/opt/cursor/artifacts', { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 794, height: 1123 }, // A4 at 96 DPI
  });
  const page = await context.newPage();

  // Load the mock HTML
  await page.setContent(MOCK_ORDER_AFTER_HTML);

  console.log('📸 Capturing AFTER state (with fixes)...');

  // Capture screen version
  await page.screenshot({
    path: '/opt/cursor/artifacts/packing-slip-after-screen.png',
    fullPage: true,
  });
  console.log('✅ Saved: /opt/cursor/artifacts/packing-slip-after-screen.png');

  // Capture PDF with print media
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: '/opt/cursor/artifacts/packing-slip-after.pdf',
    format: 'A4',
    printBackground: true,
  });
  console.log('✅ Saved: /opt/cursor/artifacts/packing-slip-after.pdf');

  await browser.close();
  console.log('\n✅ Capture complete! Check artifacts directory.');
}

main().catch(console.error);
