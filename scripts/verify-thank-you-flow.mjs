import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const ART = '/opt/cursor/artifacts';
fs.mkdirSync(ART, { recursive: true });

async function clearAndOpen(page, email) {
  await page.goto('http://localhost:3004/thank-you');
  await page.evaluate(() => {
    sessionStorage.clear();
    localStorage.clear();
  });
  await page.goto(`http://localhost:3004/thank-you?src=homepage&email=${encodeURIComponent(email)}`);
  await page.waitForSelector('text=Thanks for subscribing');
  const reject = page.getByRole('button', { name: /Reject all/i });
  if (await reject.count()) await reject.first().click().catch(() => {});
}

async function clickContinue(page) {
  await page.getByRole('button', { name: /While you're here/i }).click();
}

async function finishAfterBusiness(page) {
  await page.waitForSelector('text=Where are you based');
  await page.locator('input').first().fill('2300');
  await page.getByRole('button', { name: 'Next →' }).click();
  await page.waitForSelector('text=Rank what you love');
  await page.getByRole('button', { name: 'Done →' }).click();
  await page.waitForSelector('text=You\'re in', { timeout: 20000 });
}

async function runDesktop() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await clearAndOpen(page, 'yes-desk@example.com');
  await clickContinue(page);
  await page.waitForSelector('text=Do you run a business?');
  await page.screenshot({ path: path.join(ART, 'thank-you-desktop-business-question.png'), fullPage: true });

  const yesWait = page.waitForResponse((r) => r.url().includes('/api/beehiiv/subscriber') && r.request().method() === 'POST');
  await page.getByRole('button', { name: 'Yes', exact: true }).click();
  const yesRes = await yesWait;
  const yesBody = yesRes.request().postData() || '';
  const yesJson = await yesRes.json();
  await finishAfterBusiness(page);
  await page.waitForTimeout(1000);
  const failedVisible = await page.getByText("We couldn't save that").isVisible().catch(() => false);
  await page.screenshot({ path: path.join(ART, 'thank-you-desktop-business-yes-end.png'), fullPage: true });
  const yesHtml = await page.content();
  const yesHasDirectory = /add or claim your free Directory listing/i.test(yesHtml) && /utm_campaign=directory/i.test(yesHtml);

  await clearAndOpen(page, 'no-desk@example.com');
  await clickContinue(page);
  await page.waitForSelector('text=Do you run a business?');
  const noWait = page.waitForResponse((r) => r.url().includes('/api/beehiiv/subscriber') && r.request().method() === 'POST');
  await page.getByRole('button', { name: 'No', exact: true }).click();
  const noRes = await noWait;
  const noBody = noRes.request().postData() || '';
  const noJson = await noRes.json();
  await finishAfterBusiness(page);
  await page.waitForTimeout(1000);
  const failedVisibleNo = await page.getByText("We couldn't save that").isVisible().catch(() => false);
  await page.screenshot({ path: path.join(ART, 'thank-you-desktop-business-no-end.png'), fullPage: true });
  const noHtml = await page.content();
  const noHasDirectory = /add or claim your free Directory listing/i.test(noHtml);

  await browser.close();
  return {
    yesBody, yesJson, yesHasDirectory, yesStatus: yesRes.status(), failedVisible,
    noBody, noJson, noHasDirectory, noStatus: noRes.status(), failedVisibleNo,
  };
}

async function runMobile(answer) {
  const browser = await chromium.launch({ headless: true });
  const iPhone = devices['iPhone 12'];
  const context = await browser.newContext({ ...iPhone });
  const page = await context.newPage();
  await clearAndOpen(page, `${answer}-mobile@example.com`);
  await clickContinue(page);
  await page.waitForSelector('text=Do you run a business?');
  const wait = page.waitForResponse((r) => r.url().includes('/api/beehiiv/subscriber') && r.request().method() === 'POST');
  await page.getByRole('button', { name: answer === 'yes' ? 'Yes' : 'No', exact: true }).click();
  const res = await wait;
  const body = res.request().postData() || '';
  const json = await res.json();
  await finishAfterBusiness(page);
  await page.waitForTimeout(1000);
  const failedVisible = await page.getByText("We couldn't save that").isVisible().catch(() => false);
  const file = path.join(ART, `thank-you-mobile-business-${answer}-end.png`);
  await page.screenshot({ path: file, fullPage: true });
  const html = await page.content();
  const hasDirectory = /add or claim your free Directory listing/i.test(html);
  await browser.close();
  return { body, json, hasDirectory, status: res.status(), failedVisible, file };
}

const desktop = await runDesktop();
const mobileYes = await runMobile('yes');
const mobileNo = await runMobile('no');
console.log(JSON.stringify({ desktop, mobileYes, mobileNo }, null, 2));
if (desktop.failedVisible || desktop.failedVisibleNo || mobileYes.failedVisible || mobileNo.failedVisible) {
  process.exitCode = 1;
}
