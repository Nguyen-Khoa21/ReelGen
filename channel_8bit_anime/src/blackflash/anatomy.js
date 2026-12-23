// Chest cross-section: one fullscreen shader in "tissue space" (270x480 cells, y down) + instanced cell sprites + a pixel-art fist.
import * as THREE from 'three';
import {seg,smooth,easeOut,easeIn,lerp,rnd,keys,clamp} from './util.js';
import {FW,FH,fistArt} from './fist.js';
export const SURF=168, X0=135, RIB=280, RIBB=322, ART=343, PLEURA=362, LUNG=369;
const GX=34,GY=30,OX=-50,OY=352,NX=12,NY=6;                             // air-sac grid: cell size, origin, count
const COMMON=/*glsl*/`
precision highp float;
vec3 H(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h22(vec2 p){return vec2(h2(p),h2(p+37.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
const FRAG=COMMON+/*glsl*/`
varying vec2 vUv;
uniform vec2 uCam;uniform float uZoom,uT,uClock,uGap,uTip,uFist,uDent,uWarp,uRip,uClot,uGran,uMus,uEpi,uScab,uSwell,uRed,uCutOpen,uPulse,uFlow,uFill,uPool,uReach,uHem,uCrack,uCal,uBone,uRemodel,uBr,uFront,uBoltTop,uBoltY,uAura,uRing,uSeal;
uniform sampler2D tSac,tFist;
const float SURF=168.,X0=135.,RIB=280.,RIBB=322.,ART=343.,PLEURA=362.,LUNG=369.;
// voronoi: x=dist to centre, y=dist to border, zw=cell id
vec4 vor(vec2 p,float j){vec2 n=floor(p),f=fract(p),mr;vec2 mid;float md=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mid=n+g;}}
  float b=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;if(dot(r-mr,r-mr)>1e-5)b=min(b,dot(.5*(mr+r),normalize(r-mr)));}
  return vec4(sqrt(md),b,mid);}
float mrow(float x,float y){return (y+3.*sin(x*.02)+1.5*sin(x*.05+1.))/8.6;}
// half width of the tear at tissue height y; every muscle strand frays, and later bridges, on its own
float gap(vec2 q){float d=(q.y-SURF)/112.;if(d>1.||uGap<.01)return 0.;float g=uGap*(1.-.5*max(d,0.)),k=uEpi;
  if(q.y>238.){float r=floor(mrow(q.x,q.y));g+=uGap*(.75*h1(r+3.)-.2)*(1.-smoothstep(0.,1.,uMus));k=smoothstep(0.,1.,clamp(uMus*1.8-h1(r)*.8,0.,1.));}
  else if(q.y>SURF+50.)k=max(uMus,uEpi);
  g*=1.-k;return g>.4?g+(vn(vec2(q.y*.22,3.))-.5)*2.2:0.;}
float pool(float x){float ad=abs(x-X0),lead=sqrt(clamp((uReach-ad)/14.,0.,1.));
  return uPool*((30.+9.*uPulse)*exp(-ad*ad/1000.)+lead*(12.+2.5*sin(ad*.13-uT*9.)*uFlow+1.5*sin(x*.31))+4.*exp(-pow(ad-uReach+14.,2.)/70.)*step(18.,uReach));}
// liquid blood: v runs along the flow, w across it, rim = distance to the liquid's own edge
vec3 liquid(float v,float w,float rim){
  float n=vn(vec2(v*.055,w*.3))+.35*vn(vec2(v*.13+7.,w*.7));
  vec3 c=n>.92?H(0xe0485a):n>.74?H(0xc01c2e):n>.42?H(0xa3121f):H(0x7d0e1a);
  if(rim<1.2)c=H(0x560610);else if(rim>2.2&&rim<4.&&vn(vec2(v*.09,3.))>.42)c=vn(vec2(v*.2,9.))>.66?H(0xffb3b0):H(0xe0485a);
  return c;}
float oval(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}

float crackX(float y){float k=y*.115;return X0+(abs(fract(k)-.5)*4.-1.)*5.5+(h1(floor(k*2.))-.5)*3.;}
// blood vessel seen lengthways. e = distance in from its outer edge, v = signed height, al = along
vec3 tube(float e,float v,float al,float dir,float wall,bool vein){vec3 c;
  if(e<1.2)c=H(0x3e080c);else if(e<2.6)c=v<0.?(vein?H(0xb98aa8):H(0xf6c4b4)):(vein?H(0x8a5a80):H(0xdf8f88));
  else if(e<wall){float u=fract((al+floor(e/1.6)*7.)/12.);c=u<.3?H(0x7a1c3c):v<0.?H(0xd9606c):H(0xb84a58);}
  else if(e<wall+1.)c=H(0x3e080c);
  else{float n=vn(vec2(al*.09+dir*uT*3.4,v*.5));c=vein?(n>.6?H(0x7a1a4a):n>.42?H(0x5c1240):H(0x480c34)):(n>.7?H(0xc01c2e):n>.48?H(0x9a1626):H(0x7d0e1a));}
  return c;}
vec3 spongy(vec2 q){vec4 v=vor(vec2(q.x/11.,q.y/8.5),.85);float r=h2(v.zw);
  if(v.y<.13)return q.y<301.?H(0xf4e6c6):H(0xe2cfa4);if(v.y<.18)return H(0x8a4a3a);
  vec3 c=r>.6?H(0xa8283a):r>.25?H(0x8f1f32):H(0x741628);if(h2(floor(q*.6))>.88)c=H(0xe8b060);else if(h2(floor(q*.7)+9.)>.9)c=H(0xd8505c);return c;}
vec3 cortex(vec2 q,float e){                                           // e = 0 at the outside .. 1 inside
  float row=floor(q.y/2.6);vec3 c=e<.18?H(0xffffff):e<.62?H(0xf6ecd2):H(0xe6d5ac);
  if(fract(q.y/2.6)<.3)c*=.94;float u=(q.x+h1(row)*60.)/22.;if(abs(fract(u)-.5)<.1&&h2(vec2(floor(u),row))>.45)c=H(0xa8895c);   // canals and bone cells
  if(h2(floor(q*vec2(.5,1.)))>.965)c=H(0x8a6a48);return c;}
vec3 cartilage(vec2 q){vec4 v=vor(q/7.5,.8);vec3 c=h2(v.zw)>.5?H(0xd7e8dc):H(0xc6dcd2);if(v.y<.07)c=H(0xeaf6ea);if(v.x<.3)c=H(0x9ec4b8);if(v.x<.19)c=H(0x4f8a84);return c;}
vec3 woven(vec2 q){vec4 v=vor(q/6.,.9);vec3 c=h2(v.zw)>.5?H(0xfff6de):H(0xf0e2bc);if(v.y<.08)c=H(0xd2bd8c);if(v.x<.17)c=H(0x9a7a50);return c;}
// air sacs: walls with capillaries, hollow bowls that light up red when they flood. Offsets and fill levels come from JS.
vec4 lung(vec2 q){vec2 G=vec2(34.,30.),g0=(q-vec2(-50.,352.))/G,n=floor(g0),f=(g0-n)*G,mr,mid;vec4 S=vec4(0);float md=1e9;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec4 s=texelFetch(tSac,ivec2(clamp(n+g,vec2(0.),vec2(11.,5.))),0);vec2 r=(g+s.xy)*G-f;float d=dot(r,r);if(d<md){md=d;mr=r;mid=n+g;S=s;}}
  float b=1e9;vec2 bn=vec2(1,0);for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=n+vec2(x,y);if(all(equal(g,mid)))continue;vec4 s=texelFetch(tSac,ivec2(clamp(g,vec2(0.),vec2(11.,5.))),0);vec2 r=(vec2(x,y)+s.xy)*G-f;vec2 nn=normalize(r-mr);float e=dot(.5*(mr+r),nn);if(e<b){b=e;bn=nn;}}
  vec2 o=-mr;float len=length(o),round=max(b,0.);round=min(round,17.5+1.5*sin(atan(o.y,o.x)*3.+h2(mid)*6.)-len+2.);     // rounded corners
  float tear=S.w*step(.42,vn(q*.17+3.)),wall=3.4-.9*uBr;vec3 c;
  bool wet=o.y>14.5-S.z*31.+1.2*sin(q.x*.3+uT*5.)&&S.z>.01;
  if(round<wall&&tear<.5){float al=dot(o,vec2(-bn.y,bn.x));
    if(b<1.5)c=fract(al/6.+h2(mid)-uT*1.6*(h2(mid)>.5?1.:-1.))<.55?H(0xd8344a):H(0x9c2440);
    else if(round<0.6)c=H(0xe08a96);else c=fract(al/13.+h2(mid+2.))<.22?H(0x8c3d78):o.y>0.?H(0xf6b6b4):H(0xe898a0);
    if(S.z>.5)c=mix(c,H(0xb0203a),.4);return vec4(c,25.);}
  if(round<wall+1.2&&tear<.5)return vec4(S.z>.4?H(0x560610):H(0xa84e62),25.);
  if(wet){float rim=o.y-(14.5-S.z*31.);c=liquid(q.x+8.*sin(uT*.7+mid.x),q.y*1.3+4.*sin(uT+mid.y),S.z<.95?rim:round-wall+1.);return vec4(c,26.);}
  float sh=dot(o,vec2(.45,.9))/15.;c=sh<-.55?H(0xdc9a9e):sh<-.15?H(0xeebab4):sh<.45?H(0xf8d6cc):H(0xffeade);
  if(S.w>.5)c=H(0x5a1024);
  if(length(o-vec2(-5.,-6.))<1.6)c=H(0xfffaf2);return vec4(c,26.);}
