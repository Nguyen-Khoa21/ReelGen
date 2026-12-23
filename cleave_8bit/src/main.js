import * as THREE from 'three';
import {makeAnatomy} from './anatomy.js';import {makeExterior,W} from './exterior.js';import {drawHud,text} from './hud.js';import {drawCaster,CW,CH,OX} from './caster.js';import {blade} from './slashes.js';
import {seg,smooth,easeOut,lerp,rnd} from './util.js';
THREE.ColorManagement.enabled=false;                                   // palette hex in = palette hex out
const TL=await(await fetch('./timeline.json')).json(),B=TL.beats,D=TL.duration;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setPixelRatio(1);R.setSize(1080,1920,false);document.body.appendChild(R.domElement);
const rt=(w,h)=>new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false});
const rtExt=rt(270,480),rtAna=rt(270,480);                             // one pixel grid for the whole film: 4 px blocks at 1080x1920
const layer=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;return {c:c.getContext('2d',{willReadFrequently:true}),t};};
const hud=layer(270,480),fx=layer(270,480);
const ext=makeExterior(TL),ana=makeAnatomy(B);
const F={tE:{value:rtExt.texture},tA:{value:rtAna.texture},tF:{value:fx.t},tH:{value:hud.t},uWipe:{value:0},uGlow:{value:0},uVhs:{value:0},uT:{value:0},uBend:{value:0},uFlash:{value:0},uC:{value:new THREE.Vector2()}};
const post=new THREE.Scene(),pc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:F,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:/*glsl*/`varying vec2 vUv;uniform sampler2D tE,tA,tF,tH;uniform float uWipe,uGlow,uVhs,uT,uBend,uFlash;uniform vec2 uC;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 g=floor(vUv*vec2(270.,480.));vec2 uv=(g+.5)/vec2(270.,480.);
  if(uVhs>0.){float row=floor(g.y/3.),f=floor(uT*30.);float band=step(.86,h2(vec2(floor(g.y/22.)-f*2.,f*.1)));uv.x=fract(uv.x+uVhs*((h2(vec2(row,f))-.5)*.02+band*(h2(vec2(row,f+3.))-.5)*.16));}
  vec2 eu=uv;if(uBend!=0.){vec2 o=(g+.5)-vec2(uC.x,480.-uC.y);float q=length(o);eu=clamp((vec2(uC.x,480.-uC.y)+o*(1.+uBend*exp(-q*q/22000.)))/vec2(270.,480.),0.,.9999);eu=(floor(eu*vec2(270.,480.))+.5)/vec2(270.,480.);}   // space bends toward the hit
  vec4 fx=texture(tF,eu);vec3 er=texture(tE,eu).rgb;
  if(uFlash>0.){float l=dot(er,vec3(.35,.5,.15));er=l>.52?vec3(1.):l>.3?vec3(.84,.0,.06):vec3(.04,.03,.03);}                                  // the one impact frame: three flat inks
  vec3 e=mix(er,fx.rgb,step(.5,fx.a)),a=texture(tA,uv).rgb;
  if(uVhs>0.){a.r=texture(tA,uv+vec2(2./270.,0.)).r;a.b=texture(tA,uv-vec2(2./270.,0.)).b;float l=dot(a,vec3(.3,.59,.11));a=mix(a,vec3(l)*vec3(.9,1.02,1.05),.5*uVhs);
    float f=floor(uT*30.);float band=step(.86,h2(vec2(floor(g.y/22.)-f*2.,f*.1)));a+=band*step(.55,h2(vec2(floor(g.x/5.),g.y)+f))*.45;a*=mod(g.y,2.)<1.?.78:1.06;}
  float d=abs(uv.y-.5)*2.;vec3 c=d<uWipe?a:e;
  float dist=abs(d-uWipe)*240.;if(uGlow>0.){if(dist<2.)c=vec3(.95,1.,.97);else if(dist<4.)c=vec3(.55,.95,.82);else if(dist<14.&&mod(g.x+g.y,2.)<1.)c=mix(c,vec3(.45,.9,.75),.55*(1.-dist/14.));}
  vec4 h=texture(tH,(g+.5)/vec2(270.,480.));c=mix(c,h.rgb,step(.5,h.a));gl_FragColor=vec4(c,1.);}`})));
