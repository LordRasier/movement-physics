import test from 'node:test';
import assert from 'node:assert/strict';
import {A,B,replay,step,newRun,LEVEL,BITS,probe} from '../game.mjs';
import { demos, curve, route } from '../experiments.mjs';
const {LEFT:L,RIGHT:R,JUMP:J,HOLD:H}=BITS;
test('Legal replay inputs can finish each course without deaths or automatic jumps',()=>{
 for(const [i,p] of [A,B].entries()){
  const keys=route(i);let held=false;let seen=0;
  for(const k of keys){assert.equal(!!(k&J),!!(k&H)&&!held);held=!!(k&H)}
  const frames=replay(keys,p);
  const last=frames.at(-1);
  assert.equal(last.done,true);assert.equal(last.cp,2);assert.equal(last.falls,0);
  assert.equal(last.jumps,14);
  for(const s of frames)if(s.ground>=0)assert.equal(s.y,LEVEL[s.ground][1]);
 }
});
test('The same short tap, coast, early and late commands expose the differences',()=>{
 const run=(k,p)=>replay(demos[k],p);
 assert.ok(run('brake',A).at(-1).x-run('brake',B).at(-1).x>.6);
 assert.equal(run('late',A).at(-1).jumps,0);
 assert.equal(run('late',B).at(-1).jumps,1);
 assert.ok(Math.max(...run('tap',A).map(s=>s.y))>Math.max(...run('tap',B).map(s=>s.y))+.8);
 assert.equal(run('early',B).at(-1).jumps,2);assert.equal(run('early',A).at(-1).jumps,1)
});
test('Same-world edge case uses a common spawn and identical button log',()=>{
 const a=curve(demos.late),b=curve(demos.late);
 assert.deepEqual(a,b);
 assert.equal(a[0].length,demos.late.length+1);
 assert.deepEqual(a[0][0],a[1][0]);
 assert.ok(a[1].at(-1).falls<a[0].at(-1).falls);
});
test('Single-variable interventions have the predicted sign',()=>{
 const before=probe(A);
 for(const [key,metric] of [['drive','start'],['turn','turn'],['stop','coast'],['cut','tap'],['fall','airtime']]){
  const delta=probe({...A,[key]:B[key]});assert.ok(delta[metric]<before[metric],key);
 }
});
test('One shared recording finishes both modes with no falls and both checkpoints',()=>{
 for (const path of curve(demos.routeB)){
   const s=path.at(-1);
   assert.ok(s.done);assert.equal(s.falls,0);assert.equal(s.jumps,14);assert.equal(s.cp,2);
 }
 const [a,b]=curve(demos.routeA).map(path=>path.at(-1));
 assert.ok(a.done&&!b.done);assert.ok(b.falls>a.falls);
});
test('Controlled edge departure and press are aligned within the two input streams',()=>{
 for(const path of curve(demos.late)){
   const firstAir=path.findIndex(s=>s.ground<0);
   assert.equal(firstAir,145);
   assert.equal(demos.late.findIndex(k=>k&J)+1-firstAir,9);
 }
});
test('Bench separates airborne turnaround from coasting in the first 200 ms',()=>{
 const a=probe(A),b=probe(B);
 assert.ok(Math.abs(a.drift-5.88)<1e-7&&Math.abs(b.drift-4.7)<1e-7);
 assert.ok(Math.abs(a.steer-4.50)<1e-7&&Math.abs(b.steer-.20)<1e-7);
 const forward=probe({...A,air:B.air});assert.equal(forward.drift,a.drift);assert.equal(forward.steer,b.steer);
 const coast=probe({...A,drag:B.drag});assert.equal(coast.drift,b.drift);assert.equal(coast.steer,a.steer);
});
