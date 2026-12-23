// The outside view: the owner's drawing in a quarry at dusk, the slash, the blood, the shed plates. A pure function of t; t=0 and t=D are the same picture.
import * as THREE from 'three';
import {seg,smooth,easeOut,easeIn,lerp,rnd,keys,clamp} from './util.js';
import {blade} from './slashes.js';
import {QUARRY} from './quarry.js';
export const W={x:0,y:0};                                                    // wound in unzoomed screen cells, refreshed every update
const ANG=-60*Math.PI/180;      // the slash falls from the upper right
const VQ='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
// one shed plate: a shield shape, turned and foreshortened, drawn cell by cell with rim, light edge and cracks
function tile(P,cx,cy,rot,sq,s){const c=Math.cos(rot),n=Math.sin(rot),R=Math.ceil(s*1.4)+1,inn=(x,y,g)=>{const u=(c*x+n*y/sq)/s,v=(-n*x+c*y/sq)/s;return Math.abs(u)<.82+g&&v>-.8-g&&v<1.05+g-.75*u*u?[u,v]:null;};
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const e=inn(x,y,0);if(e){const [u,v]=e,l=(x-y)/s;P(cx+x,cy+y,1,1,v>.72-.75*u*u?'#fff4d6':Math.abs(u*.5+v-.1+.2*Math.sin(u*7))<.07?'#8f7664':l>.35?'#e9d6aa':l>-.55?'#c4aa84':'#8f7664');}else if(inn(x-1,y,0)||inn(x+1,y,0)||inn(x,y-1,0)||inn(x,y+1,0))P(cx+x,cy+y,1,1,'#3a2630');}}
// The owner's drawing (art/adapting_monster_v2.png, 91x110) is shown pixel for pixel at SC cells per drawn pixel. It is never redrawn: it only slides, leans and sinks as a cut-out,
// and the wound, blood and bone plates are drawn on a separate layer (skin) in the same pixel size.
const SW=91,SH=110,SC=2,OX=44,OY=134,WAIST=58,CUT=[58,49];
const BALLS=[[35,10],[43,5],[55,2],[67,5],[74,11],[69,19],[41,19]];           // gold balls of the wheel, for the glints
const COMP=/*glsl*/`varying vec2 vUv;uniform sampler2D tG,tS,tK;uniform float uZ,uPoolR;uniform vec2 uC,uMid;uniform vec4 uSp;
vec3 H(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 g=floor(vUv*vec2(270.,480.)),px=1./vec2(270.,480.),u=(g+.5)*px;vec4 a=texture2D(tG,u);vec3 c=a.rgb;
  if(a.a>105.)for(int i=0;i<4;i++){vec2 d=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);if(texture2D(tG,u+d*px).a<5.)c=a.rgb*.48;}
  vec2 s=uMid+(vec2(g.x+.5,479.5-g.y)-uC)/uZ;
  if(a.a>5.){                                                                  // on the ground: contact shadow, then the pool
    float k=length((s-vec2(uSp.x+94.,uSp.y+209.))/vec2(88.,15.));if(k<.8||(k<1.&&mod(g.x+g.y,2.)<1.))c*=.46;
    vec2 o=(s-vec2(uSp.x+122.,uSp.y+216.))/vec2(1.,.24);float R=uPoolR*(.82+.36*vn(normalize(o+.001)*2.4+3.)),e=R-length(o);
    if(e>0.){c=e<2.?H(0x560610):H(0x8f1220);if(e>4.&&e<8.&&o.y<0.)c=H(0xe0485a);else if(vn(s*vec2(.09,.7))>.68)c=H(0xc01c2e);}}
  vec2 q=s-uSp.xy;for(int i=0;i<2;i++){                                        // lower half first, upper half over it: that is how it sinks and breathes
    bool up=i==1;float y=(q.y-(up?uSp.w:0.))/2.;if(up?y>=58.:y<58.)continue;float x=(q.x-floor(uSp.z*(1.-y/110.)+.5))/2.;if(x<0.||x>=91.||y<0.||y>=110.)continue;
    vec2 v=(floor(vec2(x,y))+.5)/vec2(91.,110.);v.y=1.-v.y;vec4 k=texture2D(tK,v),b=texture2D(tS,v);if(k.a>.5)c=k.rgb;else if(b.a>.5)c=b.rgb;}
  gl_FragColor=vec4(c,1.);}`;
