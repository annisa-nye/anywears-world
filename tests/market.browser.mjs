const origin = "http://127.0.0.1:3131";

function check(condition, message) {
  if (!condition) throw new Error(message);
}

async function checkPaymentPage(page, path, name) {
  const response = await page.goto(origin + path);
  check(response.status() === 200, `${path} did not return 200`);
  await page.getByRole("heading", { name, level: 1 }).waitFor();
  check((await page.locator('meta[name="robots"]').getAttribute("content")).includes("noindex"), `${path} is indexable`);
  check((await page.locator('meta[name="viewport"]').getAttribute("content")).includes("viewport-fit=cover"), `${path} has no safe-area viewport`);
  check(await page.locator("nav, footer").count() === 0, `${path} includes site navigation or footer`);
}

async function checkMissingRoute(page, path) {
  const response = await page.goto(origin + path);
  check(response.status() === 404, `${path} returned ${response.status()}, expected 404`);
  const html = await response.text();
  const flightResponse = await page.request.get(origin + path, { headers: { RSC: "1" } });
  for (const body of [html, await flightResponse.text()]) {
    check(!/inactive@example\.invalid|Inactive recipient|test@example\.invalid|Test recipient/.test(body), `${path} served payment details`);
  }
}

async function checkLayout(page, path, name) {
  for (const [width, height] of [[375, 667], [390, 844], [393, 852], [430, 932]]) {
    await page.setViewportSize({ width, height });
    await checkPaymentPage(page, path, name);
    await page.evaluate(() => document.fonts.ready);
    const summary = page.locator("summary");
    const bounds = await summary.boundingBox();
    check(bounds.height >= 44 && bounds.y + bounds.height <= height, `${path} payment card is outside the ${width}px viewport`);

    const links = await page.getByRole("list", { name: "Online links" }).boundingBox();
    check(links && links.y + links.height <= height, `${path} links do not fit at ${width}px`);
    if (path === "/pay") {
      const card = await page.locator("details").boundingBox();
      const rows = await page.getByRole("list", { name: "Online links" }).locator("li > :is(a, button)").all();
      check(rows.length === 4, "The Anywears directory should have four rows");
      for (const row of rows) {
        const rowBounds = await row.boundingBox();
        check(rowBounds.height >= 44 && rowBounds.x === card.x && rowBounds.width === card.width, `Link row did not meet size requirements at ${width}px`);
      }
    }
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} overflows at ${width}px`);

    await summary.click();
    await page.getByText(path === "/pay" ? "Test recipient" : "Please ask your seller for payment details.").waitFor();
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} expanded content overflows at ${width}px`);
    await summary.click();
  }
}

