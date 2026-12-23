// The caster, full body, facing us with his head turned toward the target. Drawn from scratch as a height field of muscle bumps, then cut into flat tones.
// Local coordinates: body is ~100 wide and 200 tall; the canvas has 50 px spare on the left for the raised arm. 1 canvas pixel = 1 screen cell at the base zoom.
import {rnd,clamp,lerp,smooth} from './util.js';
export const CW=162,CH=212,OX=52;const OY=8;
const SKIN=['#4a2018','#7c3f28','#b0664a','#d58a68','#ecc79a','#ecdcb4','#fbf1d2'],HAIR=['#3a1019','#5e1f2c','#9c3f48','#c96f72','#e39a96'],GI=['#4a4c6c','#666a86','#a8a8ac','#d8d2dc','#f4eef4','#ffffff'],INK='#0c0808';
const inside=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r;}return r;};
const spline=P=>{const o=[],n=P.length;for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n],k=j/4;o.push([0,1].map(q=>b[q]+.5*k*(c[q]-a[q]+k*(2*a[q]-5*b[q]+4*c[q]-d[q]+k*(3*(b[q]-c[q])+d[q]-a[q])))));}return o;};
const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,r=(a,b)=>rnd(a*37+b*91+5);return (r(i,j)*(1-f)+r(i+1,j)*f)*(1-h)+(r(i,j+1)*(1-f)+r(i+1,j+1)*f)*h;};
const LX=.42,LY=-.62,LZ=.66;                                           // light: upper right, like the target
// torso muscles: x,y,rx,ry,angle,height
const TORSO=[[50,54,9,10,0,7],[36,57,13,6,-.32,7],[64,57,13,6,.32,7],                                     // neck, traps
  [38.5,71,12.6,10,-.12,9],[61.5,71,12.6,10,.12,9],                                                     // pecs
  [44.6,85,6.2,4.6,.08,6],[55.4,85,6.2,4.6,-.08,6],[44.8,93.4,6,4.6,0,6],[55.2,93.4,6,4.6,0,6],[45,102,5.8,5.2,0,6],[55,102,5.8,5.2,0,6],[45.6,111,5.4,6,0,5],[54.4,111,5.4,6,0,5],   // eight abs
  [33.4,84,4.6,8,.25,5],[66.6,84,4.6,8,-.25,5],[34.6,97,4.6,9,.1,5],[65.4,97,4.6,9,-.1,5],[36,109,4.4,8,-.15,4],[64,109,4.4,8,.15,4],[30,76,4,9,.2,3],[70,76,4,9,-.2,3]];      // serratus, obliques, lats
