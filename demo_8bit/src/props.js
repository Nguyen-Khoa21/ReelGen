// Hand-placed pixel art, 1 canvas pixel = 1 screen cell at zoom 1. Flat fills only: R = rectangle, poly = hard-edged polygon (no canvas paths, they antialias).
import {rnd} from './util.js';
const pen=c=>(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
function poly(R,p,k){const ys=p.map(a=>a[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){const xs=[],Y=y+.5;
  for(let i=0;i<p.length;i++){const [x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length];if((y0<=Y)!=(y1<=Y))xs.push(x0+(Y-y0)/(y1-y0)*(x1-x0));}
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)R(xs[i],y,Math.max(1,Math.round(xs[i+1])-Math.round(xs[i])),1,k);}}
const disc=(R,x,y,rx,ry,k)=>{for(let q=-ry;q<=ry;q++){const w=Math.round(rx*Math.sqrt(1-(q/(ry+.4))**2));R(x-w,y+q,2*w+1,1,k);}};
const INK='#2b1c18';
function jar(R,x,y,w,h,body,lit,dark,lid){R(x-1,y-h-1,w+2,h+1,INK);R(x,y-h,w,h,body);R(x+1,y-h,2,h,lit);R(x+w-3,y-h,3,h,dark);R(x-1,y-h-6,w+2,6,INK);R(x,y-h-5,w,4,lid);R(x+1,y-h-5,w-2,1,'#fff4d6');}
export function kitchen(c){const R=pen(c);                                // 400 x 600
  // wall tiles: bevel on four sides, a few tinted, crazed or chipped
  R(0,0,400,300,'#6fb8a3');
  for(let r=0;r<10;r++)for(let q=-1;q<10;q++){const x=q*44+(r%2)*22,y=r*30,s=q*31+r*17,v=rnd(s),k=v>.82?'#94d6c2':v<.2?'#78c2ad':'#82ccb6';
    R(x+1,y+1,42,28,k);R(x+1,y+1,42,2,'#a8e2d0');R(x+1,y+1,2,28,'#a8e2d0');R(x+1,y+27,42,2,'#5fa892');R(x+41,y+2,2,27,'#5fa892');
    R(x+5,y+5,7,1,'#c6f0e2');R(x+5,y+6,2,3,'#c6f0e2');
    for(let i=0;i<5;i++)R(x+5+rnd(s+i)*32,y+6+rnd(s*3+i)*18,1+rnd(i+s)*3,1,rnd(i*7+s)>.5?'#8fd3bf':'#74bca7');
    if(rnd(s+90)>.86){let a=x+8+rnd(s)*20,b=y+3;for(let i=0;i<14;i++){R(a,b,1,2,'#4f9682');a+=rnd(s+i)>.5?1:-1;b+=1.6;}}
    if(rnd(s+50)>.93){R(x+37,y+23,5,5,'#4f9682');R(x+38,y+24,4,4,'#c9b79a');}}
  // sunbeam from the window: the same tiles, one step lighter, in a hard-edged slanted bar
  c.globalCompositeOperation='lighter';poly(R,[[224,60],[224,150],[60,290],[60,196]],'#141408');poly(R,[[224,168],[224,190],[104,300],[84,300]],'#141408');c.globalCompositeOperation='source-over';
  // window: frame, sky, clouds, hills, trees, muntins, sill
  R(220,24,156,192,INK);R(222,26,152,188,'#6b4630');R(222,26,152,3,'#8f6244');R(222,26,3,188,'#8f6244');R(230,34,136,170,INK);R(232,36,132,166,'#bfe9ee');R(232,36,132,40,'#a5dde8');R(232,104,132,30,'#d9f2ea');
  for(const [x,y,w] of [[250,60,34],[318,48,28],[340,92,24],[262,98,22]]){R(x,y,w,5,'#ffffff');R(x+5,y-4,w*.55,4,'#ffffff');R(x+9,y-7,w*.25,3,'#ffffff');R(x+2,y+5,w-4,1,'#c9e6ea');}
  for(let x=232;x<364;x+=2){const h=22+9*Math.sin(x*.045)+4*Math.sin(x*.13);R(x,134-h*.4,2,40,'#8fc0a4');}
  for(let i=0;i<34;i++){const x=236+rnd(i)*124,y=136+rnd(i+40)*26,r=5+rnd(i+80)*6;disc(R,x,y,r,Math.round(r*.8),i%3?'#5f9f62':'#4d8a56');disc(R,x-2,y-2,r*.5,Math.round(r*.35),'#82bd74');}
  R(232,164,132,38,'#4d8a56');for(let i=0;i<70;i++)R(232+rnd(i)*130,166+rnd(i+7)*34,1,3,i%2?'#6fae68':'#3b7448');
  R(294,36,7,166,INK);R(295,36,5,166,'#6b4630');R(295,36,1,166,'#8f6244');R(232,112,132,6,INK);R(232,113,132,4,'#6b4630');R(232,113,132,1,'#8f6244');
  // striped linen curtains, gathered by a tie-back
  for(const f of [1,-1]){for(let y=30;y<196;y++){const k=y<132?1-.52*Math.pow((y-30)/102,1.6):.48+.3*Math.sqrt((y-132)/64),w=Math.round(44*k);for(let i=0;i<w;i++){const u=i/w*7+.25*Math.sin(y*.05),q=u-Math.floor(u),x=f>0?226+i:372-i;
      R(x,y,1,1,i>w-2?INK:q<.18?'#c9a86a':q<.4?'#e8d3a0':q<.78?'#f7ead0':'#fffaf0');if((y>176&&y<180||y>184&&y<187)&&i<w-1)R(x,y,1,1,q<.3?'#2f7f78':'#4fa89e');}}
    const x=f>0?224:350;R(x,128,24,8,INK);R(x+1,129,22,6,'#2f7f78');R(x+1,129,22,2,'#4fa89e');}
  R(214,26,168,5,INK);R(214,27,168,3,'#c08a55');disc(R,214,28,4,4,'#8a5a34');R(214,212,168,10,INK);R(215,213,166,7,'#f3dfb4');R(215,213,166,2,'#fff4d6');
  // herb pot on the sill
  R(308,190,24,23,INK);R(310,192,20,20,'#b8573a');R(310,192,4,20,'#dc7f58');R(308,188,24,6,INK);R(309,189,22,4,'#cf6b48');
  for(let i=0;i<26;i++){const a=-Math.PI*rnd(i+3),r=6+rnd(i)*14,x=320+Math.cos(a)*r,y=186+Math.sin(a)*r;R(x-1,y-1,5,4,'#28583a');R(x,y,4,2,i%2?'#5f9f62':'#82bd74');}
  // shelf with jars, a bowl, a tin and a trailing plant
  R(58,176,110,3,'#4f9682');R(56,166,110,9,INK);R(57,167,108,6,'#a8713f');R(57,167,108,2,'#d29a5e');for(let i=0;i<9;i++)R(60+rnd(i)*86,169+rnd(i+5)*3,8+rnd(i)*10,1,'#7d4c2b');for(const x of [72,146]){R(x,175,6,14,INK);R(x+1,175,4,12,'#7d4c2b');}
  jar(R,74,166,18,26,'#e7b64a','#f8dc8c','#b5842a','#8a5a34');jar(R,97,166,16,20,'#c8422e','#ee8068','#8f281a','#e8dcc0');jar(R,118,166,14,32,'#4f8f98','#8fcfd2','#356870','#8a5a34');
  for(let i=0;i<12;i++)R(77+rnd(i)*12,144+rnd(i+20)*20,2,1,'#c08f30');R(100,152,10,8,'#f3e6c8');R(102,154,6,1,'#8f281a');R(102,157,5,1,'#8f281a');
  R(136,152,27,14,INK);R(138,153,23,12,'#f0ead8');R(138,153,5,12,'#ffffff');R(155,153,6,12,'#c9bfa8');R(140,157,19,2,'#4f8f98');
  for(let i=0;i<20;i++){const x=140+rnd(i)*20,y=139+rnd(i+30)*12;R(x-1,y-1,6,5,'#28583a');R(x,y,4,3,i%2?'#5f9f62':'#82bd74');}
  // counter: marble slab with a lit lip, then things standing on it
  R(0,300,400,20,INK);R(0,301,400,16,'#f3dfb4');R(0,301,400,3,'#fff4d6');R(0,313,400,4,'#d2b685');for(let i=0;i<50;i++)R(rnd(i)*400,304+rnd(i+60)*8,2+rnd(i)*8,1,i%2?'#e2c896':'#fbeecb');
  R(334,222,40,79,INK);R(336,224,36,76,'#a8713f');R(336,224,4,76,'#d29a5e');for(let y=230;y<298;y+=6)R(341,y,28,1,'#8a5a34');disc(R,354,234,4,4,INK);
  R(302,262,26,39,INK);R(304,264,22,36,'#c8422e');R(304,264,5,36,'#ee8068');R(320,264,6,36,'#8f281a');R(304,276,22,10,'#f3e6c8');R(300,254,30,9,INK);R(302,256,26,5,'#dfeaf0');for(const [x,h] of [[306,30],[313,38],[320,26]]){R(x-1,256-h,6,h,INK);R(x,257-h,4,h-2,'#a8713f');R(x,257-h,1,h-2,'#d29a5e');}
  // cabinets: frame, recessed panel, grain, knobs, hinges, towel
  R(0,320,400,162,'#8a5a34');R(0,320,400,4,'#5c3620');
  for(let x=8;x<400;x+=96){R(x,332,84,140,INK);R(x+2,334,80,136,'#c07a44');R(x+2,334,80,2,'#e6aa70');R(x+2,334,2,136,'#e6aa70');R(x+80,334,2,136,'#8f5830');
    R(x+12,346,60,112,'#8f5830');R(x+14,348,56,108,'#cf8a50');R(x+68,348,2,108,'#e6aa70');R(x+14,454,56,2,'#e6aa70');
    for(let j=0;j<26;j++){const y=350+rnd(x+j)*102,w=6+rnd(x*j+1)*34;R(x+16+rnd(j+x*2)*(50-w),y,w,1,rnd(j)>.4?'#b87440':'#dc9a60');}for(let j=0;j<18;j++)R(x+4+rnd(x+j*3)*70,336+rnd(j)*8,4+rnd(j+9)*8,1,'#a8642f');
    const kx=x+42+18*Math.cos(x),ky=380+rnd(x)*40;disc(R,kx,ky,5,3,'#a8642f');disc(R,kx,ky,3,1,'#7d4c2b');
    R(x+34,339,18,6,INK);R(x+35,340,16,3,'#dfeaf0');R(x+35,342,16,1,'#8fa3b0');for(const y of [352,440]){R(x-1,y,4,10,INK);R(x,y+1,2,8,'#c9b06a');}}
  R(216,340,32,70,INK);R(218,341,28,67,'#f0ead8');R(218,341,6,67,'#ffffff');R(238,341,8,67,'#cfc4ac');for(const y of [388,394,400])R(218,y,28,3,'#c8422e');for(let x=218;x<246;x+=3)R(x,408,1,5,'#f0ead8');
  // skirting and slate floor in perspective, grain, grit and a cool window reflection
  R(0,474,400,9,INK);R(0,475,400,6,'#4a2c1a');R(0,482,400,118,'#37403e');
  const rows=[482,492,506,526,554,600];for(let r=0;r<5;r++){const y0=rows[r],y1=rows[r+1];for(let q=-9;q<9;q++){const f=y=>200+(q+(r%2)*.5)*(26+(y-482)*.55),g=y=>200+(q+1+(r%2)*.5)*(26+(y-482)*.55),s=q*13+r*7;
      poly(R,[[f(y0),y0],[g(y0),y0],[g(y1),y1],[f(y1),y1]],rnd(s)>.7?'#414b48':rnd(s)<.25?'#2f3836':'#37403e');for(let y=y0;y<y1;y++)R(f(y),y,1+r*.4,1,'#1f2625');}
    R(0,y0,400,1,'#1f2625');R(0,y0+1,400,1,'#4d5956');}
  for(let i=0;i<420;i++){const y=484+rnd(i)*114;R(rnd(i+500)*400,y,1+rnd(i+9)*(y-470)*.08,1,rnd(i+3)>.5?'#2c3432':'#4b5653');}
  c.globalCompositeOperation='lighter';poly(R,[[250,484],[330,484],[300,560],[190,560]],'#0a1210');c.globalCompositeOperation='source-over';
}
export function knife(c){const R=pen(c);                                  // 52 x 256, point down
  const W=y=>{const k=(y-98)/156;return Math.max(1,Math.round(41*(1-Math.pow(k,2.4))));};
  for(let y=96;y<255;y++){const w=W(Math.max(98,y)),x=6;R(x-2,y,w+4,1,'#1b252c');if(y<98)continue;
    R(x,y,w,1,'#a9bcc6');R(x,y,Math.min(w,3),1,'#5d7080');R(x+3,y,Math.min(Math.max(w-3,0),4),1,'#7b909c');                 // spine
    const e=Math.min(w,9);if(w>12){R(x+w-e,y,e,1,'#c9d8df');R(x+w-e,y,1,1,'#8fa3b0');}R(x+w-Math.min(w,3),y,Math.min(w,3),1,'#ffffff');   // ground bevel + edge
    if(w>18){const b=(y*1.0+rnd(3)*9)%38;if(b<15)R(x+13,y,4,1,'#dfeaf0');if(b<11)R(x+18,y,2,1,'#f4fbff');if(b>24&&b<30)R(x+20,y,3,1,'#93a8b3');}}
  for(let i=0;i<36;i++){const y=104+rnd(i)*110,w=W(y);if(w>20)R(14+rnd(i+30)*(w-22),y,1,3+rnd(i)*9,i%2?'#b9cad3':'#97abb6');}                 // brushed steel
  for(const [x,y] of [[22,106],[22,107],[23,108],[24,107],[24,106],[23,112],[22,113],[24,113],[23,114],[23,118],[23,119],[23,120],[22,121],[24,121]])R(x,y,1,1,'#5d7080');   // maker's mark
  poly(R,[[3,2],[29,0],[33,6],[31,46],[34,92],[2,92],[5,50],[2,8]],'#1a100c');poly(R,[[6,4],[28,3],[30,8],[28,46],[31,90],[5,90],[8,50],[5,9]],'#6b3a20');
  for(let y=4;y<90;y++){R(7+(y>40&&y<60?1:0),y,3,1,'#9c5a30');R(25,y,3,1,'#45220f');}for(let i=0;i<34;i++)R(9+rnd(i)*12,6+rnd(i+11)*78,1,4+rnd(i)*10,i%3?'#573018':'#834b29');
  R(16,3,3,88,'#8fa3b0');R(16,3,1,88,'#dfeaf0');for(const y of [18,46,76]){disc(R,17,y,4,4,'#1a100c');disc(R,17,y,3,3,'#e0c078');R(15,y-2,2,2,'#fff4d6');R(18,y+1,2,2,'#a87a30');}
  R(1,90,48,8,'#1b252c');R(3,91,44,5,'#8fa3b0');R(3,91,44,2,'#f4fbff');R(3,95,44,1,'#5d7080');
}
export function shoe(c){const R=pen(c);                                    // 112 x 56, toe to the right
  const body=[[8,10],[38,6],[46,10],[64,24],[88,30],[103,37],[107,46],[4,46],[4,26]];
  for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,-1]])poly(R,body.map(([x,y])=>[x+a,y+b]),'#21100e');R(1,43,109,11,'#21100e');
  poly(R,body,'#f1e9dc');poly(R,[[8,10],[16,9],[12,30],[12,46],[4,46],[4,26]],'#d3c7b4');poly(R,[[4,38],[60,36],[107,42],[107,46],[4,46]],'#cbbfac');
  poly(R,[[4,26],[18,22],[24,46],[4,46]],'#2f7f78');poly(R,[[4,26],[9,25],[10,46],[4,46]],'#4fa89e');poly(R,[[78,29],[90,31],[103,37],[107,46],[84,46]],'#2f7f78');poly(R,[[82,31],[90,32],[100,37],[88,36]],'#5fb8ac');
  poly(R,[[30,46],[44,24],[51,28],[40,46]],'#e89a28');poly(R,[[46,46],[56,29],[62,32],[56,46]],'#e89a28');
  for(let i=0;i<5;i++){R(38+i*7,11+i*4.4,10,2,'#ffffff');R(38+i*7,13+i*4.4,10,1,'#8f8478');R(37+i*7,13+i*4.4,2,2,'#21100e');}
  poly(R,[[8,10],[38,6],[40,10],[10,15]],'#8f8478');R(12,10,24,2,'#5d5248');
  for(let i=0;i<26;i++)R(66+rnd(i)*14,30+rnd(i+7)*10,1,1,'#b9ad9d');for(let x=18;x<82;x+=4)R(x,40,2,1,'#a89a86');
  R(3,46,105,6,'#fff9ee');R(3,49,105,3,'#cfc3b0');R(3,51,105,2,'#8a5a34');for(let x=5;x<106;x+=5)R(x,51,2,2,'#5c3620');
}
