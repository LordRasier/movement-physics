// All artwork is generated locally. The same side elevation and camera are used in both modes.
let ctx;
function fill(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function poly(c,points){ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function dot(c,x,y,r,s=r){ctx.beginPath();ctx.ellipse(x,y,r,s,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function box(c,x,y,w,h,r=6){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
const lime='#d2fa32',ink='#10212c',cream='#fffdea';
function cube(x,y,scale,state,time){
 const on=state.ground>=0,landed=(state.ticks-state.lastHit)/HZ;
 const flash=Math.max(0,1-landed/.14);
 ctx.save();ctx.translate(x,y);
 const squish=1-.16*flash+(on ? .013*Math.sin(time*3.7) : .085*Math.min(1,Math.abs(state.vy)/7));
 ctx.scale(scale/Math.sqrt(squish),scale*squish);
 box('#0a1b25',-50,-100,100,100,11);box('#395563',-48,-98,96,94,10);
 box('#182e3b',-47,-86,94,82,9);box('#0a202c',-40,-73,80,46,8);
 poly('#142c38',[[-37,-67],[-30,-71],[4,-70],[-11,-31],[-37,-31]]);
 for(const p of [-18,-2,14]){
   poly(lime,[[p-7,-88],[p+1,-88],[p+10,-96],[p+2,-96]]);
   poly('#647f8c',[[p*.47-5,-11],[p*.47,-11],[p*.47+5,-19],[p*.47,-19]])
 }
 const lost=state.y<-.075&&state.vy<0;
 const joy=on ? .17 : 1,blink=time%3.7>3.55;
 for(const p of [-17,17]){
   const dx=p+(Math.abs(state.vx)>.1?Math.sign(state.vx)*3:0);
   const shut=blink||flash>.63||(p>0&&state.ticks-state.lastGem<21);
   if(lost){
     box(lime,dx-6,-56,12,15,5);
     line(lime,3.5,[[dx-9,-64+Math.sign(p)*3],[dx+9,-64-Math.sign(p)*3]]);
     continue;
   }
   box(lime,dx-7,shut?-49:-55,14,shut?3:14,3);
   ctx.beginPath();ctx.moveTo(dx-10,-60-joy*3);ctx.quadraticCurveTo(dx,-67-3*joy,dx+10,-60-joy*3);
   ctx.lineWidth=3.3;ctx.strokeStyle=lime;ctx.stroke()
 }
 if(lost)dot(lime,0,-36,5,5.5);
 else {
   ctx.beginPath();ctx.moveTo(-7,-37);ctx.quadraticCurveTo(0,-35+joy*6,7,-37);
   ctx.lineWidth=2.6;ctx.strokeStyle=lime;ctx.stroke();
 }
 ctx.restore()
}

const noise=n=>{const a=Math.sin(n*63.72+103.19)*1832.24;return a-Math.floor(a)};
function line(c,w,pts){
 ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);
 ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
}
function shine(x,y,r,c){
 poly(c,[[x-r,y],[x-r*.2,y-.2*r],[x,y-r*1.4],[x+.2*r,y-r*.2],[x+r,y],[x+.2*r,y+.2*r],[x,y+r*1.4],[x-.2*r,y+.2*r]]);
}
function pine(x,y,size,c){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 fill(c,-.033,-.36,.066,.36);
 poly(c,[[0,-1],[-.16,-.58],[-.085,-.6],[-.216,-.36],[-.116,-.38],[-.27,-.12],[0,-.18],[.27,-.12],[.123,-.38],[.216,-.36],[.09,-.6],[.16,-.58]]);
 ctx.restore();
}
function peak(x,y,w,h,c,d,snow,shade){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);
 poly(c,[[-1,1],[-.65,.61],[-.53,.55],[-.29,.21],[-.19,.18],[0,0],[.23,.17],[.35,.34],[.45,.38],[.68,.71],[1,1]]);
 poly(d,[[0,0],[.23,.17],[.35,.34],[.45,.38],[.68,.71],[1,1],[.31,1],[.092,.42],[.16,.43]]);
 poly(d,[[-.54,.57],[-.3,.24],[-.34,.42],[-.48,.63],[-.43,.54]]);
 poly(snow,[[-.5,.51],[-.29,.21],[-.19,.18],[0,0],[.23,.17],[.35,.34],[.45,.38],[.54,.51],[.26,.31],[.26,.405],[.065,.217],[-.028,.272],[-.122,.205],[-.238,.35],[-.228,.284]]);
 poly(shade,[[0,0],[.23,.17],[.35,.34],[.45,.38],[.54,.51],[.26,.31],[.26,.405],[.065,.217],[.106,.22]]);
 ctx.restore();
}
function vista(w,h,base,cam,t){
 const sky=ctx.createLinearGradient(0,0,0,base);
 sky.addColorStop(0,'#62c4db');sky.addColorStop(.62,'#c5e6dd');sky.addColorStop(1,'#ffedbd');
 fill(sky,0,0,w,h);
 const sun=w*.754,sy=base*.311;
 dot('#fff7c933',sun,sy,1.27);dot('#fff9d651',sun,sy,.96);dot('#fffde5',sun,sy,.81);
 for(let i=0;i<11;i++){
   const x=((i*7.34+3+35-cam*.06+t*.052)%35)-2,y=base*(.16+.27*noise(i)),r=.7+noise(32-i)*2.1;
   poly('#fffdebaf',[[x,y],[x+r*.15,y-.05],[x+r*.93,y-.074],[x+r,y-.014]]);
   poly('#fffdeb9c',[[x+.27*r,y-.1],[x+r*.4,y-.171],[x+r*.82,y-.148],[x+r*.64,y-.116]]);
 }
 const v=base/7.86;
 for(let i=-1;i<8;i++){
   const x=1+i*5.15-cam*.083;
   if(x>-5&&x<w+6)peak(x,(3.48+noise(i)*.82)*v,5.6,3.7*v,'#91c6ce','#81b9c6','#f4f7e6','#cbe5dd');
 }
 for(let i=-1;i<9;i++){
   const x=5.72+i*8.8-cam*.164;
   if(x<-8||x>w+8)continue;
   const y=(i%2===0?2.22:3.56)*v;
   peak(x,y,8.3,(base-y)*.973,'#62a3b9','#4a879f','#fffdee','#c6e3e3');
 }
 // A quiet cable lift above the valley.
 const wire=x=>base*(.168+x/w*.205+.047*Math.sin(x/w*Math.PI));
 const pts=Array.from({length:32},(_,i)=>[w*i/31,wire(w*i/31)]);
 line('#3b788977',.019,pts);
 for(let i=0;i<2;i++){
   const x=((w+3)*(i*.5+.19)+t*.206+50*(w+3)-cam*.3)%(w+3)-1.5;
   const y=wire(x),c='#377287';
   line(c,.041,[[x-.13,y-.02],[x+.12,y+.025]]);
   line(c,.033,[[x,y],[x-.08,y+.22],[x,y+.35]]);
   box(c,x-.265,y+.32,.53,.4,.087);
   box('#b3dcd8',x-.208,y+.381,.416,.162,.032);
   fill(c,x-.02,y+.36,.04,.21);fill('#dba259',x-.217,y+.587,.435,.042);
 }
 for(let i=0;i<3;i++){
   const x=w*.531+.46*i+Math.cos(t*.42)*.12,y=2.13*v+Math.sin(i*4.8)*.19;
   const end=y-.055-.046*Math.cos(6*t+i);
   line('#326375',.028,[[x-.127,end],[x,y],[x+.127,end]]);
 }
 const layers=[['#407d89',.22,2.04,.7],['#2a6673',.32,1.34,1.15],['#1b4d59',.47,.39,1.83]];
 layers.forEach(([color,rate,high,max],j)=>{
   const offset=cam*rate,step=.25+j*.116;
   const hill=x=>base-high*v+Math.sin((x+2.15*j)*.76)*.445+Math.sin(x*1.23)*.185;
   const ridge=[[-1,h]];
   for(let i=-1;i<w+1.4;i+=.48)ridge.push([i,hill(i+offset)]);
   ridge.push([w+1.5,h]);poly(color,ridge);
   for(let i=Math.floor(offset/step)-2;i<(offset+w)/step+2;i++){
     const x=i*step+noise(i)*.18;
     const size=.21+noise(i+j*51)**2*max;
     pine(x-offset,hill(x)+.14,size,color);
   }
 });
 for(let i=0;i<24;i++){
   const x=((i*4.11-cam*.64+t*.22+120)%(w+2))-1;
   dot('#ffffdbb3',x,base-4.25*noise(i)+.22*Math.sin(t+i),.011+noise(i)*.012);
 }
}
function ledge(a,b,y,bottom,thin,k){
 const span=b-a;
 if(thin){
   box('#112c38',a,y,span,.25,.067);box('#ffaa38',a,y,span,.134,.046);
   fill('#ffefac',a+.03,y,span-.06,.035);
   for(let x=a+.1;x<b-.14;x+=.235)poly('#b9702f',[[x,y+.186],[x+.053,y+.12],[x+.133,y+.12],[x+.08,y+.186]]);
   return;
 }
 fill('#0d2430',a,y,span,bottom-y);
 ctx.save();ctx.beginPath();ctx.rect(a,y,span,bottom-y);ctx.clip();
 for(let i=0;i<span;i+=1.48){
   const x=a+i,low=y+.54+noise(i+k)*1.43;
   poly('#173440',[[x-.3,y],[x+1.65,y],[x+1.2,low-.5],[x+.43,low+.18],[x+.27,low-.36]]);
   poly('#132d3b',[[x-.3,y],[x+.74,y+.13],[x+.43,low+.18],[x+.215,low-.41]]);
 }
 fill('#244956',a,y,span,.29);fill('#123341',a,y+.3,span,.043);
 fill('#6dc4bc',a,y+.096,span,.066);fill(cream,a,y,span,.096);
 for(const x of [a+.05,b-.108])fill('#6ab9b4',x,y+.27,.052,.21);
 ctx.restore();
}
function flagAt(x,y,checked,t){
 const c=checked?lime:cream;
 fill(ink,x-.044,y-1.87,.088,1.87);fill('#95b6b5',x-.023,y-1.87,.023,1.87);
 dot(c,x,y-1.87,.068);
 const n=.067*Math.sin(4.6*t+x);
 poly(ink,[[x,y-1.78],[x+.84,y-1.76+n],[x+.68,y-1.48+n],[x+.84,y-1.23+n],[x,y-1.26]]);
 for(let i=0;i<3;i++){
   const a=x+.088+i*.15;
   poly(c,[[a,y-1.376+n*.5],[a+.126,y-1.674+n*.5],[a+.219,y-1.674+n*.5],[a+.094,y-1.376+n*.5]]);
 }
 box('#223946',x-.167,y-.155,.334,.155,.032);fill(c,x-.163,y-.15,.326,.051);
}
function marker(x,y){
 fill('#13333f',x-.047,y-.96,.094,.96);
 box('#132d39',x-.44,y-1.16,.88,.536,.078);
 for(let i=0;i<2;i++){
   const a=x-.27+i*.262;
   line(lime,.088,[[a,y-1.046],[a+.16,y-.892],[a,y-.739]]);
 }
}
function finish(y){
 for(const x of [END-1,END+1]){
   fill('#123140',x-.09,y-3.35,.18,3.35);fill(lime,x-.056,y-3.3,.05,2.9);
   fill('#193844',x-.162,y-.36,.324,.36);
 }
 const a=END-1.17,b=y-3.52;
 box(ink,a,b,2.34,.75,.1);
 for(let i=0;i<12;i++)for(let j=0;j<3;j++)if((i+j)%2===0)fill(cream,a+.09+i*.18,b+.1+j*.18,.18,.18);
 fill(lime,a,b+.736,2.34,.07);
}
function shard(x,y,t){
 y+=.06*Math.cos(3*t+x);
 dot('#ffc25233',x,y,.422);dot('#ffda5c55',x,y,.326);
 poly('#78462c',[[x-.247,y],[x,y-.345],[x+.247,y],[x,y+.345]]);
 poly('#ffa82e',[[x-.211,y],[x,y-.292],[x+.211,y],[x,y+.292]]);
 poly('#fff8bf',[[x-.212,y],[x,y-.3],[x,y]]);
 poly('#ffdf6a',[[x,y],[x,y-.3],[x+.212,y],[x,y+.113]]);
 poly('#ef772d',[[x-.208,y],[x,y+.108],[x,y+.29]]);
 shine(x+.229,y-.183,.067+.043*Math.sin(t*5+x),cream);
}
function burst(x,y,age,c,r){
 if(age<0||age>.39)return;
 const f=age/.39;ctx.save();ctx.globalAlpha=1-f;
 for(let i=0;i<10;i++){
   const a=i*Math.PI/5+1.71,dist=(.25+f*.76)*r*(.57+noise(i)*.6);
   const dx=Math.cos(a)*dist,dy=Math.sin(a)*dist+f*f*.5;
   dot(i%2?c:cream,x+dx,y+dy,.056*(1-f*.63));
 }
 ctx.restore();
}
function paint(canvas,s,t,viewX){
 const rect=canvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const ratio=Math.min(window.devicePixelRatio||1,2);
 const W=Math.round(rect.width*ratio),Y=Math.round(rect.height*ratio);
 if(canvas.width!==W||canvas.height!==Y){canvas.width=W;canvas.height=Y}
 ctx=canvas.getContext('2d',{alpha:false});
 const unit=Math.min(Y/9.49,W/11.68),w=W/unit,h=Y/unit,base=h*.814;
 const cam=clamp(viewX??s.x-w*.259,-1.54,LIMIT-w+.33);
 const pos=base-s.y;
 ctx.setTransform(unit,0,0,unit,0,0);ctx.lineJoin='round';ctx.lineCap='round';
 vista(w,h,base,cam+1.54,t);
 ctx.save();ctx.translate(-cam,0);
 LEVEL.forEach(([l,y,r,thin],i)=>{
   if(l>cam+w+.08||r<cam-.08)return;
   ledge(i?l:-3,i===12?LIMIT+2:r,base-y,h,thin,i);
 });
 if(cam<7){flagAt(.54,base,true,t);marker(5.2,base)}
 for(let i=1;i<PADS.length;i++)flagAt(PADS[i].x,base,s.cp>=i,t);
 if(cam+w>END-1.5)finish(base-LEVEL[12][1]);
 for(const [a,b] of SPIKES){
   const n=Math.round((b-a)/.355),d=(b-a)/n;
   for(let i=0;i<n;i++){
     const x=a+i*d;
     poly('#902f36',[[x,base],[x+d*.5,base-.476],[x+d,base]]);
     poly('#ff725d',[[x+.023,base-.016],[x+d*.5,base-.448],[x+d-.023,base-.016]]);
     poly('#ffd6ab',[[x+.024,base-.016],[x+d*.5,base-.45],[x+d*.49,base-.118]]);
   }
 }
 GEMS.forEach(([x,y],i)=>{if(x>cam-.5&&x<cam+w+.5&&!(s.gems&(1<<i)))shard(x,base-y,t)});
 const floor=LEVEL.filter(([l,y,r])=>l<=s.x&&s.x<=r&&y<=s.y+.01).sort((a,b)=>b[1]-a[1])[0];
 if(floor&&s.y-floor[1]<3){
   const size=.5-(s.y-floor[1])*.07;
   dot('#08151d7a',s.x,base-floor[1]+.025,size,.046);
 }
 if(s.freeze){
   const d=(37-s.freeze)/HZ;burst(s.x,Math.min(pos,h-.25)-.48,d,'#ff7459',1.29);
 }else{
   const age=(s.ticks-s.lastHit)/HZ;
   if(age<.15)for(let i=0;i<6;i++)dot('#e7f6dfbb',s.x+(i%2?1:-1)*(.4+age*(2+i*.42)),pos-.078-age*(1.4+noise(i)),.076*(1-age/.15));
   cube(s.x,pos,.01,s,t);
   burst(s.x,pos-.48,(s.ticks-s.lastGem)/HZ,'#ffbb39',1.36);
   burst(s.x,pos-.43,(s.ticks-s.lastPad)/HZ,lime,1.7);
 }
 ctx.restore();
}
