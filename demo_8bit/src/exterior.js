// Exterior: real 3D limb, quantised to 5 palette tones. 1 world unit = 2 cells (PX) at zoom 1, drawn into a 270x480 target.
import * as THREE from 'three';
import {seg,smooth,easeOut,easeIn,lerp,rnd,clamp} from './util.js';
import {kitchen,knife,shoe} from './props.js';
export const W={x:-14,y:32};                                           // wound position on the thigh
export const PX=2;                                                     // cells per world unit
const FLOOR=-101,SEAT=-34,G=300;                                       // where the blood lands, seat's lower edge, gravity (units/s2)
const v3=h=>new THREE.Color(h),pal=a=>a.map(v3);
const SKIN=pal(['#a85240','#d07b5c','#e19575','#f2b48f','#fbcaa6']),CLOTH=pal(['#0a2625','#12302e','#1c3f3c','#26524d','#3a6e66']),HEM=pal(['#7a4a08','#a86404','#cf7a00','#e89a28','#fdf2d8']),WOOD=pal(['#3a2114','#5c3620','#7d4c2b','#9c653b','#c08a55']),SOCK=pal(['#8f8478','#b9ad9d','#dcd2c2','#f1e9dc','#ffffff']);
const KIND={skin:1,cloth:2,hem:3,wood:4,sock:5};
const VS=/*glsl*/`varying vec3 vN,vW;uniform float uHull;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);w.xyz+=vN*uHull;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const NOISE=/*glsl*/`
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 H(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}`;
const FS=NOISE+/*glsl*/`varying vec3 vN,vW;uniform vec3 uTone[5];uniform vec3 uLight;uniform float uKind,uTime,uLegY,uSlit,uBlood,uDrip,uSeat,uSplat,uHalo,uScar,uDusk;uniform vec2 uW;
float gS;                                                              // -1..1 across the stream we are in
// depth inside the blood, in world units (>0 = wet). One pool at the wound + six streams that run down skin, cloth and wood alike.
float blood(vec2 d){float bl=uBlood*(6.2+7.*(vn(d*.33+7.)-.5)),m=bl-length(d*vec2(.8,1.));gS=d.x/max(bl,.1);
  for(int k=0;k<6;k++){float f=float(k),w=k==2?3.1:k==3?2.3:k==1?1.7:1.1,LM=k==2?66.:k==3?72.:k==1?61.:k==4?55.:k==0?37.:29.;
    float L=LM*clamp(uDrip*(1.45-.12*h2(vec2(f,3.)))-(k==2?0.:.12+.3*h2(vec2(f,8.))),0.,1.2),e=d.y+L;if(d.y>1.||e<0.)continue;
    float x=d.x-(f-2.3)*3.3*min(1.,.35-d.y*.055)-1.2*sin(d.y*.15+f*2.)-.6*sin(d.y*.43+f);
    float hw=w*(.72+.6*vn(vec2(f*7.,d.y*.13+uTime*1.9)));              // bulges travel down the stream
    hw=min(hw,.4+sqrt(e)*1.5);hw=max(hw,sqrt(max(0.,w*w*1.5-(e-w*1.2)*(e-w*1.2))));   // fat round tip
    if(hw-abs(x)>m){m=hw-abs(x);gS=x/hw;}}
  if(uKind==4.){vec2 s=(d-vec2(-1.,-53.5))/vec2(26.,4.5);float p=(uSeat-length(s))*5.;if(p>m){m=p;gS=s.x;}}
  return m;}
vec3 wet(float m,vec2 d,float l){float f=vn(vec2(d.x*.8,d.y*.17+uTime*2.8));                                     // streaks slide down
  if(m<.55)return H(0x560610);if(gS>-.62&&gS<-.2&&f>.42)return f>.7?H(0xffb3b0):H(0xe0485a);
  if(gS>.42||l<.3)return H(0x7d0e1a);return f>.62?H(0xc01c2e):H(0xa3121f);}
