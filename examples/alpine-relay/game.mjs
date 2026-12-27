// One unit (H) is the height of the unscaled cube. Feet are at (x,y), +Y up.
export const HZ=120, DT=1/HZ, HALF=.42, END=119.5, LIMIT=123;
export const BITS={LEFT:1,RIGHT:2,HOLD:4,JUMP:8,DROP:16};
export const A=Object.freeze({speed:6,height:2.4,rise:.6,fall:.6,drive:12,stop:8,turn:12,air:7.5,drag:.6,cut:1,grace:0,queue:0});
// 01 drive, 02 friction, 03 reversal, 06 rise, 07 release, 12 fall,
// 17 air steering, 41 neutral drag, 26/27 grace and buffer in ticks.
export const B=Object.freeze({...A,rise:50/HZ,fall:39/HZ,drive:40,stop:48,turn:54,air:29,drag:6.5,cut:.45,grace:12,queue:14});
// Each floor is [left, elevation, right, one-way]. Collision and art use the same map.
export const LEVEL=[
 [0,0,7],[9.35,.7,15.65],[18.15,1.48,22.8],[25.4,0,38.45],
 [40.45,.6,46.2],[48.4,1.52,53.95],[56.25,1,61.7],[64.35,.24,69.5],[72,0,85.8],
 [88.55,.72,93.8],[96.25,1.75,101.5],[104.3,1.12,109.7],[112.8,1.72,LIMIT],
 [12.5,2.65,14.5,1],[31,1.8,33.6,1],[58.7,2.96,60.9,1],[76.9,2,79.25,1],[91.9,2.55,94,1]
];
export const PADS=[{x:2,y:0,tile:0,name:'Ridgeway'},{x:27.6,y:0,tile:3,name:'Pine Pass'},{x:74.15,y:0,tile:8,name:'Summit'}];
export const SPIKES=[[31.35,32.65],[77.35,78.92]];
export const GEMS=[[8.1,2.06],[13.5,3.45],[21.2,2.38],[32.2,2.65],[51,2.44],[59.85,3.7],[78.15,2.9],[93,3.34],[106.85,2.03]];
export const countGems=s=>s.gems.toString(2).split('1').length-1;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const toward=(v,t,d)=>v+clamp(t-v,-d,d);
const {LEFT,RIGHT,HOLD,JUMP,DROP}=BITS;
const EPS=1e-8;
function spawn(s){
 const pad=PADS[s.cp];
 Object.assign(s,{x:pad.x,y:pad.y,ground:pad.tile,vx:0,vy:0,grace:0,buffer:0,cut:false,lastJump:-999,lastHit:-999,freeze:0});
}
export function newRun(){
 const s={cp:0,ticks:0,jumps:0,falls:0,done:false,gems:0,freeze:0,lastGem:-999,lastPad:-999,
   fault:'',assist:'',late:0,early:0};
 spawn(s);return s;
}
// Integrate a speed limit with separate neutral and opposing inputs.
function drive(s,axis,p){
 const v=s.vx,run=s.ground>=0,opposite=axis*v<0;
 const rate=axis?(run?(opposite?p.turn:p.drive):p.air):(run?p.stop:p.drag);
 const target=axis*p.speed;
 const boundary=opposite&&run?0:target;
 const part=rate?Math.min(DT,Math.abs(v-boundary)/rate):DT;
 let speed=toward(v,boundary,rate*part);
 const first=(v+speed)*part*.5;
 let remaining=DT-part;
 if(opposite&&run&&remaining>0){
    const end=toward(speed,target,p.drive*remaining);
    s.vx=end;return first+(speed+end)*remaining*.5;
 }
 s.vx=speed;return first+speed*remaining;
}
function launch(s,p,reason){
 s.vy=2*p.height/p.rise;s.ground=-1;s.grace=s.buffer=0;s.cut=false;
 s.lastJump=s.ticks;s.assist=reason;s.jumps++;
 if(reason==='late')s.late++;
 if(reason==='early')s.early++;
}
function riseAndFall(s,p,held){
 if(!held&&!s.cut&&s.vy>0){s.vy*=p.cut;s.cut=true}
 const up=2*p.height/p.rise**2,down=2*p.height/p.fall**2;
 const t=s.vy>0?Math.min(s.vy/up,DT):0;
 s.y+=s.vy*t-up*t*t*.5;
 s.vy-=up*t;
 if(Math.abs(s.vy)<EPS)s.vy=0;
 const f=DT-t;
 s.y+=s.vy*f-down*f*f*.5;
 s.vy=Math.max(-25,s.vy-down*f);
}
export function engine(s,key,p,tiles=LEVEL){
 const axis=Number(!!(key&RIGHT))-Number(!!(key&LEFT));
 const press=!!(key&JUMP);
 const was=s.ground;
 const drop=was>=0&&tiles[was][3]&&press&&(key&DROP);
 if(drop){s.ground=-1;s.grace=s.buffer=0;s.y-=.03}
 else if(press){
   if(was>=0||s.grace>0)launch(s,p,was>=0?'normal':'late');
   else s.buffer=p.queue;
 }
 const oldX=s.x, oldY=s.y;
 const dx=drive(s,axis,p);
 let x=clamp(oldX+dx,HALF,LIMIT-HALF);
 for(const [left,top,right,thin] of tiles){
   if(thin||s.y>=top-EPS)continue;
   if(oldX+HALF<=left+EPS&&x+HALF>left)x=left-HALF;
   if(oldX-HALF>=right-EPS&&x-HALF<right)x=right+HALF;
 }
 if(Math.abs(x-oldX-dx)>EPS)s.vx=0;
 s.x=x;
 const overlaps=t=>x+HALF>t[0]+EPS&&x-HALF<t[2]-EPS;
 let leftEdge=false;
 if(s.ground>=0&&!overlaps(tiles[s.ground])){
   s.ground=-1;s.grace=p.grace;leftEdge=true;
 }
 if(s.ground<0){
   riseAndFall(s,p,!!(key&HOLD));
   if(s.vy<=0){
     let highest=-Infinity,floor=-1;
     for(let i=0;i<tiles.length;i++){
       const t=tiles[i];
       if(overlaps(t)&&t[1]>highest&&oldY>=t[1]-EPS&&s.y<=t[1]+EPS){
         highest=t[1];floor=i;
       }
     }
     if(floor>=0){
       s.y=highest;s.vy=0;s.ground=floor;s.lastHit=s.ticks;s.grace=0;
       if(s.buffer>0)launch(s,p,'early')
     }
   }
 }
 if(!leftEdge&&s.grace>0)s.grace--;
 if(!press&&s.buffer>0)s.buffer--;
 return s;
}
export function step(s,key,p){
 if(s.done||(!s.ticks&&!(key&(LEFT|RIGHT|JUMP))))return s;
 s.ticks++;
 if(s.freeze){
   if(--s.freeze===0)spawn(s);
   return s;
 }
 engine(s,key,p);
 const spike=s.y<.39&&s.y>-.2&&SPIKES.some(([a,b])=>s.x+.31>a&&s.x-.31<b);
 if(spike||s.y< -2.4){
   s.falls++;s.freeze=37;s.fault=spike?'Spikes':'Missed ledge';
   return s;
 }
 for(let i=0;i<GEMS.length;i++){
   if(s.gems&(1<<i))continue;
   const [x,y]=GEMS[i];
   if(Math.abs(s.x-x)<.66&&s.y<y+.27&&s.y+1>y-.27){
      s.gems|=1<<i;s.lastGem=s.ticks;
   }
 }
 const pad=PADS[s.cp+1];
 if(pad&&s.x>=pad.x&&s.ground===pad.tile){s.cp++;s.lastPad=s.ticks}
 if(s.x>=END&&s.ground===12)s.done=true;
 return s;
}
export function replay(keys,p){
 const state=newRun(),frames=[{...state}];
 for(const k of keys){step(state,k,p);frames.push({...state})}
 return frames;
}
const room=[[0,0,LIMIT]];
function bench(p,n,keys,tiles=room,initial={}){
 const s={...newRun(),...initial},out=[{...s}];
 for(let i=0;i<n;i++){s.ticks++;engine(s,keys(i),p,tiles);out.push({...s})}
 return out;
}
export function probe(p){
 const forward=bench(p,120,()=>RIGHT);
 const stop=bench(p,150,()=>0,room,{vx:p.speed});
 const turn=bench(p,120,()=>LEFT,room,{vx:p.speed});
 const jump=bench(p,200,i=>i===0?JUMP|HOLD:HOLD);
 const tap=bench(p,200,i=>i===0?JUMP|HOLD:i<10?HOLD:0);
 const highest=a=>Math.max(...a.map(s=>s.y));
 const late=bench(p,15,i=>RIGHT|HOLD|(i===9?JUMP:0),[[0,0,3]],{x:3+HALF-.02,vx:p.speed});
 const land=jump.findIndex((f,i)=>i>0&&f.ground>=0);
 const early=bench(p,land+6,i=>(i===0||i===land-9?JUMP|HOLD:i===land-10?0:HOLD));
 const airSpeed=key=>bench(p,24,()=>key,room,{y:3,ground:-1,vx:p.speed}).at(-1).vx;
 return {steer:airSpeed(LEFT),drift:airSpeed(0),top:forward.at(-1).vx,start:forward.findIndex(s=>s.vx>=p.speed-EPS)/HZ,
   coast:stop.at(-1).x-stop[0].x,turn:turn.findIndex(s=>s.vx<=EPS)/HZ,
   peak:highest(jump),tap:highest(tap),airtime:land/HZ,late:late.at(-1).jumps===1,early:early.at(-1).jumps===2};
}
