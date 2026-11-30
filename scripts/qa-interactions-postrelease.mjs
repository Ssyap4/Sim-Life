import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const out='/tmp/simourhome-interactions';mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:4182,strictPort:true}});let browser;
try{
 await server.listen();browser=await chromium.launch();
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]){
 const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4182/qa-interactions-postrelease.html');await page.locator('body[data-ready=true]').waitFor();
 const shot=name=>page.screenshot({path:out+'/'+viewport.width+'-'+name+'.png'});
 assert.equal(await page.locator('.food-recipe-card.unavailable').count(),0);
 await shot('available-recipes');
 const locked=await page.evaluate(()=>window.lockedName);assert.ok(locked);await page.getByRole('searchbox',{name:'Найти рецепт'}).fill(locked);
 assert.ok(await page.locator('.food-recipe-card.unavailable').count()>0);assert.ok(await page.locator('.food-recipe-card.unavailable .food-action').first().isDisabled());await shot('locked-recipe');
 await page.evaluate(()=>window.openCafe());await page.locator('[data-cafe-menu=drinks]').tap();assert.equal(await page.locator('#station').getByRole('button',{name:/Капучино/}).count(),1);assert.equal(await page.locator('#station').getByRole('button',{name:/Том-ям/}).count(),0);
 await shot('cafe-drinks');await page.locator('#station').getByRole('button',{name:/Капучино/}).tap();await page.getByRole('button',{name:'Подтвердить заказ'}).tap();assert.equal(await page.evaluate(()=>window.sent.at(-1).type),'cafe_order');assert.equal(await page.evaluate(()=>window.sent.at(-1).item),'cappuccino');assert.deepEqual(errors,[]);await page.close();
 }
}finally{await browser?.close();await server.close();}
