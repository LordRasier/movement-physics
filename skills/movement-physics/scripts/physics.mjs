// Positions use standing heights (H). The 2D side view is a vertical slice of a 3D controller.
export const DT=1/120;
export const catalog=`Ground Acceleration|Instant speed|0.75 s ramp|Compare the distance covered before the pilot reaches cruising speed.|vx
Ground Friction|Long coast|High friction|Release right at the flag. Watch how far the pilot coasts without input.|vx
Active Braking|Coast|Counterinput|Tap left while moving right. Compare the stopping distance before reversing.|vx
Lateral Drift|High grip|Low grip|Plan view. Follow the offset from the centerline through a change of direction.|offset
Momentum Preservation|Reset on takeoff|Keep horizontal speed|Leave the ground with the same run-up. Measure horizontal drift during the jump.|vx
Parabolic Jump|1.20 H peak|2.70 H peak|Reach two heights in the same time by solving the takeoff speed and gravity together.|y
Variable Jump Height|Full arc|Release early|Release jump during ascent. Only the second controller cuts the remaining upward speed.|y
Charged Jump|Tap|Hold 0.60 s|Build launch strength before leaving the ground. Compare the two release times.|y
Running Jump|Fixed takeoff|Run-up boost|The same approach speed adds vertical lift only in the second lane.|y
Double Jump|Second press ignored|Second impulse|Press again just after the apex. The extra jump restores upward speed once.|y
Wall Jump|Contact only|Kick away|Jump into the wall. Watch the change in vertical speed and direction at contact.|y
Asymmetric Gravity|Same gravity|Faster descent|Both jumps share the ascent. A stronger downward acceleration shortens the return.|vy
Fast Fall|No down action|Down after peak|Press down after the top of the arc to accelerate the remaining descent.|vy
Terminal Velocity|Uncapped|3.2 H/s limit|Drop from the same height. Look for the flat section of the falling speed curve.|vy
Apex Hang|Uniform gravity|Half gravity at peak|Reduce gravity only near the top. Compare time spent near peak height.|y
Gliding|Free fall|Hold glide|Hold glide to trade descent speed for horizontal range. Release to resume falling.|y
Air Control|Weak steering|Strong steering|Hold left during flight. Notice when horizontal speed crosses zero.|vx
Apex Control Boost|Uniform steering|Extra apex steering|Apply the same short turn near the peak. Only steering gain changes.|vx
Slope Acceleration|Constant pace|Gravity on slope|Travel down then uphill. Watch ground speed increase and decrease with the grade.|speed
Ground Snapping|Free at the lip|Follow the slope|Cross the start of a descent. Follow the gap beneath the pilot, then check contact.|gap
Ramp Launch|Follow crest|Keep tangent|Reach the top at matching speed. Preserve the upward component to launch off the crest.|y
Slope Limit|30 degree limit|55 degree limit|Approach a 45 degree incline. Compare stopping at its foot with walking up it.|y
Slope Sliding|Static grip|Slide at rest|Release the controls on a slope. Check whether gravity overcomes the available grip.|vx
Surface-Normal Jump|World up|Surface normal|Apply an equal impulse along two different directions on an inclined surface.|vx
Step Handling|0.18 H limit|0.45 H limit|Walk into a short step without jumping. A taller step tests the upper limit.|y
Coyote Time|No grace|100 ms grace|Press jump 75 ms after walking off. The second lane accepts one late press.|y
Jump Buffering|Discard early press|120 ms buffer|Press jump about 75 ms before landing. Only the second lane queues the command.|y
Head Corner Correction|Head blocked|Nudge clear|Graze the underside of a block. A small sideways correction keeps the ascent clear.|y
Ledge Assistance|Near miss|Catch the lip|Fall just short of the ledge. A bounded upward correction rescues the landing.|y
Corner Clipping|Full foot block|Toe clearance|Brush the platform corner on ascent. Forgive only the rising foot, then land on top.|x
Semi-Solid Assistance|Below surface|Assist through top|Hold jump just shy of clearing a one-way platform. Compare final support height.|y
Ledge Protection|Walk off|Hold crouch|Approach a drop while crouched. Limit motion before the feet lose support.|x
Wall Jump Forgiveness|Contact required|0.15 H margin|Jump away just before reaching a wall. The second lane accepts a narrow gap.|x
Bounce & Restitution|No rebound|Restitution 0.68|Compare successive bounce heights after the same contact speed.|y
Landing Recovery|Immediate run|0.48 s recovery|Hold right on touchdown. Watch how long steering stays locked after impact.|vx
Landing Brake|Normal traction|Grip on reversal|Reverse at touchdown. Compare the distance traveled past the landing point.|vx
Platform Carry|No transport|Ride the deck|Leave the controls neutral on a moving deck. Compare world motion with relative motion.|x
Velocity Inheritance|Release at rest|Inherit platform speed|Jump while the deck is moving. Watch how much horizontal speed survives detachment.|vx
Lift Momentum Storage|Immediate expiry|120 ms memory|Jump 75 ms after the platform stops. Retain the last support speed for a brief window.|vx
Air Friction|No air drag|Neutral drag|Release right in midair without reversing. Compare horizontal coast and landing position.|vx
Precision Platformer|Strict timing|Grace and buffer|Chain a late jump from the edge into an early press on the next landing.|y
Momentum Runner|Constant pace|Build and launch|Carry downhill speed through the climb and let the ramp set the takeoff velocity.|speed
Heavy vs Light|Heavy|Light|Compare two profiles with the same approach. Watch airtime, peak height and impact.|y
Dynamic Playground|Static takeoff|Carry and bounce|Ride the moving deck, jump with its speed, then use the landing pad to bounce.|y`.split('\n').map(row=>row.split('|'));
export const groups=['Ground movement','Jump mechanics','Air and fall','Slopes and ramps','Precision','Landings','Moving platforms','Circuits'];
export function group(id){return id===41?2:[5,11,18,25,33,37,40,45].findIndex(limit=>id<=limit)}
// IDs are permanent, even when a study moves to another skill.
export const studyIds=Array.from({length:45},(_,i)=>i+1).filter(id=>id!==34);
export const byId=new Map(studyIds.map((id,i)=>[id,catalog[i]]));
export const opening=[6,12,21,35];
export const familyOrder=[1,2,3,5,4,6,0,7];
export const playlist=[...opening,...familyOrder.flatMap(g=>
  studyIds.filter(id=>group(id)===g&&!opening.includes(id)))];
