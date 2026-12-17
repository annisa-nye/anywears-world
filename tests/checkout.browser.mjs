// Run with Playwright installed and enabled/disabled servers on 3131/3132.
// Enabled server fixture: 0400000000 / Test recipient (never real payment data).
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
await mkdir('screenshots', { recursive: true });
try {
  for (const [name, width, height] of [['mobile', 390, 844], ['desktop', 1440, 1000]]) {
    await page.setViewportSize({ width, height });
    await page.goto('http://localhost:3131/');
    await page.getByRole('link', { name: 'Scroll down to checkout' }).click();
    await page.locator('#market-checkout').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `screenshots/checkout-${name}.png` });
    assert.equal(await page.locator('[aria-label="Homepage journey"] button').count(), 4);
    assert.equal(await page.getByRole('link', { name: 'Checkout ↗' }).getAttribute('href'), '/pay');
    await page.getByRole('link', { name: 'Checkout ↗' }).click();
    await page.getByRole('button', { name: 'Copy PayID' }).waitFor();
    assert.equal(await page.getByText('Good choice btw.').count(), 0);
    assert.equal(await page.getByText('0400000000', { exact: true }).count(), 1);
    assert.equal(await page.getByText('Test recipient', { exact: true }).count(), 1);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: `screenshots/payment-${name}.png`, fullPage: true, animations: "disabled" });
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('denied'); } } }));
    await page.getByRole('button', { name: 'Copy PayID' }).click();
    await page.getByRole('status').getByText(/Couldn’t copy/).waitFor();
    assert.equal(await page.getByText('Good choice btw.').count(), 0);
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (value) => { window.copiedValue = value; } } }));
    const copy = page.getByRole('button', { name: 'Copy PayID' });
    assert((await copy.boundingBox()).height >= 44);
    await copy.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: 'Good choice btw.' }).waitFor();
    assert.equal(await page.evaluate(() => window.copiedValue), '0400000000');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'copy-heading');
    assert.equal(await page.getByRole('link', { name: /Follow @anywearshop/ }).getAttribute('href'), 'https://www.depop.com/anywearshop/');
    assert.equal(await page.getByRole('link', { name: /Fashion insights/ }).getAttribute('href'), '/intelligence');
    assert.equal(await page.getByRole('link', { name: 'Explore Anywears World' }).getAttribute('href'), '/');
    await page.locator(".market-reveal").evaluate(async (el) => { await Promise.all(el.getAnimations().map((animation) => animation.finished)); });
    await page.screenshot({ path: `screenshots/post-copy-${name}.png`, fullPage: true });
    await page.getByRole('button', { name: 'Return to payment details' }).click();
    await copy.waitFor();
    await page.waitForFunction(() => document.activeElement?.textContent === 'Copy PayID');
  }
  await page.goto('http://localhost:3131/');
  await page.locator('#about').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Go to Archive' }).click();
  await page.waitForFunction(() => Math.abs(document.querySelector('#archive').getBoundingClientRect().top) < 5);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Go to Contact' }).click();
  await page.waitForFunction(() => Math.abs(document.querySelector('#contact').getBoundingClientRect().top) < 5);
  await page.goto('http://localhost:3132/pay');
  await page.waitForURL('http://localhost:3132/');
  assert.equal(await page.locator('#market-checkout').count(), 0);
  assert.equal(await page.getByRole('link', { name: 'Scroll down to About' }).getAttribute('href'), '#about');
  for (const route of ['/archive', '/intelligence']) assert.equal((await page.request.get('http://localhost:3131' + route)).status(), 200);
  console.log('Checkout desktop/mobile, clipboard success/failure, focus, links and disabled redirect checks passed.');
} finally { await browser.close(); }
