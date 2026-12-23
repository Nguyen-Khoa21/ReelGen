// Outside view: ONE shared room. Left = the Blood Shooter (shooter_side.js), arms straight out, joined fingertips aimed at the opponent;
// right = the Pink-Haired Caster (caster_side.js), facing him. The jet crosses the gap level at chest height. Painted on one 270x480 canvas; the camera only magnifies it.
import * as THREE from 'three';
import {clamp,seg,smooth,easeIn,easeOut,lerp,rnd,keys} from './util.js';
import {drawCaster,HOLE} from './caster_side.js';import {drawShooter,TIP as HAND} from './shooter_side.js';import {hall} from './props.js';
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;f&&f(g,c);return c;};
const pen=g=>(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const CX=-8;                                               // the Caster stands 8 cells in from where his sprite is drawn
export const W={x:HOLE[0]+CX,y:HOLE[1]};     // wound: the side of the chest turned to the shooter
const RED=['#3c0406','#7d0206','#9c0105','#d01620','#ff5a4a','#ffd0b8'];
export async function makeExterior(TL,R){
  const B=TL.beats,D=TL.duration;
  // --- loose drops of blood, where the owner's drawing has them
  const drops=[[13,150,7],[112,134,6],[150,160,7],[11,262,6],[150,318,7],[122,296,5],[10,318,5]].map(([x,y,r],i)=>({x,y,i,s:cv(r*2+4,r*3+4,g=>{const P=pen(g),q=r*.86;for(const [e,k] of [[1.3,RED[0]],[0,RED[2]]])for(let b=0;b<r*3+4;b++)for(let a=0;a<r*2+4;a++){const dx=a+.5-r-2,dy=b+.5-(r*1.9+1),w=dy<0?Math.sqrt(Math.max(0,1-(dy/(r*1.75+e))**2))*(1+dy/(r*1.75+e)):Math.sqrt(Math.max(0,1-(dy/(q+e))**2));if(Math.abs(dx)<(q+e)*w)P(a,b,1,1,e?k:dx>q*.25&&dy<q*.4?RED[3]:dx<-q*.5||dy>q*.55?RED[1]:k);}
    P(r+2+q*.25,r*1.9,2,2,RED[5]);})}));
  const memo={},sprite=(k,w,f)=>memo[k]||(memo[k]=cv(w,480,f));
  const shooter=o=>sprite('s'+JSON.stringify(o),270,g=>drawShooter(g,o)),caster=o=>sprite('c'+JSON.stringify(o),290,g=>drawCaster(g,o));
  // --- the room: three paper screens, washed pale so both figures and the jet stand clear of it
  const hallC=cv(400,600,g=>hall(g,2)),FLOOR=400;
  const room=cv(270,480,g=>{g.drawImage(hallC,-130,FLOOR-456);const im=g.getImageData(0,0,270,480),d=im.data;
    for(let y=0;y<480;y++)for(let x=0;x<270;x++){const q=(y*270+x)*4,k=y<78||x<5?.12:y<FLOOR-12?.62:.1,c=[238,226,226];for(let j=0;j<3;j++)d[q+j]=Math.round(lerp(d[q+j],c[j],k)/6)*6;}
    g.putImageData(im,0,0);const P=pen(g);
    for(const [cx,cy,rx] of [[18,456,34],[96,457,34],[196,457,24],[232,456,24]])for(let y=-5;y<=5;y++)for(let x=-rx;x<=rx;x++){const e=Math.hypot(x/rx,y/5);if(e<.8||e<1&&(x+y)%2===0)P(cx+x,cy+y,1,1,'#2a1822');}
    for(let y=0;y<480;y++)for(let x=0;x<270;x++)if((x+y)%2===0&&(y<14+8*rnd(x)||y>464+10*rnd(x*3)))P(x,y,1,1,'#1a0f1c');});
  const world=cv(270,480),wg=world.getContext('2d'),out=cv(270,480),og=out.getContext('2d');
  const tex=new THREE.CanvasTexture(out);tex.minFilter=tex.magFilter=THREE.NearestFilter;tex.generateMipmaps=false;
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:tex}},depthTest:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,1.);}'})));
  const L=Math.hypot(W.x-HAND[0],W.y-HAND[1]),DX=(W.x-HAND[0])/L,DY=(W.y-HAND[1])/L;
  // clock around the seam: u runs -2.. at the end of the film into 0.. at its start
  const clock=t=>t>D-4?t-D:t;
  function jet(P,u){                                                    // needle of blood: head races out of the hands, body follows, tail thins into beads
    if(u<B.fire||u>1.35)return;
    const hk=Math.min(1,(u-B.fire)/(B.impact-B.fire)),head=L*(.35*hk+.65*hk*hk),thin=1-seg(u,.62,1.15),cut=L*easeIn(seg(u,.66,1.35));
    for(const pass of [0,1,2,3])for(let q=cut;q<head;q+=.5){const k=q/L;
      const taper=Math.min(1,(head-q)/16+(u>=B.impact?1:0)),bead=thin>.98?1:(Math.sin(q*.42-u*30)>1.5-2.2*thin?1:0);
      let r=(3.4+1.6*k)*(.3+.7*taper)*(.35+.65*thin)*bead+.55*Math.sin(q*.23-u*60)*(taper>.6?1:0)*bead;if(r<=.2)continue;
      const wob=.8*Math.sin(q*.09-u*42),x=HAND[0]+DX*q-DY*wob,y=HAND[1]+DY*q+DX*wob;
      const rr=pass===0?r+1.4:pass===1?r:pass===2?r*.55:r*.22,off=pass>1?-r*.25:0;P(x-rr*.8,y+off-rr/2,rr*1.6,rr,pass===0?RED[0]:pass===1?RED[3]:pass===2?RED[4]:RED[5]);}
    // droplets torn off the jet
    for(let i=0;i<46;i++){const q0=rnd(i+3)*L,born=B.fire+(q0/L)*(B.impact-B.fire),a=u-born-.12*rnd(i+17);if(a<0||a>.55||q0>head)continue;const s=(rnd(i+5)>.5?1:-1)*(8+30*rnd(i+7)),q=q0+a*60,z=1+Math.round(1.6*rnd(i+9));
      P(HAND[0]+DX*q-DY*s*a*1.6,HAND[1]+DY*q+DX*s*a*1.6+90*a*a,z,z+(a>.2?1:0),rnd(i+11)>.4?RED[2]:RED[3]);}}
  function muzzle(P,u){const k=u-B.fire;if(k<0||k>.5)return;const f=1-k/.5;                     // crown of blood at the fingertips
    for(let i=0;i<26;i++){const a=rnd(i+31)*6.283,r=(6+22*rnd(i+33))*easeOut(Math.min(1,k/.3)),l=2+7*f*rnd(i+35);for(let q=0;q<l;q++)P(HAND[0]+Math.cos(a)*(r-q),HAND[1]+Math.sin(a)*(r-q)*.8+30*k*k,2,2,q<l*.4?RED[3]:RED[2]);}
    if(k<.12)for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const d=Math.abs(x)*Math.abs(y);if(d<5&&Math.hypot(x,y)<9.5)P(HAND[0]+x*1,HAND[1]+y,1,1,d<2?'#fff2e2':RED[4]);}}
  function exitSpray(P,u){const a=u-B.impact;if(a<0||a>1.3)return;                             // leaves through the back, away from the shooter
    for(let i=0;i<230;i++){const b=a-.34*rnd(i+51);if(b<0)continue;const an=-1.15+2.1*rnd(i+53),v=120+190*rnd(i+55),r=v*(1-Math.exp(-b*4.2))*.5,x=W.x+34+Math.cos(an)*r*.75,y=W.y+4+Math.sin(an)*r+150*b*b,z=1+Math.floor(3.6*rnd(i+57)**2*(1-.4*b)+.8);
      P(x-1,y-1,z+2,z+2,RED[0]);P(x,y,z,z,rnd(i+59)>.55?RED[3]:RED[2]);if(b<.18){P(x-Math.cos(an)*4,y-Math.sin(an)*4,z,z,RED[2]);P(x-Math.cos(an)*7,y-Math.sin(an)*7,Math.max(1,z-1),Math.max(1,z-1),RED[1]);}}}
  function splash(P,u){const a=u-B.impact;if(a<0||a>.8)return;                                  // smaller spray thrown back from the entry hole
    for(let i=0;i<60;i++){const b=a-.3*rnd(i+151);if(b<0||b>.5)continue;const an=3.14+(rnd(i+153)-.5)*2.5,r=(60+90*rnd(i+155))*(1-Math.exp(-b*5))*.42,x=W.x-4+Math.cos(an)*r,y=W.y+Math.sin(an)*r+130*b*b,z=1+Math.round(1.5*rnd(i+157));P(x,y,z,z,rnd(i+159)>.5?RED[3]:RED[2]);}}
  function wound(P,u,t,J,gr){if(u<B.impact||t>B.wipeOut)return;const a=u-B.impact;
    const run=(x0,y0,len,w,s)=>{for(let q=0;q<len;q++){const x=x0+Math.round(J+gr*9*clamp((y0+q-256)/54)+1.2*Math.sin(q*.07+s)+.7*Math.sin(q*.21+s*3)),end=q>len-3;P(x-(end?1:0),y0+q,w+(end?1:0),1,RED[2]);P(x,y0+q,1,1,RED[3]);if(w>2)P(x+w-1,y0+q,1,1,RED[1]);}};
    run(W.x-1,W.y+2,62*easeOut(seg(a,.25,2.4)),3,0);run(W.x+2,W.y+2,40*easeOut(seg(a,.5,2.4)),2,2);run(W.x-3,W.y+1,26*easeOut(seg(a,.6,2.2)),2,4);
    for(const [r,k] of [[4.6,RED[1]],[3.7,RED[3]],[2.7,RED[0]],[1.7,'#120204']])for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)if(Math.hypot(x,y*1.08)<r+.6*Math.sin(Math.atan2(y,x)*5))P(W.x+J+x,W.y+y,1,1,k);
    for(let i=0;i<12;i++){const an=rnd(i+71)*2.4-1.2,r=6+8*rnd(i+73);if(a>.04)P(W.x+J+Math.cos(an)*r,W.y+Math.sin(an)*r,1+(rnd(i+75)>.6),1,RED[2]);}
    // drops falling from the hole
    for(let i=0;i<7;i++){const b=(a-.5-.27*i);if(b<0||b>.8)continue;P(W.x-7+rnd(i)*4,W.y+16+60*b+130*b*b,2,3,RED[2]);}}
  // drops around him: still at their drawn places, pulled into the hands, thrown back out by the shot
  function dropAt(d,t,u){let k=0;const s=.13*d.i;if(u<0)k=smooth(seg(t,B.gather+.2+s,B.charge+.15+s));if(u>B.fire)k=1-easeOut(seg(u,B.fire+.02,1.05));
    const bob=1.5*Math.sin(t/D*6.2832*(9+d.i%3)+d.i*2),a=k*2.4*(d.i%2?1:-1),x0=d.x-HAND[0],y0=d.y+bob-HAND[1],r=1-k;return [HAND[0]+(x0*Math.cos(a)-y0*Math.sin(a))*r,HAND[1]+(x0*Math.sin(a)+y0*Math.cos(a))*r,k];}
  function charge(P,u,t){if(u>=B.fire||t<B.gather)return;const k=smooth(seg(t,B.gather+.5,D+B.fire));if(k<=0)return;
    const r=1.5+5.5*k+.7*Math.sin(t*30)*k,cx=HAND[0]+1+r*.5;                                 // a bead of pressed blood grows on the fingertips
    for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const q=Math.hypot(x,y);if(q<r+1.2)P(cx+x,HAND[1]+y,1,1,q>r?RED[0]:Math.hypot(x+r*.3,y+r*.35)<r*.32?RED[5]:q<r*.62?RED[4]:RED[3]);}
    for(let i=0;i<40;i++){const c=((t*1.5+rnd(i+81))%1),an=(rnd(i+83)-.5)*3.7+(1-c)*.5,R0=(34+34*rnd(i+85))*(1-c)**1.3;if(c>k*1.4||R0<r)continue;P(cx+Math.cos(an)*R0,HAND[1]+Math.sin(an)*R0,2,2,rnd(i+87)>.5?RED[3]:RED[2]);}}
  const camOf=(t,cv)=>{if(cv)return cv;let k=0,z=1;
    if(t>B.crash&&t<B.wipeIn+.3){k=seg(t,B.crash,B.wipeIn+.05);z=1+6*easeIn(k);k=smooth(Math.min(1,k*1.35));}
    else if(t>=B.wipeOut&&t<B.settle){k=1-smooth(seg(t,B.pullback,B.settle));z=1+5*k*k;k=smooth(k);}
    if(!k)return {z:1,x:135,y:240};
    const sx=lerp(W.x,135,k),sy=lerp(W.y,240,k);let x=W.x-(sx-135)/z,y=W.y-(sy-240)/z;                    // the wound glides to the middle of the frame while it grows
    x=clamp(x,135/z,270-135/z);y=clamp(y,240/z,480-240/z);return {z,x,y};};
  let C={z:1,x:135,y:240};
  function update(t,cover){
    const u=clock(t),P=pen(wg);C=camOf(t,cover);
    wg.drawImage(room,0,0);
    if(u>=B.fire&&u<.6){const k=1-seg(u,.35,.6);for(let i=0;i<26;i++){const y=W.y+(i%2?1:-1)*(16+rnd(i+4)*92),l=(40+90*rnd(i+6))*k,x=((rnd(i+8)*400+t*900)%(400))-90;P(x,y,l,1+(i%5===0),i%3?'#a86a84':'#7c2036');}}     // speed lines run with the jet
    for(const d of drops){const [x,y,k]=dropAt(d,t,u);if(k>.9)continue;const s=1-.4*k;wg.drawImage(d.s,Math.round(x-d.s.width*s/2),Math.round(y-d.s.height*s/2),Math.round(d.s.width*s),Math.round(d.s.height*s));}
    const q3=v=>Math.round(v*3)/3,glow=u>=B.fire?1-seg(u,.25,1.1):t>B.gather?smooth(seg(t,B.gather+.6,D+B.fire)):0;                      // red light from the pressed blood
    const calm=t>=B.wipeOut,deep=calm?keys(t,[[B.settle,0],[28.9,2.4],[29.9,0],[30.8,.9],[31.8,0]]):keys(u,[[0,0],[1.2,.5],[2.2,0]]);
    exitSpray(P,u);
    const jolt=u>=B.impact?Math.round(6*Math.exp(-(u-B.impact)*7)*Math.cos((u-B.impact)*26)):0,a=u-B.impact,hurt=a>=0&&t<B.wipeOut;      // hit, thrown back, then grips his chest; after the healing he stands as before
    const grip=hurt?Math.round(4*(.25*seg(a,0,.05)+.75*easeOut(seg(a,.3,.75))))/4:0;
    wg.drawImage(caster({hit:grip,face:hurt?(a<.34?'shock':'pain'):'calm',breath:Math.round(deep)}),jolt+CX,0);
    wg.drawImage(shooter({fire:u>=B.fire&&u<1.3?1:0,glow:q3(glow),blink:t>28.9&&t<29.02||u>1.75&&u<1.87?1:0,lift:Math.sin(t*2*Math.PI/2.5)>.2&&!(u>=B.fire&&u<.5)?1:0,wind:u>=B.fire?q3(1-seg(u,.3,1.2)):0}),u>=B.fire&&u<.1?-1:0,0);
    if(u>=B.impact)wound(P,u,t,jolt,grip);
    charge(P,u,t);jet(P,u);splash(P,u);muzzle(P,u);
    og.imageSmoothingEnabled=false;og.fillStyle='#120a10';og.fillRect(0,0,270,480);
    if(C.z===1)og.drawImage(world,0,0);else{const z=C.z,sx=135-C.x*z,sy=240-C.y*z;og.drawImage(world,Math.round(sx),Math.round(sy),Math.round(270*z),Math.round(480*z));}
    tex.needsUpdate=true;
    const hit=u-B.impact;
    return {z:C.z,toCell:(x,y)=>[(x-C.x)*C.z+135,(y-C.y)*C.z+240],bend:hit>=0&&hit<.25?.16*(1-hit/.25):0,flash:!cover&&hit>=-.001&&hit<.03?1:0,u};}
  function fx(g,t,info){
    g.clearRect(0,0,270,480);const P=pen(g),u=info.u,a=u-B.impact,[x,y]=info.toCell(W.x,W.y);
    if(a>=0&&a<.3){const k=easeOut(a/.3);for(let i=0;i<22;i++){const an=i/22*6.283+.2*rnd(i),r0=10+60*k,l=(26+40*rnd(i+3))*(1-k);for(let q=0;q<l;q+=.8){const s=2.6*(1-q/l)*(1-k)+.5;P(x+Math.cos(an)*(r0+q),y+Math.sin(an)*(r0+q),s,s,q<l*.5?'#fff0d8':'#ff5a4a');}}
      const R0=8+56*k;if(a>.03)for(let i=0;i<200;i++){const an=i/200*6.283;P(x+Math.cos(an)*R0,y+Math.sin(an)*R0,k<.6?2:1,k<.6?2:1,'#ffe2c8');}}
    if(u>1.0&&t<B.wipeIn){const k=easeOut(seg(u,1.0,1.35)),r=(34-15*k)*Math.max(1,info.z*.8),b=Math.floor(t*6)%2&&k>=1?'#ff4a4a':'#ffffff';   // reticle
      for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){for(const [q,c] of [[1,'#120a10'],[0,b]]){P(x+sx*r-(sx>0?8:0)-q,y+sy*r-q,9+q*2,2+q*2,c);P(x+sx*r-(sx>0?1:0)-q,y+sy*r-(sy>0?8:0)-q,2+q*2,9+q*2,c);}}
      for(const [dx,dy,w2,h2] of [[-r-5,0,5,1],[r+1,0,5,1],[0,-r-5,1,5],[0,r+1,1,5]])P(x+dx,y+dy,w2,h2,b);}
    if(t>B.crash&&t<B.wipeIn+.25){const k=seg(t,B.crash,B.wipeIn);for(let i=0;i<46;i++){const an=rnd(i+Math.floor(t*30)*3)*6.283,r=lerp(230,120,k)*(.8+.5*rnd(i+2));for(let q=0;q<60;q+=1.2)P(135+Math.cos(an)*(r+q),240+Math.sin(an)*(r+q)*1.3,1+q/30,1+q/30,'#fff0e4');}}
  }
  return {scene,cam,update,fx};
}
