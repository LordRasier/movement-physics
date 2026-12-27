const {chromium}=require("playwright");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
(async()=>{
 const session=await chromium.launch({channel:"chrome",headless:true,args:["--disable-background-networking","--disable-extensions"]});
 try{
 const page=await session.newPage({offline:true,viewport:{width:1450,height:950},reducedMotion:"reduce"});
 const errors=[];
 page.on("pageerror",e=>errors.push(String(e)));
 page.setDefaultTimeout(5400);
 await page.goto(pathToFileURL(process.argv[2]).href);
 const shot=async file=>{if(process.argv[3])await page.screenshot({path:process.argv[3]+file+".png",fullPage:true})};
 const check=async id=>await page.waitForFunction(id=>{const video=document.querySelector("video");return +video.dataset.id===id&&video.duration===4&&video.readyState>=2},id);
 await check(6);
 assert.equal(await page.locator("#items button").count(),44);
 const sequence=await page.locator('#items button').evaluateAll(items=>items.map(n=>+n.dataset.id));
 assert.deepEqual(sequence.slice(0,4),[6,12,21,35]);
 assert.ok(!sequence.includes(34));
 for(const id of [12,21,35]){await page.click('#next');await check(id)}
 await page.setViewportSize({width:1134,height:901});
 await page.locator("#seek").fill("3.67");
 await page.waitForFunction(()=>{const v=document.querySelector("video");return !v.seeking&&Math.abs(v.currentTime-3.67)<.04});
 await shot("bounce");
 await page.setViewportSize({width:1450,height:950});
 await page.click('#items [data-id="6"]');await check(6);
 assert.ok(await page.locator("video").evaluate(v=>v.paused));
 await page.locator("#seek").fill("1.72");await page.waitForFunction(()=>!document.querySelector("video").seeking&&document.querySelector("video").readyState>=2&&Math.abs(document.querySelector("video").currentTime-1.72)<.07);
 await shot("gallery");
 await page.click("#play");await page.waitForFunction(()=>document.querySelector("video").currentTime>1.85);
 await page.click("#play");await page.selectOption("#rate","0.5");
 assert.equal(await page.locator("video").evaluate(v=>v.playbackRate),.5);
 await page.fill("#find","air friction");assert.equal(await page.locator("#items button").count(),1);
 await page.click("#items button");await check(41);
 await page.fill("#find","");
 for(const id of sequence){await page.click('#items [data-id="'+id+'"]');await check(id)}
 await page.click('#next');await check(6);
 await page.selectOption('#family',{label:'Landings'});
 assert.deepEqual(await page.locator('#items button').evaluateAll(items=>items.map(n=>+n.dataset.id)),[35,36,37]);
 await page.selectOption('#family','');
 await page.click("#labTab");
 // The side view is a single unbroken rail. No lane paint or floor ticks.
 await page.waitForFunction(()=>document.querySelector("#stage").getContext("2d").getImageData(600,554,1,1).data[0]>230);
 const rail=await page.evaluate(()=>{
   const ctx=document.querySelector("#stage").getContext("2d");
   const colors=y=>{
     const data=ctx.getImageData(0,y,1344,1).data;
     return new Set(new Uint32Array(data.buffer)).size;
   };
   return [colors(580),colors(585),colors(490)]
 });
 assert.deepEqual(rail.slice(0,2),[1,1],"flat track must have a clean fascia");
 assert.ok(rail[2]>2,"replace horizontal road markings with the alpine foreground");
 assert.equal(await page.locator("#profiles button").count(),6);
 assert.ok(await page.locator("#knobs input").count()>=8);
 for(const name of ['Flat','Pass','Gaps','Park']){
   await page.selectOption('#course',name);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   await shot("track-"+name);
 }
 const change=async k=>{let el=page.locator("#"+k);let b=await el.inputValue();await el.focus();await el.press("ArrowRight");assert.notEqual(await el.inputValue(),b)};
 for(const k of ["gravity","height","friction","accel","coyote","buffer","drag"])await change(k);
 await page.click('#profiles [data-name="Momentum"]');
 await page.selectOption("#course","Pass");
 await page.click("#reset");await page.keyboard.down("ArrowRight");
 await page.waitForFunction(()=>window.mpState.x>2.3);
 await page.keyboard.down("Space");await page.waitForFunction(()=>window.mpState.y>1.3);
 await shot("lab");await page.keyboard.up("ArrowRight");await page.keyboard.up("Space");
 await page.waitForFunction(()=>window.mpState.on);await page.click("#reset");
 assert.ok(await page.evaluate(()=>mpState.x===2&&mpState.y===0));
 for(const width of [390,320,768]){
   await page.setViewportSize({width,height:844});
   for (const tab of ["labTab","galleryTab"]){
     await page.click("#"+tab);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow at "+width+" "+tab);
     if(width===390)await shot(tab)
   }
 }
 assert.deepEqual(errors,[]);
 console.log("Offline Chrome passed. All 44 clips, transport, search, profiles, sliders, real inputs, landing, reset, narrow layouts.");
 }finally{await session.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
