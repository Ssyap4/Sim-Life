import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const out='/tmp/simourhome-inner-apps';mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:4181,strictPort:true}});let browser;
try{
 await server.listen();browser=await chromium.launch();
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]){
 const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4181/qa-inner-apps-postrelease.html');await page.locator('body[data-ready=true]').waitFor();
 const shot=name=>page.screenshot({path:out+'/'+viewport.width+'-'+name+'.png'});
 await shot('finance');assert.equal(await page.locator('[data-family-budget]').count(),0);
 await page.locator('[data-finance-tab=savings]').tap();assert.ok(await page.locator('[data-family-budget]').isVisible());
 await page.getByText('План расходов и лимиты',{exact:true}).tap();const limit=page.locator('[data-budget-limit=takeout]');await limit.fill('2345');await page.evaluate(()=>window.refreshFinance());assert.equal(await limit.inputValue(),'2345');assert.ok(await limit.isVisible(),'limit section must stay open across snapshots');await limit.locator('xpath=..').locator('button').tap();assert.deepEqual(await page.evaluate(()=>window.sent.at(-1)),{type:'budget_limit',category:'takeout',amount:2345});await shot('savings');
 await page.locator('[data-budget-quick="1000"]').tap();assert.deepEqual(await page.evaluate(()=>window.sent.at(-1)),{type:'budget_deposit',amount:1000});
 await page.locator('[data-finance-tab=history]').tap();assert.ok(await page.getByText('История операций').isVisible());
 await page.evaluate(()=>window.openMarket());const field=page.locator('.market-search-input');await field.fill('молоко');const product=page.locator('.market-product').filter({hasText:'Молоко'}).first();await product.getByRole('button',{name:'+',exact:true}).tap();await page.locator('.market-review').tap();assert.equal(await page.locator('[data-cart-product]').count(),1);await shot('cart');
 const order=page.locator('.market-order');assert.ok(await order.isEnabled());await order.tap();assert.ok(await order.isDisabled());const checkout=await page.evaluate(()=>window.sent.at(-1));assert.equal(checkout.type,'checkout');assert.equal(checkout.lines[0].quantity,1);
 await page.evaluate(()=>window.reject());assert.ok(await order.isEnabled());await order.tap();await page.evaluate(()=>window.ack());assert.ok(await page.locator('.market-summary-count').innerText().then(s=>s.includes('Выбери')));
 await page.locator('[data-market-tab=stock]').tap();assert.equal(await page.locator('details[data-stock-section]').count(),7);await page.locator('[data-stock-section=groceries] summary').tap();await shot('stock');
 for(const role of ['alina','vlad']){
 await page.evaluate(r=>window.openCareer(r),role);assert.equal(await page.locator('[data-career-section=orders]').getAttribute('aria-current'),'page');await page.locator('[data-career-offer-filter=all]').tap();assert.ok(await page.locator('.career-card').count()>0);await shot(role+'-career');
 await page.locator('[data-career-section='+ (role==='alina'?'salon':'studio')+']').tap();assert.equal(await page.locator('[data-career-section='+ (role==='alina'?'salon':'studio')+']').getAttribute('aria-current'),'page');await page.locator('[data-career-section=orders]').tap();
 }
 assert.deepEqual(errors,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));console.log('INNER_APPS_UI_OK',viewport.width,viewport.height);await page.close();
 }
}finally{await browser?.close();await server.close();}
