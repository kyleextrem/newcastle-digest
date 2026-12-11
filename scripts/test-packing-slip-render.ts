/**
 * Playwright script to render packing slip page and capture PDF for verification.
 * This creates a mock/fixture version of the page to test print layout.
 */

import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const MOCK_ORDER_HTML = `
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
      body { background-color: #faf9f6 !important; padding: 0; }
      .print-hidden { display: none !important; }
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

      <p style="font-family: 'Fira Mono', monospace; font-size: 10px; text-transform: uppercase; letter-spacing: 0.3em; color: #849bff;">
        Newcastle Digest
      </p>
      <h1 style="margin-top: 0.5rem; font-family: 'Montserrat', sans-serif; font-size: 2.25rem; font-weight: 900; text-transform: uppercase; letter-spacing: -0.05em;">
        Packing slip
      </h1>
      <p style="margin-top: 0.5rem; font-family: 'DM Sans', sans-serif; font-size: 1.125rem; font-weight: 900;">Order 1001</p>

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
  await page.setContent(MOCK_ORDER_HTML);

  console.log('📸 Capturing BEFORE state (main branch)...');

  // Capture screen version
  await page.screenshot({
    path: '/opt/cursor/artifacts/packing-slip-before-screen.png',
    fullPage: true,
  });
  console.log('✅ Saved: /opt/cursor/artifacts/packing-slip-before-screen.png');

  // Capture PDF with print media
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: '/opt/cursor/artifacts/packing-slip-before.pdf',
    format: 'A4',
    printBackground: true,
  });
  console.log('✅ Saved: /opt/cursor/artifacts/packing-slip-before.pdf');

  await browser.close();
  console.log('\n✅ Capture complete! Check artifacts directory.');
}

main().catch(console.error);