export const axes={x:'TRAVEL   /   H',y:'HEIGHT   /   H',vy:'VERTICAL   /   H/S',vx:'HORIZONTAL   /   H/S',offset:'OFFSET   /   H',gap:'GAP   /   H',speed:'SPEED   /   H/S'};
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pos=n=>Math.max(n,0);
const smooth=n=>clamp(n,0,1)**2*(3-2*clamp(n,0,1));
const move=(n,target,step)=>n+clamp(target-n,-step,step);
const ease=(t,a,b)=>smooth((t-a)/(b-a));
const flat=[[0,0,16,0]];
const grade=(x,a,b)=>a+(b-a)*x;
export function sampleFloor(map,x){
  let y=-1,angle=0;
  for(const [a,h,b,z,m] of map) {
    if(x<a||x>b||m==='wall'||m==='roof')continue;
    const top=grade((x-a)/(b-a),h,z);
    if(top>=y){y=top;angle=Math.atan2(z-h,b-a)}
  }
  return {y,angle};
}
export function terrain(id,t){
  if([38,39,40,45].includes(id)){
    const x=id===38?2.7*ease(t,0,2.55):2.1*clamp(t,0,id===40?1:1.45);
    return [[0,0,16,0], [1+x,1,7+x,1,'lift']];
  }
  switch(id){
    case 11: case 33:return [...flat,[8,0,8.6,3.7,'wall']];
    case 19:return [[0,2,3,2],[3,2,7,0],[7,0,11,2],[11,2,16,2]];
    case 20:return [[0,2.6,5,2.6],[5,2.6,9,0],[9,0,16,0]];
    case 21:return [[0,0,3,0],[3,0,7,2.2],[7,2.2,16,2.2]];
    case 22:return [[0,0,5,0],[5,0,7.5,2.5],[7.5,2.5,16,2.5]];
    case 23:return [[0,2.8,3,2.8],[3,2.8,10,0],[10,0,16,0]];
    case 24:return [[0,0,2,0],[2,0,12,2.8],[12,2.8,16,2.8]];
    case 25:return [[0,0,5,0],[5,.36,8,.36],[8,.77,11,.77],[11,1.53,16,1.53]];
    case 26: case 32: case 42:return [[0,1.5,5,1.5],[5,0,16,0]];
    case 28:return [...flat,[6.15,2.33,9.4,2.72,'roof']];
    case 29:return [[0,0,8,0],[8,1.48,16,1.48]];
    case 30:return [[0,0,6,0],[6,1.55,16,1.55]];
    case 31:return [...flat,[6.8,2.25,12.7,2.25,'semi']];
    case 43:return [[0,2.15,2,2.15],[2,2.15,5.8,0],[5.8,0,8.6,1.55],[8.6,1.55,16,1.55]];
    default:return flat
  }
}
// Integrate a ramp in velocity, then coast. Used as a distance function.
function ramp(t,duration){
  t=pos(t);return t<duration?t*t/(2*duration):t-duration/2;
}
function arc(t,h,rise,fall=rise){
  if(t<0||t>rise+fall)return 0;
  return h*(1-((t-rise)/(t<rise?rise:fall))**2);
}
function bounce(t,v,g,e){
  for(let i=0;i<12&&v>.32;i++){
    if(t<=2*v/g)return pos(t*(v-g*t/2));
    t-=2*v/g;v*=e;
  }
  return 0;
}
// These deterministic experiments isolate a rule. They do not solve arbitrary levels.
function lane(id,b,clock){
  const t=pos(clock-.4), u=t-.65, map=terrain(id,t), sq=n=>n*n;
  let x=2+4*clamp(t,0,2.55), y=0, action='', floor, angle, offset=0;
  const cut=clamp(t,0,2.55);
  const jump=(h=2.4,up=.74,down=up)=>arc(u,h,up,down);
  const at=(l,r)=>t>=l&&t<r;
  const drop=(h,g=9)=>pos(h-g*t*t/2);

  const labelJump=()=>at(.57,.81)?'JUMP':'';
  switch(id){
    case 1:
      x=2+4.4*(b?ramp(cut,.75):cut);action=t<2.55?'RIGHT':'';break;
    case 2:case 3:{
      const time=t-1.12;
      const decel=b?(id===2?14:23):3;
      const r=clamp(time,0,5/decel);
      x=2+5*Math.min(t,1.12)+5*r-decel*r*r/2;
      action=time<0?'RIGHT':id===3&&b&&time<.23?'BRAKE':'RELEASE';break}
    case 4:{
      // Lateral response to a lane change in plan view.
      const gain=b?.42:.1;
      const lag=w=>w<=0?0:w-gain*(1-Math.exp(-w/gain));
      offset=3*(lag(t-.35)-lag(t-1.05)-lag(t-1.25)+lag(t-1.95));
      y=1.05+offset;floor=y;action=at(.35,1.05)?'LEFT':at(1.25,1.95)?'RIGHT':'';break}
    case 5:
      x-=b?0:4*clamp(u,0,1.48);y=jump();action=labelJump();break;
    case 6: y=jump(b?2.7:1.2);action=labelJump();break;
    case 7:{
      const r=pos(u-.28);
      y=!b||u<.28?jump():pos(arc(.28,2.4,.74)+1.32*r-4.383*r*r);
      action=at(.65,.93)?'HOLD':at(.93,1.26)?'RELEASE':'';break}
    case 8:{
      const w=t-(b?1.05:.5);
      x=3+3.9*clamp(w,0,2.32);y=arc(w,b?3.24:1.44,b?.9:.6);
      action=t>=.45&&w<0?'CHARGE':w>=0&&w<.25?'RELEASE':'';break}
    case 9: y=jump(b?3.24:1.69,b?.9:.65);action=labelJump();break;
    case 10:y=b&&u>.84?pos(jumpAt(.84)+4.5*(u-.84)-5.1*sq(u-.84)):jump();
      action=at(1.48,1.75)?'JUMP 2':labelJump();break;
    case 11:case 33:{
      const end=id===33?7.39:7.5;
      const w=t-1.3;
      x=2+(end-2)*Math.min(1,t/1.3);
      y=arc(t-.48,1.6,.63);
      if(w>=0&&(id===11?b:b&&8-end-.5<=.15)){
        x-=3*clamp(w,0,1.65);
        y=pos(arc(.82,1.6,.63)+5.45*w-4.95*w*w);
      }
      action=at(.48,.74)?'JUMP':at(1.3,1.68)?'KICK':'';break}
    case 12:y=jump(2.55,.88,b?.47:.88);action=labelJump();break;
    case 13:y=b&&u>.86?pos(arc(.86,2.4,.74)-1.05*(u-.86)-12*sq(u-.86)):jump();
      action=b&&at(1.51,2.23)?'DOWN':labelJump();break;
    case 14:case 16:{
      const h=3.6, cap=id===14?3.2:1.32, g=9;
      const engage=id===14?cap/g:.32;
      let d=h-g*t*t/2;
      if(b&&t>engage){
        const age=t-engage, free=pos(t-1.9);
        d=h-g*sq(engage)/2-cap*age-(id===16?g*sq(free)/2:0);
      }
      y=pos(d);
      if(id===16){x=2+4*Math.min(t, b?2.257:Math.sqrt(2*h/g));action=b&&at(.32,1.9)?'GLIDE':''}
      else action='FALL';break}
    case 15:{
      const q=u-.54;
      const atEntry=arc(.54,2.4,.74),g=4.8/sq(.74);
      y=!b||q<0?jump():q<=.8?atEntry+g*(.2*q-.25*q*q):arc(u-.4,2.4,.74);
      action=labelJump();break}
    case 17:case 18:{
      const start=id===17?1.05:1.21;
      const w=clamp(t-start,0,.36), gain=b?15:4;
      x=2+4*cut-gain*(w*w/2+w*pos(cut-start-.36));y=jump();
      action=at(start,start+.36)?'LEFT':labelJump();break}
    case 19:{
      // Constant tangent speed vs gravity projected along each incline.
      const base=2, v=3.5, length=Math.sqrt(20);
      const a=b?6/Math.sqrt(5):0, top=Math.sqrt(v*v+2*a*length);
      const dur=2*length/(v+top), age=pos(t-1/v);
      x=t<1/v?base+t*v:age<dur?3+4*(v*age+a*age*age/2)/length:
        age<2*dur?7+4*(top*(age-dur)-a*sq(age-dur)/2)/length:
        Math.min(14,11+v*(age-2*dur));
      if(t>3.1&&!b)x=Math.min(x,11.9);
      y=sampleFloor(map,x).y;action='RUN';break}
    case 20:case 21:case 43:{
      const launch=id===20?5:id===21?7:8.6;
      const v=id===43?(b?4.8:3.9):4;
      x=2+Math.min(11.8,v*t);
      let w=t-(launch-2)/v;
      if(id===43&&b){
        const downhill=7.6/9.9, uphill=5.6/10.8;
        const r=clamp(t-downhill,0,uphill);
        w=t-downhill-uphill;
        x=t<downhill?2+3.9*t+1.05*t*t/downhill:Math.min(14,5.8+6*r-.6*r*r/uphill+4.8*pos(w));
      }
      y=sampleFloor(map,x).y;
      if(id===20&&!b&&w>0)y=Math.max(y,2.6-3.6*w*w);
      if(id!==20&&b&&w>0)y+=pos(v*(id===21?.55:1.55/2.8)*w-3.35*w*w);
      action=id===20?'DOWNHILL':'RUN';break}
    case 22:case 25:{
      x=Math.min(x,b?(id===25?10.5:12.2):4.5);
      if(id===25&&b){y=sampleFloor(map,x+.495).y;floor=y;action='RIGHT';break}
      y=sampleFloor(map,x).y;action='RIGHT';break}
    case 23:
      x=t<.66?3.8+t*2:Math.min(11.35,5.12+(b?1.14*sq(t-.66):0));
      y=sampleFloor(map,x).y;action=t<.66?'RIGHT':'RELEASE';break;
    case 24:{
      const w=t-.76,scale=b?1/Math.hypot(1,.28):1;
      const g=9,vt=5.8*scale,dx=b?-.28*vt:0;
      const duration=2*(vt-.28*dx)/g;
      x=7.25+dx*clamp(w,0,duration);
      y=Math.max(sampleFloor(map,x).y,1.47+vt*w-g*w*w/2);action=at(.76,1)?'JUMP':'';break}
    case 26:case 32:case 42:{
      const w=t-.75,late=w-.075;
      x=id===32&&b?Math.min(x,4.5):x;
      y=x<=5?1.5:pos(1.5-6*w*w);
      if(id!==32&&b&&late>=0)y=pos(1.5-6*sq(.075)+6*late-6*late*late);
      if(id===42){
        const touchdown=.825+(6+Math.sqrt(36+24*(1.5-6*sq(.075))))/12;
        if(b&&t>=touchdown)y=arc(t-touchdown,1.5,.5);
        if(!b&&t>=touchdown-.075)y=arc(t-touchdown+.075,1.5,.5);
        if(Math.abs(t-touchdown)<.12)action='JUMP 2'
      }
      if(id===32)action=b?'CROUCH':'RIGHT';
      else if(at(.825,1.04))action='JUMP';
      break}
    case 27:{
      const land=Math.sqrt(6/9);
      y=t<land?drop(3):b?arc(t-land,2.25,.73):0;
      action=at(land-.075,land+.16)?'JUMP':'';break}
    case 28:{
      const contact=.74*(1-Math.sqrt(1-1.33/2.4)), w=u-contact;
      x=5.8-1.2*clamp(w-.12,0,1.75)-(b&&w>=0?.17:0);
      y=b||w<0?jump():pos(1.33-4.38*w*w);action=labelJump();break}
    case 29:{
      const w=t-1.74;
      x=2+5.5*clamp(t/1.74,0,1)+(b?3*clamp(w,0,1.32):0);
      y=arc(t-.45,2.1,.8);
      if(w>=0)y=b?1.48:pos(arc(1.29,2.1,.8)-3.216*w-3.28*w*w);
      if(b&&w>=0)floor=1.48;
      action=at(.45,.69)?'JUMP':'';break}
    case 30:{
      x=Math.min(12.6,2+4*t);
      const w=t-.875;
      y=arc(t-.6,2.28,.75);
      if(!b&&w>=0)x=5.5;
      if(b&&w>.45)y=Math.max(1.55,y);
      action=labelJump();break}
    case 31:{
      x=4+3*cut;y=jump(2.14);
      if(b&&u>=.74)y=2.25;
      action=at(.65,1.65)?'HOLD':'';break}
    case 35:case 36:{
      const g=10,h=3.2,land=.8,w=t-land;
      x=id===36?4+4*clamp(w-(b?.48:0),0,2.25):5+2.2*clamp(t,0,1.92);
      y=drop(h,g);if(w>=0){
        if(id===35&&b)y=bounce(w,8*.68,g,.68);
      }
      action=id===36&&w>0?'RIGHT':'DROP';break}
    case 37:{
      const w=t-1.42;
      y=arc(t-.22,1.8,.6);
      const brake=b?24:6,age=clamp(w,0,4/brake);
      x=w<0?2+4*t:7.68+4*age-brake*age*age/2-3*clamp(w-4/brake,0,1);
      action=w<0?'RIGHT':'LEFT';break}
    case 38:case 39:case 40:case 45:{
      const edge=map[1][0], start=id===40?1.075:.93;
      const w=t-start;
      if(id===38){
        x=4.75+(b?edge-1:0);y=1;
        action='NEUTRAL';break
      }
      const launchX=3.25+2.1*Math.min(start,1);
      x=w<=0?2.25+edge:launchX+(b?2.1:0)*Math.min(id===45?1.68:1.25,w);
      y=w<=0?1:Math.max(1,1+5.75*w-4.6*w*w);
      if(id===45&&w>1.25&&b)y=1+bounce(w-1.25,3.8,9.2,.66);
      action=at(start,start+.24)?'JUMP':id===40&&t>=1&&w<0?'STOP':'';
      break}
    case 41:{
      const w=pos(t-1.14),r=clamp(w,0,.35);
      x=2+4*Math.min(t,1.14)+(b?4*r-2*r*r/.35:4*Math.min(w,.99));y=jump();
      action=t<1.14?'RIGHT':'RELEASE';break}
    case 44:y=jump(b?3:1.3,b?.96:.54,b?.9:.4);action=labelJump();break;
  }
  const ground=sampleFloor(map,x);
  if(id===31&&y<2.25)floor=0;
  floor??=ground.y;
  const on=Math.abs(y-floor)<.00005;
  angle=on?ground.angle:0;
  return {x,y,floor,angle,offset,on,action:clock<.35?'READY':action,gap:pos(y-floor)}
}
function jumpAt(w){return arc(w,2.4,.74)}
export function study(id,fps=30){
  if(id===34)throw Error("Impact Absorption moved to speed-in-motion 01B");
  if(!byId.has(id)||![24,30,60,120].includes(fps))throw Error('Invalid study or sampling rate');
  return [false,true].map(b=>Array.from({length:fps*4},(_,i)=>{
    const t=i/fps,f=lane(id,b,t),g=lane(id,b,t+DT);
    const vx=(g.x-f.x)/DT,vy=(g.y-f.y)/DT;
    return {...f,vx,vy,speed:Math.hypot(vx,vy)}
  }));
}

