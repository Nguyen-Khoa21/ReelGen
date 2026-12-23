// The outside view: the monster in a quarry at dusk, the slash, the blood, the shed plates. A pure function of t; t=0 and t=D are the same picture.
import * as THREE from 'three';
import {seg,smooth,easeOut,easeIn,lerp,rnd,keys,clamp} from './util.js';
import {blade} from './slashes.js';
import {BEAST,INK} from './beast.js';
export const W={x:0,y:0};                                                    // wound in unzoomed screen cells, refreshed every update
const V=(x,y,z)=>new THREE.Vector3(x,y,z),YAW=.56,ANG=-60*Math.PI/180;      // the slash falls from the upper right
const VQ='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const lv=(a,b,k)=>a.clone().lerp(b,k);
// one shed plate: a shield shape, turned and foreshortened, drawn cell by cell with rim, light edge and cracks
function tile(P,cx,cy,rot,sq,s){const c=Math.cos(rot),n=Math.sin(rot),R=Math.ceil(s*1.4)+1,inn=(x,y,g)=>{const u=(c*x+n*y/sq)/s,v=(-n*x+c*y/sq)/s;return Math.abs(u)<.82+g&&v>-.8-g&&v<1.05+g-.75*u*u?[u,v]:null;};
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const e=inn(x,y,0);if(e){const [u,v]=e,l=(x-y)/s;P(cx+x,cy+y,1,1,v>.72-.75*u*u?'#fff4d6':Math.abs(u*.5+v-.1+.2*Math.sin(u*7))<.07?'#8f7664':l>.35?'#e9d6aa':l>-.55?'#c4aa84':'#8f7664');}else if(inn(x-1,y,0)||inn(x+1,y,0)||inn(x,y-1,0)||inn(x,y+1,0))P(cx+x,cy+y,1,1,'#3a2630');}}
export function makeExterior(TL,R){
  const B=TL.beats,D=TL.duration,U={};for(const k of 'uZoom uT uPl uBlue uWound uJaw uScratch uFlowL uPoolR uBreath uFlash2 uYaw'.split(' '))U[k]={value:0};
  U.uC={value:new THREE.Vector2(135,240)};U.uMid={value:new THREE.Vector2(135,240)};U.uBI={value:new THREE.Matrix4()};U.uHI={value:new THREE.Matrix4()};U.uYaw.value=YAW;
  U.uAN={value:[V(),V(),V(),V()]};U.uAF={value:[V(),V(),V(),V()]};U.uW={value:V()};U.uWd={value:V()};U.uWn={value:V()};
  const rt=new THREE.WebGLRenderTarget(270,480,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false});
  const quad=(u,f)=>{const s=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,vertexShader:VQ,fragmentShader:f,depthTest:false,depthWrite:false}));m.frustumCulled=false;s.add(m);return s;};
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pre=quad(U,BEAST),scene=quad({tG:{value:rt.texture},uZ:U.uZoom},INK);
  const world=m=>{const c=Math.cos(YAW),s=Math.sin(YAW);return V(.24+c*m.x-s*m.z,m.y,s*m.x+c*m.z);};
  const proj=p=>{const k=930/(9-p.z);return [135+p.x*k,226-(p.y-1.32)*k];};
  const at=(x,y)=>[U.uC.value.x+(x-U.uMid.value.x)*U.uZoom.value,U.uC.value.y+(y-U.uMid.value.y)*U.uZoom.value];
  let S={};
  function pose(t){
    const out=t>=B.wipeOut-.1,kn=out?0:smooth(seg(t,B.kneel-.12,B.kneel+.42)),hit=out?0:seg(t,B.impact,B.impact+.07)*(1-.6*smooth(seg(t,B.impact+.25,B.kneel+.5)));
    const br=Math.sin(t*2*Math.PI*13/D)*(1-kn)+kn*Math.sin((t-B.kneel)*7),set=smooth(seg(t,B.settle,B.settle+.45))*(1-smooth(seg(t,B.shed-.1,B.shed+.5)));
    const thud=Math.max(0,1-Math.abs(t-B.kneel-.3)/.12)*(out?0:1);
    const T=new THREE.Matrix4().makeTranslation(-.05*hit,-.16*kn-.03*thud-.04*hit+.012*br,.06*kn-.1*hit),E=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.24*kn-.1*hit-.05*set,0,-.1*kn-.1*hit));
    const pv=V(0,.7,-.7),M=T.clone().multiply(new THREE.Matrix4().makeTranslation(pv.x,pv.y,pv.z)).multiply(E).multiply(new THREE.Matrix4().makeTranslation(-pv.x,-pv.y,-pv.z));
    U.uBI.value.copy(M).invert();const b=v=>v.applyMatrix4(M);
    const roar=out?set*.75*Math.max(0,Math.sin(Math.PI*seg(t,B.settle+.05,B.settle+1.3))):.85*seg(t,B.impact+.03,B.impact+.14)*(1-.72*smooth(seg(t,B.impact+.9,B.impact+1.6)));
    U.uJaw.value=.1+.55*roar;
    const HM=M.clone().multiply(new THREE.Matrix4().makeTranslation(0,1.03+.13*kn+.07*set,1.3)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.18-.2*kn-.3*roar-.12*set+.02*br,.24-.15*hit+.1*kn,.1*kn+.05*hit,'YXZ')));U.uHI.value.copy(HM).invert();const mz=proj(world(V(0,-.16,.66).applyMatrix4(HM)));
    // forelegs: the cut one folds until its wrist and elbow meet the ground, the other one braces
    const N=U.uAN.value,F=U.uAF.value,s0=b(V(.52,1.03,.44)),f0=b(V(-.52,1.03,.44));
    N[0].copy(s0);N[1].copy(lv(V(.74,.6,.36),V(.86,.36,.5),kn));N[1].y+=.02*br*(1-kn);N[2].copy(lv(V(.66,.25,.62),V(.7,.16,.98),kn));N[3].copy(lv(V(.68,.09,.8),V(.62,.08,1.2),kn));
    F[0].copy(f0);F[1].copy(lv(V(-.76,.6,.36),V(-.84,.52,.5),kn));F[2].copy(V(-.68,.25,.62));F[3].copy(V(-.7,.09,.8));
    const w=world(b(V(.71,1.2,.66)));U.uW.value.copy(w);U.uWd.value.set(Math.cos(ANG),-Math.sin(ANG),0);U.uWn.value.set(Math.sin(ANG),Math.cos(ANG),0);[W.x,W.y]=proj(w);S={kn,hit,set,roar,w,mz};}
  function update(t,cv){                                                       // cv: fixed camera for the thumbnail
    pose(t);const out=t>=B.wipeOut-.1,U_=(k,v)=>U[k].value=v;U_('uT',t);U_('uBreath',Math.sin(t*2*Math.PI*13/D)*(1+S.kn));
    U_('uPl',out?1-seg(t,B.shed,B.shed+.95):0);U_('uBlue',out?1-smooth(seg(t,B.shed+.3,B.shed+1.35)):0);
    U_('uWound',out?0:smooth(seg(t,B.impact+.02,B.impact+.3)));U_('uScratch',out?smooth(seg(t,B.pullback,B.pullback+.3))*(1-seg(t,B.shed,B.shed+.3)):0);
    U_('uFlowL',out?0:easeOut(seg(t,B.impact+.12,B.impact+1.5)));U_('uPoolR',out?0:.62*Math.pow(seg(t,B.kneel+.35,B.wipeIn+.3),.6));
    const cz=easeIn(seg(t,B.crash,B.wipeIn+.12)),creep=out?0:.09*smooth(seg(t,B.kneel,B.crash)),k=out?1-easeOut(seg(t,B.wipeOut,B.settle)):cz,z=(1+creep)*Math.exp(Math.log(9)*k);
    const m=smooth(clamp((z-1)/1.6)),h=t-B.impact;let sx=0,sy=0;
    for(const [a,q] of [[B.impact,6],[B.kneel+.3,4],[B.settle,3]])if(t>=a&&t<a+.24){const v=q*(1-(t-a)/.24),f=Math.floor(t*30)%2?1:-1;sx+=Math.round(v*f*.7);sy+=Math.round(v*f);}
    U_('uZoom',z);U.uMid.value.set(lerp(135,W.x,m),lerp(250,W.y,m));U.uC.value.set(lerp(135,135,m)+sx,lerp(250,240,m)+sy);
    if(cv){U_('uZoom',cv.z);U.uMid.value.set(cv.mx,cv.my);U.uC.value.set(cv.x,cv.y);}
    R.setRenderTarget(rt);R.render(pre,cam);
    return {z:cv?cv.z:z,toCell:(x,y)=>at(x,y),bend:h>=0&&h<.1?.42*Math.exp(-h*22):0,flash:h>=0&&h<1/30?1:0};}
  function fx(g,t,info){
    g.clearRect(0,0,270,480);const P=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
    const [wx,wy]=info.toCell(W.x,W.y),z=info.z,out=t>=B.wipeOut-.1,dx=Math.cos(ANG),dy=Math.sin(ANG);
    // dust in the evening light: whole numbers of trips per loop
    for(let i=0;i<26;i++){const n=2+i%3,u=(rnd(i)+t*n/D)%1,v=(rnd(i+40)+t*(1+i%2)/D)%1;if(z<1.6)P(275*u-3,150+250*(1-v)+6*Math.sin(u*12+i),1,1,i%4?'#c88a70':'#ffd8a0');}
    if(out){                                                                 // plates let go one by one, tumble, hit the ground and break up
      for(let i=0;i<20;i++){const a=t-B.shed-.05-i*.042;if(a<=0||a>1.02)continue;const x0=118+rnd(i+3)*104,y0=165+rnd(i+5)*88,vx=(x0-165)*.75+(rnd(i+4)-.5)*30,gy=332+rnd(i+7)*40,vy=70+50*rnd(i+6),G=520;
          const tl=(vy+Math.sqrt(vy*vy+2*G*(gy-y0)))/G;let x=x0+vx*a,y=y0-vy*a+G*a*a/2,rot=rnd(i+2)*6+a*(5+5*rnd(i))*(i%2?1:-1),sq=.35+.65*Math.abs(Math.cos(a*(4+3*rnd(i+1))));
          if(a>tl){const e=a-tl;x=x0+vx*tl+vx*.3*e;y=gy-Math.abs(Math.sin(e*11))*8*Math.max(0,1-e*4);rot=rnd(i+2);sq=.42;if(e>.26&&Math.floor(t*30)%2)continue;if(e<.2)for(let q=0;q<6;q++)P(x+(q-2.5)*46*e,gy+3-16*e*(1+q%2),2,2,'#c88a70');}
          tile(P,x,y,rot,sq,8.5+3*rnd(i+12));}
      if(S.set>.1){const [mx,my]=info.toCell(...S.mz);for(let i=0;i<22;i++){const a=t-B.settle-.12-i*.035;if(a<=0||a>.7)continue;const r=2+7*a;P(mx-34*a*(1+rnd(i))-r/2,my+(rnd(i+4)-.5)*34*a-10*a-r/2,r,r,a<.25?'#e8f4f4':'#a8b8c4');}}
    }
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
      for(let i=0;i<26;i++){const a=rnd(i+60)*6.283,v=60+150*rnd(i+61),s=1+3*rnd(i+62)*(1-h*2);P(wx+Math.cos(a)*v*h,wy+Math.sin(a)*v*h+260*h*h,s,s,i%3?'#24555c':'#6db09c');}}
    for(const [t0,x0,n] of [[B.kneel+.3,W.x-14,24],[B.settle,W.x-60,20]]){const a=t-t0;if(a>=0&&a<.6)for(let i=0;i<n;i++){const s=i%2?1:-1,v=30+110*rnd(i+33),r=(3+5*rnd(i))*(1-a/.62),[x,y]=info.toCell(x0+s*(20+v*easeOut(a/.6)*.7),340-16*rnd(i+8)*Math.sin(a*5));P(x-r/2,y-r/2,r,r*.8,i%3?'#8c5450':'#c88a70');}}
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
