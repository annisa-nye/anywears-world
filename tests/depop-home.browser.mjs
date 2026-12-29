// Run against a local server or a deployed preview: DEPOP_TEST_ORIGIN=https://example.com node tests/depop-home.browser.mjs
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const origin = process.env.DEPOP_TEST_ORIGIN ?? "http://localhost:3000";
const browser = await chromium.launch({ headless: true });
try {
  for (const [width, height] of [[1440, 900], [390, 844], [375, 667], [320, 568]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    await page.goto(origin + "/#depop");
    const section = page.locator("#depop");
    await section.getByText("401", { exact: true }).waitFor();
    assert.equal(await section.getByText("200+", { exact: true }).count(), 1);
    assert.equal(await section.getByText("To reach Depop Top Seller", { exact: true }).count(), 1);
    assert.equal(await section.locator("figure img").count(), 2);
    assert.equal(await section.locator('a[href="https://www.depop.com/anywearshop/"]').count(), 1);
    assert.equal(await page.getByRole("button", { name: "Go to Depop" }).count(), 1);
    const size = await section.evaluate(el => ({ height: el.getBoundingClientRect().height, scrollWidth: el.scrollWidth, width: el.clientWidth }));
    assert(size.scrollWidth <= size.width, "Depop section has horizontal overflow");
    if (height >= 667) assert(size.height <= height + 2, "Depop chapter exceeds one viewport on a standard screen");
    const firstQuote = await section.locator("blockquote").innerText();
    await section.getByRole("button", { name: "Next customer review" }).click();
    assert.notEqual(await section.locator("blockquote").innerText(), firstQuote);
    await section.getByRole("button", { name: "Previous customer review" }).click();
    assert.equal(await section.locator("blockquote").innerText(), firstQuote);
    await page.close();
  }
  console.log("Depop homepage chapter checks passed.");
} finally { await browser.close(); }
