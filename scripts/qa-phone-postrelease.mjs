import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const out='/tmp/simourhome-phone-ui';mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:4180,strictPort:true}});let browser;
try{
 await server.listen();browser=await chromium.launch();
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]){
  const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await page.goto('http://127.0.0.1:4180/qa-phone-postrelease.html');await page.locator('body[data-ready=true]').waitFor();
  const shot=async label=>page.screenshot({path:out+'/'+viewport.width+'-'+label+'.png'});
  const search=page.locator('[data-phone-search]'),back=page.locator('#back');
  assert.equal(await page.locator('[data-phone-app]').count(),6);assert.equal(await page.locator('.phone-folder').count(),6);
  assert.equal(await page.locator('[data-chat-unread]').innerText(),'2');await shot('home');
  await page.locator('[data-phone-folder=work]').tap();assert.deepEqual(await page.locator('[data-phone-app]').evaluateAll(els=>els.map(e=>e.dataset.phoneApp)),['workSms','workMail','career','education','jobs']);await shot('work');
  await page.locator('[data-phone-app=education]').tap();assert.equal(await page.evaluate(()=>window.opened.at(-1)),'education');await back.tap();assert.ok(await page.locator('[data-phone-app=jobs]').isVisible());
  await back.tap();assert.equal(await page.locator('.phone-folder').count(),6);
  await search.fill('лесенка');assert.equal(await page.locator('[data-phone-app]').count(),1);await shot('search');await page.locator('[data-phone-app=furnishing]').tap();await back.tap();assert.equal(await search.inputValue(),'лесенка');
  await back.tap();await search.fill('неизвестно');assert.equal(await page.locator('[data-phone-app]').count(),0);assert.ok(await page.getByText('Ничего не найдено.').isVisible());await page.locator('.phone-search-clear').tap();assert.equal(await page.locator('.phone-folder').count(),6);
  await page.locator('[data-phone-folder=all]').tap();assert.equal(await page.locator('[data-phone-app]').count(),37);
  assert.ok(await page.locator('.phone-grid').evaluate(e=>e.scrollWidth<=e.clientWidth+2));await back.tap();
  await page.evaluate(()=>window.unread(0));assert.equal(await page.locator('[data-chat-unread]').isVisible(),false);await page.locator('[data-phone-folder=family]').tap();assert.equal(await page.locator('[data-chat-unread]').isVisible(),false);
  assert.ok(await page.locator('.phone-grid button:visible').evaluateAll(els=>els.every(e=>e.getBoundingClientRect().height>=44)));
  console.log('PHONE_UI_OK',viewport.width,viewport.height);await page.close();
 }
}finally{await browser?.close();await server.close();}