const TMASK=spline([[43,46],[57,46],[59,53],[72,57],[80,62],[78,72],[73,82],[69.5,94],[68,106],[69,118],[31,118],[32,106],[30.5,94],[27,82],[22,72],[20,62],[28,57],[41,53]]);
const TROU=[spline([[31,107],[50,111],[69,107],[73,115],[80,128],[84,142],[88,158],[92,170],[90,181],[80,185],[66,185],[58,179],[57,168],[56,152],[53,138],[50,130],[46,140],[44,152],[45,166],[46,176],[40,183],[26,185],[15,182],[11,174],[14,160],[18,146],[21,130],[26,116]])];
const FEET=[[[17,183],[31,183],[33,190],[31,197],[33,201],[14,203],[1,203],[-2,200],[3,196],[11,192]],[[70,184],[84,184],[86,192],[90,198],[91,203],[72,203],[68,200],[69,192]]];
// head: three-quarter view, looking left; hair spikes thrown up and back to the right
const FACE=spline([[36,27],[45,20],[58,20],[64,28],[64,38],[60,45],[55,50],[46,53],[40,51.5],[37.6,47],[36.6,43],[34.4,40.6],[36.4,37],[35.4,32]]);
const SP=[[62,40,74,45,5.5,2],[63,35,80,37,7,3],[62,29,84,26,8,4],[60,23,82,10,10,5],[55,20,74,2,10,5],[49,19,60,-4,10,4],[43,20,46,-3,8,2],[39,23,33,4,7,-1],[37,27,29,14,5.5,-1],[62,32,76,30,7,3],[58,26,74,16,9,4],[52,23,63,7,9.5,4],[45,23,51,5,8,3],[40,25,39,10,6,1]];
const FR=[[39,23,35,31,4],[45,22,42,29.4,4.6],[51,22,51.6,30.4,4.6],[57,23,60,32,4.2]];
export function drawCaster(g,up=0,flick=0,breath=0,Q=1,pose=null){                   // up: 0 arm hangs, 1 arm thrown at the target; flick: fingers 0 raised, 1 swept down
  const cw=Math.ceil(CW*Q),ch=Math.ceil(CH*Q),ox=Math.round(OX*Q),oy0=Math.round(OY*Q);g.clearRect(0,0,cw,ch);const buf=new Array(cw*ch).fill(null),   // Q: drawn Q times larger on the same pixel grid (thumbnail)
 
  set=(x,y,k)=>{x=Math.round(x)+ox;y=Math.round(y)+oy0;if(x>=0&&y>=0&&x<cw&&y<ch)buf[y*cw+x]=k;};
  // one layer = its own pixels, a black rim where it lies over something else, then the pixels on top
  const layer=(x0,y0,x1,y1,f,rim=INK)=>{const pts=[],on=new Set();for(let y=Math.floor(y0*Q);y<=y1*Q;y++)for(let x=Math.floor(x0*Q);x<=x1*Q;x++){const k=f((x+.5)/Q,(y+.5)/Q);if(k){pts.push([x,y,k]);on.add(x*4096+y);}}
    if(rim)for(const [x,y] of pts)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!on.has((x+a)*4096+y+b))set(x+a,y+b,rim);for(const [x,y,k] of pts)set(x,y,k);};
  const flesh=(bs,mask,base=2)=>(x,y)=>{if(mask&&!inside(mask,x,y))return null;let z=0,z2=0,o=null;
    for(const b of bs){const c=Math.cos(b[4]),s=Math.sin(b[4]),dx=x-b[0],dy=y-b[1],u=(dx*c+dy*s)/b[2],v=(-dx*s+dy*c)/b[3],r=u*u+v*v;if(r<1){const h=b[5]*Math.sqrt(1-r)+.001;if(h>z){z2=z;z=h;o=[u,v,c,s,b];}else if(h>z2)z2=h;}}
    if(!o)return mask?SKIN[base]:null;const nx=(o[0]*o[2]-o[1]*o[3])*.95,ny=(o[0]*o[3]+o[1]*o[2])*.95,nz=Math.sqrt(Math.max(.02,1-nx*nx-ny*ny));
    let l=(nx*LX+ny*LY+nz*LZ)*.5+.5+(n2(x*.5,y*.5)-.5)*.12+(n2(x*.16+9,y*.16)-.5)*.1;let i=l<.42?0:l<.56?1:l<.66?2:l<.77?3:l<.86?4:l<.97?5:6;
    if(z2>0&&z-z2<.9)i=Math.max(0,i-2);else if(z2>0&&z-z2<1.8&&n2(x*.6,y*.6)>.45)i=Math.max(0,i-1);if(rnd(Math.floor(x)*3.7+Math.floor(y)*7.3)>.975)i=Math.max(0,i-1);return SKIN[i];};
  const chain=(P,n=10)=>{const o=[];for(let i=0;i<P.length-1;i++){const [a,b,r]=P[i],[c,d,q]=P[i+1];for(let j=0;j<=n;j++){const k=j/n;o.push([lerp(a,c,k),lerp(b,d,k),lerp(r,q,k)]);}}return o;};
  const limb=(P,{band=[],sh=0}={})=>{const C=chain(P),x0=Math.min(...C.map(c=>c[0]-c[2]))-1,x1=Math.max(...C.map(c=>c[0]+c[2]))+1,y0=Math.min(...C.map(c=>c[1]-c[2]))-1,y1=Math.max(...C.map(c=>c[1]+c[2]))+1;
    layer(x0,y0,x1,y1,(x,y)=>{let best=null,bz=-1,bi=0;for(let i=0;i<C.length;i++){const [a,b,r]=C[i],dx=x-a,dy=y-b,q=dx*dx+dy*dy;if(q<r*r){const h=Math.sqrt(r*r-q);if(h>bz){bz=h;best=[dx/r,dy/r,h/r];bi=i/(C.length-1);}}}
      if(!best)return null;for(const [a,b] of band)if(bi>a&&bi<b)return best[0]*LX+best[1]*LY>.45&&n2(x,y)>.4?'#4a4048':'#161016';
      let l=(best[0]*LX+best[1]*LY+best[2]*LZ)*.5+.5+sh+(n2(x*.45,y*.45)-.5)*.2+(n2(x*.2+4,y*.2)-.5)*.14;return SKIN[l<.4?0:l<.54?1:l<.65?2:l<.77?3:l<.87?4:l<.98?5:6];});};
  const br=y=>y<110?-breath*(1-y/220):0,shift=P=>P.map(p=>[p[0],p[1]+br(p[1]),...p.slice(2)]);
  // far arm (screen right): hangs away from the body, black bands at shoulder, elbow and wrist
  const armR=shift([[78,63,8.6],[82,74,8.2],[84,86,6.4],[87,97,7.6],[88,110,6],[86,120,4.4]]);
  limb(armR,{band:[[.03,.13],[.38,.44],[.9,1.01]]});limb([[86,124,5.2],[84,130,5.4],[81,134,4]]);for(let i=0;i<3;i++)limb([[80+i*3.2,132,2.1],[79+i*3.2,137.6,1.8]]);
  // feet, then trousers
  for(const [n,p] of FEET.entries()){const S=spline(p);layer(-4,182,93,204,(x,y)=>{if(!inside(S,x,y))return null;const cx=n?78:18;let i=y<188?1:(x-cx)*.05+(196-y)*.1+n2(x*.4,y*.4)*2+2.2;if(y>199&&(n?x>71:x<20)&&Math.floor(x)%4==0)return SKIN[0];if(y>201.4)i-=1.6;return SKIN[Math.round(clamp(i,0,5))];});}
  layer(8,104,96,187,(x,y)=>{if(!inside(TROU[0],x,y))return null;const L=x<50.5+(y-130)*.02,cx=L?lerp(38,29,clamp((y-120)/60)):lerp(62,74,clamp((y-120)/60)),w=lerp(13,18,clamp((y-120)/60)),u=(x-cx)/w;
    let v=4.25-1.5*Math.max(0,-u-.25)-1*Math.max(0,u-.75)*2;const f=n2(x*.17+(L?1:-1)*y*.1,y*.055+(L?0:7)),f2=n2(x*.3+3,y*.11+5);if(f>.62&&f<.7)v-=2.3;else if(f>=.7&&f<.76)v-=1;else if(f<.26)v-=1.4;if(f2>.72)v-=.9;
    if(y>166){const g=n2(x*.32+(y-166)*.05*(L?-1:1),2+y*.03);if(g>.6)v-=2;else if(g>.5)v-=1;if(y>180)v-=1.6;}                                                                       // gathered at the calf
    const hem=Math.abs(y-(172+3*Math.sin((x-cx)*.16)));if(hem<.8&&Math.abs(u)<.9)v-=2.2;
    const cr=Math.abs(x-(50.4))+Math.max(0,128-y)*.0;if(y>116&&y<134&&cr<1.2+(y-116)*.12)v-=3.4;if(y<128&&y>113&&Math.abs(y-(113.5+Math.abs(x-50)*.0+(x-50)*(x-50)*.02))<1)v-=2;   // crotch shadow and the big hip fold
    if(y<113)v-=(y<111?0:1.2)+(Math.floor(x)%5==0?1.4:0);if(!L&&x<60&&y>134)v-=.7;return GI[Math.round(clamp(v,0,5))];});
  // torso
  const M=shift(TMASK);layer(18,42,82,119,(x,y)=>{const Y=y-br(y);let k=flesh(TORSO,M)(x,Y);if(!k)return null;
    if(Math.abs(x-50)<.6&&Y>64&&Y<112)return SKIN[0];const nv=Math.hypot((x-50)*1.2,Y-106);if(nv<1.5)return INK;
    for(const s of [-1,1]){const X=50+s*(x-50);const a=Math.abs(Math.hypot((X-38.5)*.86,Y-71)-9.4);if(a<.75&&Y>74&&X>27&&X<48)return SKIN[0];                             // under the pec
      const m=Math.abs(Y-(76.4-Math.abs(X-37.4)*.32));if(m<1&&Math.abs(X-37.4)<4.6)return '#241418';                                                                     // dark marking on each side of the chest
      if(Math.abs(Y-(58.4+(50-X)*.06))<.7&&X>30&&X<47)return SKIN[1];if(Math.hypot((X-23)*.8,Y-60)<5.2+n2(x*.5,y*.5)*1.4&&Y<65)return '#1c1418';}                               // collar bone, shoulder marking
    if(Math.abs(Y-80.6-.5*Math.cos((x-50)*.3))<.65&&Math.abs(x-50)<15)return SKIN[0];
    if(Y>114.5)return SKIN[1];if(Y<54&&Math.abs(x-50)<9)k=x<49?SKIN[1]:SKIN[2];return k;});
  // sash knot line of the trousers over the belly
  layer(29,113,71,117,(x,y)=>Math.abs(x-50)<20.5&&Math.abs(y-115)<1.6?(y<114.6?GI[5]:n2(x*.5,1)>.5?GI[3]:GI[2]):null);
  // hair behind, face, markings, fringe
  const spike=(s,b)=>{const [rx,ry,tx,ty,w,c]=s,L=Math.hypot(tx-rx,ty-ry),ax=(tx-rx)/L,ay=(ty-ry)/L;layer(Math.min(rx,tx)-w-3,Math.min(ry,ty)-w-3,Math.max(rx,tx)+w+3,Math.max(ry,ty)+w+3,(x,y)=>{const dx=x-rx,dy=y-ry,u=(dx*ax+dy*ay)/L;if(u<-.12||u>1)return null;
      const v=(-dx*ay+dy*ax)-c*Math.sin(u*3.14),h=w*Math.pow(1-Math.max(0,u),.75);if(Math.abs(v)>h)return null;const q=v/h;let i=q>.72?1:q>.3?2:q>-.8?3:4;if(!b&&i>1)i-=1;if(u<.14)i=Math.min(i,2);if(Math.abs((v*.9+n2(u*5,rx)*2)%3)<.3&&i>1)i--;return HAIR[i];},HAIR[0]);};
  const oy=OY;for(let i=0;i<9;i++)spike(SP[i],0);
  layer(58,34,69,46,(x,y)=>{const r=Math.hypot((x-62.6)*1.2,(y-39.6)*.8);return r<4?(r<1.8?SKIN[1]:x>63?SKIN[4]:SKIN[3]):null;});                                               // ear
  layer(32,18,68,55,(x,y)=>{if(!inside(FACE,x,y))return null;let l=3.6+(x-46)*.05-(y-36)*.03+(n2(x*.5,y*.5)-.5)*1.2;if(y>47)l-=1.4;if(x>58)l-=1;if(x<37.4&&y>36)l-=1;
    const bt=31.4+(x-46)*.06,bb=39.4+(x-46)*.1;const mk=Math.min(Math.hypot((x-41)*.52,(y-35.4)*.72),Math.hypot((x-52.4)*.4,(y-35.6)*.74))-2.7+(n2(x*.7,y*.9)-.5)*1.8;if(mk<0||(y>bt&&y<bt+2.2&&x>39&&x<62&&n2(x*.5,y)>.25)){                                                                                              // dark band across the eyes
      const e1=Math.hypot((x-41)*.62,(y-35.6)*1.1),e2=Math.hypot((x-52)*.55,(y-35.8)*1.1);if(Math.abs(y-35.4)<1){if(Math.abs(x-40.4)<.9||Math.abs(x-51)<1.1)return '#e8202c';if(Math.abs(x-42)<.6||Math.abs(x-53)<1)return '#f4e8e4';}
      if(e1<2.4||e2<2.4)return '#0c0808';return n2(x*.6,y*.6)>.62?'#4a3c42':'#241a20';}
    if(Math.abs(y-bt+.6)<.7)return SKIN[1];if(Math.abs(x-40.6)<.9&&y>=39&&y<42)return SKIN[2];if(y>41&&y<43&&x>38&&x<43)return x<40?SKIN[1]:SKIN[2];                                  // nose
    if(Math.abs(y-45.6+.08*(x-40))<.6&&x>38.6&&x<47.5)return SKIN[0];if(y>46.4&&y<47.6&&x>41&&x<45)return SKIN[2];                                                                    // mouth
    for(const q of [55,58.5])if(Math.abs(x-q-(y-44)*.25)<.6&&y>40&&y<48)return '#241a20';if(Math.abs(y-50)<.55&&x>42&&x<48)return '#241a20';return SKIN[Math.round(clamp(l,0,5))];});  // cheek marks
  for(let i=9;i<SP.length;i++)spike(SP[i],1);for(const [a,b,c,d,w] of FR)spike([a,b,c,d,w,0],1);
  // near arm (screen left): shoulder stays, elbow and hand swing up toward the target
  const k=smooth(clamp(up)),mix=(a,b)=>a.map((v,i)=>lerp(v,b[i],k)),el=pose?pose[0]:mix([15,88],[-1,78]),wr=pose?pose[1]:mix([12,120],[-27,lerp(56,66,flick)]),S=[21,64+br(64)];
  const up1=[lerp(S[0],el[0],.45),lerp(S[1],el[1],.45)],fo=[lerp(el[0],wr[0],.36),lerp(el[1],wr[1],.36)];
  limb([[S[0],S[1],8.8],[...up1,8.4],[...el,6.4]],{band:[[.1,.26],[.86,.97]]});limb([[...el,6.6],[...fo,7.6],[...wr,4.4]],{band:[[.84,1.01]]});
  if(k<.5){limb([[wr[0]+1,wr[1]+5,5],[wr[0]+3,wr[1]+11,5.2]]);for(let i=0;i<4;i++)limb([[wr[0]-1.6+i*2.8,wr[1]+12,2],[wr[0]-.6+i*2.7,wr[1]+17-Math.abs(i-1.5),1.7]]);}
  else{const a=lerp(-2.05,2.75,flick)+(flick>.01?0:0),A=flick>.5?Math.PI+.28-.5*flick:-2.05+(-.6)*flick*2,hx=wr[0]-5,hy=wr[1]-1,dx=Math.cos(A),dy=Math.sin(A);
    for(let i=0;i<2;i++)limb([[hx-dx*2+dy*(i*3.2+1)*-1,hy-dy*2+Math.abs(dx)*(i*3.2+1),2.4],[hx-dx*-3+dy*-(i*3+2),hy+4+i*2,2.3]]);                                                 // curled fingers
    limb([[wr[0]-1,wr[1]-.4,4.4],[hx,hy,5.4]]);limb([[hx+1,hy+3,2.4],[hx-3,hy+4.4,2.3],[hx-5.4,hy+2,1.9]]);
    for(const s of [1.7,-1.5])limb([[hx+dx*3-dy*s,hy+dy*3+dx*s,2.4],[hx+dx*9-dy*s,hy+dy*9+dx*s,2.1],[hx+dx*(15+s*.6)-dy*s*.9,hy+dy*(15+s*.6)+dx*s*.9,1.7]]);}                       // two fingers, straight as a blade
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)if(buf[y*cw+x]){g.fillStyle=buf[y*cw+x];g.fillRect(x,y,1,1);}
}
export const FEETY=(203+OY),BODYX=50+OX,HANDX=OX-32;