export default async function checkMarket(page, { guestActive = true } = {}) {
  await page.addInitScript(() => {
    window.marketClipboard = { value: null, fail: true };
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        async writeText(value) {
          if (window.marketClipboard.fail) throw new Error("Denied");
          window.marketClipboard.value = value;
        },
      },
    });
  });

  await checkLayout(page, "/pay", "Anywears");
  const directory = page.getByRole("list", { name: "Online links" });
  const links = {
    "Depop 5-star rating, 195 reviews @anywearshop": "https://www.depop.com/anywearshop/",
    "Vinted 5-star rating, 33 reviews @anywearshop": "https://www.vinted.com.au/member/3165405155",
    "Website anywears.world": "/",
  };
  for (const [name, href] of Object.entries(links)) {
    check(await directory.getByRole("link", { name, exact: true }).getAttribute("href") === href, `Unexpected ${name} destination`);
  }
  for (const name of Object.keys(links)) {
    const stars = directory.getByRole("link", { name, exact: true }).locator("svg");
    check(await stars.count() === (name.includes("5-star") ? 5 : 0), `Unexpected stars in ${name}`);
  }

  const email = directory.getByRole("button");
  await email.getByText("desk@anywears.world", { exact: true }).waitFor();
  check(await email.locator("svg rect").count() === 1, "Copy icon is missing");
  await email.click();
  await directory.getByRole("status").getByText(/Couldn’t copy/).waitFor();
  check(await email.getByText("desk@anywears.world", { exact: true }).isVisible(), "Email is hidden after a failed copy");
  await page.evaluate(() => { window.marketClipboard.fail = false; });
  await email.click();
  await email.getByText("Copied!", { exact: true }).waitFor();
  check(await email.locator("svg rect").count() === 0, "Checkmark did not replace the copy icon");
  check(await page.evaluate(() => window.marketClipboard.value) === "desk@anywears.world", "Wrong email copied");
  check(new URL(page.url()).pathname === "/pay", "Email action navigated away");
  check(await page.getByRole("heading", { name: "until next wear." }).isVisible(), "Email copy changed the payment heading");
  await email.getByText("desk@anywears.world", { exact: true }).waitFor({ timeout: 3000 });
  check(await email.locator("svg rect").count() === 1, "Copy icon did not return");
  await page.evaluate(() => { window.marketClipboard.fail = true; });

  const summary = page.locator("summary");
  const copy = page.getByRole("button", { name: "Copy PayID" });
  const beforeCopyHeading = page.getByRole("heading", { name: "until next wear." });
  const afterCopyHeading = page.getByRole("heading", { name: "wear it well." });
  const headingBounds = await beforeCopyHeading.boundingBox();
  check(headingBounds, "Initial directory heading is missing");
  check(await copy.count() === 0, "Copy control is exposed before reveal");
  await summary.focus();
  await page.keyboard.press("Enter");
  await copy.waitFor();
  await copy.click();
  await page.getByRole("status").getByText(/copy it manually/).waitFor();
  check(await beforeCopyHeading.isVisible(), "Directory heading changed after failed copy");
  check(await page.getByText("test@example.invalid", { exact: true }).isVisible(), "Manual copy value is unavailable");
  await page.evaluate(() => { window.marketClipboard.fail = false; });
  await copy.click();
  await page.getByRole("button", { name: "Copied", exact: true }).waitFor();
  await page.getByRole("status").getByText("good taste, by the way.", { exact: false }).waitFor();
  await page.getByRole("status").getByText("— annisa", { exact: true }).waitFor();
  await afterCopyHeading.waitFor();
  check((await afterCopyHeading.boundingBox()).height === headingBounds.height, "Directory heading changed height");
  check(await page.evaluate(() => window.marketClipboard.value) === "test@example.invalid", "Wrong PayID copied");
  check(await page.getByText("Test recipient", { exact: true }).isVisible(), "Payment details disappeared after copying");
  await summary.click();
  await summary.click();
  await page.getByRole("button", { name: "Copied", exact: true }).waitFor();

  if (guestActive) {
    await checkLayout(page, "/market/vivian", "Vivian");
    check(await directory.getByRole("link").count() === 1, "Unconfigured Vivian shop links appeared");
    check(await directory.getByRole("link", { name: "Website" }).getAttribute("href") === "https://example.invalid/", "Configured Vivian link is missing");
    check(await page.getByRole("link", { name: "Powered by Anywears" }).getAttribute("href") === "https://anywears.world", "Optional attribution is missing");
    await summary.click();
    await page.getByText("Please ask your seller for payment details.").waitFor();
    check(await copy.count() === 0, "Missing payment configuration exposed a copy control");
    check(await page.getByText("test@example.invalid", { exact: true }).count() === 0, "Anywears PayID appeared on Vivian's page");
  } else {
    await checkMissingRoute(page, "/market/vivian");
  }

  for (const path of ["/market", "/market/unknown", "/market/anywears"]) {
    await checkMissingRoute(page, path);
  }

  await page.goto(origin);
  await page.getByRole("heading", { level: 1, name: "Anywears World" }).waitFor();
  await page.getByRole("link", { name: "Anywears — Home" }).waitFor();
  await page.goto(origin + "/archive");
  await page.getByRole("heading", { level: 1, name: "good things take time." }).waitFor();
  await page.getByRole("link", { name: /back to anywears/ }).waitFor();

  return `Digital market browser checks passed (Vivian ${guestActive ? "active" : "inactive"})`;
}
