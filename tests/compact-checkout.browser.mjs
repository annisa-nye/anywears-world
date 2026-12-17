import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ reducedMotion: 'reduce' });
try {
  for (const [width,height] of [[320,568],[375,667],[390,844],[430,932],[1440,1000]]) {
    await page.setViewportSize({width,height});
    await page.goto('http://localhost:3141/');
    const checkout = await page.getByRole('link',{name:'checkout ↗',exact:true}).boundingBox();
    assert(checkout.y + checkout.height <= height);
    assert.equal(await page.locator('#landing a').count(),0);
    assert(await page.evaluate(()=>Math.abs(document.querySelector('#about').getBoundingClientRect().top-innerHeight)<2));
    assert.equal(await page.locator('[aria-label="Homepage journey"] button').count(),4);
    if(width===390) await page.screenshot({path:'screenshots/refinement/after-home.png'});
    for (const [name,path,id,recipient,handle] of [['pay','/pay','0400000000','Anywears fixture','anywearshop'],['natasha','/market/natasha','0400000001','Natasha fixture','affluencearchive'],['vivian','/market/vivian','0400000002','Vivian fixture','archivalloves']]) {
      await page.goto('http://localhost:3141'+path);
      const copy=page.getByRole('button',{name:'Copy PayID',exact:true});await copy.waitFor();
      assert.equal(await page.getByText(id,{exact:true}).count(),1);
      assert.equal(await page.getByText(recipient,{exact:true}).count(),1);
      assert.equal(await page.getByText('Good choice btw.').count(),0);
      const bounds=await copy.boundingBox();assert(bounds.height>=48 && bounds.y+bounds.height<=height);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(name!=='pay') for(const host of ['depop.com','instagram.com','tiktok.com'])assert.equal(await page.locator(`a[href*="${host}"]`).count(),1);
      if(width===390)await page.screenshot({path:`screenshots/refinement/after-${name}.png`,fullPage:true});
      await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied');}}}));
      await copy.click();await page.getByRole('status').getByText(/Couldn’t copy/).waitFor();assert.equal(await page.getByText('Good choice btw.').count(),0);
      await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(value)=>{window.copiedValue=value;}}}));
      await copy.focus();await page.keyboard.press('Enter');await page.getByRole('heading',{name:'Good choice btw.'}).waitFor();
      assert.equal(await page.evaluate(()=>window.copiedValue),id);
      assert.equal(await page.evaluate(()=>document.activeElement.id),'copy-heading');
      assert.equal(await page.locator('main picture').count(),name==='pay'?1:0);
      if(name==='pay')assert((await page.locator('picture img').evaluate(el=>el.currentSrc)).endsWith('/images/branding/logo.png'));
      assert.equal(await page.getByRole('link',{name:'Follow on Depop ↗'}).getAttribute('href'),`https://www.depop.com/${handle}/`);
      const ret=page.getByRole('button',{name:'← back to PayID'});const rb=await ret.boundingBox();assert(rb.y+rb.height<=height);
      if(width===390)await page.screenshot({path:`screenshots/refinement/after-${name}-copied.png`,fullPage:true});
      await ret.click();await copy.waitFor();await copy.click();await page.getByRole('heading',{name:'Good choice btw.'}).waitFor();
      await page.getByRole('link',{name:'anywears.world ↗',exact:true}).click();await page.waitForURL('http://localhost:3141/');
    }
    console.log(`${width}px: homepage and all sellers passed`);
  }
} finally { await browser.close(); }
