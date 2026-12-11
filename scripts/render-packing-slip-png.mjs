#!/usr/bin/env node
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { chromium } from 'playwright';

const pdfPath = process.argv[2] || '/opt/cursor/artifacts/packing-slip-prod-verify.pdf';
const outPath = process.argv[3] || '/opt/cursor/artifacts/packing-slip-prod-verify.png';

mkdirSync('/opt/cursor/artifacts', { recursive: true });
const pdf = readFileSync(pdfPath);
const pdfBase64 = pdf.toString('base64');

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    html, body { margin: 0; background: #fff; }
    canvas { display: block; }
  </style>
</head>
<body>
  <canvas id="c"></canvas>
  <script type="module">
    import * as pdfjs from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
    const data = Uint8Array.from(atob('${pdfBase64}'), (c) => c.charCodeAt(0));
    const doc = await pdfjs.getDocument({ data }).promise;
    const page = await doc.getPage(1);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.getElementById('c');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    const text = await page.getTextContent();
    window.__PACKING_SLIP_META__ = {
      pages: doc.numPages,
      width: viewport.width,
      height: viewport.height,
      text: text.items.map((i) => i.str).join(' '),
    };
    document.title = 'ready';
  </script>
</body>
</html>`;

const server = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 1700 } });
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => document.title === 'ready', { timeout: 30000 });
const meta = await page.evaluate(() => window.__PACKING_SLIP_META__);
await page.locator('#c').screenshot({ path: outPath });
await browser.close();
server.close();

const info = {
  ok: true,
  outPath,
  pdfBytes: pdf.length,
  pngBytes: statSync(outPath).size,
  pages: meta.pages,
  textSample: meta.text.slice(0, 400),
  hasStoreName: meta.text.includes('Newcastle Digest'),
  hasOrder: meta.text.includes('Order 4242'),
  hasShipTo: meta.text.includes('Alex Reader'),
  hasVariant: meta.text.includes('Black'),
  hasSku: meta.text.includes('ND-TOTE-BLK'),
};

writeFileSync('/opt/cursor/artifacts/packing-slip-prod-verify-meta.json', JSON.stringify(info, null, 2));
console.log(JSON.stringify(info, null, 2));
