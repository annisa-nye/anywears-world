import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";

for (const width of [320,390,768,1440]) test(`checkout and dialog at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/pay');
  await expect(page.getByRole('heading',{name:'PAY',exact:true})).toBeVisible();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByRole('link',{name:/Back to Anywears World/})).toHaveAttribute('href','/');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  mkdirSync('output/checkout',{recursive:true});
  if(width===390) await page.screenshot({path:'output/checkout/mobile-payment.png',fullPage:true});
  await page.getByRole('button',{name:'Copy PayID',exact:true}).click();
  const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Continue to payment in your banking app.')).toBeVisible();
  for(const [name,url] of [['Explore Anywears','/'],['The Archive','/archive'],['Fashion Intelligence','/intelligence'],['Shop on Depop','https://www.depop.com/anywearshop/']]) await expect(dialog.getByRole('link',{name})).toHaveAttribute('href',url);
  expect(await page.evaluate(()=>document.querySelector('dialog')?.contains(document.activeElement))).toBe(true);
  if(width===390) await page.screenshot({path:'output/checkout/mobile-thank-you.png',fullPage:true});
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('button',{name:'Copy PayID',exact:true})).toBeFocused();
  await page.getByRole('button',{name:'Copy PayID',exact:true}).click();await expect(dialog).not.toBeVisible();
  await page.getByRole('button',{name:'Discover Anywears',exact:true}).click();await expect(dialog).toBeVisible();
  await dialog.getByRole('button',{name:'Back to payment',exact:true}).click();await expect(dialog).not.toBeVisible();
});
test('failed clipboard does not open a thank-you dialog',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('Denied'))}}));
  await page.goto('/pay');await page.getByRole('button',{name:'Copy PayID',exact:true}).click();
  await expect(page.getByRole('status')).toContainText('copy it manually');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByText('0000000000',{exact:true})).toBeVisible();
});
