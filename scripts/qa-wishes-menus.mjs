import assert from 'node:assert/strict';import {mkdirSync} from 'node:fs';import {createServer} from 'vite';import {chromium} from 'playwright';
const out='/tmp/simourhome-wishes-menus';mkdirSync(out,{recursive:true});const server=await createServer({server:{host:'127.0.0.1',port:4184,strictPort:true}});let browser;
try{await server.listen();browser=await chromium.launch();
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}]){
 const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4184/qa-wishes-menus.html');await page.locator('body[data-ready=true]').waitFor();
 const shot=name=>page.screenshot({path:out+'/'+viewport.width+'-'+name+'.png'});
 await page.locator('[data-phone-rewards]').tap();assert.match(await page.locator('.reward-balance').innerText(),/3.000/);assert.equal(await page.locator('[data-reward-id]').count(),4);await shot('rewards');
 await page.locator('[data-reward-id=hygiene]').getByRole('button',{name:'Активировать'}).tap();assert.ok(await page.locator('[data-reward-id=hygiene]').getByRole('button',{name:'Действует'}).isDisabled());
 await page.evaluate(()=>window.openRewards('alina'));assert.match(await page.locator('.reward-balance').innerText(),/100/);assert.ok(await page.locator('[data-reward-id=energy]').getByRole('button',{name:/Купить/}).isDisabled());
 for(const [role,mini] of [['vlad',false],['alina',true]]){
 await page.evaluate(([r,m])=>window.openCar(r,m),[role,mini]);assert.equal(await page.locator('details[data-location-section^=car-]').count(),5);await shot(mini?'mini':'family-car');await page.locator('[data-car-page=lake]').tap();assert.equal(await page.locator('[data-lake-party]').count(),mini?6:12);await shot(mini?'mini-lake':'family-lake');await page.locator('[data-car-page=destinations]').tap();if(!mini){await page.locator('[data-car-page=resort]').tap();assert.equal(await page.locator('[data-resort-party]').count(),6);await shot('resort');await page.locator('[data-car-page=destinations]').tap();}
 await page.locator('[data-location-section=car-shopping] summary').tap();assert.ok(await page.getByRole('button',{name:/Импульс/}).isVisible());await page.getByRole('button',{name:/Импульс/}).tap();const sent=await page.evaluate(()=>window.sent.at(-1));assert.equal(sent.place,'electronics');assert.equal(sent.car,mini?'mini':undefined);
 }
 for(const pet of ['verdell','simba']){await page.evaluate(id=>window.openPet(id),pet);assert.equal(await page.locator('[data-pet-group]').count(),3);await shot(pet);const group=page.locator('[data-pet-group=play]');if(!await group.evaluate(e=>e.open))await group.locator('summary').tap();assert.ok(await page.locator('[data-pet-action=play]').isVisible());if(pet==='simba')assert.ok(await page.locator('[data-cat-play=open]').isVisible());}
 assert.deepEqual(errors,[]);await page.close();
 }
}finally{await browser?.close();await server.close();}
