import { chromium } from 'playwright';
import fs from 'node:fs';

const ART = '/opt/cursor/artifacts';
fs.mkdirSync(ART, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: ART, size: { width: 1440, height: 900 } },
});
const page = await context.newPage();
await page.goto('http://localhost:3004/thank-you');
await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
await page.goto('http://localhost:3004/thank-you?src=homepage&email=video-yes%40example.com');
await page.waitForSelector('text=Thanks for subscribing');
const reject = page.getByRole('button', { name: /Reject all/i });
if (await reject.count()) await reject.first().click().catch(() => {});
await page.getByRole('button', { name: /While you're here/i }).click();
await page.waitForSelector('text=Do you run a business?');
await page.waitForTimeout(400);
await page.getByRole('button', { name: 'Yes', exact: true }).click();
await page.waitForSelector('text=Where are you based');
await page.locator('input').first().fill('2300');
await page.getByRole('button', { name: 'Next →' }).click();
await page.waitForSelector('text=Rank what you love');
await page.getByRole('button', { name: 'Done →' }).click();
await page.waitForSelector('text=You\'re in', { timeout: 20000 });
await page.waitForTimeout(1500);
await context.close();
await browser.close();
const videos = fs.readdirSync(ART).filter((f) => f.endsWith('.webm'));
const latest = videos.map((f) => ({ f, m: fs.statSync(`${ART}/${f}`).mtimeMs })).sort((a, b) => b.m - a.m)[0];
if (latest) {
  fs.renameSync(`${ART}/${latest.f}`, `${ART}/thank-you-desktop-business-yes-walkthrough.webm`);
  console.log(`${ART}/thank-you-desktop-business-yes-walkthrough.webm`);
}
