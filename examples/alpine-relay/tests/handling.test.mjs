import {test} from 'node:test';
import assert from 'node:assert/strict';
import {A,probe,engine,newRun,step,LEVEL,PADS,BITS,HZ,replay,END} from '../game.mjs';
import {B} from '../game.mjs';
const {RIGHT:R,JUMP:J,HOLD:H,LEFT:L,DROP:D}=BITS;

test('Controlled comparison keeps full height and speed and reduces overshoot',()=>{
 const a=probe(A),b=probe(B);
 assert.equal(a.top,b.top);assert.ok(Math.abs(a.peak-b.peak)<1e-5);
 assert.ok(b.start<=.16&&b.turn<=.13);
 assert.ok(b.coast<.45&&b.coast>.18);
 assert.ok(b.tap<1.45&&b.tap>.75);
 assert.ok(b.airtime>=.7&&b.airtime<.83);
 assert.ok(b.early&&b.late);
});
test('Air reversal and neutral glide use independent settings',()=>{
 const u={...newRun(),vx:6,y:4,ground:-1},v={...u};
 for(let i=0;i<28;i++){engine(u,0,B);engine(v,L,B)}
 assert.ok(u.vx>4&&u.vx<5);assert.ok(v.vx<0)
});
test('A late press lasts 12 ticks after support loss, then expires',()=>{
 for(const late of [1,11,12,13,15]){
   const s={...newRun(),x:7.4,vx:6};
   for(let i=0;i<30;i++){
     engine(s,R|H|(i===late?J:0),B)
   }
   assert.equal(s.jumps,late<=12?1:0,late+' ticks')
 }
});
test('Buffered press fires on landing at 14 ticks or less. No extra launch on hold.',()=>{
 const floor=[[0,0,30]];
 const n=Math.round(probe(B).airtime*HZ);
 for(const early of [1,13,14,15,16]){
   const s=newRun();
   for(let i=1;i<=300;i++)engine(s,H|((i===1||i===n-early)?J:0),B,floor);
   assert.equal(s.jumps,early<=14?2:1,early+' ticks')
 }
});
test('Jumping away clears edge grace. One-way drop cannot spend it.',()=>{
 const s=newRun();
 for(let i=0;i<40;i++)engine(s,H|((i===1||i===6)?J:0),B);
 assert.equal(s.jumps,1);
 const t={...newRun(),ground:1,y:1.5},terrain=[[0,0,8],[0,1.5,6,1]];
 engine(t,D|J,B,terrain);engine(t,H|J,B,terrain);assert.equal(t.jumps,0)
});
test('Checkpoint, pickup, spike, respawn and summit work with both tunings',()=>{
 for(const p of [A,B]){
   const s={...newRun(),x:27.65,ground:3};
   step(s,R,p);assert.equal(s.cp,1);
   s.x=31.5;step(s,R,p);assert.equal(s.falls,1);
   for(let i=0;i<37;i++)step(s,0,p);
   assert.equal(s.x,PADS[1].x);assert.equal(s.ground,3);
   s.x=74.2;s.ground=8;step(s,R,p);assert.equal(s.cp,2);
   s.x=106.85;s.y=1.12;s.ground=11;step(s,0,p);assert.ok(s.gems);
   s.x=END;s.y=1.72;s.ground=12;step(s,0,p);assert.equal(s.done,true)
 }
});
test('First spike has at least a 1 H landing runway left for a full-speed jump at x = 30',()=>{
 const s={...newRun(),x:30,vx:6,ground:3};
 for(let i=0;i<145;i++)step(s,R|H|(i===0?J:0),A);
 assert.equal(s.ground,3);assert.ok(LEVEL[3][2]-s.x>=1);
});
test('Controls and time are independent of render refresh',()=>{
 for(const p of [A,B]){
   const k=Array.from({length:720},(_,i)=>R|H|(i===115||i===260?J:0));
   for(const fps of [30,60,120]){
    const s=newRun();
    for(let f=0;f<fps*6;f++)for(let sub=0;sub<HZ/fps;sub++)step(s,k[f*HZ/fps+sub],p);
    assert.deepEqual(s,replay(k,p).at(-1));
   }
 }
});
