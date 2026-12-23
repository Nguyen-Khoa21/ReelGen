// Hand-placed pixel art, 1 canvas pixel = 1 screen cell at zoom 1. Flat fills only: R = rectangle, poly = hard-edged polygon (no canvas paths, they antialias).
import {rnd} from './util.js';
const pen=c=>(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
function poly(R,p,k){const ys=p.map(a=>a[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){const xs=[],Y=y+.5;
  for(let i=0;i<p.length;i++){const [x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length];if((y0<=Y)!=(y1<=Y))xs.push(x0+(Y-y0)/(y1-y0)*(x1-x0));}
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)R(xs[i],y,Math.max(1,Math.round(xs[i+1])-Math.round(xs[i])),1,k);}}
const disc=(R,x,y,rx,ry,k)=>{for(let q=-ry;q<=ry;q++){const w=Math.round(rx*Math.sqrt(1-(q/(ry+.4))**2));R(x-w,y+q,2*w+1,1,k);}};
const INK='#1c1018',W0='#2c1a22',W1='#432834',W2='#5a3840',W3='#75504c',W4='#96705e';                                     // dusk timber, dark -> light
// horizontal timber with lit lip, shadow and grain
function beam(R,x,y,w,h,s=1){R(x,y,w,h,INK);R(x,y+1,w,h-2,W2);R(x,y+1,w,2,W4);R(x,y+3,w,1,W3);R(x,y+h-3,w,2,W1);for(let i=0;i<w*h/70;i++)R(x+rnd(i*3+s)*w,y+4+rnd(i*5+s)*(h-8),6+rnd(i+s)*26,1,rnd(i*7+s)>.45?W1:W3);}
function post(R,x,y,w,h,s=1){R(x-1,y,w+2,h,INK);R(x,y,w,h,W2);R(x,y,2,h,W4);R(x+2,y,1,h,W3);R(x+w-3,y,3,h,W1);for(let i=0;i<h/6;i++)R(x+4+rnd(i+s)*(w-9),y+rnd(i*3+s)*h,1,6+rnd(i+s*2)*20,rnd(i*9+s)>.4?W1:W3);}
const SHX=[132,228,324],SHW=92,PY=146,PH=246;                             // paper screens: left edges, width, top, height
export function hall(c){const R=pen(c);                                    // 400 x 600
  R(0,0,400,600,W0);
  // ceiling boards and the big beam
  for(let i=0;i<9;i++){R(0,i*9,400,9,i%2?'#38222c':'#33202a');R(0,i*9,400,1,INK);}beam(R,0,78,400,22,3);
  // transom: carved lattice with dusk behind it
  R(0,100,400,34,INK);R(0,102,400,30,'#8a6f9e');R(0,102,400,8,'#6f5c8c');R(0,122,400,10,'#a987a8');
  for(let x=0;x<400;x+=8){R(x,102,2,30,W1);R(x,102,1,30,W3);}for(const y of [109,117,125]){R(0,y,400,2,W1);R(0,y,400,1,W3);}
  for(let x=8;x<400;x+=48)for(let q=0;q<7;q++){R(x+q*2+10,117-q*2,3,2,W2);R(x+q*2+10,117+q*2,3,2,W2);R(x+38-q*2,117-q*2,3,2,W2);R(x+38-q*2,117+q*2,3,2,W2);}
  beam(R,0,132,400,14,8);
  // plaster wall on the left with a hanging scroll
  R(0,146,132,306,'#4d6472');for(let i=0;i<260;i++){const v=rnd(i);R(rnd(i+40)*130,146+rnd(i+90)*300,2+v*9,1+(v>.7),v>.5?'#546d7b':v>.2?'#465b69':'#60798a');}
  R(0,146,132,3,'#33434f');for(let i=0;i<22;i++){const x=6+rnd(i+7)*24;R(x+i%3,190+i*7,1,5,'#3a4c58');}
  R(70,150,54,4,INK);R(66,151,62,3,W3);R(66,151,62,1,W4);R(96,146,1,5,'#c9b06a');
  R(72,154,50,170,INK);R(74,155,46,168,'#8a5a34');R(74,155,46,2,'#b98350');for(let y=160;y<320;y+=6)for(let x=76+(y/6%2)*3;x<118;x+=6)R(x,y,2,1,'#a8713f');
  R(79,170,36,136,'#e8dcc0');R(79,170,36,1,'#fff4d6');R(113,170,2,136,'#cdbd98');for(let i=0;i<40;i++)R(80+rnd(i)*30,172+rnd(i+9)*130,2+rnd(i+3)*4,1,'#dccdaa');
  const brush=(x0,y0,x1,y1,w)=>{for(let q=0;q<=40;q++){const k=q/40,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k+3*Math.sin(k*4),h=w*(1-.6*k)*(.8+.4*rnd(q));R(x,y-h/2,2,h,q%7==6&&k>.5?'#6a5a58':'#241a22');}};
  brush(84,186,110,180,6);brush(97,176,92,214,7);brush(86,206,109,222,5);brush(100,232,86,256,7);brush(88,240,108,262,6);disc(R,104,292,4,4,'#c8422e');R(102,291,5,1,'#e8dcc0');
  R(66,322,62,6,INK);R(67,323,60,4,W3);R(67,323,60,1,W4);
  // paper screens: dusk bands, bamboo shadows, wooden grid
  for(const [n,x0] of SHX.entries()){R(x0-4,PY,SHW+4,PH+60,INK);R(x0-3,PY,SHW+2,PH+58,W2);R(x0-3,PY,2,PH+58,W4);
    const bands=[[0,'#8f7fb0'],[44,'#a08cbb'],[96,'#b49ac0'],[150,'#c6a6bf'],[204,'#d4b0ba']];
    for(let y=0;y<PH;y++){let k;for(const [b,q] of bands)if(y>=b+3*Math.sin(x0+y))k=q;R(x0+4,PY+4+y*(PH-8)/PH,SHW-12,2,k||bands[0][1]);}
    for(let i=0;i<120;i++)R(x0+5+rnd(i+n*50)*(SHW-20),PY+6+rnd(i*3+n)*(PH-14),3+rnd(i)*8,1,rnd(i*5+n)>.5?'#c9b2cc':'#a08fb6');        // paper fibre
    for(let s=0;s<2;s++){const bx=x0+18+s*36+rnd(n*3+s)*14;for(let y=PY+4;y<PY+PH-4;y++){const x=bx+5*Math.sin(y*.012+n+s),w=s?3:5;if((y+s*17)%38<2)R(x-1,y,w+2,1,'#6a5b8c');else R(x,y,w,1,'#8573a4');}
      for(let i=0;i<13;i++){const y=PY+16+rnd(i+s*9+n*31)*200,d=rnd(i*2+n)>.5?1:-1,L=12+rnd(i+n)*15;for(let q=0;q<L;q++){const lx=bx+2+d*q,ly=y+q*(.5+.6*rnd(i*7)),h=Math.max(1,3.4*Math.sin(q/L*3.1));if(lx>x0+4&&lx<x0+SHW-9&&ly<PY+PH-6)R(lx,ly,1,h,'#8573a4');}}}
    for(const gx of [28,56]){R(x0+gx,PY+4,3,PH-8,W1);R(x0+gx,PY+4,1,PH-8,W3);}
    for(let gy=34;gy<PH-20;gy+=34){R(x0+4,PY+gy,SHW-12,3,W1);R(x0+4,PY+gy,SHW-12,1,W3);}
    R(x0+2,PY,2,PH,W1);R(x0+SHW-8,PY,7,PH,W2);R(x0+SHW-8,PY,1,PH,INK);R(x0+SHW-7,PY,1,PH,W4);R(x0+2,PY+2,SHW-9,3,W1);
    // lower board
    R(x0+3,PY+PH-5,SHW-11,2,INK);R(x0+3,PY+PH-3,SHW-11,55,W2);R(x0+3,PY+PH-3,SHW-11,2,W4);R(x0+9,PY+PH+6,SHW-24,38,W1);R(x0+11,PY+PH+8,SHW-28,34,'#64404a');
    for(let i=0;i<30;i++)R(x0+12+rnd(i+n*7)*(SHW-50),PY+PH+10+rnd(i*3+n)*30,6+rnd(i)*18,1,rnd(i*5+n)>.5?W2:W3);
    disc(R,x0+SHW-4,PY+150,2,5,INK);disc(R,x0+SHW-4,PY+150,1,4,'#c9b06a');}
  post(R,122,100,12,352,5);
  beam(R,0,444,400,12,21);
  // weapon rack: two posts, three wooden swords
  for(const x of [238,322]){R(x-1,290,10,72,INK);R(x,291,8,70,'#7d4c2b');R(x,291,2,70,'#a8713f');R(x+6,291,2,70,'#54301c');for(const y of [300,320,340]){R(x-3,y+5,13,5,INK);R(x-2,y+6,11,3,'#9c653b');}}
  const sword=(y,a,b,d,grip)=>{for(let x=218;x<346;x++){const k=(x-218)/128,cy=y+5*Math.sin(k*3.14)*-.7,w=x>330?3:5;R(x,cy-1,1,w+2,INK);R(x,cy,1,w,a);R(x,cy,1,1,b);R(x,cy+w-1,1,1,d);
      if(k<.24&&x>219){R(x,cy,1,w,(x+Math.round(cy))%6<3?grip:'#e8dcc0');}}R(249,y-6,4,12,INK);R(250,y-5,2,10,'#e0a838');R(250,y-5,1,10,'#fdf2d8');};
  sword(301,'#a8713f','#d29a5e','#7d4c2b','#2f7f78');sword(321,'#6b3a2a','#94563c','#45220f','#7a3f58');sword(341,'#c2a070','#ecd2a0','#94714a','#38526a');
  // floor: polished boards in perspective, dusk light lying on them
  R(0,456,400,144,'#50363c');const HY=404;                                  // vanishing row
  const cols=['#50363c','#573c40','#49313a','#5e4244'];
  for(let q=-26;q<26;q++){const f=y=>200+q*(y-HY)*.36,g=y=>200+(q+1)*(y-HY)*.36;poly(R,[[f(456),456],[g(456),456],[g(600),600],[f(600),600]],cols[Math.floor(rnd(q+60)*4)]);
    for(let y=456;y<600;y++)R(f(y),y,1+(y>520),1,'#2c1a22');
    for(let j=0;j<4;j++){const y=460+rnd(q*7+j)*136;R(f(y),y,(y-HY)*.36,1,'#2c1a22');R(f(y)+1,y+1,(y-HY)*.36-1,1,W3);}
    for(let j=0;j<16;j++){const k=rnd(q*5+j),y0=458+rnd(q*3+j*11)*126,L=4+rnd(j+q)*16;for(let y=y0;y<y0+L;y++)R(f(y)+(y-HY)*.36*k,y,1,1,rnd(j*3+q)>.5?'#684a4a':'#432c34');}}
  for(const x0 of SHX){const a=x0+6,b=x0+SHW-12,sk=y=>(y-456)*.42;for(let y=458;y<548;y++){if(rnd(y*3)>.9)continue;const w=(b-a)*(1+(y-456)*.004),x=a+(a-200)*(y-456)*.004-sk(y);for(let i=0;i<w;i++){const g=(i/w*3)%1;if(g<.07||(y-456)%26<2)continue;
      const u=x+i;if((Math.round(u)+y)%2==0&&y>512)continue;c.globalCompositeOperation='lighter';R(u,y,1,1,'#1d1620');c.globalCompositeOperation='source-over';}}}
  R(0,456,400,2,INK);R(0,458,400,2,'#3a242c');
}
// torn paper: drawn on a clear layer in the same place as the screens, shown after the flash
export function tears(c){const R=pen(c);
  const hole=(cx,cy,r,s,sq=1)=>{const p=[],e=[];for(let i=0;i<18;i++){const a=i/18*6.283,q=r*(.55+.75*rnd(i*3+s)*(i%2?1:.55));p.push([cx+Math.cos(a)*q*sq,cy+Math.sin(a)*q*1.25]);e.push([cx+Math.cos(a)*(q+2.5)*sq,cy+Math.sin(a)*(q+2.5)*1.25]);}
    poly(R,e,'#efe2e6');poly(R,p,'#241c3a');for(let i=0;i<r*1.4;i++)R(cx+(rnd(i+s)-.5)*r*sq,cy+(rnd(i+s+9)-.5)*r*1.3,rnd(i)>.8?2:1,1,rnd(i+2)>.7?'#d9cfe8':'#3a2f58');
    for(let i=0;i<4;i++){const a=.6+i*.75+rnd(i+s)*.3,x=cx+Math.cos(a)*r*.8*sq,y=cy+Math.sin(a)*r*.9;poly(R,[[x-3,y],[x+4,y-1],[x+1+rnd(i+s)*4,y+9+rnd(i*2+s)*9]],'#d8c6d6');poly(R,[[x-1,y+1],[x+3,y],[x+1+rnd(i+s)*3,y+7]],'#f6ecee');}
    for(let i=0;i<5;i++){const a=rnd(i*4+s)*6.283,L=r*(.7+rnd(i+s)*.8);let x=cx+Math.cos(a)*r*.8*sq,y=cy+Math.sin(a)*r;for(let q=0;q<L;q++){R(x,y,1,1,'#5a4a78');R(x+1,y,1,1,'#efe2e6');x+=Math.cos(a)+(rnd(q+s+i)-.5)*1.4;y+=Math.sin(a)+(rnd(q*2+s+i)-.5)*1.4;}}};
  hole(256,206,21,3);hole(302,262,13,11,.8);hole(352,190,17,23,.9);hole(188,192,15,31,.9);hole(286,334,10,47,.9);hole(360,300,16,53,.8);hole(338,246,8,61);
  // splintered grid bars across the biggest holes
  for(const [x,y,dx,dy] of [[256,190,.4,1],[258,222,-.3,-1],[354,176,.3,1],[188,180,-.35,1]])for(let q=0;q<11;q++)R(x+dx*q,y+dy*q,q<7?3:2,1,q%3?W2:W4);
}
export function lantern(c){const R=pen(c);                                 // 64 x 128, hangs from the top centre
  R(31,0,2,34,INK);R(31,0,1,34,'#c9b06a');R(22,30,20,8,INK);R(23,31,18,5,W2);R(23,31,18,1,W4);
  for(let y=0;y<56;y++){const w=Math.round(11+11*Math.sqrt(Math.max(0,1-((y-28)/29)**2)));R(32-w-1,38+y,2*w+2,1,INK);for(let i=-w;i<w;i++){const u=i/w,k=u<-.7?'#b8642c':u<-.35?'#ee9a3c':u<.35?(Math.abs(y-28)<18?'#fff0b8':'#fbc95c'):u<.72?'#f0a040':'#b8642c';R(32+i,38+y,1,1,y%7==0?'#a8541f':k);}
    if(y%7==1)R(32-w*.3,38+y,w*.6,1,'#fff9e0');}
  disc(R,32,66,8,9,'#a8541f');disc(R,32,66,6,7,'#fff0b8');disc(R,32,66,3,4,'#a8541f');
  R(22,93,20,7,INK);R(23,94,18,4,W2);R(23,94,18,1,W4);R(31,100,2,8,INK);R(28,104,8,20,INK);for(let i=0;i<6;i++)R(29+i,105,1,16+rnd(i)*3,i%2?'#c8422e':'#8f281a');R(29,105,6,2,'#e0a838');
}
