// The five slash shapes: solid black, needle points, one thin pale edge. Drawn pixel by pixel on the 270x480 grid.
import {rnd,clamp} from './util.js';
export const CORE='#0a0808',EDGE='#c9ccd4',LIT='#f2f4f8';
const PROFILE=[u=>1-u,u=>.42*(1-u)+.58*Math.max(0,1-u/.42),u=>.3*(1-u)+.7*Math.pow(Math.max(0,1-u/.2),1.7),u=>1-u];
// kind: 0 needle, 1 heavy, 2 flare, 3 hollow, 4 hook. len = full length, w = half width in the middle, th = 0..1 (thins out as it dies)
export function blade(P,cx,cy,a,len,w,kind,th=1,skew=0){
  if(th<=.02)return;const c=Math.cos(a),s=Math.sin(a),H=len/2;
  if(kind===4){for(let pass=0;pass<2;pass++)for(let q=-1;q<=1;q+=.5/H){const b=a+q*1.15,r=H*.95,x=cx+Math.cos(b)*r-c*r,y=cy+Math.sin(b)*r-s*r,h=Math.max(.5,w*(1-Math.abs(q))*th);if(pass)P(x-h/2,y-h/2,h,h,CORE);else P(x-h/2-1.4,y-h/2-1.4,h+2.4,h+2.4,q<0?LIT:EDGE);}return;}
  const W=w*th,x0=Math.max(0,Math.floor(cx-Math.abs(c)*H-W-3)),x1=Math.min(269,Math.ceil(cx+Math.abs(c)*H+W+3)),y0=Math.max(0,Math.floor(cy-Math.abs(s)*H-W-3)),y1=Math.min(479,Math.ceil(cy+Math.abs(s)*H+W+3));
  const f=PROFILE[kind],e=w>7?2:1.25;                                  // edge thickness
  for(let y=y0;y<=y1;y++){let run=null,st=0;const flush=x=>{if(run){P(st,y,x-st,1,run);run=null;}};
    for(let x=x0;x<=x1;x++){const dx=x+.5-cx,dy=y+.5-cy,u=(dx*c+dy*s)/H-skew*0,v=-dx*s+dy*c,q=Math.abs(u);let k=null;
      if(q<1){const up=(v<0)===(c>0),h=W*f(q),m=h-Math.abs(v),hollow=kind===3&&h>1.1&&Math.abs(v)<h-1.1;if(!hollow){if(m>0)k=CORE;else if(m>-(up?e:e*.62)*Math.min(1,.35+(1-q)*4))k=up?LIT:EDGE;if(k===CORE&&h<.62)k=up?LIT:CORE;}}
      if(k!==run){flush(x);run=k;st=x;}}
    flush(x1+1);}
}
// the full set, laid out like the reference: mostly rising to the right, a few crossing the other way. [x,y,angle,length,half width,kind,tick]
const A=d=>-d*Math.PI/180;
export const VOLLEY=[[104,96,A(118),190,5,0,0],[186,84,A(47),170,13,2,1],[70,214,A(62),250,5.5,0,2],[196,196,A(52),330,8,1,3],[132,262,A(-26),270,8,1,4],[214,300,A(-58),190,14,1,5],[62,330,A(40),210,10,1,6],[232,120,A(-50),120,8,2,3],[176,350,A(44),250,4,3,7],[96,150,A(35),150,8,2,5],[40,122,A(150),34,5,4,2],[206,410,A(28),200,12,1,8],[120,390,A(55),180,4,0,7],[246,236,A(66),200,3,3,6]];
export const FIRST=[[150,140,A(48),150,9,2],[166,226,A(28),130,6,0],[122,72,A(56),110,5,0]];   // the three already in the air on frame 0