// returns colour, a = material id
vec4 tissue(vec2 p){
  vec2 cw=p-vec2(X0,262.);float rw=length(cw*vec2(1.,.8));
  p=vec2(X0,262.)+cw*(1.+uWarp*exp(-rw*rw/5200.)+uWarp*.16*sin(rw*.16-uClock*26.)*exp(-rw/120.));       // space bends round the strike line
  float ad0=abs(p.x-X0),dl=max(p.y-SURF,0.);
  p.y-=uDent*exp(-pow(ad0/56.,4.))*exp(-dl/78.);
  if(p.y>LUNG-8.&&uRip>0.){float r=length(p-vec2(X0,LUNG)),w=r-uRip*230.;p.y+=9.*sin(w*.16)*exp(-w*w/1800.)*(1.-uRip*.6);}
  p.y+=uSwell*exp(-ad0*ad0/3000.)*clamp(1.-dl/130.,0.,1.)+1.6*uBr*exp(-dl/400.);
  float dx=p.x-X0,ad=abs(dx),s=dx<0.?-1.:1.,hw=gap(p);
  vec2 q=p;q.x-=s*min(ad,hw)*exp(-max(ad-hw,0.)/40.);                  // tissue is pushed aside, never erased
  float top=SURF+floor(2.*sin(q.x*.05)+1.5*sin(q.x*.13+2.)+.5)+floor(h1(floor(q.x/9.))*2.)*1.2,d=q.y-SURF;
  float bt=pool(p.x);
  if(q.y<top){
    float ht=top-q.y;if(uPool>.01&&ht<bt)return vec4(liquid(ad-uT*95.*uFlow,ht*1.6,bt-ht),13.);
    float hx=q.x<X0?38.:226.,cu=hx+ht*(q.x<X0?-.3:.34)+ht*ht*(q.x<X0?-.006:.007);if(ht<34.&&abs(q.x-cu)<1.5-ht*.026)return vec4(q.x<cu?H(0x7a4a30):H(0x3a1c14),14.);
    return vec4(p.y<112.?H(0x051212):H(0x0d1719),0.);}
  // ---- the tear: new tissue, clot, liquid blood, or empty
  if(ad<hw&&q.y<RIB){
    float lvl=mix(RIB+4.,SURF-2.,uClot),gl=mix(RIB+4.,SURF+8.,uGran),fl=mix(RIB+4.,SURF-3.,uFill);
    if(p.y>gl){vec4 v=vor(p/7.,.9);vec3 c=v.y<.1?H(0xb84a5c):h2(v.zw)>.5?H(0xe58a92):H(0xd9727f);if(v.x<.2)c=H(0x9c3d58);else if(v.y>.3)c=H(0xf2a7ae);return vec4(c,8.);}
    if(p.y>lvl){vec4 v=vor(p/6.,.9);vec3 c=v.y<.12?H(0x3f0616):h2(v.zw)>.55?H(0x7d1522):H(0x5e0f1c);if(v.x<.18)c=H(0x9c1f2c);if(uScab>.5&&d<12.)c=v.y<.12?H(0x2a0a08):v.x<.2?H(0x9a4c2c):h2(v.zw)>.5?H(0x7a3420):H(0x54200f);return vec4(c,7.);}
    if(p.y>fl)return vec4(liquid(p.y+uT*190.*uFlow,dx*.9+2.*sin(p.y*.06+uT*5.),hw-ad),13.);
    return vec4(vn(p*vec2(.3,.08))>.6?H(0x2c060e):H(0x1a0408),6.);}
  float edge=smoothstep(24.,0.,ad-hw)*uRed;
  if(hw>1.&&q.y<RIB&&ad-hw<1.+3.*vn(vec2(p.y*.4,s*9.))&&d>3.&&uRed>.3&&uClot<.95)return vec4(vn(vec2(p.y*.7,s))>.55?H(0xe0485a):H(0x8f1220),15.);
  // ---- skin
  if(q.y<top+7.5){float r=floor((q.y-top)/2.5),ph=q.x+r*7.+h1(r)*5.,cx=floor(ph/15.),f=fract(ph/15.);
    vec3 c=h2(vec2(cx,r))>.66?H(0xf0c08c):h2(vec2(cx,r))>.33?H(0xe0a878):H(0xc98a5e);if(f<.08||fract((q.y-top)/2.5)<.36)c=H(0x9a5a42);if(q.y<top+1.2)c=f<.5?H(0xffe2b8):H(0xf6cfa0);return vec4(c,2.);}
  float rete=29.+5.*sin(q.x*.157)+2.5*sin(q.x*.41);
  float fs=q.x<X0?1.:-1.,fx=(q.x<X0?38.:226.)-fs*d*.14+fs*2.,fr=abs(q.x-fx),bulb=oval(q,vec2(fx,SURF+56.),vec2(7.5,9.));
  if((d<52.&&fr<4.6)||bulb<1.){vec3 c;if(bulb<1.&&d>47.)c=bulb<.36?H(0x5f1540):bulb<.5?H(0xe884a0):bulb<.85?(fract(q.x/3.)<.35?H(0x7a2a4a):H(0xa8466a)):H(0xe6a0a8);
    else c=fr<1.4?(q.x<fx?H(0x7a4a30):H(0x3a1c14)):fr<2.6?H(0xf0c49a):fr<3.8?(mod(q.y,5.)<1.2?H(0x8c3a58):H(0xc25f80)):H(0xe6a0a8);return vec4(c,16.);}
  if(d<rete){float db=rete-d;vec3 c;
    if(db<1.2)c=H(0x5a1048);
    else if(db<9.){float cx=floor(q.x/5.),u=fract(q.x/5.)-.5,ny=db-5.-1.5*h1(cx);bool mel=h1(cx+3.)>.9;c=mel?H(0x8a5230):h1(cx)>.5?H(0xb84a78):H(0xa83a6b);
      if(abs(u)>.39)c=H(0x5f1540);else if(length(vec2(u*5./1.6,ny/2.5))<1.)c=(u<0.&&ny>0.)?H(0x9a4a8a):mel?H(0x3a1a10):H(0x4a1040);else if(db>7.8)c=H(0xe884a0);}
    else{vec2 g=vec2(q.x/9.,q.y/7.5);vec4 v=vor(g,.75);float r=h2(v.zw);c=r>.5?H(0xf0a0ac):H(0xe48e9a);vec2 o=g-(v.zw+.5+(h22(v.zw)-.5)*.75);if(o.y<-.2&&v.y>.12)c=mix(c,H(0xffdcd6),.45);if(o.y>.28)c*=.92;
      if(v.y<.06)c=H(0x9c3d58);else if(v.y<.11)c=h2(floor(q*.5))>.5?H(0xffc4c4):H(0xb85670);if(v.x<.27)c=H(0x8c2f55);if(v.x<.18)c=o.x<0.&&o.y<0.?H(0xf0a8bc):H(0xc05880);}
    return vec4(mix(c,H(0xb0203a),edge*.45),3.);}
  // ---- rib and everything attached to it
  float bul=uCal*(1.-uRemodel),half_=34.*max(uCal,.001),cs=oval(q,vec2(X0,301.),vec2(half_,21.+10.*bul))+.05*(vn(q*.2)-.5);
  bool inRib=q.y>=RIB&&q.y<RIBB,cal=uCal>.02&&cs<1.&&(q.y<RIB+8.||q.y>RIBB-8.||ad<half_*.72);
  if(cal){bool isBone=q.x<mix(X0-42.,X0+42.,uBone)+6.*(vn(vec2(q.y*.3,1.))-.5);
    bool done=isBone&&uRemodel>.0&&h2(floor(q*.5)+5.)<uRemodel*1.25;
    if(done&&!inRib)cal=false;else if(!done||!inRib){vec3 c=isBone?woven(q):cartilage(q);float r=1.-cs;if(r<.06)c=isBone?H(0xb89a68):H(0x6fa59c);else if(q.y<301.&&r<.16)c=H(0xffffff);return vec4(c,isBone?23.:22.);}}
  if(inRib){float y=q.y-RIB,yb=RIBB-q.y;vec3 c;
    float cw2=uCrack*(1.-smoothstep(.0,.6,uCal))*(1.9+.8*h1(floor(q.y/3.))),prog=RIB+44.*uCrack*1.2,xc=crackX(q.y);
    float side=abs(q.x-(X0+(q.y-296.)*1.5+2.*sin(q.y)))/1.8,sid2=abs(q.x-(X0-(q.y-308.)*1.9+2.*sin(q.y*1.3)))/2.1;
    if(uCal<.35&&uCrack>.01&&q.y<prog&&(abs(q.x-xc)<cw2||(side<.7*uCrack&&q.y>296.&&q.y<309.)||(sid2<.7*uCrack&&q.y>308.&&q.y<317.)))return vec4(uClot>.5?H(0x4a0a18):uFill>.5?(vn(vec2(q.y*.2-uT*6.,1.))>.6?H(0xe0485a):H(0x8f1220)):H(0x1a0408),24.);
    if(y<2.||yb<1.6)c=y<1.||yb<.8?H(0xb0606c):H(0xf0b0a4);                                        // periosteum
    else if(y<9.5+1.2*sin(q.x*.11))c=cortex(q,(y-2.)/8.);else if(yb<8.5+sin(q.x*.13+1.))c=cortex(q,(yb-1.6)/7.);else c=spongy(q);
    if(ad<16.&&uCrack>.3&&uCal<.3)c=mix(c,H(0x8f1220),.3*smoothstep(16.,2.,abs(q.x-xc)));return vec4(c,20.);}
  // ---- chest muscle: long strands, pale seams, stripes, nuclei
  if(q.y>=240.&&q.y<RIB){float m=mrow(q.x,q.y),r=floor(m),v=fract(m);vec3 c=h1(r)>.6?H(0xc24450):h1(r)>.3?H(0xb0364a):H(0x9e2c40);
    if(v<.15)c=H(0xf0bcae);else if(v<.24)c=H(0x6e1a30);else{if(v<.42)c=min(c*1.2+.03,1.);if(v>.82)c*=.78;if(mod(floor(q.x+r*3.),4.)<1.)c*=.88;
      float u=fract((q.x+h1(r+4.)*90.)/31.)-.5;if(abs(u)<.085&&abs(v-.36-.4*h1(r+7.))<.13)c=abs(u)<.03?H(0xc070a0):H(0x5c1a50);}
    if(q.y<242.||q.y>RIB-2.5)c=H(0xe8b4a8);float bk=clamp(uMus*1.8-h1(r)*.8,0.,1.);if(uMus>.01&&ad<26.&&bk>.5&&v>.24)c=min(c*1.15+.05*(1.-smoothstep(16.,26.,ad)),1.);
    return vec4(mix(c,H(0x8f1220),edge*.4),21.);}
  // ---- thin chest fat, one row of shiny lobules
  if(q.y>=222.+1.5*sin(q.x*.09)&&q.y<240.){vec2 g=vec2(q.x/19.,(q.y-221.)/18.);vec4 v=vor(g,.5);float r=h2(v.zw);vec2 o=g-(v.zw+.5+(h22(v.zw)-.5)*.5);
    vec3 c=r>.6?H(0xf0c878):r>.3?H(0xe5bd66):H(0xd9a85a);if(o.x+o.y>.3)c=H(0xc6903e);if(o.x+o.y<-.2&&v.y>.14)c=H(0xf8e0a4);if(length((o+vec2(.18,.2))*vec2(1.,.8))<.09)c=H(0xfffbe6);if(length((o-vec2(.24,.2))/vec2(.11,.1))<1.)c=H(0x8a4a58);
    if(v.y<.07)c=fract(q.x/9.)<.4?H(0xc4303f):H(0xb45a65);else if(v.y<.12)c=H(0x9a6430);return vec4(mix(c,H(0xb0203a),edge*.3),10.);}
  // ---- under the rib: vein, artery, nerve in soft packing, then the muscle between the ribs
  if(q.y>=RIBB&&q.y<PLEURA-9.){float vv=q.y-(328.+1.2*sin(q.x*.05)),av=q.y-(ART-1.+1.5*sin(q.x*.04+2.)),nv=q.y-352.-sin(q.x*.06),cut=uCutOpen*(8.+abs(av)*.25);
    if(ad<cut+2.&&uCutOpen>.01&&abs(av)<7.5&&uHem<.1)return vec4(H(0x2a0308),24.);
    if(abs(av)<7.2&&ad>cut){vec3 c=tube(7.2-abs(av),av,q.x,uCutOpen>.01?-s:-1.,3.8,false);if(uCutOpen>.01&&ad<cut+2.2)c=H(0x3e080c);return vec4(c,9.);}
    float hm=uHem>.01?oval(q,vec2(X0,341.),vec2(54.*uHem,13.*min(uHem*1.5,1.)))+.35*(vn(q*.12)-.5):9.;
    if(hm<1.){float k=uClot;vec3 c=liquid(ad-uT*60.*uFlow,q.y*2.,(1.-hm)*14.);if(k>.5){vec4 v=vor(q/6.,.9);c=v.y<.12?H(0x3f0616):h2(v.zw)>.55?H(0x7d1522):H(0x5e0f1c);}return vec4(c,24.);}
    if(abs(vv)<4.8)return vec4(tube(4.8-abs(vv),vv,q.x,.6,2.6,true),19.);
    if(abs(nv)<2.8){float w=abs(nv)/2.8;return vec4(fract(q.x/13.)<.1?H(0x9a6a28):w>.65?H(0xb8823c):w<.3?H(0xfff0b8):H(0xecc870),18.);}
    float w=fract((q.y+2.*sin(q.x*.07))/3.5);vec3 c=w<.3?H(0x9a4256):h2(floor(q/vec2(7.,3.5)))>.75?H(0xf0c878):w<.6?H(0xd88f94):H(0xc26c77);return vec4(c,17.);}
  if(q.y>=PLEURA-9.&&q.y<PLEURA){float w=fract((q.x*.5+q.y)/6.5);vec3 c=w<.16?H(0xeaa9a0):w<.3?H(0x6e1a30):w<.6?H(0xbc4452):H(0x9e2c40);if(q.y>PLEURA-1.2)c=H(0x4a1024);return vec4(c,12.);}
  // ---- lung lining: two pale sheets with a dark, wet gap. It never opens.
  if(q.y>=PLEURA&&q.y<LUNG){float y=q.y-PLEURA;vec3 c=y<2.?H(0xffeedd):y<4.4?(fract(q.x/23.-uT*.3)<.14?H(0x7fb0b4):H(0x24101c)):y<6.?H(0xffd8cc):H(0x8a3a50);
    if(uSeal>0.&&y<6.&&(y<2.||y>4.4))c=fract(q.x/40.-uClock*2.2)<.3?H(0xf2fff7):H(0x8cf2d1);return vec4(c,11.);}
  if(q.y>=LUNG){vec2 l=vec2(X0,LUNG)+(q-vec2(X0,LUNG))/(1.+.085*uBr);return lung(l);}
  // ---- dermis: woven collagen, capillary loops, a sweat gland
  vec2 co=q-vec2(188.,SURF+46.);if(length(co/vec2(1.3,1.))<8.5){vec4 v=vor(co/6.+20.,.35);return vec4(v.y<.09?H(0x7a3a44):v.x<.15?H(0x6a2a38):v.x<.27?H(0xfff0d8):h2(v.zw)>.4?H(0xe6b48a):H(0xc88a6a),11.5);}
  float du=abs(q.x-188.-1.5*sin(q.y*.13));if(du<3.4&&d<44.){return vec4(du>2.4?H(0x8a4a38):du<1.?H(0xfff0d8):H(0xdaa077),11.5);}
  float cell=floor(q.x/27.),lx=mod(q.x,27.)-13.5;lx+=sin(q.y*.2+cell*2.);float ly=q.y-(SURF+36.+3.*h1(cell)),r1=ly<0.?abs(length(vec2(lx,ly))-4.):abs(abs(lx)-4.),px=abs(q.y-(SURF+49.+1.5*sin(q.x*.11)));
  bool loop_=q.y<SURF+49.&&ly>-6.&&r1<2.;if(loop_||px<2.){float e=loop_?r1:px,al=loop_?q.y*sign(lx):q.x;return vec4(e<.9?(fract((al+uT*22.)/6.)<.5?H(0xe0485a):H(0xba2a3c)):e<1.5?H(0x821321):H(0x4a0710),9.);}
  float wv=q.y+5.*sin(q.x*.028+1.)+2.5*sin(q.x*.071),hgt=5.4,row=floor(wv/hgt),len=28.+20.*h1(row+9.),lb=(q.x+h1(row)*80.)/len,uu=fract(lb)*2.-1.,vv=fract(wv/hgt)*2.-1.,hh=1.-pow(abs(uu),4.),id=h2(vec2(floor(lb),row));
  vec3 c=H(0xa04a5a);if(abs(vv)<hh*.86){c=id>.66?H(0xd88f94):id>.33?H(0xc87680):H(0xbb6470);if(vv<-hh*.45)c=min(c*1.12,1.);}
  if(id>.82&&oval(vec2(uu*len*.5,vv*hgt*.5),vec2(0.),vec2(4.,1.3))<1.)c=H(0x6a2050);
  return vec4(mix(c,H(0x9a1c30),edge*.55),5.);
}
// ---- Black Flash: a jagged main bolt and forks, re-forked every 2 frames. x = depth inside the bolt, y = 1 on the cream filament
float zz(float y,float s){float a=y/13.,b=y/5.;return (mix(h1(floor(a)+s),h1(floor(a)+1.+s),fract(a))-.5)*30.+(mix(h1(floor(b)+s*3.),h1(floor(b)+1.+s*3.),fract(b))-.5)*9.;}
vec2 bolt(vec2 p){float s=floor(uClock*15.)*7.3;float A=smoothstep(0.,40.,p.y-uBoltTop);float mx=X0+zz(p.y,s)*A,m=-99.,cr=0.;
  if(p.y>uBoltTop&&p.y<uBoltY){float e=abs(p.x-mx)*.78,w=2.2+3.4*smoothstep(0.,70.,uBoltY-p.y);m=w-e;if(e<.55)cr=1.;}
  for(int k=0;k<9;k++){float f=float(k),yk=uBoltTop+4.+f*24.,L=26.+44.*h1(f+s),sl=(k%2==0?1.:-1.)*(.8+1.9*h1(f*3.+s)),u=p.y-yk;if(u<0.||u>L||yk>uBoltY-14.)continue;
    float bx=X0+zz(yk,s)*smoothstep(0.,40.,yk-uBoltTop)+sl*u+(zz(p.y,s+f*5.))*.35*min(u/10.,1.),e=abs(p.x-bx)/sqrt(1.+sl*sl),w=4.4*(1.-u/L);m=max(m,w-e);}
  return vec2(m,cr);}
