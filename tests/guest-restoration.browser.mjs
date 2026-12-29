import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({channel: 'chrome', headless: true});
const page = await browser.newPage();
const output = 'screenshots/guest-restoration';
await mkdir(output, {recursive: true});
await page.addInitScript(() => {
  window.testClipboard = {fail: true, value: null};
  Object.defineProperty(navigator, 'clipboard', {value: {writeText: async value => {
    if (window.testClipboard.fail) throw Error('Denied');
    window.testClipboard.value = value;
  }}});
});
try {
  for (const [width, height] of [[320,568],[375,667],[390,844],[430,932]]) {
    await page.setViewportSize({width, height});
    for (const [slug, name, id, recipient] of [
      ['anywears', 'make it yours.', '04XX XXX XXX', 'Anywears'],
      ['vivian', 'Archival Loves', '0000000001', 'Vivian fixture recipient'],
      ['natasha', 'Affluence Archive', '0000000002', 'Natasha fixture recipient'],
    ]) {
      const guest = slug !== 'anywears';
      const response = await page.goto('http://localhost:3141' + (guest ? '/market/' + slug : '/pay'));
      assert.equal(response.status(), 200);
      await page.getByRole('heading', {name, exact: true}).waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.locator('img').evaluateAll(images => Promise.all(images.map(i => i.decode())));
      if (guest) {
        assert.equal(await page.locator('.anywears-checkout, .compact-payment').count(), 0);
        const logo = await page.locator('h1 img').boundingBox();
        assert.equal(logo.width, slug === 'vivian' ? 272 : 104);
        const directory = page.getByRole('list', {name: 'Online links'});
        assert.equal(await directory.locator('li').count(), 3);
        assert.equal(await directory.locator('svg').count(), 5);
        await page.screenshot({path: output + '/' + slug + '-initial-' + width + '.png', fullPage: true, animations: "disabled", style: "nextjs-portal { display: none !important; }"});
        await page.locator('summary').click();
      }
      await page.getByText(id, {exact: true}).waitFor();
      await page.getByText(recipient, {exact: true}).waitFor();
      await page.screenshot({path: output + '/' + slug + '-payment-' + width + '.png', fullPage: true, animations: "disabled", style: "nextjs-portal { display: none !important; }"});
      const copy = page.getByRole('button', {name: 'Copy PayID', exact: true});
      await copy.click();
      await page.getByRole('status').filter({hasText: /copy.*manually/}).waitFor();
      await page.evaluate(() => { window.testClipboard.fail = false; });
      await copy.click();
      assert.equal(await page.evaluate(() => window.testClipboard.value), id);
      if (guest) {
        await page.getByRole('button', {name: 'Copied', exact: true}).waitFor();
        await page.getByRole('status').getByText('PayID copied to clipboard.', {exact: true}).waitFor();
        assert.equal(await page.getByText('Good choice btw.', {exact: true}).count(), 0);
        const handle = slug === 'vivian' ? 'archivalloves' : 'affluencearchive';
        assert.equal(await page.locator('a[href="https://www.depop.com/' + handle + '/"]').count(), 1);
        await page.getByRole('button', {name: 'Copied', exact: true}).click();
      } else {
        await page.getByRole('heading', {name: 'good choice btw.'}).waitFor();
        assert.equal(await page.getByText('Demo PayID copied', {exact: true}).count(), 1);
        assert(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
      }
      await page.locator('.market-reveal').evaluateAll(es => Promise.all(es.flatMap(e => e.getAnimations().map(a => a.finished))));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.screenshot({path: output + '/' + slug + '-copied-' + width + '.png', fullPage: true, animations: "disabled", style: "nextjs-portal { display: none !important; }"});
      if (!guest) {
        await page.getByRole('button', {name: '← back to PayID'}).click();
        await copy.click();
        await page.getByRole('heading', {name: 'good choice btw.'}).waitFor();
      } else {
        await page.locator('summary').click();
        await page.locator('summary').click();
        await page.getByText(recipient, {exact:true}).waitFor();
      }
      console.log(slug + ' ' + width + '×' + height + ': passed');
    }
  }
} finally { await browser.close(); }