// bone plates over the place that was cut: tiles [x,y] in drawing pixels, lower rows first so each upper tail lies over the next head
const STAMP=[3,4,4,4,4,4,3,2,1];
function stamp(g,cx,cy){for(let r=0;r<9;r++){const w=STAMP[r],y=cy-4+r;for(let x=-w;x<=w;x++){const e=Math.abs(x)===w||r===0||r===8||Math.abs(x)>STAMP[r+1<9?r+1:8]&&r>4;
  g.fillStyle=e?'#3a2630':r<3&&x<2?'#fff4d6':x>1||r>5?'#c4aa84':(x+r)%5===0?'#c4aa84':'#e9d6aa';g.fillRect(cx+x,y,1,1);}}}
export async function makeExterior(TL,R){
  const B=TL.beats,D=TL.duration,U={uZoom:{value:1},uT:{value:0},uC:{value:new THREE.Vector2(135,240)},uMid:{value:new THREE.Vector2(135,240)}};
  const im=new Image();im.src='./art/adapting_monster_v2.png';await im.decode();
  const cv0=(d)=>{const c=document.createElement('canvas');c.width=SW;c.height=SH;const g=c.getContext('2d',{willReadFrequently:true});if(d)g.drawImage(d,0,0);const t=new THREE.CanvasTexture(c);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;return {g,t};};
  const art=cv0(im),skin=cv0(),A=art.g.getImageData(0,0,SW,SH).data,body=(x,y)=>x>=0&&y>=0&&x<SW&&y<SH&&A[(y*SW+x)*4+3]>128;
  const dx=Math.cos(ANG),dy=Math.sin(ANG),PL=[];
  for(let r=5;r>=0;r--)for(let i=0;i<9;i++){const x=Math.round(38+i*7+(r%2)*3.5),y=34+r*6,a=clamp((x-CUT[0])*dx+(y-CUT[1])*dy,-15,16),k=Math.hypot(x-CUT[0]-a*dx,y-CUT[1]-a*dy);let on=0,all=0;STAMP.forEach((w,j)=>{for(let q=-w;q<=w;q++){all++;if(body(x+q,y-4+j))on++;}});if(k<14&&y>=44&&x<69&&on>.8*all)PL.push([x,y]);}   // only where the body carries the whole plate
  const order=PL.map((_,i)=>i).sort((i,j)=>rnd(i+71)-rnd(j+71)),shedAt=PL.map((_,i)=>B.shed+.05+order.indexOf(i)*.84/PL.length);
  const rt=new THREE.WebGLRenderTarget(270,480,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false});
  const quad=(u,f)=>{const s=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,vertexShader:VQ,fragmentShader:f,depthTest:false,depthWrite:false}));m.frustumCulled=false;s.add(m);return s;};
  const C={tG:{value:rt.texture},tS:{value:art.t},tK:{value:skin.t},uZ:U.uZoom,uC:U.uC,uMid:U.uMid,uPoolR:{value:0},uSp:{value:new THREE.Vector4(OX,OY,0,0)}};
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pre=quad(U,QUARRY),scene=quad(C,COMP);
  const at=(x,y)=>[U.uC.value.x+(x-U.uMid.value.x)*U.uZoom.value,U.uC.value.y+(y-U.uMid.value.y)*U.uZoom.value];
  const spot=(x,y)=>{const p=C.uSp.value;return [p.x+Math.floor(p.z*(1-y/SH)+.5)+(x+.5)*SC,p.y+(y<WAIST?p.w:0)+(y+.5)*SC];};   // drawing pixel -> screen cell before zoom
  let S={};
  function pose(t){
    const out=t>=B.wipeOut-.1,h=t-B.impact,on=!out&&h>=0,st=on?easeOut(seg(t,B.impact,B.impact+.42)):0,kn=on?smooth(seg(t,B.kneel-.05,B.kneel+.25)):0;
    const hit=on?Math.exp(-h*5)*Math.cos(h*9):0,set=out?Math.max(0,1-Math.abs(t-B.settle-.06)/.14):0;
    const br=Math.sin(t*2*Math.PI*13/D),pant=Math.sin((t-B.kneel)*9);
    C.uSp.value.set(OX-Math.round(12*st),OY,-(20*hit+7*kn)*(on?1:0),Math.round(5*kn+4*set+(on&&kn>.9?1.2*pant:br>0?1:0)));
    [W.x,W.y]=spot(...CUT);S={out,kn,set};}
  function paint(t){                                                           // the skin layer: cut, running blood, plates, scratch
    const g=skin.g,p=(x,y,k)=>{g.fillStyle=k;g.fillRect(x,y,1,1);};g.clearRect(0,0,SW,SH);const o=smooth(seg(t,B.impact+.02,B.impact+.3));
    if(!S.out&&o>0){
      const f=easeOut(seg(t,B.impact+.12,B.impact+1.7));
      for(let i=0;i<7;i++){const a=-12+i*4,x0=CUT[0]+a*dx,y0=CUT[1]+a*dy,L=(20+34*rnd(i+3))*f,w=rnd(i+8)>.5?2:1;for(let q=0;q<L;q++){const x=Math.round(x0+.9*Math.sin(q*.23+i*2)),y=Math.round(y0+q);for(let k=0;k<w;k++)if(body(x+k,y))p(x+k,y,q>L-2?'#e0485a':k===0&&(q+Math.floor(t*14)+i*3)%9<2?'#d8344a':k?'#7d0e1a':'#a3121f');}}
      for(let y=30;y<68;y++)for(let x=40;x<78;x++){if(!body(x,y))continue;const u=x-CUT[0],v=y-CUT[1],a=u*dx+v*dy,b=-u*dy+v*dx,q=1-a*a/256;if(q<=0)continue;const w=3.1*o*Math.sqrt(q),e=w-Math.abs(b);if(e>0)p(x,y,e<.9?'#e0485a':e<1.8?'#8f1220':'#2c060e');else if(e>-1)p(x,y,b<0?'#5a1420':'#f2c0b4');}}
    if(S.out)PL.forEach(([x,y],i)=>{if(t<shedAt[i])stamp(g,x,y);});
    const sc=S.out?smooth(seg(t,B.pullback,B.pullback+.3)):0;if(sc>0&&t<B.shed)for(let a=-9;a<=9;a+=.5){const x=Math.round(CUT[0]+a*dx),y=Math.round(CUT[1]+a*dy);p(x,y,'#24141e');if(Math.abs(a)<7)p(x-1,y,'#ffffff');}
    skin.t.needsUpdate=true;}
  function update(t,cv){                                                       // cv: fixed camera for the thumbnail
    pose(t);paint(t);const {out}=S;U.uT.value=t;C.uPoolR.value=out?0:62*Math.pow(seg(t,B.kneel+.35,B.wipeIn+.3),.6);
    const cz=easeIn(seg(t,B.crash,B.wipeIn+.12)),k=out?1-easeOut(seg(t,B.wipeOut,B.settle)):cz,z=k<.004?1:Math.exp(Math.log(7)*k);   // at rest the zoom is exactly 1, so every drawn pixel is a clean square
    const m=smooth(clamp((z-1)/1.6)),h=t-B.impact;let sx=0,sy=0;
    for(const [a,q] of [[B.impact,6],[B.kneel+.15,4],[B.settle,3]])if(t>=a&&t<a+.24){const v=q*(1-(t-a)/.24),f=Math.floor(t*30)%2?1:-1;sx+=Math.round(v*f*.7);sy+=Math.round(v*f);}
    U.uZoom.value=z;U.uMid.value.set(lerp(135,W.x,m),lerp(250,W.y,m));U.uC.value.set(135+sx,lerp(250,240,m)+sy);
    if(cv){U.uZoom.value=cv.z;U.uMid.value.set(cv.mx,cv.my);U.uC.value.set(cv.x,cv.y);}
    R.setRenderTarget(rt);R.render(pre,cam);
    return {z:cv?cv.z:z,toCell:(x,y)=>at(x,y),bend:h>=0&&h<.1?.42*Math.exp(-h*22):0,flash:h>=0&&h<.03?1:0};}
  function fx(g,t,info){
    g.clearRect(0,0,270,480);const P=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
    const [wx,wy]=info.toCell(W.x,W.y),z=info.z,out=t>=B.wipeOut-.1;
    // dust in the evening light: whole numbers of trips per loop
    for(let i=0;i<26;i++){const n=2+i%3,u=(rnd(i)+t*n/D)%1,v=(rnd(i+40)+t*(1+i%2)/D)%1;if(z<1.6)P(275*u-3,150+250*(1-v)+6*Math.sin(u*12+i),1,1,i%4?'#c88a70':'#ffd8a0');}
    if(out){                                                                 // plates let go one by one, tumble, hit the ground and break up
      for(let i=0;i<PL.length;i++){const a=t-shedAt[i];if(a<=0||a>1.02)continue;const [x0,y0]=spot(...PL[i]),vx=(x0-150)*1.1+(rnd(i+4)-.5)*50,gy=336+rnd(i+7)*36,vy=70+50*rnd(i+6),G=520;
          const tl=(vy+Math.sqrt(vy*vy+2*G*(gy-y0)))/G;let x=x0+vx*a,y=y0-vy*a+G*a*a/2,rot=a*(5+5*rnd(i))*(i%2?1:-1),sq=.35+.65*Math.abs(Math.cos(a*(4+3*rnd(i+1))));
          if(a>tl){const e=a-tl;x=x0+vx*tl+vx*.3*e;y=gy-Math.abs(Math.sin(e*11))*8*Math.max(0,1-e*4);rot=rnd(i+2);sq=.42;if(e>.26&&Math.floor(t*30)%2)continue;if(e<.2)for(let q=0;q<6;q++)P(x+(q-2.5)*46*e,gy+3-16*e*(1+q%2),2,2,'#c88a70');}
          tile(P,x,y,rot,sq,9);}
      BALLS.forEach(([bx,by],i)=>{const a=t-B.settle-.2-i*.09;if(a<=0||a>.5)return;const [x,y]=info.toCell(...spot(bx,by)),r=Math.round(13*Math.sin(Math.PI*a/.5));P(x-1,y-r,2,2*r,'#ffe27a');P(x-r,y-1,2*r,2,'#ffe27a');const q=Math.round(r*.55);P(x-2,y-q,4,2*q,'#ffffff');P(x-q,y-2,2*q,4,'#ffffff');});}   // the wheel's gold balls light up one after another: adapted
    if(!out)blood(P,t,info);
    // the slash in the air: it hangs, closing in, then lands on the shoulder
    const tr=t>B.reenter-.2?t-D:t;if(tr<B.impact-.001&&tr>-1.04){const d=keys(tr,[[-1.04,430]])&&(tr<0?112+330*Math.pow(-tr/1.04,1.15):112*(1-Math.pow(tr/B.impact,1.7))+18),bx=wx+dx*d,by=wy+dy*d;
      for(let i=0;i<7;i++){const o=(i-3)*8+rnd(i)*5,st=(rnd(i+9)*60+(t*30%3)*14)%60,q0=70+st;for(let q=0;q<26+20*rnd(i+3);q++)if(q%5<4)P(bx+dx*(q0+q)-dy*o,by+dy*(q0+q)+dx*o,1,1,i%2?'#c9ccd4':'#f2f4f8');}
      blade(P,bx,by,ANG,236,14,1,1);}
    const h=t-B.impact;
    if(h>=-.001&&h<.3)blade(P,wx-dx*20,wy-dy*20,ANG,620,15,0,h<.07?1:Math.max(0,1-(h-.07)/.2));
    if(h>=0&&h<.45&&!out){
      if(h<.12)for(let i=0;i<11;i++){const a=i/11*6.283+.3+rnd(i)*.4,L=(30+55*rnd(i+2))*(1-h*5),r0=16+h*180;for(let q=0;q<L;q+=1){const w=Math.max(1,3.4*(1-q/L));P(wx+Math.cos(a)*(r0+q)-w/2,wy+Math.sin(a)*(r0+q)-w/2,w,w,'#fff5e6');}}
      const r=20+h*330;for(let a=0;a<6.283;a+=1.2/r)if(rnd(Math.floor(a*9)+3)>h*2)P(wx+Math.cos(a)*r,wy+Math.sin(a)*r*.9,h<.1?2:1,h<.1?2:1,'#ffe0c0');
      for(let i=0;i<26;i++){const a=rnd(i+60)*6.283,v=60+150*rnd(i+61),s=1+3*rnd(i+62)*(1-h*2);P(wx+Math.cos(a)*v*h,wy+Math.sin(a)*v*h+260*h*h,s,s,i%3?'#cfcfc0':'#86867c');}}
    for(const [t0,x0,n] of [[B.kneel+.15,W.x-26,24],[B.settle,W.x-24,20]]){const a=t-t0;if(a>=0&&a<.6)for(let i=0;i<n;i++){const s=i%2?1:-1,v=30+110*rnd(i+33),r=(3+5*rnd(i))*(1-a/.62),[x,y]=info.toCell(x0+s*(30+v*easeOut(a/.6)*.7),350-16*rnd(i+8)*Math.sin(a*5));P(x-r/2,y-r/2,r,r*.8,i%3?'#8c5450':'#c88a70');}}
    if(t>B.impact+.75&&t<B.crash+.1){const k=easeOut(seg(t,B.impact+.75,B.impact+.95)),q=lerp(60,25,k)*Math.min(2,z),a=9;for(const [o,c] of [[1,'#0a0808'],[0,'#ffffff']])for(const sx of [-1,1])for(const sy of [-1,1]){P(sx<0?wx-q+o:wx+q-a+o,wy+sy*q+o,a+1,1,c);P(wx+sx*q+o,sy<0?wy-q+o:wy+q-a+o,1,a+1,c);}}
    const cz=t<B.wipeIn+.2?seg(t,B.crash,B.crash+.12):t>=B.wipeOut?1-seg(t,B.settle-.45,B.settle-.15):0;
    if(cz>0)for(let i=0;i<34;i++){const a=i/34*6.283+rnd(i),r0=105+((rnd(i+9)*150+(out?-1:1)*t*520)%150+150)%150,L=(16+26*rnd(i))*cz;for(let q=0;q<L;q++)P(135+Math.cos(a)*(r0+q),240+Math.sin(a)*(r0+q)*1.6,1,1,'#fff5e6');}
  }
  function blood(P,t,info){
    if(t<B.impact)return;const drops=[],z=info.z,[wx,wy]=info.toCell(W.x,W.y),G=430;
    const add=(x,y,r,vx,vy)=>{const v=Math.hypot(vx,vy)||1,n=2+Math.min(4,v*.02);for(let q=0;q<n;q++)drops.push([wx+(x-vx/v*q*r*.8)*z,wy+(y-vy/v*q*r*.8)*z,r*z*(1-q/n*.65)]);};
    for(let i=0;i<90;i++){const a=t-B.impact-.02-.06*rnd(i+20);if(a<=0||a>.95)continue;const an=(rnd(i+8)<.62?ANG+Math.PI:ANG)+(rnd(i+9)-.5)*1.5,v=70+190*rnd(i+10),vx=Math.cos(an)*v,vy=Math.sin(an)*v;const y=vy*a+G*a*a/2;if(W.y+y<350)add(vx*a,y,.9+2.4*rnd(i+11)**2,vx,vy+G*a);}
    for(let n=0;n<3;n++)for(let i=0;i<300;i++){const e=B.impact+.14+i*.0085,a=t-e;if(a<=0)break;if(a>1)continue;const p=Math.pow(.5+.5*Math.cos((e-B.impact)*2.4*6.283-n*.5),1.6)*(1-.35*seg(e,B.kneel,B.wipeIn));
      const o=(n-1)*12,w=.86+.2*p+.05*Math.sin(e*5+n*2),vx=(20+17*n)*w,vy=-(30+16*n)*w,x=Math.cos(ANG)*o+vx*a,y=Math.sin(ANG)*o+vy*a+G*a*a/2,fl=343+6*n,r=(.8+2.1*p)*(1-.3*a);
      if(W.y+y<fl){if(a>.26&&rnd(Math.floor(i/3)*7+n)<(a-.26)*2.2)continue;drops.push([wx+x*z,wy+y*z,r*z]);}
      else{const tl=(-vy+Math.sqrt(vy*vy+2*G*Math.max(1,fl-W.y-Math.sin(ANG)*o)))/G,q=a-tl;if(q<.2&&i%5===0){const k=rnd(i*5+n)-.5;drops.push([wx+(Math.cos(ANG)*o+vx*tl+k*90*q)*z,wy+(fl-W.y+4*rnd(i)-(20+40*rnd(i+1))*q+260*q*q)*z,(.5+.8*rnd(i+2))*z]);}}}
    const blob=(x,y,r,k)=>{const n=Math.max(0,Math.round(r));for(let q=-n;q<=n;q++){const w=Math.round(Math.sqrt(Math.max(0,r*r-q*q)));P(x-w,y+q,2*w+1,1,k);}};
    for(const [x,y,r] of drops)blob(x,y,r+1,'#560610');for(const [x,y,r] of drops)blob(x,y,r,'#a3121f');
    for(const [x,y,r] of drops)if(r>=1.3){const h=Math.max(1,Math.round(r*.45));P(x-r*.1,y-r*.5,h,h,r>3?'#ffb3b0':'#e0485a');}}
  return {scene,cam,update,fx};}
