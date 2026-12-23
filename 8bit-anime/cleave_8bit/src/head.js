// The victim's head in profile, facing right: swept-up white spikes with lavender shadows, bright blue eyes. 120x150 hand-shaded pixel art, 1 pixel = 1 screen cell at the base zoom.
import {rnd,clamp} from './util.js';
export const HW=120,HH=150;
const SK=['#9a5344','#cc8268','#e6a183','#f5c09f','#fdd9bd','#fff0de'],HR=['#5c4c8a','#7a6aa8','#a8a4b8','#dcdae6','#f8f8fc','#ffffff'],INK='#120a10',HINK='#3a2c62';
// profile, clockwise from the crown; runs down into the neck, which the tee covers
const FACE=[[58,58],[70,59],[79,64],[84,71],[86.5,78],[86,84],[89,90],[93,96.5],[95,99.5],[93.5,102],[89.5,103.5],[89,106],[91.4,108.6],[89.4,111],[91,113.6],[89.4,116.4],[87.8,118.5],[88.8,123],[87.6,128],[83,132],[78,133.4],[77,140],[78,150],[38,150],[40,130],[39,116],[34,104],[31,90],[33,74],[43,62]];
const spline=P=>{const o=[],n=P.length;for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n],k=j/4;o.push([0,1].map(q=>b[q]+.5*k*(c[q]-a[q]+k*(2*a[q]-5*b[q]+4*c[q]-d[q]+k*(3*(b[q]-c[q])+d[q]-a[q])))));}return o;};
const inside=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r;}return r;};
// hair spikes, back layer first: root x,y  tip x,y  half width  sideways bend
const SP=[[37,98,17,106,7,3],[36,91,10,92,8,3],[44,92,26,101,7,3],[36,86,8,74,9,3],[37,78,5,52,11,5],[41,70,12,28,12,6],[47,64,20,25,12,5],[56,61,37,14,12,5],[65,61,60,13,12,3],[73,63,90,17,11,-5],[79,67,105,32,10,-5],[82,72,109,54,7,-4],
  [38,82,20,66,7,3],[42,76,25,48,8,4],[49,70,28,37,10,4],[58,68,46,27,10,4],[67,68,74,28,10,-3],[75,70,92,38,8,-3],[80,74,98,60,6,-3],[53,74,46,44,7,2],[63,74,59,42,9,2],[72,75,83,50,7,-2]];
