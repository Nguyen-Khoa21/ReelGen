// Outside view: two slanted manga panels. Upper = the owner's Blood Shooter drawing, untouched (3 screen cells per drawn pixel, cut off by the frame exactly where the drawing ends);
// lower = the pink-haired caster. Everything is painted on one 270x480 canvas; the camera only magnifies it.
import * as THREE from 'three';
import {clamp,seg,smooth,easeIn,easeOut,lerp,rnd,keys} from './util.js';
import {drawCaster,CW,CH} from './caster.js';import {hall} from './props.js';
const SC=3,OFFX=12;                                                     // drawing: cells -> screen, first visible column
const HAND=[(54.6-OFFX)*SC,57.6*SC];                                    // joined fingertips
const Q=1.8,CXL=81,CYT=236;                                             // caster: size, canvas corner (body centre x = CXL+102*Q-..)
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;f&&f(g,c);return c;};
const pen=g=>(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const BX=190,LEFT=Math.round(BX-102*Q);                                 // body centre on screen
export const W={x:Math.round(BX+(32.5-50)*Q),y:Math.round(CYT+(72.5+8)*Q)};     // wound: his right chest
export const edgeY=x=>250-x*20/270;                                     // slanted border between the panels
const RED=['#3c0406','#7d0206','#9c0105','#d01620','#ff5a4a','#ffd0b8'];
export async function makeExterior(TL,R){
  const B=TL.beats,D=TL.duration;
  const img=new Image();img.src='./art/blood_shooter.png';await img.decode();
  // --- cut the loose drops off the drawing (pixel-identical), so they can move
  const w=img.width,h=img.height,src=cv(w,h,g=>g.drawImage(img,0,0)),sg=src.getContext('2d'),sd=sg.getImageData(0,0,w,h),id=new Int16Array(w*h).fill(-1),comps=[];
  for(let i=0;i<w*h;i++)if(sd.data[i*4+3]&&id[i]<0){const c=[i];id[i]=comps.length;for(const p of c){const x=p%w,y=p/w|0;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,Y=y+v,n=Y*w+X;if(X>=0&&Y>=0&&X<w&&Y<h&&sd.data[n*4+3]&&id[n]<0){id[n]=comps.length;c.push(n);}}}comps.push(c);}
  const drops=[];for(const c of comps){let r=0,gg=0;for(const p of c){r+=sd.data[p*4];gg+=sd.data[p*4+1];}if(c.length<4||c.length>90||r/c.length<120||gg/c.length>60)continue;
    const xs=c.map(p=>p%w),ys=c.map(p=>p/w|0),x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);
    const s=cv(x1-x0+1,y1-y0+1,g=>{const o=g.createImageData(x1-x0+1,y1-y0+1);for(const p of c)for(let q=0;q<4;q++){const n=((p/w|0)-y0)*(x1-x0+1)+(p%w)-x0;o.data[n*4+q]=sd.data[p*4+q];sd.data[p*4+q]=0;}g.putImageData(o,0,0);});
    let cx=(x0+x1+1)/2;const cy=(y0+y1+1)/2;cx=Math.max(cx,OFFX+3.6);drops.push({s,x:(cx-OFFX)*SC,y:cy*SC,i:drops.length});}
  sg.putImageData(sd,0,0);
  const shooter=cv(270,300,g=>g.drawImage(src,-OFFX*SC,0,w*SC,h*SC));
  // --- backgrounds
  const bgTop=cv(270,260,g=>{const P=pen(g);P(0,0,270,260,'#d9cdd0');                      // pale, as on his white paper, so the dark hair reads
    for(let y=0;y<260;y++)for(let x=0;x<270;x++){const dx=x-HAND[0],dy=(y-HAND[1]+40)*1.05,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),k=Math.floor((a+Math.PI)/(2*Math.PI)*120),v=rnd(k+3),r0=74+70*rnd(k+91);
      let c=null;if(v>.45&&r>r0&&Math.abs(((a+Math.PI)/(2*Math.PI)*120)%1-.5)<.12+.38*clamp((r-r0)/120))c=v>.8?'#8f5f74':'#b797a5';if(c)P(x,y,1,1,c);}});
  const hallC=cv(400,600,g=>hall(g,1));
  const bgLow=cv(270,270,g=>{g.drawImage(hallC,60,92,270,270,0,0,270,270);const P=pen(g);for(let y=0;y<270;y++)for(let x=0;x<270;x++)if((x+y)%2===0&&(y<18+8*rnd(x)||x>236+16*rnd(y)||y>214+22*rnd(x*3)))P(x,y,1,1,'#1a0f1c');});
  // --- caster frames, cached by breath
  const cache={};const caster=b=>cache[b]||(cache[b]=cv(Math.ceil(CW*Q),Math.ceil(CH*Q),g=>drawCaster(g,0,0,b,Q)));
  // clip masks for the panels
  const maskCol=(g,up)=>{g.save();g.beginPath();for(let x=0;x<270;x++){const e=Math.round(edgeY(x));up?g.rect(x,0,1,e):g.rect(x,e,1,480-e);}g.clip();};
  const world=cv(270,480),wg=world.getContext('2d'),out=cv(270,480),og=out.getContext('2d');
  const tex=new THREE.CanvasTexture(out);tex.minFilter=tex.magFilter=THREE.NearestFilter;tex.generateMipmaps=false;
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:tex}},depthTest:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,1.);}'})));
  const L=Math.hypot(W.x-HAND[0],W.y-HAND[1]),DX=(W.x-HAND[0])/L,DY=(W.y-HAND[1])/L;
  // clock around the seam: u runs -2.. at the end of the film into 0.. at its start
  const clock=t=>t>D-4?t-D:t;
  function jet(P,u){                                                    // needle of blood: head races out of the hands, body follows, tail thins into beads
    if(u<B.fire||u>1.35)return;
    const head=L*Math.min(1,(u-B.fire)/(B.impact-B.fire)),thin=1-seg(u,.62,1.15),cut=L*easeIn(seg(u,.66,1.35));
    for(const pass of [0,1,2,3])for(let q=cut;q<head;q+=.5){const k=q/L;
      const taper=Math.min(1,(head-q)/26+(u>=B.impact?1:0)),bead=thin>.98?1:(Math.sin(q*.42-u*30)>1.5-2.2*thin?1:0);
      let r=(2.2+2.6*k)*(.3+.7*taper)*(.35+.65*thin)*bead+.55*Math.sin(q*.23-u*60)*(taper>.6?1:0)*bead;if(r<=.2)continue;
      const wob=.8*Math.sin(q*.09-u*42),x=HAND[0]+DX*q-DY*wob,y=HAND[1]+DY*q+DX*wob;
      const rr=pass===0?r+1.4:pass===1?r:pass===2?r*.55:r*.22,off=pass>1?-r*.25:0;P(x+DY*off*-1-rr/2*1.6,y-rr/2,rr*1.6,rr,pass===0?RED[0]:pass===1?RED[3]:pass===2?RED[4]:RED[5]);}
    // droplets torn off the jet
    for(let i=0;i<46;i++){const q0=rnd(i+3)*L,born=B.fire+(q0/L)*(B.impact-B.fire),a=u-born-.12*rnd(i+17);if(a<0||a>.55||q0>head)continue;const s=(rnd(i+5)>.5?1:-1)*(10+44*rnd(i+7)),q=q0+a*90,z=1+Math.round(1.6*rnd(i+9));
      P(HAND[0]+DX*q-DY*s*a*1.6,HAND[1]+DY*q+DX*s*a*1.6+90*a*a,z,z+(a>.2?1:0),rnd(i+11)>.4?RED[2]:RED[3]);}}
  function muzzle(P,u){const k=u-B.fire;if(k<0||k>.5)return;const f=1-k/.5;                     // crown of blood at the fingertips
    for(let i=0;i<26;i++){const a=rnd(i+31)*6.283,r=(8+30*rnd(i+33))*easeOut(Math.min(1,k/.3)),l=2+7*f*rnd(i+35);for(let q=0;q<l;q++)P(HAND[0]+Math.cos(a)*(r-q),HAND[1]+Math.sin(a)*(r-q)*.8+30*k*k,2,2,q<l*.4?RED[3]:RED[2]);}
    if(k<.12)for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const d=Math.abs(x)*Math.abs(y);if(d<5&&Math.hypot(x,y)<9.5)P(HAND[0]+x*1,HAND[1]+y,1,1,d<2?'#fff2e2':RED[4]);}}
  function exitSpray(P,u){const a=u-B.impact;if(a<0||a>1.3)return;                             // leaves through the back: seen as a fan behind him
    for(let i=0;i<210;i++){const b=a-.3*rnd(i+51);if(b<0)continue;const an=-2.75+3.3*rnd(i+53),v=150+190*rnd(i+55),r=v*(1-Math.exp(-b*4.2))*.62,x=W.x+14+Math.cos(an)*r,y=W.y+Math.sin(an)*r*.95+150*b*b;const z=1+Math.floor(4.6*rnd(i+57)**2*(1-.4*b)+.8);
      if(y<edgeY(x)+4||y>480)continue;P(x-1,y-1,z+2,z+2,RED[0]);P(x,y,z,z,rnd(i+59)>.55?RED[3]:RED[2]);if(b<.18){P(x-Math.cos(an)*4,y-Math.sin(an)*4,z,z,RED[2]);P(x-Math.cos(an)*7,y-Math.sin(an)*7,Math.max(1,z-1),Math.max(1,z-1),RED[1]);}}}
  function wound(P,u,t){if(u<B.impact||t>B.wipeOut)return;const a=u-B.impact;
    const run=(x0,y0,len,w,s)=>{for(let q=0;q<len;q++){const x=x0+Math.round(1.6*Math.sin(q*.07+s)+.9*Math.sin(q*.21+s*3)),end=q>len-3;P(x-(end?1:0),y0+q,w+(end?1:0),1,RED[2]);P(x,y0+q,1,1,RED[3]);if(w>2)P(x+w-1,y0+q,1,1,RED[1]);}};
    run(W.x-1,W.y+2,78*easeOut(seg(a,.25,2.4)),3,0);run(W.x+2,W.y+2,46*easeOut(seg(a,.5,2.4)),2,2);run(W.x-3,W.y+1,26*easeOut(seg(a,.6,2.2)),2,4);
    for(const [r,k] of [[5.4,RED[1]],[4.3,RED[3]],[3.1,RED[0]],[2,'#120204']])for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)if(Math.hypot(x,y*1.08)<r+.6*Math.sin(Math.atan2(y,x)*5))P(W.x+x,W.y+y,1,1,k);
    for(let i=0;i<14;i++){const an=rnd(i+71)*6.283,r=7+9*rnd(i+73);if(a>.04)P(W.x+Math.cos(an)*r,W.y+Math.sin(an)*r,1+(rnd(i+75)>.6),1,RED[2]);}
    // drops falling from the hole
    for(let i=0;i<7;i++){const b=(a-.5-.27*i);if(b<0||b>.8)continue;P(W.x-1+rnd(i)*4,W.y+20+60*b+130*b*b,2,3,RED[2]);}}
  // drops around him: still at their drawn places, pulled into the hands, thrown back out by the shot
  function dropAt(d,t,u){let k=0;const s=.13*d.i;if(u<0)k=smooth(seg(t,B.gather+.2+s,B.charge+.15+s));if(u>B.fire)k=1-easeOut(seg(u,B.fire+.02,1.05));
    const bob=1.5*Math.sin(t/D*6.2832*(9+d.i%3)+d.i*2),a=k*2.4*(d.i%2?1:-1),x0=d.x-HAND[0],y0=d.y+bob-HAND[1],r=1-k;return [HAND[0]+(x0*Math.cos(a)-y0*Math.sin(a))*r,HAND[1]+(x0*Math.sin(a)+y0*Math.cos(a))*r,k];}
  function charge(P,u,t){if(u>=B.fire||t<B.gather)return;const k=smooth(seg(t,B.gather+.5,D+B.fire));if(k<=0)return;
    const r=2+7*k+.8*Math.sin(t*30)*k;                                 // a bead of pressed blood grows on the fingertips
    for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const q=Math.hypot(x,y);if(q<r+1.2)P(HAND[0]+x,HAND[1]-3+y,1,1,q>r?RED[0]:Math.hypot(x+r*.3,y+r*.35)<r*.32?RED[5]:q<r*.62?RED[4]:RED[3]);}
    for(let i=0;i<34;i++){const c=((t*1.5+rnd(i+81))%1),an=rnd(i+83)*6.283+c*2.2,R0=(62+50*rnd(i+85))*(1-c)**1.3;if(c>k*1.4)continue;const x=HAND[0]+Math.cos(an)*R0,y=HAND[1]-3+Math.sin(an)*R0*.8;if(y>edgeY(x)-4||R0<r||(y<HAND[1]-10&&Math.abs(x-HAND[0])<44))continue;P(x,y,2,2,rnd(i+87)>.5?RED[3]:RED[2]);}}
  const camOf=(t,cv)=>{if(cv)return cv;let k=0,z=1;
    if(t>B.crash&&t<B.wipeIn+.3){k=seg(t,B.crash,B.wipeIn+.05);z=1+6*easeIn(k);k=smooth(Math.min(1,k*1.35));}
    else if(t>=B.wipeOut&&t<B.settle){k=1-smooth(seg(t,B.pullback,B.settle));z=1+5*k*k;k=smooth(k);}
    if(!k)return {z:1,x:135,y:240};
    const sx=lerp(W.x,135,k),sy=lerp(W.y,240,k);let x=W.x-(sx-135)/z,y=W.y-(sy-240)/z;                    // the wound glides to the middle of the frame while it grows
    x=clamp(x,135/z,270-135/z);y=clamp(y,240/z,480-240/z);return {z,x,y};};
  let C={z:1,x:135,y:240};
  function update(t,cover){
    const u=clock(t),P=pen(wg);C=camOf(t,cover);
    // upper panel
    maskCol(wg,true);wg.drawImage(bgTop,0,0);
    if(u>=B.fire&&u<.5){for(let i=0;i<24;i++){const a=rnd(i+Math.floor(t*15)*7)*6.283,r=90+40*rnd(i+4);for(let q=0;q<70;q+=1)P(HAND[0]+Math.cos(a)*(r+q),HAND[1]-30+Math.sin(a)*(r+q),1+q/40,1+q/40,'#7c2036');}}
    for(const d of drops){const [x,y,k]=dropAt(d,t,u);if(k>.9)continue;const s=SC*(1-.4*k);wg.drawImage(d.s,Math.round(x-d.s.width*s/2),Math.round(y-d.s.height*s/2),Math.round(d.s.width*s),Math.round(d.s.height*s));}
    wg.drawImage(shooter,0,0);
    wg.restore();
    // lower panel
    maskCol(wg,false);wg.drawImage(bgLow,0,222);
    const calm=t>=B.wipeOut,brk=calm?Math.sin((t-B.settle)*2*Math.PI/2.5):Math.sin(u*2*Math.PI/2.5+Math.PI*.0),deep=calm?keys(t,[[B.settle,0],[28.9,2.4],[29.9,0],[30.8,.9],[31.8,0]]):keys(u,[[0,0],[1.2,.5],[2.2,0]]);
    exitSpray(P,u);
    const jolt=u>=B.impact?Math.round(5*Math.exp(-(u-B.impact)*7)*Math.cos((u-B.impact)*26)):0;
    wg.drawImage(caster(Math.round(deep*2)/2),LEFT+jolt,CYT);
    wg.restore();
    // border: white gutter between two ink lines
    for(let x=0;x<270;x++){const e=Math.round(edgeY(x));P(x,e-3,1,7,'#120a10');P(x,e-1,1,3,'#fff6ee');}
    if(u>=B.impact)wound(P,u,t);
    charge(P,u,t);jet(P,u);muzzle(P,u);
    og.imageSmoothingEnabled=false;og.fillStyle='#120a10';og.fillRect(0,0,270,480);
    if(C.z===1)og.drawImage(world,0,0);else{const z=C.z,sx=135-C.x*z,sy=240-C.y*z;og.drawImage(world,Math.round(sx),Math.round(sy),Math.round(270*z),Math.round(480*z));}
    tex.needsUpdate=true;
    const hit=u-B.impact;
    return {z:C.z,toCell:(x,y)=>[(x-C.x)*C.z+135,(y-C.y)*C.z+240],bend:hit>=0&&hit<.25?.16*(1-hit/.25):0,flash:!cover&&hit>=-.001&&hit<.03?1:0,u};}
  function fx(g,t,info){
    g.clearRect(0,0,270,480);const P=pen(g),u=info.u,a=u-B.impact,[x,y]=info.toCell(W.x,W.y);
    if(a>=0&&a<.3){const k=easeOut(a/.3);for(let i=0;i<22;i++){const an=i/22*6.283+.2*rnd(i),r0=10+60*k,l=(26+40*rnd(i+3))*(1-k);for(let q=0;q<l;q+=.8){const s=2.6*(1-q/l)*(1-k)+.5;P(x+Math.cos(an)*(r0+q),y+Math.sin(an)*(r0+q),s,s,q<l*.5?'#fff0d8':'#ff5a4a');}}
      const R0=8+56*k;if(a>.03)for(let i=0;i<200;i++){const an=i/200*6.283;P(x+Math.cos(an)*R0,y+Math.sin(an)*R0,k<.6?2:1,k<.6?2:1,'#ffe2c8');}}
    if(u>1.0&&t<B.wipeIn){const k=easeOut(seg(u,1.0,1.35)),r=(46-24*k)*Math.max(1,info.z*.8),b=Math.floor(t*6)%2&&k>=1?'#ff4a4a':'#ffffff';   // reticle
      for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){for(const [q,c] of [[1,'#120a10'],[0,b]]){P(x+sx*r-(sx>0?8:0)-q,y+sy*r-q,9+q*2,2+q*2,c);P(x+sx*r-(sx>0?1:0)-q,y+sy*r-(sy>0?8:0)-q,2+q*2,9+q*2,c);}}
      for(const [dx,dy,w2,h2] of [[-r-5,0,5,1],[r+1,0,5,1],[0,-r-5,1,5],[0,r+1,1,5]])P(x+dx,y+dy,w2,h2,b);}
    if(t>B.crash&&t<B.wipeIn+.25){const k=seg(t,B.crash,B.wipeIn);for(let i=0;i<46;i++){const an=rnd(i+Math.floor(t*30)*3)*6.283,r=lerp(230,120,k)*(.8+.5*rnd(i+2));for(let q=0;q<60;q+=1.2)P(135+Math.cos(an)*(r+q),240+Math.sin(an)*(r+q)*1.3,1+q/30,1+q/30,'#fff0e4');}}
  }
  return {scene,cam,update,fx};
}
