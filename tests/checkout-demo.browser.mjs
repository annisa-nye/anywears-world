import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.CHECKOUT_TEST_ORIGIN || "http://127.0.0.1:3145";
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  headless: true,
});
try {
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [768, 1024], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    const response = await page.goto(origin + "/for-sellers/demo");
    assert.equal(response.status(), 200);
    assert.equal(await page.getByText("demo@example.invalid", { exact: true }).count(), 1);
    assert.equal(await page.getByText("Anywears — Demo", { exact: true }).count(), 1);
    await page.getByRole("heading", { name: "make it yours." }).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await page.locator("main").getAttribute("data-checkout-demo"), "true");
    const copy = page.getByRole("button", { name: "Copy demo PayID" });
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => { throw Error("denied"); } } }));
    await copy.click();
    await page.getByRole("status").getByText(/Couldn’t copy/).waitFor();
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (value) => { window.copiedValue = value; } } }));
    if (process.env.CHECKOUT_SCREENSHOTS && width === 390) await page.screenshot({ path: "/tmp/checkout-mobile.png" });
    if (process.env.CHECKOUT_SCREENSHOTS && width === 1440) await page.screenshot({ path: "/tmp/checkout-desktop.png" });
    await copy.click();
    await page.getByRole("heading", { name: "good choice btw." }).waitFor();
    assert.equal(await page.evaluate(() => window.copiedValue), "demo@example.invalid");
    assert.equal(await page.getByRole("heading", { name: "good choice btw." }).evaluate(el => document.activeElement === el), true);
    await page.getByText("No payment has been made or requested.", { exact: false }).waitFor();
    for (const href of ["https://www.anywears.world/", "https://www.depop.com/anywearshop/", "https://www.vinted.com.au/member/3165405155", "https://www.instagram.com/anywears.shop/", "mailto:desk@anywears.world"]) {
      assert.equal(await page.locator(`nav a[href="${href}"]`).count(), 1);
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (process.env.CHECKOUT_SCREENSHOTS && width === 390) await page.screenshot({ path: "/tmp/checkout-reveal-mobile.png", fullPage: true });
    if (process.env.CHECKOUT_SCREENSHOTS && width === 1440) await page.screenshot({ path: "/tmp/checkout-reveal-desktop.png" });
    await page.getByRole("button", { name: "← back to PayID" }).click();
    await copy.waitFor();
    await page.waitForFunction(() => document.activeElement?.textContent === "Copy demo PayID");
    assert.equal(await page.locator("main").evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    await page.close();
    console.log(`${width}×${height}: passed`);
  }
  const page = await browser.newPage();
  await page.goto(origin + "/pay");
  if (!process.env.EXPECT_LIVE_PAYID) {
    assert.equal(await page.locator("main").getAttribute("data-checkout-demo"), "true");
    assert.equal(await page.getByText("demo@example.invalid", { exact: true }).count(), 1);
  }
  await page.goto(origin + "/for-sellers");
  assert.equal(await page.getByRole("link", { name: "try the interactive checkout ↗" }).getAttribute("href"), "/for-sellers/demo");
  console.log("Checkout fallback and Studio link: passed");
} finally {
  await browser.close();
}
