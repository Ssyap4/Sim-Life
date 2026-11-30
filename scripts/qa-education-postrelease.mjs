import {mkdirSync} from 'node:fs';
const out='/tmp/simourhome-education-ui';mkdirSync(out,{recursive:true});
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const server=await createServer({server:{host:'127.0.0.1',port:4179,strictPort:true}});
let browser;
try{
 await server.listen();browser=await chromium.launch({headless:true});
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:412,height:915}]){
  const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await page.goto('http://127.0.0.1:4179/qa-education-postrelease.html');
  await page.locator('body[data-ready=true]').waitFor();
  for(const role of ['alina','vlad']){
   await page.evaluate(r=>window.openLearning(r),role);
   await page.screenshot({path:out+'/'+role+'-overview-'+viewport.width+'.png'});
   assert.equal(await page.locator('[data-education-scope=career]').getAttribute('aria-current'),'page');
   await page.locator('[data-education-tab=practice]').tap();
   const id='practice:professional:'+role+'-practice-0';
   const materials=await page.locator('[data-material]').evaluateAll(els=>els.map(e=>e.dataset.material));
   assert.deepEqual(materials,[id]);
   await page.locator('[data-education-filter=all]').tap();
   assert.equal(await page.locator('[data-material]').count(),5);
   await page.locator('[data-education-material-toggle="'+id+'"]').tap();
   await page.screenshot({path:out+'/'+role+'-practice-'+viewport.width+'.png'});
   const start=page.locator('[data-study="'+id+'"]');assert.equal(await start.count(),1);
   await start.scrollIntoViewIfNeeded();assert.ok(await start.isEnabled());await start.tap();
   assert.deepEqual(await page.evaluate(()=>window.sent.at(-1)),{type:'study',material:id});
   await page.evaluate(r=>window.openLearning(r,'center'),role);
   const course='center:professional:'+role+'-foundation-course';
   await page.locator('[data-education-material-toggle="'+course+'"]').tap();
   await page.screenshot({path:out+'/'+role+'-course-'+viewport.width+'.png'});
   const buy=page.getByRole('button',{name:/Записаться/});await buy.scrollIntoViewIfNeeded();await buy.tap();
   const enrollment=await page.evaluate(()=>window.sent.at(-1));assert.equal(enrollment.type,'education_buy');assert.equal(enrollment.id,course);assert.ok(enrollment.slot>0);
   await page.locator('[data-education-scope=general]').tap();
   await page.locator('[data-education-tab=practice]').tap();
   const picker=page.getByRole('combobox',{name:'Направление обучения'});await picker.selectOption('practical');
   assert.ok(await page.locator('[data-material="practice:practical:0:project"]').count());
   assert.equal(await page.locator('[data-material*=":professional:"]').count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.evaluate(r=>window.openLearning(r,'practice','practice:professional:'+r+'-practice-0'),role);
   assert.equal(await page.locator('[data-study="'+id+'"]').count(),1);
  }
  console.log('EDUCATION_UI_OK',viewport.width,viewport.height);
  await page.close();
 }
}finally{await browser?.close();await server.close();}
