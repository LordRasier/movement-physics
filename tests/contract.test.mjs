import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {byId,studyIds,group,presets,tick,createPlayer,DT,study} from '../skills/movement-physics/scripts/physics.mjs';
const base=new URL('../skills/movement-physics/',import.meta.url);
const read=p=>readFileSync(new URL(p,base),'utf8');
test('A loadable skill leads to a full recipe for every study',()=>{
 const skill=read('SKILL.md');
 assert.ok(skill.startsWith('---\nname: movement-physics\n'));
 assert.ok(read('agents/openai.yaml').includes('$movement-physics'));
 const links=[...skill.matchAll(/\((references\/[\w.-]+\.md)\)/g)].map(m=>m[1]);
 assert.ok(links.length>=10);
 links.forEach(p=>assert.ok(existsSync(new URL(p,base))));
 const docs=['ground','jump','air','slopes','precision','impact','platforms','circuits'].map(k=>'references/'+k+'.md');
 assert.match(read('references/ground.md'),/speed-in-motion/);
 assert.doesNotMatch(read('references/impact.md'),/^## 34 /m);
 assert.match(skill,/01B/);
 for(const i of studyIds){
   const path=docs[group(i)];
   assert.ok(links.includes(path));
   const h='## '+String(i).padStart(2,'0')+' '+byId.get(i)[0];
   const sections=read(path).split(h+'\n');
   assert.equal(sections.length,2,h);
   const body=sections[1].split('\n## ')[0];
   assert.ok(body.includes('**Verify**')&&body.includes('**Risk**')&&body.includes('**Apply**'),h);
 }
});
test('Profiles and formulas are in sync',()=>{
 const guide=read('references/design.md');
 for(const [name,p] of Object.entries(presets)){
   assert.ok(guide.includes('| '+name+' | '+Object.values(p).join(' | ')+' |'));
 }
});
test('Fixed-step replays agree across 30, 60 and 120 Hz render clocks',()=>{
 const simulate=fps=>{
   const s=createPlayer();
   for(let frame=0;frame<3*fps;frame++){
    for(let j=0;j<120/fps;j++){
     const i=frame*(120/fps)+j;
     tick(s,{axis:i<180?1:-1,hold:true,press:i===88},presets.Precise,'Pass')
    }
   }
   return s;
 };
 assert.deepEqual(simulate(30),simulate(120));assert.deepEqual(simulate(60),simulate(120))
});
test('An early tap expires before impact, a fresh press launches once',()=>{
 const s={...createPlayer(),y:3,on:false},p=presets.Precise;
 for(let i=0;i<180;i++)tick(s,{press:i===0,hold:true},p);
 assert.equal(s.jumps,0);assert.ok(s.on);
 tick(s,{press:true,hold:true},p);tick(s,{press:true,hold:true},p);
 assert.equal(s.jumps,1)
});
test('Pass keeps contact and a missed gap resets the run',()=>{
 const s=createPlayer(),p=presets.Precise;
 for(let i=0;i<400;i++){tick(s,{axis:1},p,'Pass');assert.ok(s.on)}
 assert.equal(s.y,0);assert.ok(s.x>18);
 const miss=createPlayer();
 let reset=false;
 for(let i=0;i<280;i++){tick(miss,{axis:miss.x<6.12?1:0},{...p,drag:45},'Gaps');if(miss.time===0){reset=true;break}}
 assert.ok(reset);
});
test('Study flight and support events stay tied to the target mechanisms',()=>{
 const max=(a,k)=>Math.max(...a.map(f=>f[k]));
 for(const id of [6,12,14,25,28,29,30,31,35,38,41,43]){
  const [a,b]=study(id,120);
  if(id===6){assert.ok(Math.abs(max(b,'y')-2.7)<.001);assert.ok(Math.abs(max(a,'y')-1.2)<.001)}
  if(id===25)assert.ok(a.at(-1).x===4.5&&b.at(-1).x===10.5);
  if(id===28)assert.ok(max(b,'y')>max(a,'y')+.9);
  if([29,30,31].includes(id))assert.ok(a.at(-1).y===0&&b.at(-1).y>1.4);
  if(id===35)assert.ok(Math.abs(max(b.slice(146),'y')-3.2*.68**2)<.002);
  if(id===38)assert.ok(Math.abs(b.at(-1).x-a.at(-1).x-2.7)<.001);
  if(id===41)assert.deepEqual(a.map(f=>f.y),b.map(f=>f.y));
  if(id===43)assert.ok(max(b,'speed')>max(a,'speed')+1)
 }
});
