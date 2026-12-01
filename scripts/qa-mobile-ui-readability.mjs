import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { chromium, webkit } from 'playwright';
const engine = process.argv[2] === 'webkit' ? webkit : chromium;
const out = '/tmp/simourhome-readability-' + engine.name();
mkdirSync(out, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 4196, strictPort: true } });
let browser;
try {
  await server.listen();
  browser = await engine.launch();
  for (const viewport of [{width:320,height:568},{width:360,height:780},{width:390,height:844},{width:430,height:932}]) {
    const page = await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const open = async fixture => {
      await page.goto('http://127.0.0.1:4196/' + fixture + '.html');
      await page.locator('body[data-ready=true]').waitFor();
    };
    const check = async (selector, minFont, minHeight=0) => {
      const result = await page.locator(selector).evaluateAll(els => els.filter(e=>e.getClientRects().length).map(e=>({
        text:e.textContent.trim().slice(0,70), font:parseFloat(getComputedStyle(e).fontSize),
        height:e.getBoundingClientRect().height
      })));
      assert.ok(result.length, 'missing visible '+selector);
      for(const row of result) {
        assert.ok(row.font >= minFont, JSON.stringify({selector,...row}));
        assert.ok(row.height >= minHeight-0.5, JSON.stringify({selector,...row}));
      }
    };
    const fit = async selector => {
      const result=await page.locator(selector).evaluateAll(els=>els.filter(e=>e.getClientRects().length).map(e=>({class:e.className,w:e.clientWidth,scroll:e.scrollWidth})));
      assert.ok(result.length, 'missing panel '+selector);
      for(const row of result) assert.ok(row.scroll<=row.w+2,JSON.stringify(row));
    };
    const shot = name => page.screenshot({path:out+'/'+viewport.width+'-'+name+'.png'});
    await open('qa-phone-postrelease');
    assert.equal(await page.locator('.phone-app-icon svg').count(),6);assert.equal(await page.locator('.phone-folder-icon svg').count(),6);await check('.phone-app-label',13); await check('.phone-folder-hint',12);
    await check('.phone-folder',12,44); await fit('.phone-grid'); await shot('phone');
    await open('qa-wishes-menus');
    await page.evaluate(()=>window.openRewards('vlad'));
    await check('.happiness-card small',12); await check('.happiness-actions button',13,44); await fit('#rewards'); await shot('rewards');
    await page.evaluate(()=>window.openCar('alina',true));
    await check('.car-shortcuts button',12,44); await fit('#location-panel'); assert.equal(await page.locator('.car-shortcuts svg').count(),3); await shot('car');
    for(const destination of ['market','cafe','park']){
      await page.evaluate(()=>window.openCar('alina',true));
      await page.locator('[data-car-shortcut='+destination+']').tap();
      const sent=await page.evaluate(()=>window.sent.at(-1));
      assert.equal(sent.place,destination);assert.equal(sent.car,'mini');
    }
    await page.evaluate(()=>window.openPet('verdell'));
    await check('.pet-action-group summary',14,44); await fit('#actions'); await shot('pet');
    await page.evaluate(()=>window.openMapQA());
    await check('.world-map-grid .action-button',13,44); await fit('#map'); await shot('map');
    await open('qa-inner-apps-postrelease');
    await page.evaluate(()=>window.openMarket());
    await check('.market-description strong',14); await check('.market-adjust',18,44); await fit('.market-scroll');
    assert.ok(await page.locator('.market-card').evaluate(e=>e.clientHeight>=innerHeight*.85-2),'standalone market has sufficient height');
    assert.ok(await page.locator('.market-scroll').evaluate(e=>e.clientHeight>=140),'catalog needs a usable scroll area');
    await shot('market');
    await page.evaluate(()=>window.openCareer('vlad'));
    await check('.career-project-nav button',12,44); await fit('#panel');
    assert.ok(await page.locator('.career-tabs [aria-current=page]').evaluate(e=>getComputedStyle(e).color===getComputedStyle(e.querySelector('.inline-game-icon')).color),'selected icon contrast');
    if(viewport.width<=380)assert.equal(await page.locator('.career-tabs').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),2);
    await shot('career');
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('READABILITY_OK',engine.name(),viewport.width,viewport.height);
  }
} finally { await browser?.close(); await server.close(); }