function tissueTime(t){                                                // worst state first, then rewind, then replay
  if(t<B.rewind)return B.bleed+1.9+(t-B.worst)*.35;if(t<B.slow)return lerp(B.bleed+2.04,B.slow,smooth(seg(t,B.rewind+.04,B.slow-.04)));return t;}
window.renderFrame=(n,q=.92)=>{const t=n/TL.fps;
  const inA=t>=B.wipeIn&&t<B.wipeOut+.24;
  F.uT.value=t;F.uWipe.value=t<B.wipeOut?easeOut(seg(t,B.wipeIn,B.wipeIn+.2))*1.1:1.1*(1-smooth(seg(t,B.wipeOut,B.wipeOut+.22)));F.uGlow.value=F.uWipe.value>0&&F.uWipe.value<1.05?1:0;
  F.uVhs.value=t>=B.rewind&&t<B.slow?1:0;
  let info=null;const showE=t<B.wipeIn+.25||t>=B.wipeOut;
  if(showE){info=ext.update(t);ext.fx(fx.c,t,info);fx.t.needsUpdate=true;F.uBend.value=info.bend||0;F.uFlash.value=info.flash||0;F.uC.value.set(...info.toCell(W.x,W.y));R.setRenderTarget(rtExt);R.render(ext.scene,ext.cam);}
  if(inA){const tt=tissueTime(t);ana.update(tt);ana.camera(tt);R.setRenderTarget(rtAna);R.render(ana.scene,ana.cam);}
  const bright=t>B.wipeOut+.2;
  drawHud(hud.c,t,TL,id=>id==='ext'?(info?info.toCell(W.x-2,W.y).map(Math.round):null):ana.target(id),bright||(t>=B.reverse&&t<B.clot));hud.t.needsUpdate=true;
  R.setRenderTarget(null);R.render(post,pc);return R.domElement.toDataURL('image/jpeg',q);};
