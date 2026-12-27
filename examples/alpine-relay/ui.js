// Live controls, recorder and synchronized input playback.
const $=id=>document.getElementById(id);
const game=$('playfield'),report=$('report'),scenario=$('scenario'),meters=$('meters');
const flags=Array.from(document.querySelectorAll('.flag'));
const controls=Array.from(document.querySelectorAll('.touch button'));
const indicators=Array.from(document.querySelectorAll('.key'));
const modes=['A · Original','B · Tuned'],best=[null,null],last=[null,null];
const maxFrames=120*HZ;
let mode=0,run=newRun(),paused=false,recording=[],recentMode=0;
const records=[[],[]];
let comparison=false,clock=0,frameTime=0,accumulator=0,replayTime=0,frames=[],tapeKeys=[],rolling=false;
const pad2=n=>String(n).padStart(2,'0');
function duration(ticks){
 const c=Math.floor(100*ticks/HZ);
 return Math.floor(c/6000)+':'+pad2(Math.floor(c/100)%60)+'.'+pad2(c%100);
}
function setText(el,value){
 const str=String(value);if(el.textContent!==str)el.textContent=str;
}
function icon(el,play,label){
 el.querySelector('use').setAttribute('href',play?'#i-play':'#i-pause');
 el.setAttribute('aria-label',label);el.title=label;
}
function mark(x){return (100*clamp((x-PADS[0].x)/(END-PADS[0].x),0,1)).toFixed(3)+'%'}
flags.slice(0,2).forEach((el,i)=>el.style.left=mark(PADS[i+1].x));
const velocity=s=>Math.abs(s.vx).toFixed(1)+' H/s';
function refresh(){
 setText($('time'),duration(run.ticks));setText($('score'),countGems(run)+'/'+GEMS.length);
 setText($('deaths'),run.falls);setText($('index'),pad2(run.cp+1));setText($('sector'),PADS[run.cp].name);
 const p=mark(run.x);$('fill').style.width=p;$('runner').style.left=p;
 flags.forEach((el,i)=>el.classList.toggle('hit',run.cp>i||run.done));
 const tip=$('toast');
 const message=run.freeze?run.fault:run.ticks-run.lastPad<105?'Checkpoint saved':
   run.ticks-run.lastJump<57&&run.assist==='early'?'Buffered jump':
   run.ticks-run.lastJump<57&&run.assist==='late'?'Coyote jump':'';
 tip.hidden=!message;if(message)setText(tip,message);
 setText(meters,velocity(run)+'   /   '+run.jumps+' jump'+(run.jumps===1?'':'s'));
 Object.assign(meters.dataset,{x:run.x,y:run.y,time:run.ticks,falls:run.falls});
 setText($('hint'),run.done?'Course complete. Compare both controllers in Replay A/B.':
  run.ground>=0&&LEVEL[run.ground][3]?'Press down + jump to drop through the amber platform.':
  run.ticks<520?(mode?'Hold jump for wide gaps. Tap for a low hop.':'Reach the summit. Flags save your progress.'):
  run.cp===0?'Collect the amber shards along the way.':
  run.cp===1?'Clear the spikes. The next flag is at the summit pass.':'One last climb. Reach the checkered gate.');
}
function describe(s){
 return duration(s.ticks)+' · '+s.falls+' fall'+(s.falls===1?'':'s')+' · '+countGems(s)+'/'+GEMS.length+' shards';
}
function panel(){
 $('pause').disabled=run.done;
 icon($('pause'),paused,(paused?'Resume':'Pause')+' (P)');
 $('overlay').hidden=!paused&&!run.done;
 if(!paused&&!run.done)return;
 setText($('overline'),modes[mode].toUpperCase());
 setText($('title'),run.done?'Summit reached!':'Paused');
 setText($('summary'),describe(run)+(run.done&&best[1-mode]?' · Other best '+duration(best[1-mode].ticks):''));
 setText($('resume'),run.done?'Run again':'Resume');setText($('swap'),'Play '+modes[1-mode]);
}
function togglePause(){
 if(comparison||run.done||report.open)return;
 paused=!paused;clearKeys();panel();game.focus({preventScroll:true});
}
function start(i){
 if(recording.length){records[mode]=recording;recentMode=mode;last[mode]={...run}}
 if(comparison)back(false);
 mode=i;run=newRun();recording=[];paused=false;accumulator=0;
 clearKeys();document.body.classList.toggle('tuned',!!mode);
 $('original').setAttribute('aria-pressed',mode===0);$('tuned').setAttribute('aria-pressed',mode===1);
 panel();refresh();paint(game,run,clock);game.focus({preventScroll:true});
}
function advance(k){
 if(!run.ticks&&!(k&(LEFT|RIGHT|JUMP)))return;
 if(recording.length<maxFrames)recording.push(k);
 step(run,k,mode?B:A);
 if(run.done){
   last[mode]={...run};
   if(!best[mode]||run.ticks<best[mode].ticks)best[mode]={...run};
   clearKeys();panel();
 }
}
const pressed=new Map();
const mapped={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',ArrowDown:'drop',KeyS:'drop'};
const masks={left:LEFT,right:RIGHT,jump:HOLD,drop:DROP};
let edge=0;
function mask(){let k=0;for(const action of pressed.values())k|=masks[action];return k}
function reflect(){const k=mask();for(const b of controls)b.classList.toggle('down',!!(k&masks[b.dataset.action]))}
function clearKeys(){pressed.clear();edge=0;reflect()}
function press(id,action){
 if(paused||run.done||comparison||report.open)return;
 if(action==='jump'&&!(mask()&HOLD))edge|=JUMP|HOLD|(mask()&DROP);
 pressed.set(id,action);reflect();
}
function release(id){pressed.delete(id);reflect()}
for(const b of controls){
 b.onpointerdown=e=>{
   e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.action);
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId);
 b.oncontextmenu=e=>e.preventDefault();
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||report.open)return;
 const code=e.code;
 if(comparison){
   if(code==='Escape')back();
   if(code==='Space'&&!['SELECT','INPUT','BUTTON'].includes(e.target.tagName)){
     e.preventDefault();if(!e.repeat)toggleReplay();
   }
   return;
 }
 if(code==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
 if(mapped[code]){
   e.preventDefault();if(!e.repeat)press(code,mapped[code]);return;
 }
 if(e.repeat)return;
 if(code==='KeyP'||code==='Escape')togglePause();
 if(code==='KeyR')start(mode);
 if(code==='Digit1'||code==='Digit2')start(code==='Digit2'?1:0);
});
window.addEventListener('keyup',e=>release(e.code));
function blur(){
 clearKeys();
 if(!comparison&&!report.open&&run.ticks&&!paused&&!run.done)togglePause();
}
window.addEventListener('blur',blur);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();frameTime=0});
$('restart').onclick=()=>start(mode);$('original').onclick=()=>start(0);$('tuned').onclick=()=>start(1);
$('swap').onclick=()=>start(1-mode);$('pause').onclick=togglePause;
$('resume').onclick=()=>run.done?start(mode):togglePause();
const captions={
 late:'Both leave the edge together. Jump comes 75 ms late. Only B still accepts it.',
 early:'The second press comes 75 ms before B lands. B saves it for touchdown.',
 brake:'Release right at 0.68 s. A slides farther even after starting more slowly.',
 tap:'One 83 ms tap. A always reaches full height. B cuts the ascent on release.',
 routeB:'One recording, 14 jumps. Both controllers reach the gate without a fall.',
 routeA:'Timing for A. B drops sooner and needs a later takeoff on long gaps.'
};
function playbackLabel(){
 icon($('replayToggle'),!rolling,rolling?'Pause replay':'Play replay');
}
function laneData(s){
 if(s.done)return 'Finish · '+duration(s.ticks);
 if(s.freeze)return s.fault;
 if(s.ticks-s.lastJump<52&&s.assist!=='normal')return s.assist==='late'?'Coyote jump':'Buffered jump';
 return 'x '+s.x.toFixed(1)+' · '+s.falls+'↓';
}
function playFrames(){
 const i=Math.min(tapeKeys.length,Math.floor(replayTime));
 const k=tapeKeys[Math.max(0,i-1)]||0;
 indicators.forEach((el,j)=>el.classList.toggle('active',!!(k&[LEFT,RIGHT,HOLD,DROP][j])));
 const time=i/HZ;
 // Keep both cameras aligned in the four short drills.
 const drill=scenario.value;
 const viewX=drill==='late'?clamp(frames[1][i].x-5.3,-1.54,1.28):
   ['early','brake','tap'].includes(drill)?-1.54:undefined;
 for(const [j,id] of ['A','B'].entries()){
    const s=frames[j][i];paint($('replay'+id),s,time,viewX);setText($('data'+id),laneData(s));
 }
 $('scrub').value=String(Math.round(i*1000/tapeKeys.length));
 setText($('stamp'),time.toFixed(2)+' / '+(tapeKeys.length/HZ).toFixed(2)+' s');
}
function selectDemo(){
 const key=scenario.value;
 const source=key==='previous'?1-recentMode:recentMode;
 const custom=key==='live'||key==='previous';
 tapeKeys=custom?records[source]:demos[key];
 frames=curve(tapeKeys);replayTime=0;rolling=true;
 setText($('dualInfo'),custom?'Your '+(source?'B':'A')+' inputs on both controllers. '+(tapeKeys.length===maxFrames?'First 120 seconds only.':'The same timing can land in different places.'):captions[key]);
 playbackLabel();playFrames();
}
function compare(){
 if(comparison){back();return}
 clearKeys();comparison=true;
 $('playing').hidden=true;$('replays').hidden=false;
 for(const id of ['pause','restart','original','tuned'])$(id).disabled=true;
 if(recording.length){records[mode]=recording;recentMode=mode}
 const saved=!!records[recentMode].length;
 scenario.options[0].textContent=saved?'Your '+(recentMode?'B':'A')+' run':'Your run';
 scenario.options[1].hidden=scenario.options[1].disabled=!records[1-recentMode].length;
 scenario.options[1].textContent='Your '+(recentMode?'A':'B')+' run';
 scenario.options[0].disabled=!saved;scenario.value=saved?'live':'late';
 $('compare').hidden=true;document.querySelector('.how').hidden=true;
 document.querySelector('.foot').hidden=true;
 selectDemo();$('back').focus({preventScroll:true});
}
function back(focus=true){
 rolling=comparison=false;frames=[];tapeKeys=[];
 $('playing').hidden=false;$('replays').hidden=true;$('compare').hidden=false;
 for(const id of ['pause','restart','original','tuned'])$(id).disabled=false;
 document.querySelector('.how').hidden=false;
 document.querySelector('.foot').hidden=false;
 if(focus&&run.ticks&&!run.done)paused=true;
 clearKeys();panel();refresh();if(focus)game.focus({preventScroll:true});
}
function toggleReplay(){
 if(replayTime>=tapeKeys.length)replayTime=0;
 rolling=!rolling;playbackLabel();
}
$('compare').onclick=compare;$('back').onclick=()=>back();
scenario.onchange=selectDemo;$('replayToggle').onclick=toggleReplay;
$('scrub').oninput=()=>{
 rolling=false;replayTime=Math.round(tapeKeys.length*(+$('scrub').value/1000));playbackLabel();playFrames();
};
function diagnosis(){
 clearKeys();
 const a=probe(A),b=probe(B);
 const readings=$('readings');readings.replaceChildren();
 const ms=n=>Math.round(n*1000)+' ms',h=n=>n.toFixed(2)+' H',yes=n=>n?'Accepted':'Missed';
 const row=(label,x,y,id)=>{
  const tr=readings.insertRow();
  for(const value of [label,x,y,id])setText(tr.insertCell(),value);
 };
 row('Time to top speed',ms(a.start),ms(b.start),'01');
 row('Slide after release',a.coast.toFixed(3)+' H',b.coast.toFixed(3)+' H','02');
 row('Reverse to zero',ms(a.turn),ms(b.turn),'03');
 row('Full jump',h(a.peak),h(b.peak),'06');
 row('83 ms tap',h(a.tap),h(b.tap),'07');
 row('Airtime',ms(a.airtime),ms(b.airtime),'06 / 12');
 row('Full-speed range',h(a.airtime*a.top),h(b.airtime*b.top),'06 / 12');
 const speed=n=>n.toFixed(2)+' H/s';
 row('Air · steer back',speed(a.steer),speed(b.steer),'17');
 row('Air · release',speed(a.drift),speed(b.drift),'41');
 row('75 ms after edge',yes(a.late),yes(b.late),'26');
 row('75 ms before landing',yes(a.early),yes(b.early),'27');
 const results=$('best');results.replaceChildren();
 for(const i of [0,1]){
   const d=document.createElement('div'),label=document.createElement('strong'),span=document.createElement('span');
   label.className=i?'lime':'amber';setText(label,modes[i]);
   const attempt=i===mode&&run.ticks?run:last[i];
   setText(span,best[i]?'Best '+describe(best[i]):attempt?'Attempt · '+describe(attempt):'No runs this session');
   d.append(label,span);results.append(d);
 }
 setText($('totals'),'Current '+(mode?'B':'A')+' run · '+describe(run)+' · '+run.late+' late / '+run.early+' buffered jumps');
 report.showModal();
}
$('diagnosis').onclick=diagnosis;$('closeReport').onclick=()=>report.close();
report.addEventListener('close',()=>{if(!comparison)game.focus({preventScroll:true})});
report.addEventListener('click',e=>{if(e.target===report){
 const r=report.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)report.close();
}});
function animate(now){
 const delta=frameTime?clamp((now-frameTime)*.001,0,.1):0;frameTime=now;
 requestAnimationFrame(animate);
 if(report.open||document.hidden)return;
 if(comparison){
   if(rolling){
     replayTime+=delta*HZ*Number($('rate').value);
     if(replayTime>tapeKeys.length+HZ*.53)replayTime=0;
     playFrames();
   }
   return;
 }
 if(!paused&&!run.done){
   clock+=delta;accumulator+=delta;
   while(accumulator>=DT&&!run.done){
     advance(mask()|edge);edge=0;accumulator-=DT;
   }
   refresh();paint(game,run,clock);
 }
}
window.addEventListener('resize',()=>{if(comparison)playFrames();else paint(game,run,clock)});
start(0);requestAnimationFrame(animate);
