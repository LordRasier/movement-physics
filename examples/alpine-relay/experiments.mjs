import { A,B,BITS,replay } from './game.mjs';
const {RIGHT:R,JUMP:J,HOLD:H}=BITS;
function tape(ticks,move,jumps){
 return Array.from({length:ticks},(_,i)=>{
   let key=move(i)?R:0;
   for(const [start,duration] of jumps){
     if(i===start)key|=J;
     if(i>=start&&i<start+duration)key|=H;
   }
   return key;
 });
}
// Timing-only solutions. These never set position or bypass collisions.
export function route(i){
 const stamps=i===0?[111,264,416,590,747,901,1053,1191,1375,1523,1691,1851,2007,2171]:
   [90,265,405,569,724,874,1030,1190,1346,1500,1674,1830,1986,2153];
 return tape(2420,()=>true,stamps.map(t=>[t,80]));
}
export const demos={
 brake:tape(220,i=>i<82,[]),
 tap:tape(185,()=>false,[[0,10]]),
 late:tape(290,i=>i<71||(i>=97&&i<234),[[153,65]]),
 early:tape(240,()=>false,[[0,70],[79,70]]),
 routeA:route(0),routeB:route(1)
};
export function curve(keys){return [replay(keys,A),replay(keys,B)]}