float fistW(float u){return u<0.?-9.:u<10.?36.+u*.6:u<82.?43.:u<104.?mix(43.,29.,(u-82.)/22.):30.+(u-104.)*.05;}    // silhouette, for the flames
void main(){
  vec2 sp=vec2(vUv.x*270.,(1.-vUv.y)*480.),cell_=floor(sp);
  vec2 p=uCam+(sp-vec2(135,240))/uZoom;float px=1./uZoom;bool chk=mod(cell_.x+cell_.y,2.)<1.;
  vec4 a=tissue(p);vec3 c=a.rgb;
  vec4 u=tissue(p-vec2(0,px)),l=tissue(p-vec2(px,0)),r=tissue(p+vec2(px,0));
  if(a.a>0.&&(u.a!=a.a||l.a!=a.a||r.a!=a.a)){
    if(u.a==0.&&a.a>1.&&a.a!=13.)c=min(c*1.25+.08,1.);
    else if(a.a<24.&&a.a!=13.&&a.a!=15.&&(a.a!=3.||u.a!=2.))c*=.55;}
  float fu=uTip-p.y,fa=abs(p.x-X0);
  if(uFist>.5&&p.y<uTip+16.){
    // cursed energy: blue flames licking up off the fist, only behind the travelling front
    float w=fistW(max(fu,0.)/.84)*.84,beh=uFront-p.y;
    if(beh>-3.&&uFront>-40.&&uBoltY<1.){float n=vn(vec2(p.x*.13,p.y*.07+uClock*5.))+.45*vn(vec2(p.x*.3,p.y*.17+uClock*9.)),h=(n*24.-4.)*smoothstep(-3.,26.,beh);if(fu<0.)h=-fu<n*15.-1.?min(4.,n*15.-1.+fu)-.12*fa+3.:-99.;if(fu>104.)h*=.4;
      float e=fa-w;if(e<h&&(fu>-14.)){c=e>h-1.6?H(0x1b3f9c):e>h-6.?H(0x3a7bff):n>.95?H(0xffffff):H(0x9fd0ff);}else if(e<h+6.&&chk&&a.a==0.)c=H(0x10245c);}
    vec2 fp=vec2(p.x-(X0-60.),240.-fu);vec4 ft=texture(tFist,(floor(fp)+.5)/vec2(120.,240.)*vec2(1.,-1.)+vec2(0.,1.));
    if(fp.x>0.&&fp.x<120.&&fu>0.&&fu<240.&&ft.a>.5){c=ft.rgb;
      if(beh>0.&&uFront>-40.&&uBoltY<1.){float n=vn(vec2(p.x*.11+3.,p.y*.08+uClock*4.));if(beh<7.)c=beh<3.?H(0xffffff):H(0x9fd0ff);else if(n>.84)c=H(0x9fd0ff);else if(n>.71||(chk&&n>.6))c=H(0x3a7bff);else c=mix(c,H(0x3a7bff),.24);}
      if(uBoltY>1.){float n=vn(vec2(p.x*.16+floor(uClock*15.)*5.,p.y*.05));if(abs(n-.5)<.05)c=H(0x0a0808);else if(abs(n-.5)<.09)c=H(0xd60010);}}
  }
  if(uBoltY>1.){vec2 b=bolt(p);if(b.x>1.7)c=H(0x0a0808);else if(b.x>-.6)c=H(0xe00818);else if(b.x>-5.&&chk)c=mix(c,H(0xd60010),.7);}
  if(uAura>.01&&a.a>=0.){vec2 o=(p-vec2(X0,262.))*vec2(1.,.62);float rr=length(o),n=vn(vec2(atan(o.y,o.x)*3.,rr*.05-uClock*3.)),R=uAura*(44.+8.*uPulse+14.*n);
    if(rr<R){if(rr>R-1.8)c=H(0xf2fff7);else if(rr>R-5.)c=H(0x8cf2d1);else if(chk&&n>.35)c=mix(c,H(0x8cf2d1),.75);else c=mix(c,H(0xf2fff7),.16);}
    for(int k=0;k<4;k++){float Rk=uRing-float(k)*66.,z=abs(rr-Rk);if(Rk>40.&&Rk<270.){if(z<1.3)c=H(0xf2fff7);else if(z<3.2)c=H(0x8cf2d1);else if(rr<Rk&&z<22.&&chk)c=mix(c,H(0x8cf2d1),.5*(1.-z/22.));}}}
  gl_FragColor=vec4(c,1.);
}`;
// ---------- cell sprites ----------
const SV=/*glsl*/`
attribute vec4 aA;attribute vec4 aB;varying vec2 vP;varying vec4 vB;varying float vS;uniform vec2 uCam;uniform float uZoom;
void main(){float ext=aA.z+3.;vec2 l=position.xy*2.*ext;if(aB.x==9.)l.x*=2.1;if(aB.x==5.||aB.x==4.)l.y=position.y*2.*(aB.x==5.?3.:aA.z*.5+3.);
 float c=cos(aA.w),s=sin(aA.w);vP=l;vB=aB;vS=aA.z;vec2 w=aA.xy+mat2(c,s,-s,c)*l;w=(w-uCam)*uZoom;
 gl_Position=vec4(w.x/135.,-w.y/240.,0.,1.);}`;
const SF=COMMON+/*glsl*/`
varying vec2 vP;varying vec4 vB;varying float vS;uniform float uPass,uT;
// vB: type, progress/visibility, tone, seed
void main(){int T=int(vB.x+.5);float r=length(vP),a=atan(vP.y,vP.x);vec3 c;
  if(vB.y<=0.)discard;
  if(T==0){ // red cell: rim, body and core are drawn in three passes so neighbours merge
    if(uPass<.5){if(length(vP+vec2(0,1.2))>vS+.6)discard;c=mix(H(0xe88a94),H(0x8a4038),vB.z);}
    else if(uPass<1.5){if(r>vS)discard;c=mix(r>vS-1.4?H(0x4a0710):vP.x+vP.y<-vS*.55?H(0xd8344a):vP.x+vP.y>vS*.7?H(0x8f1220):H(0xb01a2a),H(0x54200f),vB.z);}
    else{float k=length(vP/vec2(1.,.55+.45*vB.w));if(k>vS*.5){vec2 g=vP+vec2(vS*.5);if(max(abs(g.x),abs(g.y))>.9||vS<4.5)discard;c=mix(H(0xffc2c4),H(0x9a4c2c),vB.z);}   // glint
      else c=mix(vP.x+vP.y<0.?H(0x5e0a14):H(0x8f1220),H(0x7a3420),vB.z);}                                                                                    // dimple, lit from below
  }else if(T==9){ // blood drop: x is the flight direction, tail behind; same three passes so drops merge
    float w=vP.x>0.?sqrt(max(vS*vS-vP.x*vP.x,0.)):vS*pow(max(1.+vP.x/(vS*1.7),0.),.65);if(vP.x<-vS*1.7||vP.x>vS)w=-9.;float o=uPass<.5?1.2:uPass<1.5?0.:-1.;
    if(uPass>1.5){if(abs(vP.y+vS*.25)>vS*.24||abs(vP.x)>vS*.5)discard;c=vP.x>0.?H(0xffb3b0):H(0xe0485a);}
    else{if(abs(vP.y)>w+o)discard;c=uPass<.5?H(0x560610):vP.y>w*.3?H(0x7d0e1a):H(0xb01626);}
  }else{ if(uPass<1.5)discard;
    if(T==1){float R=vS*(.8+.2*sin(a*5.+vB.w*9.));if(r>R)discard;c=r>R-1.1?H(0x7a4318):vP.y<-.5?H(0xf6c878):H(0xd99544);}
    else if(T==2){float R=vS*(.72+.28*abs(sin(a*4.5+vB.w*7.)));if(r>R)discard;c=r>R-1.2?H(0xa85a64):H(0xf8e6de);
      vec2 n=vP-vec2(cos(vB.w*6.),sin(vB.w*6.))*vS*.2;if(h2(floor(vP*.7)+vB.w*40.)>.82&&r<R-1.5)c=H(0xe8b8c4);if(r<R-1.2&&vP.y>vS*.45)c=H(0xe2c0c0);float nu=min(length(n)-vS*.27,min(length(n+vec2(vS*.38,1.))-vS*.22,length(n+vec2(vS*.1,-vS*.36))-vS*.2));if(nu<0.)c=nu>-1.?H(0x7a2f62):n.y<0.?H(0xd088b0):H(0xb45a80);}
    else if(T==3){float w=a*4.+vB.w*9.;float R=vS*(.7+.16*sin(w+uT*1.5)+.14*sin(a*9.-uT*2.+vB.w));vec2 q=vP;if(r>R)discard;
      c=r>R-1.4?H(0x5a2c0c):r>R-4.?H(0xc07820):vP.y<-2.?H(0xf4bc58):H(0xdd9838);if(r<vS*.34)c=H(0x5a2c0c);if(r<vS*.24)c=H(0xf0dcae);if(r<vS*.1)c=H(0x2a1206);
      if(h2(floor(vP*.5)+vB.w*50.)>.9&&r>vS*.4&&r<R-3.)c=H(0x8f1220);}
    else if(T==4){float w=vS*.32*(1.-pow(abs(vP.x)/vS,1.3));if(abs(vP.y)>w)discard;c=abs(vP.y)>w-1.2?H(0x1d4a52):vP.y<0.?H(0x8fe0cc):H(0x5fb8b0);if(length(vP/vec2(1.6,1.))<vS*.15)c=H(0x1d4a52);}
    else if(T==5){if(vP.x>vS*(2.*vB.y-1.)||abs(vP.x)>vS)discard;float y=vP.y-1.6*sin(vP.x*.25+vB.w*20.);if(vB.z<1.5){if(abs(y)>.55)discard;c=vB.z<.5?H(0xfff0d0):H(0xffe0dc);}
      else{if(abs(y)>2.3)discard;c=abs(y)>1.3?H(0x4a0710):H(0xd8344a);}}
    else if(T==6){float R=vS*(.8+.2*sin(floor(a*1.3)*3.+vB.w*30.));if(r>R)discard;c=r>R-1.3?H(0x2a0a08):vP.y<0.?H(0x8a4028):H(0x54200f);}
    else if(T==7){if(abs(vP.x)+abs(vP.y)>vS*(abs(vP.x)<.8||abs(vP.y)<.8?1.:.45))discard;c=vB.z<.5?H(0xffffff):vB.z<1.5?H(0xffe27a):vB.z<2.5?H(0xe03048):vB.z<3.5?(abs(vP.x)+abs(vP.y)<vS*.34?H(0x0a0808):H(0xe00818)):(r<vS*.25?H(0xf2fff7):H(0x8cf2d1));}
    else if(T==10){vec2 q=abs(vP)-vec2(vS*.62,vS*.42);float k=length(max(q,0.));if(k>vS*.4)discard;c=k>vS*.4-1.2?H(0x1f6a58):vP.y<-vS*.3?H(0xdffff0):H(0x7fe0bc);float z=length(vP-vec2(vS*.3,0.));if(z<vS*.34)c=z<vS*.15?H(0xf2fff7):H(0x2a7a68);}   // osteoblast
    else {vec2 q=abs(vP)-vec2(vS*.6,0.);float k=length(max(q,0.));if(k>vS*.55)discard;c=k>vS*.55-1.1?H(0x2f6a28):H(0x8fe05a);}
  }
  gl_FragColor=vec4(c,1.);}`;
const VQ=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const UN=['uZoom','uT','uClock','uGap','uTip','uFist','uDent','uWarp','uRip','uClot','uGran','uMus','uEpi','uScab','uSwell','uRed','uCutOpen','uPulse','uFlow','uFill','uPool','uReach','uHem','uCrack','uCal','uBone','uRemodel','uBr','uFront','uBoltTop','uBoltY','uAura','uRing','uSeal','uPass'];
export function makeAnatomy(B){
  const U={};for(const k of UN)U[k]={value:0};U.uCam={value:new THREE.Vector2(135,240)};
  // air sacs: jittered grid, one texel each = centre offset x, y, blood level, torn
  const sacD=new Float32Array(NX*NY*4),sacT=new THREE.DataTexture(sacD,NX,NY,THREE.RGBAFormat,THREE.FloatType);sacT.minFilter=sacT.magFilter=THREE.NearestFilter;U.tSac={value:sacT};
  const SAC=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=j*NX+i,ox=.5+(rnd(n+400)-.5)*.5+(j%2?.22:-.22),oy=.5+(rnd(n+500)-.5)*.36,x=OX+GX*(i+ox),y=OY+GY*(j+oy),d=Math.hypot(x-X0,(y-LUNG)*1.15);
    SAC.push({n,ox,oy,x,y,d,wet:d<118&&(d<62||rnd(n+600)<.72),torn:d<62&&rnd(n+700)<.8});}
  const ft=new THREE.CanvasTexture(fistArt());ft.minFilter=ft.magFilter=THREE.NearestFilter;ft.generateMipmaps=false;U.tFist={value:ft};
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:VQ,fragmentShader:FRAG,depthTest:false,depthWrite:false}));bg.renderOrder=0;scene.add(bg);
  const MAX=1100,g=new THREE.InstancedBufferGeometry();g.index=new THREE.PlaneGeometry(1,1).index;g.setAttribute('position',new THREE.PlaneGeometry(1,1).attributes.position);
  const A=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4),Bb=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);g.setAttribute('aA',A);g.setAttribute('aB',Bb);
  for(let i=0;i<3;i++){const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,uPass:{value:i}},vertexShader:SV,fragmentShader:SF,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=1+i;m.frustumCulled=false;scene.add(m);}
  let n=0;const put=(x,y,s,rot,type,vis,tone,seed)=>{if(n>=MAX||vis<=0||s<=.3)return;A.array.set([x,y,s,rot],n*4);Bb.array.set([type,vis,tone,seed],n*4);n++;};
  const S={},V=k=>U[k].value,set=(k,v)=>{U[k].value=v;};
  const artY=x=>ART-1+1.5*Math.sin(x*.04+2),fr=x=>x-Math.floor(x);
  const crackX=y=>X0+(Math.abs(fr(y*.115)-.5)*4-1)*5.5;
  const gapHalf=y=>{const d=(y-SURF)/112;return d>1?0:V('uGap')*(1-.5*Math.max(d,0));};
  const poolH=x=>{const a=Math.abs(x-X0);return V('uPool')*((30+9*V('uPulse'))*Math.exp(-a*a/1000)+12*Math.sqrt(clamp((V('uReach')-a)/14)));};   // same dome as pool() in the shader
  const slowT=t=>{const a=B.energy-.18;return t<a?t:t<B.lift?a+(t-a)*.07:a+(B.lift-a)*.07+(t-B.lift);};                                          // tissue clock: almost stopped for the microsecond
  // macrophage rounds: each one gets a queue of flooded sacs
  const wet=SAC.filter(s=>s.wet).sort((a,b)=>a.d-b.d),NM=6,routes=Array.from({length:NM},()=>[]);
  for(const s of wet){let b=0,bd=1e9;for(let m=0;m<NM;m++){const L=routes[m],p=L.length?L[L.length-1]:{x:X0+(m-2.5)*46,y:LUNG+16+(m%2)*30},c=Math.hypot(s.x-p.x,s.y-p.y)+L.length*42;if(c<bd){bd=c;b=m;}}routes[b].push(s);}
  const M0=B.macro+.45,M1=B.muscle-.1;
  routes.forEach(L=>L.forEach((s,i)=>{const st=(M1-M0)/L.length;s.eat=M0+st*i;s.eatD=st;}));
  function update(t){n=0;const ts=slowT(t);set('uT',ts);set('uClock',t);
    // ---- the punch
    const dent=t<B.lift?24*smooth(seg(t,B.touch-.03,B.touch+.36)):lerp(24,0,easeOut(seg(t,B.lift,B.lift+.2)));set('uDent',dent);
    const hit=t-B.spark,warp=hit<0?0:(hit<.12?.42:lerp(.42,.24,smooth(seg(hit,.12,.4))))*(1-smooth(seg(t,B.lift,B.bleed)));set('uWarp',warp);
    let sy=SURF+dent;if(warp>0)for(let y=170;y<262;y+=.5){const r=(262-y)*.8,f=1+warp*Math.exp(-r*r/5200)+warp*.16*Math.sin(r*.16-t*26)*Math.exp(-r/120);if(262-(262-y)*f>=SURF+dent){sy=y;break;}}
    const tip=t<B.touch?lerp(-24,SURF,easeIn(seg(t,B.slow,B.touch))):sy-430*easeIn(seg(t,B.lift,B.bleed+.08));set('uTip',tip);set('uFist',t<B.bleed+.1?1:0);S.tip=tip;
    set('uFront',t<B.energy?-60:lerp(20,tip+10,smooth(seg(t,B.energy,B.spark-.25))));
    S.boltY=keys(t,[[B.spark-.034,0],[B.spark,SURF+34],[B.split-.04,SURF+64],[B.split+.05,RIB],[B.crack-.03,RIB+2],[B.crack+.06,RIBB+2],[B.vesselCut,ART+6],[B.vesselCut+.08,PLEURA+1]]);
    const on=t>=B.spark-.001&&t<B.bleed;set('uBoltY',on?S.boltY:0);set('uBoltTop',t<B.lift?tip-74:lerp(tip-74+430*easeIn(seg(t,B.lift,B.bleed+.08)),PLEURA+10,smooth(seg(t,B.lift+.02,B.bleed-.01))));
    // ---- damage and repair
    set('uGap',keys(t,[[B.split-.03,0],[B.split+.1,9],[B.lift,11],[B.bleed+.1,17],[B.reverse,16],[B.clot+1,13],[B.macro+1,11],[B.epi,8]]));
    set('uCrack',easeOut(seg(t,B.crack,B.crack+.14)));set('uCutOpen',easeOut(seg(t,B.vesselCut,B.vesselCut+.12))*(1-smooth(seg(t,B.clot+.45,B.macro-.1))));
    const rk=t-B.lung;set('uRip',rk>0&&rk<.85?rk/.85*1.66:0);
    const flow=seg(t,B.bleed-.08,B.bleed+.1)*(1-smooth(seg(t,B.clot+.15,B.clot+.75))),beat=Math.pow(.5+.5*Math.cos((t-B.bleed)*2.4*Math.PI*2),3);
    set('uFlow',flow);set('uPulse',Math.max(beat*flow,t>B.reverse&&t<B.clot+.4?beat*.8:0));set('uFill',easeOut(seg(t,B.lift+.1,B.bleed+.25)));
    set('uPool',smooth(seg(t,B.bleed+.02,B.bleed+.55))*(1-smooth(seg(t,B.clot+.35,B.clot+1.35))));set('uReach',175*Math.pow(seg(t,B.bleed+.1,B.bleed+1.4),.8));
    set('uHem',keys(t,[[B.vesselCut+.15,0],[B.bleed+.7,1],[B.macro+.6,.95],[B.muscle+.9,0]]));
    set('uClot',smooth(seg(t,B.clot+.05,B.clot+1)));set('uScab',t>B.clot+1.25?1:0);set('uGran',.86*smooth(seg(t,B.macro+.7,B.muscle+.7)));
    set('uMus',smooth(seg(t,B.muscle+.25,B.callus-.05)));set('uEpi',smooth(seg(t,B.epi+.05,B.epi+1)));
    set('uRed',keys(t,[[B.split,0],[B.bleed,.8],[B.clot,1],[B.macro+1.4,.75],[B.callus,.3],[B.epi+.9,0]]));set('uSwell',keys(t,[[B.bleed,0],[B.clot+.4,8],[B.macro+1,8],[B.callus,3],[B.epi+.9,0]]));
    set('uCal',smooth(seg(t,B.callus,B.callus+.8)));set('uBone',smooth(seg(t,B.bone+.15,B.remodel-.45)));set('uRemodel',smooth(seg(t,B.remodel,B.remodel+.85)));
    const amp=keys(t,[[B.slow,1],[B.touch,.5],[B.lift,0],[B.bleed+.3,.35],[B.clot,.3],[B.muscle,.6],[B.remodel,1]]);set('uBr',amp*Math.sin(ts*2.62));
    // ---- the reversed wave
    set('uAura',easeOut(seg(t,B.reverse,B.reverse+.3))*(1-smooth(seg(t,B.clot-.1,B.clot+.45))));set('uRing',(t-B.reverse-.1)*300);set('uSeal',t>B.lung&&t<B.reverse?1:0);
    for(const s of SAC){const f=s.wet?seg(t,B.bleed+.2+s.d*.0115,B.bleed+.75+s.d*.0115)*(.72+.33*rnd(s.n+800)):0,e=s.wet?1-smooth(seg(t,s.eat+s.eatD*.25,s.eat+s.eatD*.95)):1;
      sacD.set([s.ox,s.oy,easeOut(f)*e,s.torn?seg(t,B.lung+s.d*.003,B.lung+.1+s.d*.003)*(s.wet?e:1-seg(t,B.macro,B.muscle)):0],s.n*4);}
    sacT.needsUpdate=true;
    // ---- artery traffic
    const calm=seg(t,B.vesselCut,B.vesselCut+.1)*(1-seg(t,B.macro,B.macro+.4));
    for(let i=0;i<34;i++){const x=((rnd(i)*330+ts*(30+10*rnd(i+50)))%330)-30;if(calm>.3&&Math.abs(x-X0)<(V('uHem')>.1?52:13))continue;put(x,artY(x)+(rnd(i+9)-.5)*2.4,2.7,0,0,1,0,rnd(i+3));}
    // ---- red cells: out of the cut vessel, up through the crack, bead on the skin, settle into the clot
    for(let i=0;i<215;i++){const born=B.bleed-.12+i*.007,age=t-born;if(age<=0)continue;const k=clamp(age/1),r=rnd(i+100),inCh=i%4<1,st=smooth(seg(t,B.clot+.3,B.clot+1.2));let tx,ty;
      if(inCh){ty=SURF+6+r*104;tx=X0+(rnd(i+300)-.5)*1.4*gapHalf(ty);}
      else{const a=rnd(i+300)*Math.PI*2,q=Math.sqrt(r);tx=X0+Math.cos(a)*q*lerp(50,27,st);ty=SURF-V('uSwell')*Math.exp(-((tx-X0)**2)/3000)-lerp(rnd(i+500)*poolH(tx)*1.02-1,1-Math.sin(a)*q*7,st)+Math.sin(t*2.4+i)*2*(1-st);}
      let x,y;if(k<.3){y=lerp(RIBB+14,RIB,k/.3);x=crackX(y);}else{const j=easeOut((k-.3)/.7);x=lerp(X0,tx,j);y=lerp(RIB,ty,j);}
      const gone=inCh?seg(t,B.macro+.6+(1-r)*1.6,B.macro+.8+(1-r)*1.6):0,fly=inCh?0:easeIn(seg(t,B.epi+.85+r*.1,B.epi+1.5));
      put(x+(rnd(i+7)-.5)*160*fly,y-(170+90*r)*fly,(k<.3?3:4.9+1.6*rnd(i+5))*(inCh?1-gone:1),0,0,fly>=1?0:1,inCh?st*.45:smooth(seg(t,B.clot+.9,B.clot+1.6)),rnd(i+11));}
    const spill=B.clot+.35;
    for(let i=0;i<150;i++){const life=1.15+.5*rnd(i+140),ph=rnd(i+150),c=Math.floor((t-B.bleed)/life+ph),te=B.bleed+(c-ph)*life;if(te<B.bleed||te>spill)continue;const k=(t-te)/life,s=i%2?1:-1,w=rnd(i+160)-.5,out=w*2;let x,y,z=4.6+1.5*rnd(i+180);
      if(k<.12){x=X0+s*lerp(36,4,k/.12);y=ART-4+w*8;z=3.4;}else if(k<.24){y=lerp(RIBB+6,RIB,(k-.12)/.12);x=crackX(y);z=3;}
      else if(k<.55){const j=easeIn((k-.24)/.31);y=lerp(RIB,SURF-4,j);x=X0+out*gapHalf(y)*.6*Math.min(1,j*4);}else{const j=(k-.55)/.45,far=out*(40+150*j);x=X0+out*14+far*j;y=SURF-3-poolH(x)*(.35+.6*rnd(i+170))+(j>.9?(j-.9)*60:0);}
      put(x,y,z,0,0,k>.97?0:1,0,rnd(i+190));}
    // spurts on every heartbeat
    for(let i=0;i<120;i++){const b=Math.floor(i/15),te=B.bleed+.06+b/2.4+rnd(i+200)*.13,a=t-te;if(a<=0||te>spill)continue;const pw=1-.055*b,vx=(rnd(i+210)-.5)*170,vy=-(120+190*rnd(i+220))*pw,G=560,y=SURF-22+vy*a+G*a*a/2,x=X0+vx*a+vx*.04;
      if(y<SURF-4-poolH(x)*.5)put(x,y,1.8+2.6*rnd(i+230)*rnd(i+231)+(i%15<3?1.6:0),Math.atan2(vy+G*a,vx),9,1,0,0);
      else{const z=(a-(-vy+Math.sqrt(vy*vy+2*G*18))/G)/.2;if(z<1&&z>0)for(const q of[-1,1])put(x+q*9*z,SURF-7-poolH(x)-14*z*(1-z)*2,1.5*(1-z)+.4,q>0?-.8:-2.3,9,1,0,0);}}
    // sprays inside the flooding sacs
    for(const s of wet){const a=t-(B.bleed+.2+s.d*.0115);if(a>0&&a<.7)for(let j=0;j<2;j++){const k=fr(a*2.4+j*.5+rnd(s.n)),q=(rnd(s.n+j*9+900)-.5)*16;put(s.x+q,Math.max(s.y-9,LUNG+8)+16*k*k,2.4,Math.PI/2,9,1,0,0);}}
    // ---- stars: contact, tear, crack, vessel
    const burst=(t0,x,y,c,rx,ry,tone,sz,o)=>{for(let i=0;i<c;i++){const a=i/c*6.283+o,k=seg(t,t0+.015*i,t0+.36+.015*i);if(k>0&&k<1)put(x+Math.cos(a)*(6+rx*easeOut(k)),y+Math.sin(a)*(4+ry*easeOut(k)),sz*(1-k)+2,0,7,1,tone<0?i%3:tone,0);}};
    burst(B.touch,X0,SURF+4,10,70,16,0,5,.1);burst(B.spark,X0,SURF+26,12,96,44,3,9,.3);burst(B.crack,X0,300,12,48,26,-1,8,.2);burst(B.crack+.08,X0+4,306,8,30,16,3,7,.5);burst(B.vesselCut,X0,ART,9,40,16,-1,7,.3);
    // black sparks left in the wound; at the turn they curl in and flip mint
    for(let i=0;i<22;i++){const a0=rnd(i+40)*6.283,r0=(26+80*rnd(i+41)),q=smooth(seg(t,B.reverse-.12,B.reverse+.2)),out=easeOut(seg(t,B.reverse+.22,B.clot)),a=a0+q*2.6+out*1.2,r=lerp(r0,7,q)+out*(60+90*rnd(i+42)),fl=fr(t*7+rnd(i+43));
      if(t>B.spark+.1&&t<B.clot)put(X0+Math.cos(a)*r,262+Math.sin(a)*r*1.15,(t<B.reverse+.2?(fl<.62?4+4*rnd(i+44):0):6*(1-out)+2),0,7,1,t<B.reverse+.2?3:4,0);}
    // ---- clot: platelets and fibrin in the tear and at both cut ends of the vessel
    for(let i=0;i<44;i++){const k=easeOut(seg(t,B.clot-.05+i*.014,B.clot+.5+i*.014)),inV=i<20,y=inV?ART-7+rnd(i+80)*14:SURF+8+rnd(i+80)*104,x=X0+(rnd(i+90)-.5)*(inV?26:1.6*gapHalf(y)),gz=inV?1-seg(t,B.macro+1+rnd(i),B.macro+1.4+rnd(i)):1-seg(t,B.macro+.6+rnd(i)*1.3,B.macro+.9+rnd(i)*1.3);
      if(k>0)put(lerp(X0+(i%2?70:-70),x,k),lerp(ART,y,k),(inV?3.9:4.6)*gz,i,1,gz,0,rnd(i));}
    for(let i=0;i<30;i++){const y=i<22?SURF-4+i*5:ART-7+(i-22)*2,w=i<22?gapHalf(Math.max(y,SURF))+6:14,k=seg(t,B.clot+.35+i*.02,B.clot+.6+i*.02),gz=1-seg(t,B.macro+.7+rnd(i)*1.3,B.macro+1+rnd(i)*1.3);put(X0,y,w,(rnd(i+3)-.5)*1.7,5,Math.min(k,gz),0,rnd(i));}
    // ---- neutrophils pass through first, then the amber macrophages take over
    for(let i=0;i<14;i++){const k=smooth(seg(t,B.clot+1.1+i*.03,B.clot+1.9+i*.03)),w=wet[(i*5)%wet.length],gz=1-seg(t,B.macro+.4+rnd(i)*.8,B.macro+.75+rnd(i)*.8),s=i%2?1:-1;if(k>0)put(lerp(X0+s*(60+70*rnd(i+130)),w.x+(rnd(i+120)-.5)*14,k)+Math.sin(t*2+i)*2,lerp(ART,w.y+(rnd(i+121)-.5)*12,k),7*gz,Math.sin(t+i)*.5,2,gz,0,rnd(i+4));}
    S.mac=[X0+30,LUNG+20];
    routes.forEach((L,m)=>{if(!L.length)return;const inn=smooth(seg(t,B.macro-.1+m*.05,M0)),out=1-smooth(seg(t,M1+m*.06,M1+.6+m*.06));let i=clamp(Math.floor((t-M0)/L[0].eatD),0,L.length-1);const cu=L[i],pv=L[Math.max(i-1,0)],k=i?smooth(seg(t,cu.eat,cu.eat+cu.eatD*.35)):1;
      let x=lerp(pv.x,cu.x,k),y=lerp(pv.y,cu.y,k);x=lerp(X0+(m%2?170:-170),x,inn)+Math.sin(t*1.7+m)*2;y=lerp(ART+30+m*8,y,inn)+Math.cos(t*2.1+m*2)*2;if(m===2)S.mac=[x-8,y-6];if(inn>0)put(x,y,13.5*out,Math.sin(t*.9+m)*.4,3,out,0,rnd(m+8));});
    // ---- satellite cells line up along the strands and fuse
    S.sat=[X0+16,258];
    for(let i=0;i<20;i++){const row=28+i%5,s=i%2?1:-1,tx=X0+s*(3+Math.floor(i/5)*8.5+rnd(i+60)*3),ty=8.6*(row+.6)-3*Math.sin(tx*.02)-1.5*Math.sin(tx*.05+1),k=smooth(seg(t,B.muscle-.05+rnd(i)*.3,B.muscle+.6+rnd(i)*.3)),fu=1-smooth(seg(t,B.muscle+.75+rnd(i+5)*.7,B.muscle+1.2+rnd(i+5)*.7));
      if(k<=0)continue;const x=lerp(X0+s*(120+50*rnd(i+61)),tx,k)+Math.sin(t*3+i)*1.2,y=lerp(ty+(rnd(i+62)-.5)*30,ty,k);if(i===11)S.sat=[x,y];put(x,y,11*Math.min(1,fu+.25),(1-k)*(rnd(i+63)-.5)*2,4,fu,0,0);}
    // capillaries grow into the callus
    for(let i=0;i<8;i++){const s=i%2?1:-1,y=RIB-4+Math.floor(i/2)*15,k=seg(t,B.callus+.3+i*.06,B.callus+.95+i*.06),gz=1-seg(t,B.bone+.5+i*.08,B.bone+1+i*.08);put(X0+s*20,y,15,s>0?Math.PI+.3:-.3,5,Math.min(k,gz),2,rnd(i));}
    // osteoblasts: a mint front crosses the callus and leaves white bone behind it
    const bf=lerp(X0-42,X0+42,V('uBone'));S.ost=[bf-3,RIB+3];
    for(let i=0;i<14;i++){const c=i%2,yy=RIB-5+Math.floor(i/2)*8.2,k=smooth(seg(t,B.bone-.25+i*.02,B.bone+.25+i*.02)),gz=1-smooth(seg(t,B.remodel+.1+i*.03,B.remodel+.6+i*.03)),h=Math.sqrt(Math.max(1-((yy-301)/31)**2,0)),x=clamp(bf+(c?5:-5)+Math.sin(t*5+i)*1.2,X0-36*h,X0+36*h);if(k>0)put(lerp(X0-150,x,k),yy+Math.sin(t*4+i*2),6*gz,Math.sin(t*2+i)*.2,10,gz,0,rnd(i));}
    // mint glints wherever the healing is happening
    for(let i=0;i<12;i++){const f=t*1.6+rnd(i+70),c=Math.floor(f),k=f-c;if(t<B.clot+.6||t>B.remodel+.9)continue;const a=rnd(i*13+c*7)*6.283,r=rnd(i*17+c*5),yc=t<B.macro+.2?240:t<B.muscle?400:t<B.callus?260:t<B.epi?301:t<B.epi+1.2?SURF+14:301;put(X0+Math.cos(a)*r*44,yc+Math.sin(a)*r*24,5*Math.sin(k*3.1416),0,7,1,4,0);}
    // scab chunks come off when the skin closes under them
    for(let i=0;i<7;i++){const t0=B.epi+.95,k=seg(t,t0,t0+.8);if(t>B.clot+1.2)put(X0-24+i*8+(i-3)*22*k,SURF-3-V('uSwell')-(i%2)*2-(150+30*(i%3))*Math.sin(k*2.1)+60*k*k,7.5,i+k*5,6,(t>B.clot+1.2+i*.04&&k<1)?1:0,0,rnd(i));}
    A.needsUpdate=Bb.needsUpdate=true;g.instanceCount=n;}
  // locked for the injury, a push for the cell work, back out for the bone
  function camera(t){const z=keys(t,[[B.clot+1,1],[B.macro+.25,1.3],[B.epi+1,1.3],[B.bone+.6,1.06],[B.wipeOut,1.1]]);set('uZoom',z);
    U.uCam.value.set(135+keys(t,[[B.clot+1,0],[B.macro+.25,4],[B.muscle+.4,-3],[B.epi+1,2],[B.bone+.6,0]]),240+keys(t,[[B.clot+1,0],[B.macro+.25,14],[B.muscle,14],[B.muscle+.6,6],[B.epi+1,6],[B.bone+.6,0],[B.wipeOut,-4]]));
    if(t>=B.touch&&t<B.bleed+.3){let y=0;for(const [q,a] of [[B.touch,3],[B.spark,8],[B.split,4],[B.crack,6],[B.vesselCut,4],[B.lung,3]])if(t>=q&&t<q+.22)y+=a*(1-(t-q)/.22)*(Math.floor((t-q)*30+.01)%2?-1:1);U.uCam.value.y+=Math.round(y);}}
  const toScreen=(x,y)=>[Math.round(135+(x-U.uCam.value.x)*V('uZoom')),Math.round(240+(y-U.uCam.value.y)*V('uZoom'))];
  const vis=wet.filter(s=>s.x>X0+30&&s.x<235&&s.y>385&&s.y<440).sort((a,b)=>a.d-b.d)[0]||wet[0];
  const T={fist:()=>[X0-24,Math.max(126,S.tip-26)],energy:()=>[X0-45,clamp(V('uFront')-16,112,S.tip-14)],warp:()=>[X0-16,230],crack:()=>[crackX(300)+3,300],pleura:()=>[X0-58,PLEURA+3],sac:()=>[vis.x,vis.y],wave:()=>[X0-34,236],clot:()=>[X0+8,ART-3],macro:()=>S.mac,
    satellite:()=>S.sat,callus:()=>[X0-14,RIB-3],epi:()=>[X0+4,SURF+6],osteo:()=>S.ost};
  return {scene,cam,update,camera,target:id=>T[id]?toScreen(...T[id]()):null};
}
