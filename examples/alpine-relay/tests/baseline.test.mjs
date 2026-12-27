import test from 'node:test';
import assert from 'node:assert/strict';
import { BITS, DT, LEVEL, PADS, newRun, step, engine, A, probe, replay } from '../game.mjs';
const {RIGHT:R,LEFT:L,JUMP:J,HOLD:H}=BITS;
test('A preserves a simple, deterministic, initially playable baseline',()=>{
 assert.equal(DT,1/120);
 const m=probe(A);
 assert.ok(Math.abs(m.peak-2.4)<.001);
 assert.equal(m.peak,m.tap);assert.equal(m.top,6);
 assert.ok(m.coast>1.5);assert.ok(m.turn>.35);
 assert.equal(m.early,false);assert.equal(m.late,false);
});
test('The first landing is reachable at running speed. A hold never auto-jumps.',()=>{
 const s=newRun();
 for(let i=0;i<248;i++)step(s,i===116?R|J|H:i>116?R|H:R,A);
 assert.equal(s.jumps,1);
 for(let i=0;i<21;i++)step(s,R|H,A);
 assert.equal(s.jumps,1);assert.equal(s.falls,0);
 assert.equal(s.ground,1);
});
test('Misses respawn and the clock never starts at idle',()=>{
 const s=newRun();for(let i=0;i<120;i++)step(s,0,A);
 assert.equal(s.ticks,0);
 for(let i=0;i<420&&!s.freeze;i++)step(s,R,A);
 assert.equal(s.falls,1);
 for(let i=0;i<80;i++)step(s,0,A);
 assert.equal(s.x,PADS[0].x);assert.equal(s.vx,0);
});
test('Solid faces block the cube. Thin ledges only catch downward crossings.',()=>{
 const solid=[[0,0,5],[5,2,9]],soft=[[0,0,10],[1,1.65,6,1]];
 const s=newRun();
 for(let i=0;i<200;i++)engine(s,R,A,solid);
 assert.ok(s.x<5&&s.x>4.4);assert.equal(s.vx,0);
 for(let i=0;i<200;i++)engine(s,i===0?J|H:H,A,soft);
 assert.equal(s.ground,1);assert.equal(s.y,1.65);
});
test('Replay exactly reproduces an ordinary route with a failed jump',()=>{
 const keys=Array.from({length:540},(_,i)=>i===110?R|J|H:i>110?R|H:R);
 const live=newRun();
 keys.forEach(k=>step(live,k,A));
 assert.deepEqual(replay(keys,A).at(-1),live);
 assert.ok(LEVEL.length>10&&PADS.length===3);
});
