// Exports the approved Black Flash sprites (imported, never changed) as native-size PNGs for art.py.
import * as THREE from 'three';
import {makeAnatomy} from '/blackflash_8bit/src/anatomy.js';import {makeExterior} from '/blackflash_8bit/src/exterior.js';import {hall,lantern} from '/blackflash_8bit/src/props.js';import {headArt} from '/blackflash_8bit/src/head.js';
THREE.ColorManagement.enabled=false;
const TL=await(await fetch('/blackflash_8bit/timeline.json')).json();
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:false});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setPixelRatio(1);R.setClearColor(0,0);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g);return c;};
const ext=makeExterior(TL),ana=makeAnatomy(TL.beats);
const only=(keep)=>ext.scene.children.forEach(o=>{o.visible=keep.includes(o);});
const groups=ext.scene.children.filter(o=>o.isGroup),[lamp,body,fist]=groups;
function shot(w,h,t,z,cx,cy,keep,aura){const i=ext.update(t,{z,cx,cy,roll:0});only(keep);if(keep.includes(fist))fist.children.forEach(o=>{if(o.isMesh)o.visible=aura;});
  const c=ext.cam;c.left=-w/4;c.right=w/4;c.top=h/4;c.bottom=-h/4;c.updateProjectionMatrix();R.setSize(w,h,false);R.render(ext.scene,c);return R.domElement.toDataURL('image/png');}
function tissue(t){return cv(1080,480,g=>{for(let k=0;k<4;k++){ana.update(t);ana.camera(t);const s=ana.scene;s.traverse(o=>{const u=o.material&&o.material.uniforms;if(u&&u.uCam){u.uCam.value.set(135+(k-1.5)*270,240);u.uZoom.value=1;}});R.setSize(270,480,false);R.render(s,ana.cam);g.drawImage(R.domElement,k*270,0);}}).toDataURL('image/png');}
R.debug.onShaderError=(gl,p,v,f)=>{for(const s of [v,f]){const l=gl.getShaderInfoLog(s);if(l)console.error('SHADER error '+l);}};
window.out={hall:()=>cv(400,600,hall).toDataURL(),lantern:()=>cv(64,128,lantern).toDataURL(),head:()=>headArt().toDataURL(),
  fist:()=>shot(400,240,TL.beats.flash+.2,1.9,40,30,[fist],false),fistAura:()=>shot(400,240,TL.beats.flash+.2,1.9,40,30,[fist],true),fistBlue:()=>shot(400,240,.1,1.9,60,30,[fist],true),
  tissueHurt:()=>tissue(TL.cover.ana),tissueWell:()=>tissue(TL.beats.remodel+1),fistClean:()=>shot(400,240,TL.beats.flash+.01,1.9,40,30,[fist],true),body:()=>shot(400,480,.05,.88,0,40,[body],false)};
window.ready=true;
