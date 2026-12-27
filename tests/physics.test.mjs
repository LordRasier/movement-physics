import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, studyIds, byId, playlist, study, presets, createPlayer, tick, DT } from '../skills/movement-physics/scripts/physics.mjs';
test('44 original paired studies, 6 profiles, stable technique IDs',()=>{
  assert.equal(catalog.length,44);
  assert.equal(Object.keys(presets).length,6);
  assert.equal(byId.get(41)[0],'Air Friction');
  assert.equal(new Set(catalog.map(c=>c[0])).size,44);
});
test('Presentation order preserves the original technique identifiers',()=>{
 const ids=Array.from({length:45},(_,k)=>k+1).filter(n=>n!==34);
 assert.deepEqual(studyIds,ids);
 assert.deepEqual(playlist.slice(0,4),[6,12,21,35]);
 assert.deepEqual([...playlist].sort((a,b)=>a-b),ids);
 assert.deepEqual(playlist.slice(-4),[42,43,44,45]);
 assert.equal(byId.get(35)[0],'Bounce & Restitution');
 assert.equal(byId.get(45)[0],'Dynamic Playground');
 assert.throws(()=>study(34),/speed-in-motion/);
 assert.ok(!catalog.some(row=>row[0]==='Impact Absorption'));
});
const peak=(run,key)=>Math.max(...run.map(f=>f[key]));
const diff=(run,key)=>peak(run,key)-Math.min(...run.map(f=>f[key]));
const count=(run,key)=>run.filter(f=>f[key]).length;
for(const id of studyIds) test('Trace '+id,()=>{
  const [a,b]=study(id,30);
  assert.equal(a.length,120);assert.equal(b.length,120);
  assert.deepEqual(b,study(id,30)[1]);
  for(const run of [a,b]) {
    for(const f of run){
      assert.ok([f.x,f.y,f.vx,f.vy,f.angle,f.floor].every(Number.isFinite));
      assert.ok(f.x>=.6&&f.x<=15.4&&f.y>=-.04&&f.y<=3.95,JSON.stringify(f));
      if(f.on) assert.ok(Math.abs(f.y-f.floor)<.001,JSON.stringify(f));
    }
    assert.ok(diff(run,'x')>.2||diff(run,'y')>.16||id===38,'static run');
  }
  const b60=study(id,60)[1];
  b.forEach((f,i)=>assert.deepEqual(f,b60[i*2]));
  const separation=peak(a.map((f,i)=>({d:Math.hypot(f.x-b[i].x,f.y-b[i].y)})),'d');
  assert.ok(separation>.13,'Unclear separation '+separation);
  if(id===7) assert.ok(peak(b,'y')<peak(a,'y')-.4);
  if(id===12) {assert.ok(Math.abs(peak(a,'y')-peak(b,'y'))<.01);assert.ok(count(a,'on')<count(b,'on'))}
  if(id===14) assert.ok(Math.min(...b.map(f=>f.vy))>=-3.21);
  if(id===18) assert.ok(diff(b,'x')>0 && Math.abs(peak(a,'y')-peak(b,'y'))<.001);
  if(id===20)assert.ok(count(b,'on')>count(a,'on'));
  if(id===21)assert.ok(peak(b,'y')>peak(a,'y')+.15);
  if(id===33) {assert.ok(a[51].vy<0&&b[51].vy>5&&b[51].vx<0)}
  if(id===26||id===27) assert.ok(peak(b,'vy')>peak(a,'vy')+1);
  if(id===38||id===39||id===40) assert.ok(b.at(-1).x>a.at(-1).x+.5);
  if(id===41) {
    assert.equal(peak(a,'y'),peak(b,'y'));
    assert.ok(a.at(-1).x>b.at(-1).x+.8)
  }
});
test('Lab: actual jump height, single consumption, and release',()=>{
 for (const p of Object.values(presets)){
  let heights=[];
  for(const held of [true,false]){
   const state=createPlayer();
   let high=0,starts=0;
   for(let i=0;i<360;i++){
     tick(state,{axis:0,press:i===2,hold:held||i<9},p,'Flat');
     if(state.jumped)starts++;
     high=Math.max(high,state.y);
   }
   assert.equal(starts,1);assert.ok(state.on);
   heights.push(high);
  }
  assert.ok(Math.abs(heights[0]-p.height)<.02);assert.ok(heights[0]>heights[1]+.2);
 }
});
test('Lab: coyote, buffer and neutral drag are independent',()=>{
 const p=presets.Precise;assert.equal(DT,1/120);
 for(const enabled of [false,true]){
   const s={...createPlayer(),y:.45,on:false,grace:.07};
   tick(s,{axis:0,press:true,hold:true},{...p,coyote:enabled?.1:0},'Flat');
   assert.equal(s.jumped,enabled);
   const t={...createPlayer(),y:.13,on:false,vy:-3,grace:0};
   let n=0;
   for(let i=0;i<16;i++){tick(t,{axis:0,press:i===0,hold:true},{...p,buffer:enabled?.12:0},'Flat');if(t.jumped)n++}
   assert.equal(n,Number(enabled));
   const u={...createPlayer(),y:1,on:false,vx:4};
   tick(u,{axis:0},{...p,drag:enabled?26:0},'Flat');
   assert.equal(u.vx<4,enabled);
 }
});
