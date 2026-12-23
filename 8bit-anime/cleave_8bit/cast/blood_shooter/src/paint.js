// Small pixel-art sculpting kit shared by both characters: a part = outline -> inflated height + muscle bumps -> normals -> flat tones, with an ink rim.
import {clamp,lerp} from './util.js';
export const INK='#120a10';
export const spline=(P,m=6,open=false)=>{const o=[],n=P.length,at=i=>open?P[clamp(i,0,n-1)]:P[(i+n*2)%n];for(let i=0;i<(open?n-1:n);i++)for(let j=0;j<m;j++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),k=j/m;o.push([0,1].map(q=>b[q]+.5*k*(c[q]-a[q]+k*(2*a[q]-5*b[q]+4*c[q]-d[q]+k*(3*(b[q]-c[q])+d[q]-a[q])))));}if(open)o.push(P[n-1].slice(0,2));return o;};
const hex=k=>[1,3,5].map(i=>parseInt(k.slice(i,i+2),16));
export const mixc=(a,b,k)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('');};
const TH=[.12,.38,.57,.86,.955];
export function makePaint(w,h){
  const buf=new Array(w*h).fill(null),S={L:[.44,-.6,.67],glow:null};
  const set=(x,y,k)=>{x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<w&&y<h)buf[y*w+x]=k;},get=(x,y)=>x>=0&&y>=0&&x<w&&y<h?buf[y*w+x]:null;
  function polyMask(P){const m=new Uint8Array(w*h);for(let y=0;y<h;y++){const Y=y+.5,X=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>Y)!=(d>Y))X.push((c-a)*(Y-b)/(d-b)+a);}X.sort((a,b)=>a-b);
      for(let i=0;i+1<X.length;i+=2)for(let x=Math.max(0,Math.ceil(X[i]-.5));x<=Math.min(w-1,Math.floor(X[i+1]-.5));x++)m[y*w+x]=1;}return m;}
  function limbMask(C){const m=new Uint8Array(w*h),H=new Float32Array(w*h);for(const [a,b,r] of C)for(let y=Math.max(0,Math.floor(b-r));y<=Math.min(h-1,b+r);y++)for(let x=Math.max(0,Math.floor(a-r));x<=Math.min(w-1,a+r);x++){const q=r*r-(x+.5-a)**2-(y+.5-b)**2;if(q>0){m[y*w+x]=1;H[y*w+x]=Math.max(H[y*w+x],Math.sqrt(q));}}return [m,H];}
  function box(m){let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return [x0,y0,x1,y1];}
  // o: ramp dark->light, R inflate radius, bumps [x,y,rx,ry,angle,height], bias, rim colour or null, blur passes, clip mask, flat colour, post(x,y,i,l)->tone index or colour
  function lay(m,H0,o){const [x0,y0,x1,y1]=box(m);if(x1<x0)return m;const H=new Float32Array(w*h),R=o.R||8;
    if(o.clip)for(let i=0;i<w*h;i++)m[i]=m[i]&&o.clip[i]?1:0;
    const rim=o.rim===undefined?INK:o.rim;
    if(rim)for(let y=Math.max(0,y0-1);y<=Math.min(h-1,y1+1);y++)for(let x=Math.max(0,x0-1);x<=Math.min(w-1,x1+1);x++)if(!m[y*w+x]&&(x&&m[y*w+x-1]||x<w-1&&m[y*w+x+1]||y&&m[y*w+x-w]||y<h-1&&m[y*w+x+w]))set(x,y,rim);
    if(o.flat){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(m[y*w+x])set(x,y,o.flat);return m;}
    if(H0)H.set(H0);else{const d=new Float32Array(w*h).fill(0),big=999,q=(x,y)=>x<0||y<0||x>=w||y>=h?big:d[y*w+x];      // picture borders are not edges
      for(let i=0;i<w*h;i++)d[i]=m[i]?big:0;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(m[y*w+x])d[y*w+x]=Math.min(d[y*w+x],q(x-1,y)+1,q(x,y-1)+1,q(x-1,y-1)+1.41,q(x+1,y-1)+1.41);
      for(let y=y1;y>=y0;y--)for(let x=x1;x>=x0;x--)if(m[y*w+x])d[y*w+x]=Math.min(d[y*w+x],q(x+1,y)+1,q(x,y+1)+1,q(x+1,y+1)+1.41,q(x-1,y+1)+1.41);
      for(let i=0;i<w*h;i++)if(m[i]){const k=1-Math.min(1,d[i]/R);H[i]=R*(o.puff??.8)*Math.sqrt(1-k*k);}}
    if(o.bumps)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(!m[i])continue;let z=0;for(const [a,b,rx,ry,an,hh] of o.bumps){const c=Math.cos(an),s=Math.sin(an),dx=x+.5-a,dy=y+.5-b,u=(dx*c+dy*s)/rx,v=(-dx*s+dy*c)/ry,r=u*u+v*v;if(r<1)z=Math.max(z,hh*Math.sqrt(1-r));}H[i]+=z;}
    for(let p=0;p<(o.blur??2);p++){const s=H.slice();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(!m[i])continue;let a=s[i]*2,n=2;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,Y=y+v;if(X<0||Y<0||X>=w||Y>=h||!m[Y*w+X])continue;a+=s[Y*w+X];n++;}H[i]=a/n;}}
    const at=(x,y,i)=>x<0||y<0||x>=w||y>=h||!m[y*w+x]?H[i]-(x<0||y<0||x>=w||y>=h?0:.9):H[y*w+x],K=o.ramp,mt=K.length-1;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(!m[i])continue;let nx=(at(x-1,y,i)-at(x+1,y,i))*.5,ny=(at(x,y-1,i)-at(x,y+1,i))*.5;const n=Math.hypot(nx,ny,1);nx/=n;ny/=n;const nz=1/n;
      const l=nx*S.L[0]+ny*S.L[1]+nz*S.L[2]+(o.bias||0)+(o.grad?o.grad(x,y):0);let t=0;while(t<TH.length&&l>TH[t])t++;t=Math.min(t,mt);let k=o.post?o.post(x+.5,y+.5,t,l):t;if(typeof k==='number')k=K[clamp(Math.round(k),0,mt)];
      if(S.glow&&!o.noglow){const [gx,gy,gr,gk]=S.glow,dx=gx-x,dy=gy-y,q=Math.hypot(dx,dy)||1,f=(nx*dx/q+ny*dy/q)*1.2-(q/gr)*.55;if(f>.12)k=mixc(k,'#ff3a2c',gk*(f>.4?.62:.36));}
      set(x,y,k);}
    return m;}
  const part=(P,o={})=>lay(polyMask(o.sharp?P:spline(P)),null,o);
  const limb=(P,o={})=>{const C=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<=16;j++)C.push([0,1,2].map(q=>lerp(P[i][q],P[i+1][q],j/16)));const [m,H]=limbMask(C);return lay(m,H,{blur:1,...o});};
  function stroke(P,w0,w1,col,{clip,wm}={}){const C=P.length>2?spline(P,10,true):P,n=[];let L=0;for(let i=0;i<C.length-1;i++){const d=Math.hypot(C[i+1][0]-C[i][0],C[i+1][1]-C[i][1]);n.push(d);L+=d;}let s=0;
    for(let i=0;i<C.length-1;i++){for(let q=0;q<n[i];q+=.4){const k=(s+q)/L,x=lerp(C[i][0],C[i+1][0],q/n[i]),y=lerp(C[i][1],C[i+1][1],q/n[i]),r=(wm?(k<.5?lerp(w0,wm,k*2):lerp(wm,w1,k*2-1)):lerp(w0,w1,k))/2;
        for(let b=Math.floor(y-r);b<=y+r;b++)for(let a=Math.floor(x-r);a<=x+r;a++)if(r<.75?a===Math.floor(x)&&b===Math.floor(y):Math.hypot(a+.5-x,b+.5-y)<=r)if(!clip||clip[b*w+a])set(a,b,col);}s+=n[i];}}
  // one lock of hair: root, tip, half width, sideways bend; lit on its upper edge, dark at the root, one strand line
  function lock([rx,ry,tx,ty,wd,c=0],K,{rim=K[0],dim=0,clip,flat,soft=0}={}){const L=Math.hypot(tx-rx,ty-ry),ax=(tx-rx)/L,ay=(ty-ry)/L,m=new Uint8Array(w*h),T=new Map();const side=(-ay*S.L[0]+ax*S.L[1])>0?1:-1;
    for(let y=Math.max(0,Math.floor(Math.min(ry,ty)-wd-8));y<=Math.min(h-1,Math.max(ry,ty)+wd+8);y++)for(let x=Math.max(0,Math.floor(Math.min(rx,tx)-wd-8));x<=Math.min(w-1,Math.max(rx,tx)+wd+8);x++){const dx=x+.5-rx,dy=y+.5-ry,u=(dx*ax+dy*ay)/L;if(u<-.1||u>1)continue;
      const v=((-dx*ay+dy*ax)-c*Math.sin(clamp(u)*3.14))*side,hw=wd*(u<.12?Math.sqrt(Math.max(0,1-((.12-u)/.22)**2)):1)*Math.pow(1-Math.max(0,u),.72);if(Math.abs(v)>hw)continue;const i=y*w+x;if(clip&&!clip[i])continue;m[i]=u<.16&&soft?2:1;const q=v/hw;
      let t=q>.5?3:q>-.35?2:1;if(q>.62&&u>.16&&u<.62)t=4;if(u<.12)t=Math.min(t,1);if(u>.9)t=Math.min(t,2);if(Math.abs(q-.02-.25*Math.sin(u*3))<.55/hw&&u>.1&&u<.8)t=1;T.set(i,Math.max(1,t-dim));}
    if(flat){for(const i of T.keys())buf[i]=flat;return m;}
    if(rim)for(const i of T.keys()){if(m[i]===2)continue;const x=i%w,y=i/w|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<w&&Y<h&&!m[Y*w+X]&&(!clip||clip[Y*w+X]))set(X,Y,rim);}}
    for(const [i,t] of T)buf[i]=K[t];return m;}
  const blit=g=>{const D=g.createImageData(w,h);for(let i=0;i<w*h;i++)if(buf[i]){const c=hex(buf[i]);D.data[i*4]=c[0];D.data[i*4+1]=c[1];D.data[i*4+2]=c[2];D.data[i*4+3]=255;}g.putImageData(D,0,0);};
  return {S,set,get,part,limb,stroke,lock,polyMask,blit,w,h};
}
