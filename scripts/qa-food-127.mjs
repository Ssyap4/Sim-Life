import {chromium} from 'playwright';
import {createServer} from 'vite';
import {mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='/tmp/simourhome-food-127';mkdirSync(dir,{recursive:true});
const vite=await createServer({server:{host:'127.0.0.1',port:0},configFile:false});
let browser;
try{
 await vite.listen();const port=vite.httpServer.address().port;
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:900,height:960},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+port+'/qa-food-127.html');
 await page.waitForFunction(()=>document.body.dataset.qaReady==='true');
 const counts=await page.evaluate(()=>[document.body.dataset.count,document.body.dataset.distinct]);
 assert.deepEqual(counts,['16','16']);assert.deepEqual(errors,[]);
 const file=dir+'/new-dishes.jpg';await page.screenshot({path:file,type:'jpeg',quality:85});
 const b64=readFileSync(file).toString('base64');for(let i=0;i<b64.length;i+=6000)console.log('FOOD127_IMAGE '+i/6000+' '+b64.slice(i,i+6000));
 console.log('FOOD127_VISUAL_PASS',counts);
 await page.goto('http://127.0.0.1:'+port+'/qa-garden-127.html');
 await page.waitForFunction(()=>document.body.dataset.qaReady==='true');
 const calls=await page.evaluate(()=>Number(document.body.dataset.calls));assert.ok(calls>0&&calls<300);
 assert.deepEqual(errors,[]);
 const garden=dir+'/greenhouse.jpg';await page.screenshot({path:garden,type:'jpeg',quality:85});
 const garden64=readFileSync(garden).toString('base64');for(let i=0;i<garden64.length;i+=6000)console.log('GARDEN127_IMAGE '+i/6000+' '+garden64.slice(i,i+6000));
 console.log('GARDEN127_VISUAL_PASS',calls);
 await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:'+port+'/qa-food-menu-127.html');
 await page.waitForFunction(()=>document.body.dataset.qaReady==='true');
 const sel=page.locator('select[aria-label="Уровень кулинарии"]'),category=page.locator('select[aria-label="Категория рецептов"]'),search=page.locator('input[type=search]');
 await search.fill('сырники творог');assert.equal(await page.locator('[data-recipe]').count(),1);
 assert.equal(await page.locator('[data-recipe=syrniki] .food-action').isDisabled(),false);
 await search.fill('');await sel.selectOption('future');assert.equal(await page.locator('[data-recipe=syrniki]').count(),0);
 assert.ok(await page.locator('[data-recipe=duckBerry]').count());
 await sel.selectOption('all');await category.selectOption('soup');assert.ok(await page.locator('[data-recipe=borscht]').count());assert.equal(await page.locator('[data-recipe=caprese]').count(),0);
 await category.selectOption('all');await search.fill('борщ свёкла');await page.locator('[data-recipe=borscht] summary').click();assert.ok((await page.locator('.food-127-stock').innerText()).includes('Не хватает'));
 for(const width of [320,390]){await page.setViewportSize({width,height:844});assert.ok(await page.locator('#app').evaluate(el=>el.scrollWidth<=el.clientWidth+1));await page.screenshot({path:dir+'/menu-'+width+'.jpg',type:'jpeg',quality:85});}
 assert.deepEqual(errors,[]);console.log('MENU127_VISUAL_PASS');

}finally{await browser?.close();await vite.close();}