void main(){vec3 N=normalize(vN);float l=dot(N,normalize(uLight))*.5+.5;vec2 q=vW.xy-vec2(0.,uLegY),px=floor(q*2.);
  l+=(vn(q*vec2(.05,.13))-.5)*.16+(vn(q*.55)-.5)*.11;                  // large painted shapes + ragged, mottled borders
  int i=l<.2?0:l<.4?1:l<.62?2:l<.91?3:4;float s=0.;vec3 tint=vec3(1.);vec2 d=q-uW;bool chk=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.;
  if(uKind==1.){
    if(N.z<.42&&l<.22)i=1;                                             // bounce light just inside the shadow edge
    float r=h2(px);if(r>.988)s-=1.;else if(r<.007)s+=1.;                // pores
    vec2 hc=vec2(6.,8.),hi=floor(q/hc),hp=fract(q/hc)*hc-vec2(1.+3.*h2(hi),2.+3.*h2(hi+9.));   // fine hairs, one stroke per box
    if(h2(hi+4.)>.5&&hp.y>0.&&hp.y<2.6&&abs(hp.x-hp.y*.45)<.27)s-=1.;
    vec2 k=q-vec2(30.,14.);float a=atan(k.y,k.x),kr=length(k*vec2(1.,1.1));                    // knee cap: creases and dimples
    if(abs(kr-15.-1.5*sin(a*3.))<.45&&((a>.5&&a<1.9)||(a<-1.9&&a>-2.8)))s-=1.;
    if(abs(kr-18.6-sin(a*4.))<.4&&a>-1.7&&a<-.5&&vn(q*.6)>.35)s-=1.;if(abs(kr-9.)<.4&&a>-2.4&&a<-1.3)s-=1.;
    if(q.x<16.&&abs(q.y-8.-3.*sin(q.x*.06+1.)-q.x*.04)<.4&&vn(q*vec2(.2,.6))>.42)s-=1.;          // thigh muscle line
    if(q.y<0.&&abs(q.x-38.-1.5*sin(q.y*.09)+(q.y+40.)*.03)<.45&&q.y>-66.&&vn(q*vec2(.6,.15))>.3)s-=1.;  // shin bone edge
    float ve=q.y<-6.?q.x-24.-2.2*sin(q.y*.11)-.8*sin(q.y*.31):99.;if(abs(ve)<.6&&vn(q*vec2(.3,.1)+3.)>.45)tint=vec3(.86,.93,1.04);   // vein
    if(length(q-vec2(-2.,16.))<.8||length(q-vec2(37.,-31.))<.7)tint=vec3(.55,.42,.4);           // moles
  }else if(uKind==2.){float f=vn(vec2(q.x*.045+q.y*.03,q.y*.16-q.x*.06)*1.6);if(f>.64&&f<.7)s+=1.;else if(f>.3&&f<.37)s-=1.;  // folds
    if(mod(px.x+px.y*2.,4.)<1.)s-=vn(q*.2)>.5?1.:0.;if(q.x>-52.5&&q.x<-51.9&&mod(px.y,4.)<2.5)s+=2.;                      // weave, seam
    
  }else if(uKind==3.){if(mod(px.y,5.)<1.)s-=1.;if(fract((q.x+q.y*.05)*.35)<.12)s-=1.;}
  else if(uKind==4.){float gr=vn(vec2(q.x*.035,q.y*.9))+.3*vn(vec2(q.x*.12,q.y*1.8));if(abs(fract(gr*4.)-.5)<.1)s-=1.;if(h2(floor(q*vec2(.25,1.)))>.96)s+=1.;}
  else if(uKind==5.){if(mod(px.x,4.)<1.)s-=1.;if(abs(q.y+79.)<1.4||abs(q.y+74.)<1.4)tint=vec3(.2,.52,.5);}
  i=clamp(i+int(s),0,4);vec3 c=uTone[i]*tint;if(uKind==2.&&abs(q.y-22.)<2.6)c=abs(q.y-22.)>1.8?H(0x0a2625):i<2?H(0xcf7a00):H(0xe89a28);
  if(uKind==1.){
    if(l>1.0&&N.z>.45)c=H(0xfff5e6);
    float r=length(d*vec2(.8,1.));if(r<uHalo*13.&&(r<uHalo*9.||chk))c=mix(c,H(0xc03040),.45);
    if(uScar>.01){float sx=abs(d.x+d.y*.25);if(sx<1.1&&abs(d.y)<6.5)c=mix(c,sx<.5?H(0xfff2ea):H(0xf3c4b4),uScar);else if(sx<1.7&&abs(d.y)<7.)c=mix(c,H(0xc97a62),uScar);}
  }
  if(uBlood>.01){float m=blood(d);if(m>0.)c=wet(m,d,l);
    else if(uSplat>.01){vec2 g=floor(d/2.6);float r=h2(g+31.);vec2 o=(fract(d/2.6)-.5)*2.6;if(r>.9&&length(g*2.6)<uSplat*(16.+30.*h2(g+5.))&&length(o)<.4+.9*h2(g+2.))c=o.x<-.2&&o.y>.2?H(0xe0485a):H(0x8f1220);}}
  if(uKind==1.&&uSlit>.01&&abs(d.y)<7.){float sx=abs(d.x+d.y*.25),w=2.1*sqrt(max(0.,1.-d.y*d.y/49.));if(sx<w*.62)c=H(0x230206);else if(sx<w+.3)c=d.x<0.?H(0xf0808a):H(0xc8384a);}
  c=mix(c,c*vec3(.55,.6,.85),uDusk);gl_FragColor=vec4(c,1.);}`;
const S={uHull:{value:0},uLight:{value:new THREE.Vector3(.55,.75,.6)},uW:{value:new THREE.Vector2(W.x,W.y)}};
for(const k of ['uTime','uLegY','uSlit','uBlood','uDrip','uSeat','uSplat','uPool','uHalo','uScar','uDusk'])S[k]={value:0};
const hullU={uHull:{value:1}};
const hullMat=new THREE.ShaderMaterial({uniforms:hullU,vertexShader:VS,fragmentShader:'void main(){gl_FragColor=vec4(.13,.055,.05,1.);}',side:THREE.BackSide});
const toon=(tone,kind)=>new THREE.ShaderMaterial({uniforms:{...S,uTone:{value:tone},uKind:{value:KIND[kind]}},vertexShader:VS,fragmentShader:FS});
const lathe=(pts,n=56)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),n);
function solid(geo,mat,grp){const g=new THREE.Group();g.add(new THREE.Mesh(geo,mat),new THREE.Mesh(geo,hullMat));grp.add(g);return g;}
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t;};
const plane=(t,w,h,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.5}));m.position.z=z;return m;};
// puddle on the floor: flat ellipse with a ragged edge, a lit rim and rings under the pour
const POOL=NOISE+/*glsl*/`varying vec2 vP;uniform float uPool,uTime;void main(){vec2 e=vP/vec2(40.,8.5);float r=length(e)+.3*(vn(vP*vec2(.12,.4))-.5),R=uPool;if(R<.02||r>R)discard;
  vec3 c=r>R-.07?H(0x560610):H(0x8f1220);float g=fract(length(vP*vec2(1.,3.6))*.075-uTime*2.6);if(r<R-.07){if(g<.16&&length(e)<R*.75)c=H(0xc8283a);if(vP.y>0.&&r>R-.2&&vn(vP*vec2(.2,.6))>.5)c=H(0xe0485a);if(vn(vP*vec2(.1,.7)+20.)>.78)c=H(0xffb3b0);}gl_FragColor=vec4(c,1.);}`;
export function makeExterior(TL){
  const B=TL.beats,D=TL.duration,BEAT=60/TL.bpm;
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-67.5,67.5,120,-120,-400,400);
  const bg=plane(cv(400,600,kitchen),200,300,-200);bg.position.set(0,6,-200);scene.add(bg);
  const leg=new THREE.Group();scene.add(leg);const skin=toon(SKIN,'skin');
  const thigh=solid(lathe([[31,-90],[33,-50],[31,-10],[27,25],[24,42],[20,50],[0,56]]),skin,leg);thigh.rotation.z=-Math.PI/2+.05;thigh.position.set(-14,17,0);
  const knee=solid(new THREE.SphereGeometry(24.5,40,28),skin,leg);knee.scale.set(1,1.04,1);knee.position.set(29,13,3);
  const shin=solid(lathe([[10,-100],[11,-84],[15,-66],[20.5,-44],[23,-26],[22,-10],[20,2],[0,12]]),skin,leg);shin.position.set(31,4,-2);shin.rotation.z=-.03;
  const sock=solid(lathe([[12.4,-104],[12.6,-88],[13.6,-73],[14.2,-70],[12,-69]]),toon(SOCK,'sock'),leg);sock.position.set(31,4,-1);sock.rotation.z=-.03;
  const short=solid(lathe([[41,-80],[40,-20],[38,-3]]),toon(CLOTH,'cloth'),leg);short.rotation.z=-Math.PI/2+.05;short.position.set(-40,17,1);
  const hem=solid(lathe([[38.2,-3],[39,0],[38.6,4],[34,4.5]]),toon(HEM,'hem'),leg);hem.rotation.z=-Math.PI/2+.05;hem.position.set(-40,17,1);
  const sneaker=plane(cv(112,56,shoe),56,28,60);sneaker.position.set(42,-97,60);scene.add(sneaker);
  const wood=toon(WOOD,'wood'),stool=new THREE.Group();scene.add(stool);const box=(w,h,d,x,y,z,rx=0)=>{const m=solid(new THREE.BoxGeometry(w,h,d),wood,stool);m.position.set(x,y,z);m.rotation.x=rx;};
  box(86,13,50,-52,-27,0,.28);box(9,72,10,-26,-68,-10);box(9,72,10,-78,-68,-10);box(60,6,8,-50,-78,-30);
  const shade=plane(cv(220,20,c=>{for(let y=0;y<20;y++){const w=220*Math.sqrt(1-((y-10)/10.4)**2);c.fillStyle='#151816';c.fillRect(110-w/2,y,w,1);}}),110,10,-150);shade.position.set(6,-107,-150);scene.add(shade);
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(120,34),new THREE.ShaderMaterial({uniforms:S,vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:POOL,transparent:true}));pool.position.set(-8,FLOOR,-100);scene.add(pool);
  const kt=cv(52,256,knife),km=new THREE.ShaderMaterial({uniforms:{uMap:{value:kt},uClip:{value:-999},uStain:{value:0},uTime:S.uTime},transparent:true,side:THREE.DoubleSide,
    vertexShader:'varying vec2 vU;varying float vY;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:NOISE+/*glsl*/`varying vec2 vU;varying float vY;uniform sampler2D uMap;uniform float uClip,uStain,uTime;void main(){vec4 c=texture(uMap,vU);if(c.a<.5||vY<uClip)discard;
      vec2 p=floor(vU*vec2(52.,256.));float top=62.+26.*vn(vec2(p.x*.35,2.))-uTime*14.;                             // stain slides toward the point
      if(uStain>.5&&p.y<top&&c.r>.3){float f=vn(p*vec2(.3,.06)+4.);c.rgb=p.y>top-3.?H(0x560610):f>.68?H(0xe0485a):f>.4?H(0xa3121f):f>.24?H(0x7d0e1a):c.rgb;}gl_FragColor=c;}`});
  const kn=new THREE.Mesh(new THREE.PlaneGeometry(26,128),km);kn.renderOrder=5;scene.add(kn);
  const beat=e=>Math.exp(-(((e-B.pull)/BEAT)%1)*2.6);                   // heart pulse, locked to the music: 1 on the beat, falling to .07
  function update(t){
    const after=t>B.wipeOut-.3;S.uTime.value=t;
    const fall=seg(t,0,B.impact),pull=easeIn(seg(t,B.pull,B.pull+.3)),back=seg(t,B.loop,D);
    let y=lerp(W.y+38,W.y-17,easeIn(fall))+170*pull;if(after)y=lerp(W.y+205,W.y+38,smooth(back));
    const wob=t>B.impact&&t<B.pull?Math.sin((t-B.impact)*70)*.07*Math.exp(-(t-B.impact)*7):0;
    kn.position.set(W.x+9.5,y+64,90);kn.rotation.z=wob;km.uniforms.uClip.value=W.y-1;km.uniforms.uStain.value=!after&&t>B.pull?1:0;
    const hit=t>=B.impact?Math.exp(-(t-B.impact)*9):0;
    leg.position.y=S.uLegY.value=t<2?-5*hit*Math.cos((t-B.impact)*30):0;
    if(!after){S.uSlit.value=t>B.pull+.1?1:0;S.uBlood.value=.5*easeOut(seg(t,B.impact,B.impact+.2))+.5*easeOut(seg(t,B.pull,B.pull+.3));
      S.uDrip.value=.24*smooth(seg(t,B.impact+.08,B.pull))+.76*smooth(seg(t,B.pull,B.pull+.95));
      S.uSeat.value=easeOut(seg(t,B.pull+.45,B.crash+.2));S.uSplat.value=easeOut(seg(t,B.pull,B.pull+.35));S.uPool.value=easeOut(seg(t,B.pull+.85,B.crash+.5))*1.05;
      S.uHalo.value=easeOut(seg(t,B.bloom,B.crash));S.uScar.value=0;}
    else{for(const k of ['uSlit','uBlood','uDrip','uSeat','uSplat','uPool'])S[k].value=0;S.uHalo.value=.75*(1-smooth(seg(t,B.pullback,B.settle+.5)));S.uScar.value=1-smooth(seg(t,B.loop-.4,B.loop+.2));}
    // days passing: three soft dusk pulses after the anatomy
    const dl=after?seg(t,B.pullback+.3,B.settle+.6):0,du=S.uDusk.value=dl>0&&dl<1?.55*Math.max(0,Math.sin(dl*Math.PI*6)):0;bg.material.color.setRGB(1-.45*du,1-.4*du,1-.15*du);sneaker.material.color.copy(bg.material.color);
    // camera: slow creep, then an accelerating crash zoom into the wound with a roll; mirrored on the way out
    let k=after?1-easeOut(seg(t,B.pullback-.15,B.settle)):easeIn(seg(t,B.crash,B.wipeIn+.1));
    const creep=after?0:smooth(seg(t,.5,B.crash))*.1;const z=Math.exp(Math.log(1+creep)*(1-k)+Math.log(9)*k);
    const f=clamp((z-1)/1.2),cx=W.x*smooth(f)*.98,cy=lerp(0,W.y,smooth(f)),sh=hit>.05&&t<1?Math.round(4*hit*Math.sin(t*90)):0;
    cam.zoom=z;cam.position.set(cx,cy+sh,0);cam.rotation.z=.35*k;cam.updateProjectionMatrix();hullU.uHull.value=1.05/z;bg.position.x=cx*.35;
    const toCell=(x,y)=>{const dx=(x-cx)*z,dy=(y-cy-sh)*z,c=Math.cos(-cam.rotation.z),s=Math.sin(-cam.rotation.z);return [(67.5+dx*c-dy*s)*PX,(120-(dx*s+dy*c))*PX];};
    return {z,k,toCell};
  }
  // ---------- flying blood: jet, drips, falling rope, splashes. Every drop is a closed-form throw, so any frame can be drawn alone ----------
  const LAND=B.pull+.62;                                               // the first stream leaves the seat edge
  function flyingBlood(P,t,info){
    if(t<B.impact||t>B.wipeIn+.3)return;const drops=[],put=(x,y,r)=>{const [a,b]=info.toCell(x,y);drops.push([a,b,r*PX*info.z]);},
      fly=(x,y,r,vx,vy)=>{const v=Math.hypot(vx,vy)||1,n=Math.min(5,1+v*.035);for(let q=0;q<n;q++)put(x-vx/v*q*r*.95,y-vy/v*q*r*.95,r*(1-q/n*.75));};       // teardrop: a tail behind the head
    for(let i=0;i<46;i++){const a=t-B.impact,vx=(rnd(i)-.5)*150,vy=40+130*rnd(i+5),y=W.y+vy*a-G*a*a;if(a<.6&&y>FLOOR)fly(W.x+vx*a,y,.4+.7*rnd(i+9),vx,vy-2*G*a);}        // burst on impact
    for(let i=0;i<26;i++){const a=t-B.pull-.04-rnd(i)*.12;if(a>0){const v=90+90*rnd(i+4),vx=(rnd(i+8)-.5)*50,y=W.y+20*rnd(i+3)+v*a-.5*G*a*a;if(y>FLOOR)fly(W.x+vx*a,y,.5+.7*rnd(i),vx,v-G*a);}}  // flung up by the blade
    for(let i=0;i<440;i++){const e=B.pull+.1+i*.005,a=t-e;if(a<=0)break;const p=beat(e)*(1-.25*seg(e,B.pull,B.wipeIn)),side=i%8==3?-1:1,sp=.72+.5*rnd(i);          // the pulsing jet
      const vx=side*(14+66*p)*sp,vy=(16+104*p)*(.7+.5*rnd(i+70)),x=W.x+1+vx*a,y=W.y+vy*a-.5*G*a*a,r=(.55+1.15*p)*(.55+.75*rnd(i+4)**2)*(side<0?.7:1)*(1+.5*Math.exp(-a*9));
      if(y>FLOOR-3*rnd(i+2))fly(x,y,r,vx,vy-G*a);
      else{const g=a-(vy+Math.sqrt(vy*vy+2*G*(W.y-FLOOR)))/G;if(g>0&&g<.2&&i%2)put(x+(i%4>1?9:-9)*g*4,FLOOR+42*g-210*g*g,.5);}}
    for(const [x,y0,s] of [[-20,SEAT,0],[-9.6,SEAT,.07],[-4,-14,-.1],[1,-13,.05],[-27,SEAT,.2]])for(let i=0;i<26;i++){const e=LAND+s+i*(.13+.05*rnd(s*90+3)),a=t-e;if(a<=0)break;          // drips from the edges
      const y=y0-.5*G*a*a;if(y>FLOOR)for(let q=0;q<3;q++)put(x+.5*rnd(i),y+q*1.1*Math.min(1,a*6),1.15-.32*q);
      else{const g=a-Math.sqrt(2*(y0-FLOOR)/G);if(g<.22)for(const v of [-1,1])put(x+v*34*g,FLOOR+55*g-260*g*g,.55);}}
    const rope=t-LAND;if(rope>0){const len=Math.min(SEAT-FLOOR,.5*G*rope*rope);for(let q=0;q<len;q+=.55){const w=(1.25-.5*q/70)*(.75+.5*Math.sin(q*.16-t*26)*.5+.45*beat(t-q*.003));put(-14.5+.7*Math.sin(q*.09+t*7),SEAT-q,w);}  // the pour itself
      if(len>66)for(let i=0;i<9;i++){const g=((t*3.1+rnd(i))%1)*.24;put(-14.5+(rnd(i+Math.floor(t*3.1+rnd(i))*7)-.5)*120*g,FLOOR+70*g-290*g*g,.6);}}
    // three passes so neighbours merge into one liquid: dark rim, body, highlight
    const blob=(x,y,r,k)=>{const n=Math.max(0,Math.round(r));for(let q=-n;q<=n;q++){const w=Math.round(Math.sqrt(Math.max(0,r*r-q*q)));P(x-w,y+q,2*w+1,1,k);}};
    for(const [x,y,r] of drops)blob(x,y,r+1,'#560610');for(const [x,y,r] of drops)blob(x,y,r,'#a3121f');
    for(const [x,y,r] of drops)if(r>=1.6){const h=Math.max(1,Math.round(r*.4));P(x-r*.45,y-r*.5,h,h,r>2.6?'#ffb3b0':'#e0485a');}
  }
  // 270x480 pixel FX: blood, impact burst, shock arc, speed ticks, target reticle
  function fx(c,t,info){c.clearRect(0,0,270,480);const [wx,wy]=info.toCell(W.x,W.y),P=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h);};
    flyingBlood(P,t,info);
    const h=t-B.impact;
    if(h>=0&&h<.34){const k=easeOut(h/.34);for(let i=0;i<11;i++){const a=-Math.PI*(.02+i/10*.96),r0=24+72*k,L=28*(1-k)+5;for(let q=0;q<L;q++){const w=i%2?3:q<L*.6?5:3;P(wx+Math.cos(a)*(r0+q),wy+Math.sin(a)*(r0+q),w,w,i%2?'#ffffff':'#f7e3a0');}}
      for(let a=-2.9;a<-.25;a+=.008){const r=40+92*k;P(wx+Math.cos(a)*r,wy+Math.sin(a)*r,2,2,'#ffffff');if(k<.7)P(wx+Math.cos(a)*(r-7),wy+Math.sin(a)*(r-7),1,1,'#f7e3a0');}}
    if(t<B.impact)for(let i=0;i<11;i++){const x=wx-44+i*9+rnd(i)*6,y=((rnd(i+3)*300+t*1800)%260)-40;P(x,y,i%3?1:2,30+rnd(i)*44,'#ffffff');}
    const r=t-B.reticle;if(r>=0&&t<B.wipeIn+.05){const k=easeOut(clamp(r/.16)),R=lerp(68,26,k)*Math.max(1,Math.sqrt(info.z)),rot=(1-k)*.8,arm=Math.max(8,R*.42),co=Math.cos(rot),si=Math.sin(rot);if(!(r>.2&&r<.24))
      for(const [o,k2] of [[2,'#0a2a22'],[0,'#d8fff0']])for(let i=0;i<4;i++){const sx=i%3?1:-1,sy=i<2?-1:1;for(let q=0;q<arm;q++)for(const [x,y] of [[sx*(R-q),sy*R],[sx*R,sy*(R-q)]])P(wx+x*co-y*si+o-1,wy+x*si+y*co+o-1,2,2,k2);}}
    const cz=t<B.worst+.9?seg(t,B.crash,B.wipeIn):0,cb=t>B.wipeOut?1-seg(t,B.pullback-.1,B.settle-.2):0,s=Math.max(cz>0?1:0,cb>0&&cb<1?.7:0);
    if(s)for(let i=0;i<34;i++){const a=i/34*6.283+rnd(i),r0=92+((rnd(i+9)*160+(cz>0?-1:1)*t*600)%120+120)%120,L=16+rnd(i)*28;for(let q=0;q<L;q++)P(135+Math.cos(a)*(r0+q),240+Math.sin(a)*(r0+q)*1.5,i%3?1:2,i%3?1:2,'#ffffff');}
  }
  return {scene,cam,update,fx};
}