// Playable sandbox. Each preset sets an independent target height and time to apex.
// The player origin is the center of the supporting foot, not the center of the shell.
const profile=(speed,accel,friction,height,rise,gravity,air,drag,coyote,buffer,rebound=0)=>
 ({speed,accel,friction,height,rise,gravity,air,drag,coyote,buffer,rebound});
export const presets={
 Precise:profile(6,42,56,2.4,.43,38,34,19,.1,.12),
 Momentum:profile(9,12,7,2.4,.55,23,9,1,.08,.1),
 Heavy:profile(4.5,14,25,1.6,.45,46,8,4,.06,.09),
 Floaty:profile(5,22,17,3.2,.8,10,15,6,.12,.15),
 Agile:profile(7,64,72,2,.35,44,52,22,.11,.11),
 Bouncy:profile(6,25,22,2.6,.53,28,18,6,.1,.12,.57)
};
export const maps={
 Flat:[[-2,0,26,0]],
 Pass:[[-2,0,5,0],[5,0,10,2],[10,2,13,2],[13,2,18,0],[18,0,26,0]],
 Gaps:[[-2,0,6,0],[7.5,.55,12,.55],[14,1.2,19,1.2],[20.5,0,26,0]],
 Park:[[-2,0,4,0],[4,0,8,1.5],[8,1.5,10,1.5],[12,.6,15,.6],[15,.6,18,0],[18,0,26,0]]
};
export function createPlayer(){
 return {x:2,y:0,vx:0,vy:0,on:true,angle:0,queued:0,grace:0,jumped:false,
   impact:0,cut:false,time:0,jumps:0};
}
export function tick(s,input,p,course='Flat'){
 const map=maps[course],dt=DT;
 const axis=clamp(input.axis||0,-1,1);
 s.jumped=false;s.impact=0;s.time+=dt;
 s.queued=input.press?p.buffer:pos(s.queued-dt);
 if(s.on)s.grace=p.coyote;
 else s.grace=Math.min(p.coyote,pos(s.grace-dt));
 const launch=()=>{
   s.vy=2*p.height/p.rise;s.jumped=true;s.cut=false;s.on=false;
   s.queued=s.grace=0;s.jumps++;
 };
 if((s.on||s.grace>0)&&(input.press||s.queued>0))launch();
 const rate=axis?(s.on?p.accel:p.air):(s.on?p.friction:p.drag);
 s.vx=move(s.vx,p.speed*axis,rate*dt);
 s.x=clamp(s.x+s.vx*dt,.52,23.48);
 if(s.x===.52||s.x===23.48)s.vx=0;
 const floor=sampleFloor(map,s.x);
 const support=floor.y>=0;
 if(s.on&&support&&Math.abs(floor.y-s.y)<.12){
   s.y=floor.y;s.vy=0;s.angle=floor.angle;
 }else{
   s.on=false;s.angle=0;
   if(!s.jumped&&!input.hold&&!s.cut&&s.vy>0){s.vy*=.4;s.cut=true}
   const up=2*p.height/(p.rise*p.rise);
   const rising=s.vy>0?Math.min(dt,s.vy/up):0;
   s.y+=s.vy*rising-.5*up*rising*rising;
   s.vy=pos(s.vy-up*rising)+(s.vy<0?s.vy:0);
   const fall=dt-rising,g=p.gravity*(input.down?2:1);
   const before=s.y;
   s.y+=s.vy*fall-g*fall*fall/2;
   s.vy=Math.max(-23,s.vy-g*fall);
   if(s.vy<=0&&support&&s.y<=floor.y&&before>=floor.y-.05){
     s.impact=-s.vy;s.y=floor.y;s.vy=0;s.on=true;s.angle=floor.angle;
     if(s.queued>0)launch();
     else if(p.rebound*s.impact>1.8){s.on=false;s.vy=p.rebound*s.impact;s.cut=true;s.grace=0}
   }
 }
 if(s.y< -2.4)Object.assign(s,createPlayer());
 return s;
}
