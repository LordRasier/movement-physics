const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-background-networking','--disable-extensions']});
 try{
 const page=await browser.newPage({viewport:{width:1134,height:901},offline:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(2400);
 await page.goto(pathToFileURL(process.argv[2]||'demo/unity-replay.html').href);
 await page.locator('#position').fill('32');
 const shot=name=>process.argv[3]?page.screenshot({path:process.argv[3]+name+'.png'}):Promise.resolve();
 await shot('compare');
 assert.equal(await page.locator('#steps button').count(),17);
 assert.equal(await page.locator('.ok').count(),25);
 for (const id of ['edge6','left15','full60','center','climb','approach12']){
    await page.locator('[data-test="'+id+'"]').click();
    const max=await page.locator('#position').getAttribute('max');
    await page.locator('#position').fill(max);
    if(id==='climb'){
      await shot('climb');
      for(const v of ['a','b'])assert.match(await page.locator('#'+v+'Text').textContent(),/Platform 3/);
    }
 }
 await page.locator('#steps button').nth(11).click();
 assert.ok((await page.locator('#note').textContent()).includes('11'));
 await page.locator('#position').fill('25');
 await page.locator('#next').click();assert.equal(await page.locator('#position').inputValue(),'26');
 await page.locator('#prev').click();assert.equal(await page.locator('#position').inputValue(),'25');
 for(const w of [1280,768,390,320]){
   await page.setViewportSize({width:w,height:844});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'layout '+w);
   if(w===390)await shot('narrow');
 }
 assert.deepEqual(errors,[]);
 console.log('PASS offline viewer, 6 test cases, 17 timing buttons, 25 successes, seek/step and four widths.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