// ---------- thumbnail: the caster, large and near, throws the slash at the target (settings: "cover" in timeline.json) ----------
window.renderCover=()=>{const C=TL.cover,o=document.createElement('canvas');o.width=270;o.height=480;const g=o.getContext('2d');g.imageSmoothingEnabled=false;
  const P=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));},cut=l=>{for(const [x,y,a,L,w,k] of l)blade(P,x,y,-a*Math.PI/180,L,w,k);};
  const info=ext.update(C.ext,C.cam);ext.fx(fx.c,C.ext,info);fx.t.needsUpdate=true;F.uBend.value=F.uFlash.value=0;R.setRenderTarget(rtExt);R.render(ext.scene,ext.cam);
  F.uWipe.value=F.uGlow.value=F.uVhs.value=0;hud.c.clearRect(0,0,270,480);hud.t.needsUpdate=true;R.setRenderTarget(null);R.render(post,pc);g.drawImage(R.domElement,0,0,270,480);
  // the target: teeth clenched, eye squeezed
  const H=(u,v,w,h,k)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const [a,b]=info.onHead(u+x+.5,v+y+.5);P(Math.floor(a),Math.floor(b),1,1,k);}};
  H(79,108,10,6,'#120a10');H(80,109,9,2,'#ffffff');H(80,112,8,1,'#e8dcd8');H(77,107,2,8,'#9a5344');for(let i=0;i<11;i++)H(74+i,83+i*.42,2,3,'#5c4c8a');H(75,93,10,2,'#cc8268');
  // blood thrown off the main slash, both ways, thickest at the wound
  const [mx,my,ma]=C.behind[0],[wx,wy]=info.toCell(W.x-8,W.y),th=ma*Math.PI/180,D=[];
  for(let i=0;i<C.spray;i++){const f=rnd(i+3)-.5,x0=wx+f*70,y0=my-(x0-mx)*Math.tan(th),up=i%3?1:-1,v=(12+50*rnd(i+40)**1.8)*(1.15-Math.abs(f)),dx=f*1.8+(rnd(i+80)-.3)*.9,r=.7+2.6*rnd(i+120)**2.2,T=4+v*.45,m=Math.ceil(T/1.2);
    for(let j=0;j<m;j++){const e=v-j*1.2;D.push([x0+dx*e,y0-up*e+e*e*.004,r*(1-j/m)]);}}   // long tails, pointing back at the cut
  const dot=(x,y,r,k)=>{const n=Math.round(r);for(let j=-n;j<=n;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j)));P(x-w,y+j,2*w+1,1,k);}};
  for(const [x,y,r] of D)dot(x,y,r+.8,'#560610');for(const [x,y,r] of D)dot(x,y,r,'#c01c2e');for(const [x,y,r] of D)if(r>2.6)P(x-r*.5,y-r*.5,r*.4,r*.4,'#ffb3b0');
  cut(C.behind);
  // the caster, in front of everything
  const q=C.caster.scale,k=document.createElement('canvas');k.width=Math.ceil(CW*q);k.height=Math.ceil(CH*q);drawCaster(k.getContext('2d'),1,C.caster.flick,0,q,C.caster.pose);g.drawImage(k,C.caster.x,C.caster.y);
  const K=(x,y,w,h,c)=>P(C.caster.x+(OX+x)*q,C.caster.y+(8+y)*q,w*q,h*q,c);                                                   // in the caster's own coordinates
  for(let i=0;i<=14;i++){const u=i/14;K(37.4+6.4*u,31.2+2.6*u,1.4,1.7,'#0c0808');K(57.6-8.6*u,30.6+3.4*u,1.4,1.7,'#0c0808');}   // brows driven down to the nose
  for(let i=0;i<=16;i++){const u=i/16,x=38.6+10.6*u,y=45.8-2.6*u*u;K(x,y-.6,1,2.9-1.2*u,'#0c0808');if(i>0&&i<15)K(x,y,.8,1.5-.7*u,'#f4e8e4');}   // one-sided grin
  cut(C.front);
  // lettering: even black outline, and the big word is itself cut in two
  for(const [w,s,ty,col,gap] of C.text){const n=document.createElement('canvas');n.width=270;n.height=7*s+16;const m=n.getContext('2d');m.save();m.translate(Math.round((270-(w.length*6-1)*s)/2),6);m.scale(s,s);
    for(let y=-4;y<=7;y++)for(let x=-4;x<=4;x++)if(x*x+Math.min(y*y,(y-3)**2)<=18)text(m,w,x/s,y/s,'#0a0808');text(m,w,0,0,col);m.restore();
    if(!gap){g.drawImage(n,0,ty-6);continue;}
    for(let x=0;x<270;x++){const c=Math.round(n.height/2+(135-x)*.07);g.drawImage(n,x,0,1,c,x+gap,ty-6-1,1,c);g.drawImage(n,x,c,1,n.height-c,x-gap,ty-6+c+1,1,n.height-c);}
    for(let x=8;x<262;x++){const c=ty-6+Math.round(n.height/2+(135-x)*.07),h=Math.round(3*(1-Math.abs(x-135)/127));P(x,c-1-h/2,1,h+2,'#f2f4f8');if(h>0)P(x,c-h/2,1,h,'#0a0808');}}
  return o.toDataURL('image/png');};
R.debug.onShaderError=(gl,p,v,f)=>{for(const s of [v,f]){const l=gl.getShaderInfoLog(s);if(l)console.error('SHADER error '+l);}};
window.renderFrame(0);window.ready=true;
if(!navigator.webdriver){const s=performance.now();R.setAnimationLoop(()=>window.renderFrame(Math.floor((performance.now()-s)/1000*TL.fps)%TL.frames));}
