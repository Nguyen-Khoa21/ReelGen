import * as THREE from 'three';
import {drawHud,text} from './hud.js';
import {blade} from './slashes.js';
import {seg,smooth,easeOut,lerp,rnd} from './util.js';
THREE.ColorManagement.enabled=false;                                   // palette hex in = palette hex out
const TL=await(await fetch('./timeline.json')).json(),B=TL.beats,D=TL.duration;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setPixelRatio(1);R.setSize(1080,1920,false);document.body.appendChild(R.domElement);
const rt=(w,h)=>new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false});
const rtExt=rt(270,480),rtAna=rt(270,480);                             // one pixel grid for the whole film: 4 px blocks at 1080x1920
const layer=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;return {c:c.getContext('2d',{willReadFrequently:true}),t};};
const hud=layer(270,480),fx=layer(270,480);
const ONLY=new URLSearchParams(location.search).get('only')||'';           // ?only=ext or ?only=ana loads one half, so each can be tested alone
const {makeExterior,W}=ONLY==='ana'?{}:await import('./exterior.js'),{makeAnatomy}=ONLY==='ext'?{}:await import('./anatomy.js');
const ext=makeExterior?makeExterior(TL,R):null,ana=makeAnatomy?makeAnatomy(B):null;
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
  if(t<B.rewind)return B.clot-.2+(t-B.worst)*.3;if(t<B.slow)return lerp(B.clot-.08,B.slow,smooth(seg(t,B.rewind+.04,B.slow-.04)));return t;}
window.renderFrame=(n,q=.92)=>{const t=n/TL.fps;
  const inA=t>=B.wipeIn&&t<B.wipeOut+.24;
  F.uT.value=t;F.uWipe.value=t<B.wipeOut?easeOut(seg(t,B.wipeIn,B.wipeIn+.2))*1.1:1.1*(1-smooth(seg(t,B.wipeOut,B.wipeOut+.22)));F.uGlow.value=F.uWipe.value>0&&F.uWipe.value<1.05?1:0;
  F.uVhs.value=t>=B.rewind&&t<B.slow?1:0;
  let info=null;const showE=t<B.wipeIn+.25||t>=B.wipeOut;
  if(showE&&ext){info=ext.update(t);ext.fx(fx.c,t,info);fx.t.needsUpdate=true;F.uBend.value=info.bend||0;F.uFlash.value=info.flash||0;F.uC.value.set(...info.toCell(W.x,W.y));R.setRenderTarget(rtExt);R.render(ext.scene,ext.cam);}
  if(inA&&ana){const tt=tissueTime(t);ana.update(tt);ana.camera(tt);R.setRenderTarget(rtAna);R.render(ana.scene,ana.cam);}
  const bright=true;                                                      // dark outline round all lettering, so sparks and blood never eat it
  drawHud(hud.c,t,TL,id=>id==='ext'?(info?info.toCell(W.x,W.y).map(Math.round):null):ana?ana.target(id):null,bright);hud.t.needsUpdate=true;
  R.setRenderTarget(null);R.render(post,pc);return R.domElement.toDataURL('image/jpeg',q);};
// ---------- thumbnail: the slash breaks on the armour (settings: "cover" in timeline.json) ----------
window.renderCover=()=>{const C=TL.cover,o=document.createElement('canvas');o.width=270;o.height=480;const g=o.getContext('2d');g.imageSmoothingEnabled=false;
  const P=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
  const info=ext.update(C.t,C.cam);fx.c.clearRect(0,0,270,480);fx.t.needsUpdate=true;F.uBend.value=F.uFlash.value=0;R.setRenderTarget(rtExt);R.render(ext.scene,ext.cam);
  F.uWipe.value=F.uGlow.value=F.uVhs.value=0;hud.c.clearRect(0,0,270,480);hud.t.needsUpdate=true;R.setRenderTarget(null);R.render(post,pc);g.drawImage(R.domElement,0,0,270,480);
  const [hx,hy]=info.toCell(W.x+C.hit[0],W.y+C.hit[1]),A=-C.slash.a*Math.PI/180,L=C.slash.len;
  // sparks: thrown back off the plate, brightest at the root
  const S=[];for(let i=0;i<C.sparks;i++){const a=A+(rnd(i+3)-.5)*3.5,r0=8+16*rnd(i+4),l=10+78*rnd(i+5)**1.6,w=1+2.6*rnd(i+6)**2;S.push([a,r0,l,w]);}
  const ray=(grow,col)=>{for(const [a,r0,l,w] of S)for(let q=0;q<l;q+=.7){const u=q/l,h=w*Math.sin(Math.PI*Math.min(1,u*.8+.12))+grow,x=hx+Math.cos(a)*(r0+q),y=hy+Math.sin(a)*(r0+q)+.004*q*q*Math.abs(Math.cos(a));P(x-h/2,y-h/2,h,h,typeof col==='string'?col:col(u));}};
  ray(2,'#5a1c10');ray(0,u=>u<.3?'#fff6d8':u<.65?'#ffd45a':'#ff8a24');
  const star=(r,k)=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const a=Math.atan2(y,x),d=Math.hypot(x,y);if(d<r*(.34+.66*Math.pow(Math.abs(Math.cos(a*4+.5)),7)))P(hx+x,hy+y,1,1,k);}};
  star(C.star+5,'#ff8a24');star(C.star,'#ffe27a');star(C.star-7,'#ffffff');
  blade(P,hx+Math.cos(A)*(L/2-6),hy+Math.sin(A)*(L/2-6),A,L,C.slash.w,1);
  for(const [w,s,ty,col] of C.text){const n=document.createElement('canvas');n.width=270;n.height=7*s+16;const m=n.getContext('2d');m.translate(Math.round((270-(w.length*6-1)*s)/2),6);m.scale(s,s);
    for(let y=-4;y<=7;y++)for(let x=-4;x<=4;x++)if(x*x+Math.min(y*y,(y-3)**2)<=18)text(m,w,x/s,y/s,'#0a0808');text(m,w,0,0,col);g.drawImage(n,0,ty-6);}
  return o.toDataURL('image/png');};
R.debug.onShaderError=(gl,p,v,f)=>{for(const s of [v,f]){const l=gl.getShaderInfoLog(s);if(l)console.error('SHADER error '+l);}};
window.renderFrame(0);window.ready=true;
if(!navigator.webdriver){const s=performance.now();R.setAnimationLoop(()=>window.renderFrame(Math.floor((performance.now()-s)/1000*TL.fps)%TL.frames));}
