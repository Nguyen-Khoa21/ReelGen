import * as THREE from 'three';
// Must run before ANY module builds a THREE.Color, or every palette hex is silently converted to linear and renders dark and oversaturated.
THREE.ColorManagement.enabled=false;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const seg=(t,a,b)=>clamp((t-a)/(b-a));                       // 0..1 progress inside [a,b]
export const smooth=x=>x*x*(3-2*x);
export const easeIn=x=>x*x*x, easeOut=x=>1-(1-x)**3;
export const lerp=(a,b,k)=>a+(b-a)*k;
export const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};
export const keys=(t,ks)=>{                                           // smooth keyframes [[t,v],...]
  if(t<=ks[0][0])return ks[0][1];
  for(let i=1;i<ks.length;i++)if(t<=ks[i][0])return lerp(ks[i-1][1],ks[i][1],smooth(seg(t,ks[i-1][0],ks[i][0])));
  return ks[ks.length-1][1];};
