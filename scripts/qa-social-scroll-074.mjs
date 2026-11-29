import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const server=await createServer({server:{host:'127.0.0.1',port:4178,strictPort:true}});
let browser;
try{
 await server.listen();
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:412,height:915}]){
  const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await page.goto('http://127.0.0.1:4178/qa-social-scroll-074.html');
  await page.locator('body[data-ready=true]').waitFor();
  await page.locator('[data-social-more]').tap();
  const ids=await page.locator('[data-social-action]').evaluateAll(els=>els.map(e=>e.dataset.socialAction));
  assert.ok(ids.length>15);
  const id='householdShopping';
  assert.ok(ids.indexOf(id)>=7);
  const selected=page.locator('[data-social-action="'+id+'"]');
  await selected.scrollIntoViewIfNeeded();
  await selected.tap();
  assert.deepEqual(await page.locator('[data-social-action]').evaluateAll(els=>els.map(e=>e.dataset.socialAction)),ids);
  assert.equal(await selected.getAttribute('aria-expanded'),'true');
  const offer=page.locator('[data-social-propose="'+id+'"]');
  const visible=await offer.evaluate(el=>{const a=el.getBoundingClientRect(),r=document.querySelector('#actions').getBoundingClientRect(),h=document.querySelector('.actions-head').getBoundingClientRect();return a.top>=Math.max(r.top,h.bottom)-2&&a.bottom<=r.bottom+2;});
  assert.ok(visible,'Offer must be visible without returning to top '+viewport.width);
  assert.ok(await page.locator('#actions').evaluate(el=>el.scrollTop>100));
  await offer.tap();
  assert.equal(await page.evaluate(()=>window.sent.at(-1).action),id);
  await page.evaluate(id=>window.openSocial(id),id);
  assert.equal(await selected.getAttribute('aria-expanded'),'true');
  assert.equal(await offer.count(),1);
  await page.evaluate(()=>window.openWeekends());
  await page.locator('[data-weekend-preset=custom]').tap();
  const pick=page.locator('[data-weekend-pick=hookah]');
  await pick.check();
  const propose=page.locator('[data-weekend-propose]');
  await propose.scrollIntoViewIfNeeded();
  assert.ok(await propose.evaluate(el=>{const r=el.getBoundingClientRect(),p=document.querySelector('#weekends').getBoundingClientRect();return r.top>=p.top-2&&r.bottom<=p.bottom+2;}));
  await propose.tap();
  assert.equal(await page.evaluate(()=>window.sent.at(-1).type),'weekend_propose');
  assert.ok(await page.evaluate(()=>window.sent.at(-1).items.includes('hookah')));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  console.log('SOCIAL_SCROLL_OK',viewport.width,viewport.height);
  await page.close();
 }
}finally{await browser?.close();await server.close();}
