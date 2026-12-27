// Uses only keyboard events, UI controls and a deterministic animation clock.
// No test hooks in the game. The level, collision solver and input handler all run.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const {demos}=await import('../experiments.mjs');
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-background-networking','--disable-extensions']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1134,height:901}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    let pending=[],now=100,ticks=0;
    window.requestAnimationFrame=cb=>pending.push(cb);
    window.pump=count=>{
      ticks+=count;
      const callbacks=pending;pending=[];
      for(const fn of callbacks)fn(now+ticks*1000/120+(ticks?.01:0));
    };
  });
  await page.goto(pathToFileURL(process.argv[2]).href);
  await page.evaluate(()=>pump(0));
  const play=tape=>page.evaluate(tape=>{
     let prev=0;
     const emit=(code,on)=>document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
     const edge=k=>{
       for(const [mask,id] of [[1,'ArrowLeft'],[2,'ArrowRight'],[16,'ArrowDown'],[4,'Space']]){
         if((prev^k)&mask)emit(id,!!(k&mask));
       }
       prev=k;
     };
     for(let i=0;i<tape.length;){
       const key=tape[i];edge(key);
       let n=1;while(n<9&&i+n<tape.length&&tape[i+n]===key)n++;
       pump(n);i+=n;
     }
     edge(0);
     return {...document.querySelector('#meters').dataset};
  },tape);
  const click=id=>page.locator('#'+id).dispatchEvent('click');
  const text=id=>page.locator('#'+id).textContent();
  for (const [i,ticks] of [[0,2381],[1,2360]]){
    if(i)await click('swap');
    const data=await play(demos.routeB);
    assert.equal(data.falls,'0');assert.equal(+data.time,ticks);
    assert.match(await text('title'),/Summit reached/);
    assert.match(await text('meters'),/14 jumps/);
    assert.equal(await text('index'),'03');
  }
  await page.screenshot({path:'../relay-finish.png'});
  await click('diagnosis');
  assert.match(await text('best'),/19\.84.*19\.66/);
  await click('closeReport');
  await click('compare');
  assert.match(await text('scenario'),/Your B runYour A run/);
  await page.evaluate(()=>{
    const e=document.querySelector('#scrub');e.value='1000';e.dispatchEvent(new Event('input'));
  });
  assert.match(await text('dataB'),/Finish/);
  await click('back');
  for(const id of ['original','tuned']){
    await click(id);
    const data=await play(demos.late);
    assert.equal(data.falls,id==='original'?'1':'0');
    if(id==='tuned')assert.ok(+data.x>12&&+data.y===.7);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS keyboard route both ways, 14 jumps, no falls, both checkpoints, end cards, personal replays and late press');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
