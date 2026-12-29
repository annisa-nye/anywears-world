import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
await mkdir('screenshots/digital-card',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage();
try {
for(const [width,height] of [[320,568],[375,667],[390,844],[393,852],[430,932]]){
  await page.setViewportSize({width,height});
  await page.goto('http://localhost:3141/');
  const checkout=await page.getByRole('link',{name:'checkout ↗',exact:true}).boundingBox();assert(checkout.y+checkout.height<=height);
  assert.equal(await page.locator('#landing a').count(),0);
  await page.screenshot({path:`screenshots/digital-card/home-${width}.png`});
  await page.getByRole('link',{name:'checkout ↗',exact:true}).click();
  const copy=page.getByRole('button',{name:'Copy PayID',exact:true});await copy.waitFor();
  assert.equal(await page.getByText('04XX XXX XXX',{exact:true}).count(),1);
  assert.equal(await page.getByText('Anywears',{exact:true}).count(),1);
  assert.equal(await page.getByText(/Demo only/).count(),1);
  for (const value of [process.env.MARKET_ANYWEARS_PAY_ID, process.env.MARKET_ANYWEARS_RECIPIENT].filter(Boolean)) {
    if (value === '04XX XXX XXX' || value === 'Anywears') continue;
    for (const headers of [{}, { RSC: '1' }]) {
      const response = await page.request.get('http://localhost:3141/pay', { headers });
      assert(!(await response.text()).includes(value), 'Public demo exposed configured payment details');
    }
  }
  assert(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight));
  await page.screenshot({path:`screenshots/digital-card/pay-${width}.png`});
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied');}}}));
  await copy.click();await page.getByRole('status').getByText(/Couldn’t copy/).waitFor();assert.equal(await page.getByText('good choice btw.').count(),0);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(v)=>{window.copiedValue=v;}}}));
  await copy.focus();await page.keyboard.press('Enter');await page.getByRole('heading',{name:'good choice btw.'}).waitFor();
  assert.equal(await page.evaluate(()=>window.copiedValue),'04XX XXX XXX');
  assert.equal(await page.getByText('Demo PayID copied',{exact:true}).count(),1);
  await page.locator('picture img').evaluate(img=>img.decode());
  assert((await page.locator('picture img').evaluate(img=>img.currentSrc)).endsWith('landing-3.gif'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight));
  for(const href of ['https://www.anywears.world/','https://www.depop.com/anywearshop/','mailto:desk@anywears.world'])assert.equal(await page.locator(`nav a[href="${href}"]`).count(),1);
  const sizes=await page.locator('nav a').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().height));assert(sizes.every(v=>v===sizes[0]&&v>=48));
  await page.locator('.market-reveal').evaluate(async el=>{await Promise.all(el.getAnimations().map(a=>a.finished));});
  await page.screenshot({path:`screenshots/digital-card/copied-${width}.png`});
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('picture img').currentSrc.endsWith('logo.png'));await page.emulateMedia({reducedMotion:'no-preference'});
  await page.getByRole('button',{name:'← back to PayID'}).click();await copy.waitFor();await copy.click();await page.getByRole('heading',{name:'good choice btw.'}).waitFor();
  console.log(`${width}×${height}: passed`);
}
for(const slug of ['natasha','vivian']){await page.goto('http://localhost:3141/market/'+slug);await page.getByRole('heading',{name:slug === 'vivian' ? 'Archival Loves' : 'Affluence Archive'}).waitFor();assert.equal(await page.getByRole('heading',{name:'make it yours.'}).count(),0);}
}finally{await browser.close();}