// short locks that fall over the forehead
const FR=[[66,70,71,83,4.4],[73,70,79,82,4.2],[79,71,86,79,3.4],[61,71,63,86,4]];
export function headArt(){const c=document.createElement('canvas');c.width=HW;c.height=HH;const g=c.getContext('2d'),F=spline(FACE),buf=new Array(HW*HH).fill(null),
  tone=(P,v)=>P[Math.round(clamp(v,0,P.length-1))],n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,r=(a,b)=>rnd(a*37+b*91+5);return (r(i,j)*(1-f)+r(i+1,j)*f)*(1-h)+(r(i,j+1)*(1-f)+r(i+1,j+1)*f)*h;};
  const bandTop=x=>75.5-(x-34)*.045+1.4*Math.sin(x*.09),hair=new Uint8Array(HW*HH);                                              // bandTop: the hairline
  for(let y=0;y<HH;y++)for(let x=0;x<HW;x++){const X=x+.5,Y=y+.5;let k=null;const inF=inside(F,X,Y);
    if(inF){let v=3.1+(X-66)*.022+(n2(X*.18,Y*.18)-.5)*.7;                                                                // skin
      if(Y>116)v-=(Y-116)*.045*(X<80?1:.35);if(X<62&&Y>94)v-=.5;if(Y>126&&X<84)v-=1.1;if(Y>134)v-=.5;
      const jaw=Y-(121+(X-56)*.36);if(X>52&&X<82){if(Math.abs(jaw)<.8)v-=1.1;else if(jaw>0)v-=.7;else if(jaw>-3)v+=.35;}  // jaw line
      const ck=Math.hypot((X-76)/9,(Y-100)/6);if(ck<1)v+=.55*(1-ck);if(Math.abs(X-73-(Y-104)*.35)<.8&&Y>104&&Y<113)v-=.6;       // cheek
      if(X>84&&Y<101&&Y>90)v+=.7;if(Y>100&&Y<103.6&&X>87)v-=1.5;if(Math.hypot(X-90,Y-101.6)<1.3)v=.4;                      // nose, wing, nostril
      if(Math.abs(Y-(111+(88-X)*-.10))<.7&&X>79.5)v=.2;else if(Math.abs(X-79.4)<.8&&Math.abs(Y-110)<1.3)v=1;              // mouth: a straight, faintly amused line
      if(Y>112&&Y<115.5&&X>84)v+=.5;if(Y>116&&Y<118.6&&X>82)v-=1.1;
      if(Y>138&&Math.abs(X-52-(Y-138)*.7)<1)v-=.9;
      k=tone(SK,v);
      const e=Math.hypot((X-55.5)/5.6,(Y-99)/8.2);if(e<1.16){let q=e>1?-9:3.4-(X-55.5)*.06-(Y-99)*.05;const e2=Math.hypot((X-56.5)/3.2,(Y-98)/5);if(e2<1&&e2>.62)q=1;else if(e2<=.62)q=1.9;if(Math.hypot(X-54.5,Y-105)<1.9)q=4;k=q<-5?SK[0]:tone(SK,q);}   // ear
      if((X<50-Math.max(0,Y-104)*.35||X<35)&&Y>74&&Y<121+(X-34)*.4&&!(e<1.16)){const s=n2(X*.9,Y*.28);hair[y*HW+x]=1;k=tone(HR,1.5+(X-36)*.05+(s>.6?1:s<.35?-1:0)-(Y>112?.6:0));}                           // short, shaved nape
      else if(X>=48&&X<60-(Y-74)*.22&&Y>72&&Y<97&&!(e<1.16)){hair[y*HW+x]=1;k=tone(HR,1.9+(n2(X*.9,Y*.25)-.5)*2.4);}                                         // sideburn
    }
    if(inF&&Y<bandTop(X)+2||Math.hypot((X-58)/27,(Y-70)/14)<1&&Y<bandTop(X)+2){const s=n2(X*.45,Y*.12);hair[y*HW+x]=1;k=tone(HR,2.4+(X-58)*.02+(s>.62?1:s<.35?-1.2:0)-Math.max(0,Y-68)*.16);}               // hair at the roots
    SP.forEach(([bx,by,tx0,ty0,w0,b],i)=>{const w=w0*1.22,tx=bx+(tx0-bx)*.93,ty=by+(ty0-by)*.86,dx=tx-bx,dy=ty-by,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,s=((X-bx)*ux+(Y-by)*uy)/L;if(s<-.12||s>1)return;
      const off=(X-bx)*-uy+(Y-by)*ux-b*Math.sin(Math.PI*clamp(s))*1.0,ww=w*Math.pow(1-Math.max(s,0),.62)*(1-.25*Math.max(0,-s)),n=off/ww;if(Math.abs(n)>1||Y>bandTop(X)+2&&(i>3||X>47))return;                                 // n: -1 left edge .. 1 right edge
      const strand=n2(n*2.6+i*7,s*2.2+i*3);let v=3.55+n*1.05-(1-s)*(i>11?.5:1.5)+(strand>.64?.9:strand<.32?-1.1:0);if(n<-.72)v=1.2;if(ww*(1-Math.abs(n))<1&&n<0)v=i>11?.6:0;if(n>.45&&n<.8&&s>.15)v+=.8;if(s>.86)v-=1.6;hair[y*HW+x]=1;k=tone(HR,v);});
    if(inF&&!hair[y*HW+x]){                                                                                            // brow and one bright blue eye, seen from the side
      const br=Y-(84.6-(X-72)*.16+Math.max(0,X-82)*.55);if(X>70.5&&X<86.5&&br>0&&br<2.7)k=br<1?HR[0]:HR[1];
      const ex=X-80.5,top=88.4-Math.max(0,3-ex)*.12,bot=93.4-Math.max(0,-ex-1)*.7;
      if(X>74.5&&X<85.6&&Y>top-1.5&&Y<=bot+.8){if(Y<=top)k='#1a1020';else if(Y>bot)k=SK[1];else k=X>79&&X<84.4?(X>80.6&&X<82.9&&Y>90&&Y<92.6?'#0b4f86':Y<90?'#22b4dc':X<80.6?'#8ff6ff':'#4fe0f0'):'#ffffff';}
      if(X>83&&X<84&&Y>89&&Y<90)k='#ffffff';if(X>76&&X<85&&Y>95&&Y<96)k=SK[2];}
    FR.forEach(([bx,by,tx,ty,w],i)=>{const dx=tx-bx,dy=ty-by,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,s=((X-bx)*ux+(Y-by)*uy)/L;if(s<0||s>1)return;const n=((X-bx)*-uy+(Y-by)*ux)/(w*(1-s)**.7);if(Math.abs(n)>1)return;hair[y*HW+x]=1;k=tone(HR,3.9-Math.abs(n)*1.6-(n>.45?1.4:0)-s*.8);});
    if(k)buf[y*HW+x]=k;}
  const at=(a,b)=>a<0||b<0||a>=HW||b>=HH?null:buf[b*HW+a],nb=[[-1,0],[1,0],[0,-1],[0,1]];
  for(let y=0;y<HH;y++)for(let x=0;x<HW;x++){let k=at(x,y);const h=nb.some(([a,b])=>at(x+a,y+b)&&hair[(y+b)*HW+x+a]);
    if(!k&&nb.some(([a,b])=>at(x+a,y+b)))k=h?HINK:INK;                                                                  // hair is outlined in deep violet, skin in black
    else if(k&&hair[y*HW+x]&&nb.some(([a,b])=>!at(x+a,y+b)||!at(x+2*a,y+2*b)))k=y%3==1&&x%2?HR[2]:HR[1];                // lavender edge all round the hair
    if(k){g.fillStyle=k;g.fillRect(x,y,1,1);}}
  return c;}
