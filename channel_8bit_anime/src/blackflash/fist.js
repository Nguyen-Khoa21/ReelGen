// The fist that comes down through the cutaway: 120x240 hand-shaded pixel art, knuckles at the bottom edge, sleeve running off the top.
import {rnd,clamp} from './util.js';
export const FW=120,FH=240;
const SK=['#4a1f1a','#8a4634','#b9694c','#d98d66','#f0b48c','#ffd9b4'],CL=['#0b1026','#141c3d','#1f2b58','#2e3e78','#4f64a6'],
  GO=['#0b1026','#1a2449','#27356a','#3a4c8c','#5f76ba'];
export function fistArt(){const c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d');
  const px=(x,y,k)=>{g.fillStyle=k;g.fillRect(x,y,1,1);},tone=(P,v)=>P[Math.round(clamp(v,0,P.length-1))];
  for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const u=(FH-1-y)/.84,dx=(x+.5-60)/.84,a=Math.abs(dx);let k=null;
    // sleeve and cuff
    if(u>=108){const w=33+(u-108)*.05,cuff=u<122;if(a<w+(cuff?2:0)){const fold=Math.sin(u*.21+dx*.05)+.6*Math.sin(u*.47-dx*.11);let v=2.1-dx/w*1.5+fold*.55;if(cuff)v=2.6-dx/w*1.4-(u===108||u===121||u===115?1.6:0);if(a>w+(cuff?2:0)-1.6)v=0;k=tone(cuff?GO:CL,v);}}
    // wrist and heel of the palm
    else if(u>=70){const w=u<96?43-(u-70)*.5:30;if(a<w){let v=3.5-dx/w*1.5;if(Math.abs(dx+9+(u-70)*.1)<1&&u>84)v-=.9;if(Math.abs(dx-5)<1&&u>88)v-=.7;if(u>102)v-=1.4;if(a>w-1.5)v=0;k=tone(SK,v);}}
    // four folded fingers: top joint and bottom knuckle, dark creases between them
    else{const f=clamp(Math.floor((dx+43)/21.5),0,3),cx=-43+21.5*(f+.5),lx=dx-cx,drop=[3,0,1,5][f],lo=u-drop,hw=10.7;
      if(a<43&&lo>=0){const r=9,corner=lo<r?Math.sqrt(Math.max(r*r-(r-lo)**2,0))+hw-r:hw;
        if(Math.abs(lx)<corner){let v=3.4-lx/hw*1.05-dx*.012;if(lo<5)v-=1.3-lo*.2;const cr=36+[0,1,0,-2][f];
          if(lo>10&&lo<17&&Math.abs(lx+2)<4)v+=.9;if(Math.abs(lo-cr)<1)v=.2;else if(lo>cr&&lo<cr+4)v-=.6;else if(lo<cr&&lo>cr-5)v+=.5;
          if(lo>20&&lo<23&&Math.abs(lx)<6)v-=.7;if(Math.abs(lx)>corner-1.3)v=0;if(lo<1.2)v=0;k=tone(SK,v);}}}
    // thumb laid across the fingers, nail toward the right
    {const ax=dx+30,ay=u-66,L=58,al=clamp((ax*.955+ay*-.29)/L,0,1),qx=ax-al*L*.955,qy=ay+al*L*.29,d=Math.hypot(qx,qy),R=11.5-al*1.5+(al>.55&&al<.95?1:0);
      if(d<R&&u<92){let v=3.5+qy/R*1.5-al*.3;if(d>R-1.5)v=0;const jx=al*L;if(Math.abs(jx-30)<1&&Math.abs(qy)<6)v-=1.2;
        const nx=ax*.955+ay*-.29-54,ny=ax*.29+ay*.955-3;if(nx*nx/42+ny*ny/20<1){v=nx*nx/42+ny*ny/20>.7?2:nx<0&&ny>0?5:4.6;}k=tone(SK,v);}}
    if(k)px(x,y,k);}
  return c;}
