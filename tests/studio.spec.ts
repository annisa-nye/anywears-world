import { test, expect } from "@playwright/test";
import { createHmac } from "node:crypto";
import { emptyProduct, render, facebookTitle } from "../lib/studio/model";
import { vintedTitle } from "../lib/studio/vinted";

test.beforeEach(async ({ context, page }) => {
  const expires = String(Date.now() + 600000);
  const signature = createHmac("sha256", "test-only-session-secret-with-at-least-32-characters").update(expires).digest("hex");
  await context.addCookies([{name:"anywears_studio",value:`${expires}.${signature}`,domain:"localhost",path:"/"}]);
  await page.route("**/api/studio/reference", route => route.fulfill({json:{ref:"AW-367"}}));
});
test("mobile intake preserves informal notes and photos after generation failure", async ({page}) => {
  await page.goto("/studio");
  await page.getByLabel("Seller-confirmed brand").fill("Lacoste");
  await page.getByLabel("Product notes").fill("yellow leather sandals, EU37, good, thick straps, y2k");
  await page.getByLabel("Desired selling price").fill("100");
  await page.getByLabel("Choose photographs").setInputFiles({name:"photo.png",mimeType:"image/png",buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD1sAAAAASUVORK5CYII=","base64")});
  await expect(page.getByAltText("Product photograph 1")).toBeVisible();
  await page.route("**/api/studio/generate", route => route.fulfill({status:503,json:{error:"Temporary generation failure"}}));
  await page.getByRole("button",{name:"Generate listings",exact:true}).click();
  await expect(page.getByRole("alert").filter({hasText:"Temporary generation failure"})).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Product notes")).toHaveValue("yellow leather sandals, EU37, good, thick straps, y2k");
  await expect(page.getByLabel("Seller-confirmed brand")).toHaveValue("Lacoste");
  await expect(page.getByAltText("Product photograph 1")).toBeVisible();
});
test("clipboard is canonical and new listing resets the draft", async ({page}) => {
  const product={...emptyProduct,brand:"Lacoste",name:"Leather sandals",colour:"yellow",size:"EU 37",sizingGroup:"women-shoes",condition:"Good",price:100,intro:"A sporty summer pair.",vintedIntro:"A sporty summer pair.",facebookIntro:"An easy summer pair.",keywords:"lacoste,sandals,leather,yellow,summer"};
  const descriptions=render(product,"AW-366");
  await page.addInitScript(draft => localStorage.setItem("studio-generator",JSON.stringify(draft)),{ref:"AW-366",key:"AW-key",product,descriptions,vintedTitle:vintedTitle(product),facebookTitle:facebookTitle(product),warnings:[],attempted:false,saved:""});
  await page.goto("/studio");
  const section=page.locator("section").filter({has:page.getByRole("heading",{name:"Vinted",exact:true})});
  await section.getByRole("button",{name:"Copy description",exact:true}).click();
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(descriptions.vinted);
  await section.getByRole("button",{name:"Copy title",exact:true}).click();
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(vintedTitle(product));
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button",{name:"New listing",exact:true}).click();
  await expect(page.getByLabel("Product notes")).toHaveValue("");
  await expect(page.getByLabel("Seller-confirmed brand")).toHaveValue("");
});
