const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-background-networking','--disable-extensions']});
 try{
 const page=await browser.newPage({viewport:{width:1134,height:901},offline:true,hasTouch:true});
 page.setDefaultTimeout(4500);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const shot=name=>page.screenshot({path:'../relay-'+name+'.png'});
 await page.goto(pathToFileURL(process.argv[2]).href);
 const wait=fn=>page.waitForFunction(fn);
 await wait(()=>document.querySelector('#playfield')?.width>500);
 await shot('start');
 assert.equal(await page.locator('#original').getAttribute('aria-pressed'),'true');
 await page.keyboard.down('ArrowRight');await wait(()=>document.querySelector('#meters').dataset.x>3.8);
 await page.keyboard.down('Space');await wait(()=>+document.querySelector('#meters').dataset.y>1.5);
 await shot('air');await page.keyboard.up('Space');await page.keyboard.up('ArrowRight');
 await page.click('#pause');const t=await page.locator('#meters').getAttribute('data-time');
 await page.keyboard.press('Space');assert.equal(await page.locator('#meters').getAttribute('data-time'),t);
 await page.click('#pause');
 await page.click('#compare');
 assert.equal(await page.locator('#scenario').inputValue(),'live');
 await page.selectOption('#scenario','late');
 await page.locator('#scrub').fill('500');
 await shot('comparison');
 await page.click('#back');await page.click('#tuned');
 assert.equal(await page.locator('#tuned').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#meters').getAttribute('data-time'),'0');
 await page.keyboard.down('ArrowRight');
 await wait(()=>+document.querySelector('#meters').dataset.falls===1);
 await page.keyboard.up('ArrowRight');await wait(()=>+document.querySelector('#meters').dataset.x===2);
 await page.keyboard.press('r');
 await page.click('#diagnosis');assert.ok(await page.locator('#report').isVisible());
 await shot('report');await page.keyboard.press('Escape');
 assert.match(await page.locator('#readings').textContent(),/0\.375 H/);
 await page.click('#compare');
 assert.equal(await page.locator('#scenario option[value="live"]').textContent(),'Your B run');
 await page.selectOption('#scenario','previous');
 assert.match(await page.locator('#dualInfo').textContent(),/Your A inputs/);
 await page.selectOption('#scenario','brake');
 await page.locator('#scrub').fill('1000');
 await shot('brake');
 await page.selectOption('#scenario','routeA');
 await page.locator('#scrub').fill('1000');
 await shot('finishReplay');
 await page.click('#back');
 for(const width of [1440,880,390,320]){
   await page.setViewportSize({width,height:width>800?840:780});
   await page.click('#original');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'layout '+width);
   if(width===390){
      await shot('mobile');
      await page.tap('[data-action=jump]');
      await wait(()=>+document.querySelector('#meters').dataset.y>.15);
      await page.click('#compare');await shot('mobileReplay');
      await page.click('#back');
   }
 }
 const desktop=await browser.newPage({viewport:{width:1280,height:800},offline:true});
 desktop.on('pageerror',e=>errors.push(e.message));
 await desktop.goto(pathToFileURL(process.argv[2]).href);
 await desktop.screenshot({path:'../relay-desktop.png'});
 assert.ok(await desktop.locator('.how').isVisible());
 await desktop.click('#compare');
 assert.equal(await desktop.locator('#scenario').inputValue(),'late');
 await desktop.locator('#scrub').fill('700');
 await desktop.screenshot({path:'../relay-edge.png'});
 await desktop.selectOption('#scenario','routeB');await desktop.locator('#scrub').fill('1000');
 for(const id of ['#dataA','#dataB'])assert.match(await desktop.locator(id).textContent(),/Finish/);
 await desktop.close();
 assert.deepEqual(errors,[]);console.log('PASS offline controls, render, A/B, recording, replay, hazards, reset, diagnostics, touch, mobile');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
