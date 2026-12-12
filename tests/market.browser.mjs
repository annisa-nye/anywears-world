const origin = "http://127.0.0.1:3131";
const guestFixtures = {
  vivian: {
    name: "Archival Loves",
    payId: "0000000001",
    recipient: "Vivian fixture recipient",
    handle: "archivalloves",
    instagram: "archivalloves",
    reviews: 267,
  },
  natasha: {
    name: "Affluence Archive",
    payId: "0000000002",
    recipient: "Natasha fixture recipient",
    handle: "affluencearchive",
    instagram: "affluencearchive.shop",
    reviews: 236,
  },
};
const paymentFixtures = [
  "test@example.invalid",
  "Test recipient",
  ...Object.values(guestFixtures).flatMap(({ payId, recipient }) => [payId, recipient]),
];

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
    check(paymentFixtures.every((value) => !body.includes(value)), `${path} served payment details`);
  }
}

async function checkLayout(page, path, name, paymentText) {
  const guest = path !== "/pay";
  for (const [width, height] of [[375, 667], [390, 844], [393, 852], [430, 932]]) {
    await page.setViewportSize({ width, height });
    await checkPaymentPage(page, path, name);
    await page.evaluate(() => document.fonts.ready);
    const summary = page.locator("summary");
    const bounds = await summary.boundingBox();
    check(bounds.height >= 44 && bounds.y + bounds.height <= height, `${path} payment card is outside the ${width}px viewport`);

    const links = await page.getByRole("list", { name: "Online links" }).boundingBox();
    check(links && (guest || links.y + links.height <= height), `${path} links do not fit at ${width}px`);
    if (guest) {
      const logo = page.getByRole("heading", { name, level: 1 }).getByRole("img", { name });
      const preservesAspectRatio = await logo.evaluate(async (image) => {
        await image.decode();
        const { width, height } = image.getBoundingClientRect();
        const sourceWidth = Number(image.getAttribute("width"));
        const sourceHeight = Number(image.getAttribute("height"));
        return width > 0 && Math.abs(height - width * sourceHeight / sourceWidth) < 1;
      });
      check(preservesAspectRatio, `${path} logo is distorted at ${width}px`);
      await checkDirectoryGap(page, path, width);
    }
    {
      const card = await page.locator("details").boundingBox();
      const rows = await page.getByRole("list", { name: "Online links" }).locator("li > :is(a, button)").all();
      check(rows.length === (path === "/pay" ? 4 : 3), `${path} has an unexpected number of rows`);
      for (const row of rows) {
        const rowBounds = await row.boundingBox();
        check(rowBounds.height >= 44 && rowBounds.x === card.x && rowBounds.width === card.width, `Link row did not meet size requirements at ${width}px`);
      }
    }
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} overflows at ${width}px`);

    await summary.click();
    await page.getByText(paymentText, { exact: true }).waitFor();
    if (guest) {
      await checkDirectoryGap(page, path, width);
      const lastLink = page.getByRole("list", { name: "Online links" }).getByRole("link").last();
      await lastLink.scrollIntoViewIfNeeded();
      check(await lastLink.evaluate((link) => {
        const { top, bottom } = link.getBoundingClientRect();
        return top >= 0 && bottom <= innerHeight;
      }), `${path} links cannot be reached at ${width}px`);
    }
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} expanded content overflows at ${width}px`);
    await summary.click();
  }
}

async function checkDirectoryGap(page, path, width) {
  const card = await page.locator("details").boundingBox();
  const heading = await page.locator("#seller-directory-heading").boundingBox();
  const gap = heading.y - (card.y + card.height);
  check(gap >= 32 && gap <= 40, `${path} has a ${gap}px directory gap at ${width}px`);
}

async function checkGuest(page, slug, state) {
  const path = `/market/${slug}`;
  if (state === "inactive") {
    await checkMissingRoute(page, path);
    const result = await page.request.get(origin + path, { headers: { RSC: "1" } });
    check(result.status() === 404, `${path} did not block the RSC request`);
    return;
  }

  const { name, payId, recipient, handle, instagram, reviews } = guestFixtures[slug];
  const paymentText = state === "active" ? recipient : "Please ask your seller for payment details.";
  await checkLayout(page, path, name, paymentText);
  await page.getByText("Melbourne", { exact: true }).waitFor();
  check((await page.locator("summary").textContent()).includes("Market / PayID"), `${path} uses the wrong payment card label`);

  const directory = page.getByRole("list", { name: "Online links" });
  const links = {
    [`Depop 5-star rating, ${reviews} reviews @${handle}`]: `https://www.depop.com/${handle}/`,
    [`Instagram @${instagram}`]: `https://www.instagram.com/${instagram}/`,
    [`TikTok @${handle}`]: `https://www.tiktok.com/@${handle}`,
  };
  for (const [label, href] of Object.entries(links)) {
    const link = directory.getByRole("link", { name: label, exact: true });
    check(await link.getAttribute("href") === href, `${path} has a mismatched social handle or URL`);
  }
  check(await directory.locator("svg").count() === 5, `${path} should have five star icons`);

  const response = await page.request.get(origin + path);
  check(response.headers()["cache-control"]?.includes("no-store"), `${path} is cacheable`);
  const html = await response.text();
  const flightResponse = await page.request.get(origin + path, { headers: { RSC: "1" } });
  const permitted = state === "active" ? [payId, recipient] : [];
  for (const body of [html, await flightResponse.text()]) {
    check(paymentFixtures.filter((value) => !permitted.includes(value)).every((value) => !body.includes(value)), `${path} served another seller's details or incomplete payment information`);
  }

  await page.locator("summary").click();
  const copy = page.getByRole("button", { name: "Copy PayID" });
  await page.getByText(paymentText, { exact: true }).waitFor();
  if (state === "missing") {
    check(await copy.count() === 0, `${path} exposed a copy control with incomplete details`);
    return;
  }

  await page.getByText(payId, { exact: true }).waitFor();
  await copy.click();
  await page.getByRole("status").getByText(/copy it manually/).waitFor();
  await page.evaluate(() => { window.marketClipboard.fail = false; });
  await copy.click();
  await page.getByRole("button", { name: "Copied", exact: true }).waitFor();
  await page.getByRole("status").getByText("PayID copied to clipboard.", { exact: true }).waitFor();
  check(await page.evaluate(() => window.marketClipboard.value) === payId, `${path} copied the wrong PayID`);
}

export default async function checkMarket(page, { guests = {} } = {}) {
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

  await checkLayout(page, "/pay", "Anywears", "Test recipient");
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
  await page.getByRole("status").getByText("PayID copied to clipboard.", { exact: true }).waitFor();
  await afterCopyHeading.waitFor();
  check((await afterCopyHeading.boundingBox()).height === headingBounds.height, "Directory heading changed height");
  check(await page.evaluate(() => window.marketClipboard.value) === "test@example.invalid", "Wrong PayID copied");
  check(await page.getByText("Test recipient", { exact: true }).isVisible(), "Payment details disappeared after copying");
  await summary.click();
  await summary.click();
  await page.getByRole("button", { name: "Copied", exact: true }).waitFor();

  for (const slug of Object.keys(guestFixtures)) {
    await checkGuest(page, slug, guests[slug] ?? "active");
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

  return `Digital market browser checks passed (Vivian ${guests.vivian ?? "active"}, Natasha ${guests.natasha ?? "active"})`;
}
