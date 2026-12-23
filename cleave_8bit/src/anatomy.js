// Belly cross-section: one fullscreen shader in "tissue space" (270x480 cells, y down) + instanced cell sprites + the black blade.
import * as THREE from 'three';
import {seg,smooth,easeOut,easeIn,lerp,rnd,keys,clamp} from './util.js';
export const SURF=168, X0=135, FAT=208, FAS=255, MUS=267, BACK=346, ART=340, GUTL=353, GUT=360;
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
uniform vec2 uCam;uniform float uZoom,uT,uGap,uRet,uCutY,uTip,uThin,uFat,uVis,uChip,uBow,uScan,uClot,uGranY,uMus,uDerm,uFas,uArt,uEpi,uScab,uSwell,uRed,uPulse,uFlow,uFillY,uPool,uReach,uGuard,uSeal,uWave,uWaveA,uBr;
const float SURF=168.,X0=135.,FAT=208.,FAS=255.,MUS=267.,BACK=346.,ART=340.,GUTL=353.,GUT=360.;
// voronoi: x=dist to centre, y=dist to border, zw=cell id
vec4 vor(vec2 p,float j){vec2 n=floor(p),f=fract(p),mr;vec2 mid;float md=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mid=n+g;}}
  float b=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;if(dot(r-mr,r-mr)>1e-5)b=min(b,dot(.5*(mr+r),normalize(r-mr)));}
  return vec4(sqrt(md),b,mid);}
float mrow(float x,float y){return (y+3.*sin(x*.02)+1.5*sin(x*.05+1.))/8.6;}
// half width of the blade at height y: a long needle whose middle can swell
float bladeW(float y){float u=uTip-y;if(u<0.||uVis<.01)return 0.;float w=uThin*min(1.,u/46.)+uFat*max(0.,1.-abs(u-62.)/62.);
  w-=uChip*(max(0.,3.4-abs(u-13.)*.9)+max(0.,2.6-abs(u-31.)*.7));return max(w*uVis,0.);}
// half width of the canyon at tissue height y: ruler-straight walls, every layer closes at its own time
float gap(vec2 q){if(q.y>=min(uCutY,GUTL))return 0.;float g;
  if(q.y<SURF+16.)g=uGap*(1.-uEpi);
  else if(q.y<FAS)g=uGap*.93*(1.-uDerm);
  else if(q.y<MUS)g=uGap*(1.-uFas);
  else if(q.y<BACK-10.){float r=floor(mrow(q.x,q.y)),b=sin(3.1416*clamp((q.y-MUS)/70.,0.,1.));g=uGap+uRet*(.45+.55*b)+min(uRet,2.)*(h1(r+3.)-.5)*1.6;g*=1.-smoothstep(0.,1.,clamp(uMus*1.8-h1(r)*.8,0.,1.));}
  else g=uGap*.8*(1.-uArt);
  return max(g>.35?g:0.,bladeW(q.y)>0.?bladeW(q.y)+.7:0.);}
float pool(float x){float ad=abs(x-X0),lead=sqrt(clamp((uReach-ad)/14.,0.,1.));
  return uPool*((26.+8.*uPulse)*exp(-ad*ad/1000.)+lead*(11.+2.5*sin(ad*.13-uT*9.)*uFlow+1.5*sin(x*.31))+4.*exp(-pow(ad-uReach+14.,2.)/70.)*step(18.,uReach));}
// liquid blood: v runs along the flow, w across it, rim = distance to the liquid's own edge
vec3 liquid(float v,float w,float rim){
  float n=vn(vec2(v*.055,w*.3))+.35*vn(vec2(v*.13+7.,w*.7));
  vec3 c=n>.92?H(0xe0485a):n>.74?H(0xc01c2e):n>.42?H(0xa3121f):H(0x7d0e1a);
  if(rim<1.2)c=H(0x560610);else if(rim>2.2&&rim<4.&&vn(vec2(v*.09,3.))>.42)c=vn(vec2(v*.2,9.))>.66?H(0xffb3b0):H(0xe0485a);
  return c;}
float oval(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}

// blood vessel seen lengthways. e = distance in from its outer edge, v = signed height, al = along
vec3 tube(float e,float v,float al,float dir,float wall,bool vein){vec3 c;
  if(e<1.2)c=H(0x3e080c);else if(e<2.6)c=v<0.?(vein?H(0xb98aa8):H(0xf6c4b4)):(vein?H(0x8a5a80):H(0xdf8f88));
  else if(e<wall){float u=fract((al+floor(e/1.6)*7.)/12.);c=u<.3?H(0x7a1c3c):v<0.?H(0xd9606c):H(0xb84a58);}
  else if(e<wall+1.)c=H(0x3e080c);
  else{float n=vn(vec2(al*.09+dir*uT*3.4,v*.5));c=vein?(n>.6?H(0x7a1a4a):n>.42?H(0x5c1240):H(0x480c34)):(n>.7?H(0xc01c2e):n>.48?H(0x9a1626):H(0x7d0e1a));}
  return c;}
// one bend of gut: two straight runs joined by a U-turn. returns e (depth inside), light, distance along
vec3 loop_(vec2 p,vec2 c,float R,float s,float ph){vec2 o=p-c;o.x*=s;float d,al;vec2 n;                     // s = 1: the bend is on the right
  if(o.x<0.){d=abs(o.y)-R;al=o.y<0.?o.x:-o.x+3.1416*R;n=vec2(0.,o.y<0.?-1.:1.);}else{float l=length(o);d=l-R;n=o/max(l,.01);al=(atan(o.y,o.x)+1.5708)*R;}
  n.x*=s;float r=20.5-3.2*pow(.5+.5*sin(al*.075-uT*2.2+ph),3.)-.7*abs(sin(al*.24));float li=dot(n,vec2(-.5,-.87))*d/r;return vec3(r-abs(d),li,al);}
vec3 gutCol(vec3 g,vec2 q){float r=g.x;vec3 c=g.y>.5?H(0xffd2c6):g.y>.12?H(0xf6b0a8):g.y>-.3?H(0xe88f92):g.y>-.62?H(0xcf6e7c):H(0xa84e68);
  float f=fract(g.z/13.09);if(f<.1)c*=.84;else if(f<.2)c=min(c*1.06+.02,1.);
  float v=vn(vec2(g.z*.13,r*.35)+3.);if(abs(v-.5)<.028)c=H(0xc8384a);
  if(g.y>.55&&g.y<.72&&f>.3&&f<.8)c=H(0xfff4ee);
  if(r<1.3)c=H(0x5a1838);else if(r<2.6)c=g.y>0.?H(0xffc2b8):H(0x8a3a58);return c;}
vec3 gut(vec2 q){vec3 a=loop_(q,vec2(84.,403.),22.,1.,0.),b=loop_(q,vec2(176.,405.),22.,-1.,2.),d=loop_(q,vec2(190.,494.),22.,1.,4.),e=loop_(q,vec2(20.,492.),22.,-1.,1.);
  if(d.x>0.&&d.x>e.x)return gutCol(d,q);if(e.x>0.)return gutCol(e,q);if(a.x>0.&&a.x>=b.x)return gutCol(a,q);if(b.x>0.)return gutCol(b,q);
  vec4 v=vor(q/8.,.8);vec3 c=h2(v.zw)>.55?H(0x6a2438):H(0x551a30);if(h2(v.zw+4.)>.72)c=v.y<.12?H(0x9a6430):H(0xd9a85a);else if(v.y<.1)c=H(0x3a0c20);return c;}
// the star: tight white fibres in two crossing sheets, pale blue shadow
vec3 fascia(vec2 q,float y,float h){float s=mod(floor(y/2.4),2.)<1.?1.:-1.,u=y+s*.05*q.x+.7*sin(q.x*.09),row=floor(u/1.9),f=fract(u/1.9),w=fract((q.x+h1(row)*70.)/(21.+9.*h1(row+3.)));
  vec3 c=h1(row)>.55?H(0xffffff):h1(row)>.2?H(0xeaf0ff):H(0xd3def6);if(f<.34)c=H(0xa9badf);if(w<.05)c=H(0x8fa4d2);if(w>.4&&w<.5&&f>.34)c=H(0xffffff);
  if(y<1.3||h-y<1.3)c=H(0x7f95c8);else if(y<2.6)c=H(0xffffff);return c;}
// returns colour, a = material id
vec4 tissue(vec2 p){
  float ad0=abs(p.x-X0),dl=max(p.y-SURF,0.);
  p.y-=uBow*exp(-ad0*ad0/900.)*exp(-max(p.y-FAS,0.)/26.)*smoothstep(FAS-26.,FAS,p.y);                       // the sheet bows under the tip; nothing else is pressed in
  p.y+=uSwell*exp(-ad0*ad0/3000.)*clamp(1.-dl/130.,0.,1.)+1.3*uBr*exp(-dl/400.);
  float dx=p.x-X0,ad=abs(dx),s=dx<0.?-1.:1.,hw=gap(p);
  vec2 q=p;q.x-=s*min(ad,hw)*exp(-max(ad-hw,0.)/40.);
  float top=SURF+floor(2.*sin(q.x*.05)+1.5*sin(q.x*.13+2.)+.5)+floor(h1(floor(q.x/9.))*2.)*1.2,d=q.y-SURF;
  float bt=pool(p.x);
  if(q.y<top){
    float ht=top-q.y;if(uPool>.01&&ht<bt)return vec4(liquid(ad-uT*95.*uFlow,ht*1.6,bt-ht),13.);
    float hx=q.x<X0?38.:226.,cu=hx+ht*(q.x<X0?-.3:.34)+ht*ht*(q.x<X0?-.006:.007);if(ht<26.&&abs(q.x-cu)<1.5-ht*.034)return vec4(q.x<cu?H(0x7a4a30):H(0x3a1c14),14.);
    return vec4(p.y<112.?H(0x051212):H(0x0d1719),0.);}
  // ---- inside the cut: new pink tissue, clot, liquid blood, or empty
  if(ad<hw){
    float lvl=mix(GUTL+4.,SURF-2.,uClot);
    if(p.y<uGranY+2.*sin(p.x*.8)&&(p.y>SURF+11.||uScab<.5)&&p.y>SURF-1.){vec4 v=vor(p/6.5,.9);vec3 c=v.y<.1?H(0xb84a5c):h2(v.zw)>.5?H(0xe58a92):H(0xd9727f);if(v.x<.2)c=H(0x9c3d58);else if(v.y>.3)c=H(0xf2a7ae);return vec4(c,8.);}
    if(p.y>lvl){vec4 v=vor(p/6.,.9);vec3 c=v.y<.12?H(0x3f0616):h2(v.zw)>.55?H(0x7d1522):H(0x5e0f1c);if(v.x<.18)c=H(0x9c1f2c);if(uScab>.5&&d<12.)c=v.y<.12?H(0x2a0a08):v.x<.2?H(0x9a4c2c):h2(v.zw)>.5?H(0x7a3420):H(0x54200f);return vec4(c,7.);}
    if(p.y>uFillY)return vec4(liquid(p.y+uT*190.*uFlow,dx*.9+2.*sin(p.y*.06+uT*5.),min(hw-ad,uFillY>SURF?p.y-uFillY:9.)),13.);
    return vec4(vn(p*vec2(.3,.08))>.6?H(0x2c060e):H(0x1a0408),6.);}
  float edge=smoothstep(20.,0.,ad-hw)*uRed;
  if(hw>1.&&q.y<GUTL&&ad-hw<1.3&&d>3.&&uRed>.2&&uClot<.95&&(q.y<FAS||q.y>=MUS))return vec4(vn(vec2(p.y*.7,s))>.6?H(0xe0485a):H(0x8f1220),15.);        // clean red lip, one or two pixels
  bool seam=q.y<FAS&&uDerm>.6&&abs(dx)<1.7&&d>8.||(q.y>=MUS&&q.y<BACK-8.&&uMus>.55&&abs(dx+.6*sin(q.y*.3))<1.6);
  if(seam)return vec4(vn(vec2(q.x*.8,q.y*.22))>.5?H(0xffe6de):H(0xe9b4b4),4.);
  // ---- skin
  if(q.y<top+7.5){float r=floor((q.y-top)/2.5),ph=q.x+r*7.+h1(r)*5.,cx=floor(ph/15.),f=fract(ph/15.);
    vec3 c=h2(vec2(cx,r))>.66?H(0xf0c08c):h2(vec2(cx,r))>.33?H(0xe0a878):H(0xc98a5e);if(f<.08||fract((q.y-top)/2.5)<.36)c=H(0x9a5a42);if(q.y<top+1.2)c=f<.5?H(0xffe2b8):H(0xf6cfa0);return vec4(c,2.);}
  float rete=17.+2.6*sin(q.x*.157)+1.6*sin(q.x*.41);
  float fs=q.x<X0?1.:-1.,fx=(q.x<X0?38.:226.)-fs*d*.14+fs*2.,fr=abs(q.x-fx),bulb=oval(q,vec2(fx,SURF+47.),vec2(7.5,8.));
  if((d<43.&&fr<4.6)||bulb<1.){vec3 c;if(bulb<1.&&d>38.)c=bulb<.36?H(0x5f1540):bulb<.5?H(0xe884a0):bulb<.85?(fract(q.x/3.)<.35?H(0x7a2a4a):H(0xa8466a)):H(0xe6a0a8);
    else c=fr<1.4?(q.x<fx?H(0x7a4a30):H(0x3a1c14)):fr<2.6?H(0xf0c49a):fr<3.8?(mod(q.y,5.)<1.2?H(0x8c3a58):H(0xc25f80)):H(0xe6a0a8);return vec4(c,16.);}
  if(d<rete){float db=rete-d;vec3 c;
    if(db<1.2)c=H(0x5a1048);
    else if(db<7.){float cx=floor(q.x/4.5),u=fract(q.x/4.5)-.5,ny=db-4.;bool mel=h1(cx+3.)>.9;c=mel?H(0x8a5230):h1(cx)>.5?H(0xb84a78):H(0xa83a6b);if(abs(u)>.38)c=H(0x5f1540);else if(length(vec2(u*4.5/1.5,ny/2.))<1.)c=mel?H(0x3a1a10):H(0x4a1040);else if(db>6.)c=H(0xe884a0);}
    else{vec2 g=vec2(q.x/8.,q.y/5.5);vec4 v=vor(g,.7);c=h2(v.zw)>.5?H(0xf0a0ac):H(0xe48e9a);if(v.y<.08)c=H(0x9c3d58);else if(v.x<.24)c=H(0x8c2f55);}
    return vec4(mix(c,H(0xb0203a),edge*.45),3.);}
  // ---- belly fat: three rows of shiny lobules
  if(q.y>=FAT+1.5*sin(q.x*.09)&&q.y<FAS){vec2 g=vec2(q.x/19.+.5*floor((q.y-206.)/16.5),(q.y-206.)/16.5);g.x=q.x/19.;vec4 v=vor(g+vec2(0.,20.),.62);float r=h2(v.zw);vec2 o=g+vec2(0.,20.)-(v.zw+.5+(h22(v.zw)-.5)*.62);
    vec3 c=r>.6?H(0xf0c878):r>.3?H(0xe5bd66):H(0xd9a85a);if(o.x+o.y>.3)c=H(0xc6903e);if(o.x+o.y<-.2&&v.y>.14)c=H(0xf8e0a4);if(length((o+vec2(.18,.2))*vec2(1.,.8))<.09)c=H(0xfffbe6);if(length((o-vec2(.24,.2))/vec2(.11,.1))<1.)c=H(0x8a4a58);
    if(v.y<.07)c=fract(q.x/9.)<.4?H(0xc4303f):H(0xb45a65);else if(v.y<.12)c=H(0x9a6430);if(q.y>FAS-2.)c=H(0x5a6aa0);return vec4(mix(c,H(0xb0203a),edge*.3),10.);}
  // ---- the white sheet in front of the muscle
  if(q.y>=FAS&&q.y<MUS){float y=q.y-FAS;vec3 c=fascia(q,y,12.);if(uFas>.5&&ad<9.)c=mix(c,H(0xffffff),.55);if(uFas>.9&&ad<1.6&&y>1.&&y<11.)c=H(0xffd9d6);return vec4(c,20.);}
  // ---- belly muscle: long strands, pale seams, stripes, nuclei
  if(q.y>=MUS&&q.y<BACK-12.+1.5*sin(q.x*.06)){float m=mrow(q.x,q.y),r=floor(m),v=fract(m);vec3 c=h1(r)>.6?H(0xc24450):h1(r)>.3?H(0xb0364a):H(0x9e2c40);
    if(v<.15)c=H(0xf0bcae);else if(v<.24)c=H(0x6e1a30);else{if(v<.42)c=min(c*1.2+.03,1.);if(v>.82)c*=.78;if(mod(floor(q.x+r*3.),4.)<1.)c*=.88;
      float u=fract((q.x+h1(r+4.)*90.)/31.)-.5;if(abs(u)<.085&&abs(v-.36-.4*h1(r+7.))<.13)c=abs(u)<.03?H(0xc070a0):H(0x5c1a50);}
    if(q.y<MUS+1.2)c=H(0x6e1a30);float bk=clamp(uMus*1.8-h1(r)*.8,0.,1.);if(uMus>.01&&ad<26.&&bk>.5&&v>.24)c=min(c*1.15+.05*(1.-smoothstep(16.,26.,ad)),1.);
    return vec4(mix(c,H(0x8f1220),edge*.4),21.);}
  // ---- the artery behind it, in soft packing
  if(q.y<BACK+1.){float av=q.y-(ART+sin(q.x*.04+2.));if(abs(av)<5.4){vec3 c=tube(5.4-abs(av),av,q.x,hw>1.?-s:-1.,2.9,false);if(hw>1.&&ad<hw+2.2)c=H(0x3e080c);return vec4(c,9.);}
    float w=fract((q.y+2.*sin(q.x*.07))/3.5);vec3 c=w<.3?H(0x9a4256):h2(floor(q/vec2(7.,3.5)))>.7?H(0xf0c878):w<.6?H(0xd88f94):H(0xc26c77);return vec4(c,17.);}
  if(q.y<GUTL)return vec4(fascia(q+vec2(40.,0.),q.y-BACK-1.,6.),19.);
  // ---- gut lining: two pale lines with a dark, wet gap. It never opens.
  if(q.y<GUT){float y=q.y-GUTL;vec3 c=y<1.6?H(0xffeedd):y<4.4?(fract(q.x/23.-uT*.3)<.14?H(0x7fb0b4):H(0x24101c)):y<6.?H(0xffd8cc):H(0x8a3a50);
    if(uSeal>0.&&y<6.){float f=fract(q.x/34.-uT*2.2);c=uSeal>1.5?(y<1.6||y>4.4?(f<.3?H(0xf2fff7):H(0x8cf2d1)):H(0x2a7a68)):(y<1.6||y>4.4?(f<.3?H(0xffffff):H(0x9fd0ff)):H(0x3a7bff));}return vec4(c,11.);}
  if(q.y>=GUT)return vec4(gut(q),25.);
  // ---- dermis: woven collagen, capillary loops, a sweat gland
  vec2 co=q-vec2(188.,SURF+32.);if(length(co/vec2(1.3,1.))<6.5){vec4 v=vor(co/5.+20.,.35);return vec4(v.y<.09?H(0x7a3a44):v.x<.15?H(0x6a2a38):v.x<.27?H(0xfff0d8):h2(v.zw)>.4?H(0xe6b48a):H(0xc88a6a),11.5);}
  float du=abs(q.x-188.-1.5*sin(q.y*.13));if(du<3.4&&d<30.){return vec4(du>2.4?H(0x8a4a38):du<1.?H(0xfff0d8):H(0xdaa077),11.5);}
  float cell=floor(q.x/27.),lx=mod(q.x,27.)-13.5;lx+=sin(q.y*.2+cell*2.);float ly=q.y-(SURF+24.+2.*h1(cell)),r1=ly<0.?abs(length(vec2(lx,ly))-3.6):abs(abs(lx)-3.6),px=abs(q.y-(SURF+34.+1.2*sin(q.x*.11)));
  bool lp=q.y<SURF+34.&&ly>-6.&&r1<1.6;if(lp||px<1.8){float e=lp?r1:px,al=lp?q.y*sign(lx):q.x;return vec4(e<.9?(fract((al+uT*22.)/6.)<.5?H(0xe0485a):H(0xba2a3c)):e<1.4?H(0x821321):H(0x4a0710),9.);}
  float wv=q.y+5.*sin(q.x*.028+1.)+2.5*sin(q.x*.071),hgt=4.8,row=floor(wv/hgt),len=28.+20.*h1(row+9.),lb=(q.x+h1(row)*80.)/len,uu=fract(lb)*2.-1.,vv=fract(wv/hgt)*2.-1.,hh=1.-pow(abs(uu),4.),id=h2(vec2(floor(lb),row));
  vec3 c=H(0xa04a5a);if(abs(vv)<hh*.86){c=id>.66?H(0xd88f94):id>.33?H(0xc87680):H(0xbb6470);if(vv<-hh*.45)c=min(c*1.12,1.);}
  return vec4(mix(c,H(0x9a1c30),edge*.55),5.);
}
float layerTop(int i){return i==0?SURF:i==1?FAT:i==2?FAS:i==3?MUS:i==4?ART-6.:i==5?GUTL:GUT;}
void main(){
  vec2 sp=vec2(vUv.x*270.,(1.-vUv.y)*480.),cell_=floor(sp);
  vec2 p=uCam+(sp-vec2(135,240))/uZoom;float px=1./uZoom;bool chk=mod(cell_.x+cell_.y,2.)<1.;
  vec4 a=tissue(p);vec3 c=a.rgb;
  vec4 u=tissue(p-vec2(0,px)),l=tissue(p-vec2(px,0)),r=tissue(p+vec2(px,0));
  if(a.a>0.&&(u.a!=a.a||l.a!=a.a||r.a!=a.a)){
    if(u.a==0.&&a.a>1.&&a.a!=13.)c=min(c*1.25+.08,1.);
    else if(a.a<24.&&a.a!=13.&&a.a!=15.&&a.a!=4.&&a.a!=20.&&(a.a!=3.||u.a!=2.))c*=.55;}
  float ad=abs(p.x-X0);
  // the blade measures the body: a thin pale line drops through it and each layer answers with a flash. uScan = layers passed so far
  if(uScan>0.&&uScan<7.6){int li=int(min(floor(uScan),5.));float yb=uScan>=6.?GUT:mix(layerTop(li),layerTop(li+1),smoothstep(0.,.7,fract(uScan)));
    for(int i=0;i<6;i++){float g=uScan-float(i)-.1;if(g>0.&&g<1.5&&a.a>0.&&p.y>=layerTop(i)-(i==0?4.:0.)&&p.y<layerTop(i+1)){float k=g<.9?1.:1.-(g-.9)/.6;float R=g*190.;if(ad<R){c=mix(c,vec3(1.),.42*k);if(p.y-layerTop(i)<1.3||layerTop(i+1)-p.y<1.3||(R-ad<3.&&R<150.))c=mix(c,H(0xf2f4f8),k);}else if(ad<R+8.&&chk)c=mix(c,vec3(1.),.3*k);}}
    if(p.y>uTip+1.&&p.y<yb&&uScan<6.9){if(ad<.75/uZoom)c=H(0xffffff);else if(ad<1.8&&chk)c=mix(c,H(0xf2f4f8),.6);}
    if(uScan<6.&&abs(p.y-yb)<1.3&&ad<7.)c=H(0xffffff);}
  // cursed energy over the gut lining: blue, it bites back at the blade
  if(uGuard>.01){float n=vn(vec2(p.x*.16,p.y*.1+uT*6.))+.4*vn(vec2(p.x*.37,uT*9.)),h=uGuard*(2.+13.*n)*(.28+.72*exp(-ad*ad/1500.)),e=GUTL-p.y;
    if(e>=0.&&e<h){float k=e/h;c=k<.35?H(0xffffff):k<.7?H(0x9fd0ff):H(0x3a7bff);}else if(e>=0.&&e<h+5.&&chk)c=mix(c,H(0x3a7bff),.7);}
  // the black blade
  float w=bladeW(p.y);if(w>0.&&uTip-p.y>0.){float e=ad-w;if(e<0.)c=H(0x0a0808);if(e>-1.15&&e<.25)c=p.x<X0?H(0xf2f4f8):H(0xc9ccd4);if(w<.7&&ad<.6)c=H(0xf2f4f8);}
  // the line turns mint and climbs, wave after wave
  if(uWaveA>.01)for(int k=0;k<5;k++){float yk=GUTL-uWave+float(k)*58.+3.5*sin(p.x*.05+float(k)*2.)+4.*(vn(vec2(p.x*.09+float(k)*9.,uT*2.))-.5),z=p.y-yk;if(yk>GUTL+2.||yk<96.||p.y>GUTL||a.a==0.)continue;
    if(abs(z)<1.2)c=H(0xf2fff7);else if(abs(z)<3.)c=H(0x8cf2d1);else if(z>0.&&z<26.*uWaveA&&chk)c=mix(c,H(0x8cf2d1),.62*(1.-z/26.));}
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
    else if(T==4){float w=vS*.32*(1.-pow(abs(vP.x)/vS,1.3));if(abs(vP.y)>w)discard;bool fb=vB.z>.5;c=abs(vP.y)>w-1.2?(fb?H(0x6a3a1c):H(0x1d4a52)):vP.y<0.?(fb?H(0xffe0ae):H(0x8fe0cc)):(fb?H(0xe0a868):H(0x5fb8b0));if(length(vP/vec2(1.6,1.))<vS*.15)c=fb?H(0x6a3a1c):H(0x1d4a52);}
    else if(T==5){if(vP.x>vS*(2.*vB.y-1.)||abs(vP.x)>vS)discard;float y=vP.y-1.6*sin(vP.x*.25+vB.w*20.);if(vB.z<1.5){if(abs(y)>.55)discard;c=vB.z<.5?H(0xfff0d0):H(0xffffff);}
      else{if(abs(y)>2.3)discard;c=abs(y)>1.3?H(0x4a0710):H(0xd8344a);}}
    else if(T==6){float R=vS*(.8+.2*sin(floor(a*1.3)*3.+vB.w*30.));if(r>R)discard;c=r>R-1.3?H(0x2a0a08):vP.y<0.?H(0x8a4028):H(0x54200f);}
    else if(T==7){if(abs(vP.x)+abs(vP.y)>vS*(abs(vP.x)<.8||abs(vP.y)<.8?1.:.45))discard;c=vB.z<.5?H(0xffffff):vB.z<1.5?H(0xffe27a):vB.z<2.5?H(0xe03048):vB.z<3.5?(abs(vP.x)+abs(vP.y)<vS*.34?H(0x0a0808):H(0xe00818)):(r<vS*.25?H(0xf2fff7):H(0x8cf2d1));}
    else if(T==10){float e=abs(vP.x)/vS+abs(vP.y)/(vS*(.34+.2*vB.w));if(e>1.)discard;c=e>.62?(vP.y<0.?H(0xf2f4f8):H(0xc9ccd4)):H(0x0a0808);}   // chip of the blade
    else {vec2 q=abs(vP)-vec2(vS*.6,0.);float k=length(max(q,0.));if(k>vS*.55)discard;c=k>vS*.55-1.1?H(0x2f6a28):H(0x8fe05a);}
  }
  gl_FragColor=vec4(c,1.);}`;
const VQ=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const UN=['uZoom','uT','uGap','uRet','uCutY','uTip','uThin','uFat','uVis','uChip','uBow','uScan','uClot','uGranY','uMus','uDerm','uFas','uArt','uEpi','uScab','uSwell','uRed','uPulse','uFlow','uFillY','uPool','uReach','uGuard','uSeal','uWave','uWaveA','uBr','uPass'];
export function makeAnatomy(B){
  const U={};for(const k of UN)U[k]={value:0};U.uCam={value:new THREE.Vector2(135,240)};
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:VQ,fragmentShader:FRAG,depthTest:false,depthWrite:false}));bg.renderOrder=0;scene.add(bg);
  const MAX=1100,g=new THREE.InstancedBufferGeometry();g.index=new THREE.PlaneGeometry(1,1).index;g.setAttribute('position',new THREE.PlaneGeometry(1,1).attributes.position);
  const A=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4),Bb=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);g.setAttribute('aA',A);g.setAttribute('aB',Bb);
  for(let i=0;i<3;i++){const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,uPass:{value:i}},vertexShader:SV,fragmentShader:SF,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=1+i;m.frustumCulled=false;scene.add(m);}
  let n=0;const put=(x,y,s,rot,type,vis,tone,seed)=>{if(n>=MAX||vis<=0||s<=.3)return;A.array.set([x,y,s,rot],n*4);Bb.array.set([type,vis,tone,seed],n*4);n++;};
  const S={},V=k=>U[k].value,set=(k,v)=>{U[k].value=v;},fr=x=>x-Math.floor(x);
  const artY=x=>ART+Math.sin(x*.04+2);
  const gapHalf=y=>{if(y>=Math.min(V('uCutY'),GUTL))return 0;const G=V('uGap');if(y<SURF+16)return G*(1-V('uEpi'));if(y<FAS)return G*.93*(1-V('uDerm'));if(y<MUS)return G*(1-V('uFas'));if(y<BACK-10)return (G+V('uRet')*(.45+.55*Math.sin(Math.PI*clamp((y-MUS)/70))))*(1-V('uMus'));return G*.8*(1-V('uArt'));};
  const poolH=x=>{const a=Math.abs(x-X0);return V('uPool')*((26+8*V('uPulse'))*Math.exp(-a*a/1000)+11*Math.sqrt(clamp((V('uReach')-a)/14)));};
  const step=(t,ks)=>{let v=ks[0][1];for(let i=1;i<ks.length;i++)v=lerp(v,ks[i][1],easeOut(seg(t,ks[i][0],ks[i][0]+.11)));return v;};      // uneven, creaking steps
  const NM=6,M0=B.macro+.35,M1=B.regrow-.05,MEALS=9;
  const macY=(m,t)=>lerp(SURF+8+(m>>1)*34,[262,306,342][m>>1],smooth(clamp((t-M0-.05*m)/(M1-M0-.3))));
  function update(t){n=0;set('uT',t);
    // ---- the blade
    const tip=keys(t,[[B.slow-.02,-40],[B.slow+.34,142],[B.skin-.06,142],[B.skin+.14,SURF+16],[B.fascia-.3,FAS-9],[B.fascia+.02,FAS],[B.fascia+.14,FAS+4],[B.muscle-.06,FAS+9],[B.muscle+.02,FAS+16],[B.muscle+.2,BACK-14],[B.artery-.03,BACK-13],[B.artery+.05,BACK+1],[B.guard-.05,BACK+2],[B.guard,GUTL]])+(t>B.slow+.34&&t<B.skin-.06?1.5*Math.sin((t-B.slow)*5):0);
    const vis=1-smooth(seg(t,B.guard+.14,B.bleed-.02)),grind=t>=B.guard&&vis>0?(Math.floor(t*30)%2?-1:1):0;
    S.tip=tip;set('uTip',tip+grind);set('uVis',vis>.03?vis:0);set('uThin',2.3);set('uFat',keys(t,[[B.fascia+.06,0],[B.muscle-.07,5.6]]));set('uChip',seg(t,B.guard+.03,B.guard+.12));
    set('uBow',keys(t,[[B.fascia-.02,0],[B.fascia+.14,4],[B.muscle-.06,9],[B.muscle,0]]));
    set('uCutY',t<B.muscle-.05?Math.min(tip,FAS):t>=B.guard?GUTL:Math.max(tip,MUS));
    set('uScan',t<B.read?0:t>B.skin?9:(t-B.read-.03)/.155);
    // ---- the cut
    set('uGap',keys(t,[[B.skin,0],[B.fascia-.2,2.2],[B.muscle-.06,3],[B.muscle+.2,7],[B.guard,8],[B.bleed+.2,10.5],[B.reverse,12],[B.clot+1,11.5],[B.macro+1,10.5],[B.epi,9.5],[B.weave,9.5]]));
    set('uRet',step(t,[[B.slow,0],[B.muscle+.1,2],[B.retract,5],[B.retract+.24,7.5],[B.retract+.4,9],[B.retract+.72,12],[B.retract+.93,13.5],[B.retract+1.2,16]])*(1-.35*smooth(seg(t,B.clot,B.regrow))));
    // ---- blood
    const spill=B.clot+.3,flow=seg(t,B.bleed-.03,B.bleed+.12)*(1-smooth(seg(t,B.clot+.1,B.clot+.7))),beat=Math.pow(.5+.5*Math.cos((t-B.bleed)*2.4*Math.PI*2),3);
    set('uFlow',flow);set('uPulse',beat*flow);set('uFillY',keys(t,[[B.bleed,GUTL+3],[B.bleed+.16,BACK-12],[B.bleed+.42,MUS+4],[B.bleed+.58,FAS-4],[B.bleed+.86,FAT],[B.bleed+1.06,SURF-3]]));
    set('uPool',smooth(seg(t,B.bleed+.95,B.bleed+1.45))*(1-smooth(seg(t,B.clot+.3,B.clot+1.25))));set('uReach',175*Math.pow(seg(t,B.bleed+1,B.bleed+2.1),.8));
    // ---- repair
    set('uClot',smooth(seg(t,B.clot+.05,B.clot+1)));set('uScab',t>B.clot+1.2?1:0);
    const eat=smooth(clamp((t-M0-.1)/(M1-M0-.1)));set('uGranY',t<M0?0:lerp(SURF+4,GUTL+4,eat));
    set('uMus',smooth(seg(t,B.regrow+.45,B.epi-.05)));set('uArt',smooth(seg(t,B.macro,B.regrow)));set('uEpi',smooth(seg(t,B.epi+.05,B.epi+1.15)));set('uDerm',smooth(seg(t,B.epi+1.1,B.weave+1.9)));set('uFas',smooth(seg(t,B.tighten+.25,B.tighten+1.0)));
    set('uRed',keys(t,[[B.skin,.35],[B.bleed,.8],[B.clot,1],[B.macro+1.4,.7],[B.epi,.3],[B.epi+1.2,0]]));set('uSwell',keys(t,[[B.bleed,0],[B.clot+.4,6],[B.macro+1,6],[B.epi,2],[B.epi+1,0]]));set('uBr',.7*Math.sin(t*2.62));
    // ---- blue guard, then the mint turn
    set('uGuard',t<B.guard-.04||t>B.reverse+.2?0:Math.max(1.25*Math.exp(-Math.max(0,t-B.guard)*2.6),.22)*seg(t,B.guard-.04,B.guard)*(1-seg(t,B.reverse,B.reverse+.2)));set('uSeal',t<B.guard-.04?0:t<B.reverse?1:t<B.clot+.5?2:0);
    set('uWave',(t-B.reverse-.05)*178);set('uWaveA',seg(t,B.reverse,B.reverse+.1)*(1-smooth(seg(t,B.clot-.15,B.clot+.25))));S.wave=clamp(GUTL-V('uWave'),SURF+12,GUTL-3);
    const cutArt=t>=B.artery+.02;
    for(let i=0;i<34;i++){const x=((rnd(i)*330+t*(30+10*rnd(i+50)))%330)-30;if(cutArt&&t<B.regrow&&Math.abs(x-X0)<gapHalf(ART)+5)continue;put(x,artY(x)+(rnd(i+9)-.5)*2,2.4,0,0,1,0,rnd(i+3));}
    // ---- sparks: skin contact, the snap of the sheet, artery, the blade chipping on the blue line
    const burst=(t0,x,y,c,rx,ry,tone,sz,o,d=.3)=>{for(let i=0;i<c;i++){const a=i/c*6.283+o,k=seg(t,t0+.01*i,t0+d+.01*i);if(k>0&&k<1)put(x+Math.cos(a)*(5+rx*easeOut(k)),y+Math.sin(a)*(3+ry*easeOut(k)),sz*(1-k)+2,0,7,1,tone<0?i%3:tone,0);}};
    burst(B.muscle-.05,X0,FAS+6,12,62,20,0,8,.2);burst(B.artery,X0,ART,9,40,14,-1,7,.3);burst(B.guard,X0,GUTL-3,14,74,30,0,9,.15);
    for(let i=0;i<26;i++){const t0=B.guard+.03+.34*rnd(i+20),a=t-t0;if(a<=0||a>.42)continue;const vx=(rnd(i+21)-.5)*260,vy=-60-150*rnd(i+22);put(X0+vx*a,GUTL-4+vy*a+330*a*a,(i%3?3.2:6.5+3*rnd(i))*(1-a/.5),i%3?0:i+a*16,i%3?7:10,1,0,rnd(i+24));}
    // torn white fibres spring back from the split sheet
    for(let i=0;i<10;i++){const k=seg(t,B.muscle-.05,B.muscle+.5);if(k<=0||k>=1)continue;const s=i%2?1:-1;put(X0+s*(8+18*easeOut(k)),FAS+1+i*1.1,8*(1-k),s*(.9-k)*(i%4<2?1:-1),5,1,1,rnd(i));}
    // ---- red cells: out of the cut artery, up the canyon, over the lip, then settling into the clot
    for(let i=0;i<215;i++){const born=B.bleed+.02+i*.0068,age=t-born;if(age<=0)continue;const r=rnd(i+100),inCh=i%5<3,st=smooth(seg(t,B.clot+.3,B.clot+1.2));let tx,ty;
      if(inCh){ty=SURF+6+r*176;tx=X0+(rnd(i+300)-.5)*1.7*gapHalf(ty);}
      else{const a=rnd(i+300)*Math.PI*2,q=Math.sqrt(r);tx=X0+Math.cos(a)*q*lerp(50,25,st);ty=SURF-V('uSwell')*Math.exp(-((tx-X0)**2)/3000)-lerp(rnd(i+500)*poolH(tx)*1.02-1,1-Math.sin(a)*q*7,st)+Math.sin(t*2.4+i)*2*(1-st);}
      const rise=(ART-ty)/150,k=clamp(age/Math.max(.25,rise)),y0=lerp(ART,ty,k),y=inCh||k<1?Math.max(y0,Math.min(V('uFillY')+3,ART)):y0,x=k<.12?X0+(i%2?1:-1)*lerp(gapHalf(ART)+8,2,k/.12):lerp(X0+(rnd(i+310)-.5)*1.5*gapHalf(y),tx,smooth(seg(k,.75,1)));
      const gone=inCh?seg(t,M0+(ty-SURF)/180*(M1-M0),M0+.2+(ty-SURF)/180*(M1-M0)):0,fly=inCh?0:easeIn(seg(t,B.epi+1.05+r*.1,B.epi+1.7));
      put(x+(45+(rnd(i+7)-.5)*190)*fly,y-(170+90*r)*fly,(k<.12?3.2:4.6+1.5*rnd(i+5))*(inCh?1-gone:1),0,0,fly>=1?0:1,inCh?st*.45:smooth(seg(t,B.clot+.9,B.clot+1.5)),rnd(i+11));}
    for(let i=0;i<150;i++){const life=1.0+.45*rnd(i+140),ph=rnd(i+150),c=Math.floor((t-B.bleed)/life+ph),te=B.bleed+(c-ph)*life;if(te<B.bleed+.75||te>spill)continue;const k=(t-te)/life,w=rnd(i+160)-.5,out=w*2;let x,y,z=4.6+1.5*rnd(i+180);
      if(k<.1){x=X0+(i%2?1:-1)*lerp(gapHalf(ART)+16,3,k/.1);y=ART+w*5;z=3.2;}
      else if(k<.55){const j=(k-.1)/.45;y=lerp(ART,SURF-4,j*j*.4+j*.6);x=X0+out*gapHalf(y)*.75*Math.min(1,j*5);}else{const j=(k-.55)/.45,far=out*(40+150*j);x=X0+out*10+far*j;y=SURF-3-poolH(x)*(.35+.6*rnd(i+170))+(j>.9?(j-.9)*60:0);}
      put(x,y,z,0,0,k>.97?0:1,0,rnd(i+190));}
    // the first jets, straight across the empty canyon and up; later spurts over the skin on every heartbeat
    for(let i=0;i<60;i++){const te=B.bleed+rnd(i+240)*.5,a=t-te;if(a<=0||a>.55)continue;const s=i%2?1:-1,vx=-s*(30+50*rnd(i+241)),vy=-(150+230*rnd(i+242)),y=ART+vy*a+430*a*a;let x=X0+s*gapHalf(ART)+vx*a;const h=Math.max(1,gapHalf(y)-2);x=X0+h*Math.sin((x-X0)/h);if(y<V('uFillY')+2)put(x,y,1.8+2.4*rnd(i+243),Math.atan2(vy+860*a,vx),9,1,0,0);}
    for(let i=0;i<150;i++){const b=Math.floor(i/15),te=B.bleed+.834+b/2.4+rnd(i+200)*.13,a=t-te;if(a<=0||te>spill)continue;const pw=1-.045*b,vx=(rnd(i+210)-.5)*170,vy=-(120+190*rnd(i+220))*pw,G=560,y=SURF-22+vy*a+G*a*a/2,x=X0+vx*a+vx*.04;
      if(y<SURF-4-poolH(x)*.5)put(x,y,1.8+2.6*rnd(i+230)*rnd(i+231)+(i%15<3?1.6:0),Math.atan2(vy+G*a,vx),9,1,0,0);
      else{const z=(a-(-vy+Math.sqrt(vy*vy+2*G*18))/G)/.2;if(z<1&&z>0)for(const q of[-1,1])put(x+q*9*z,SURF-7-poolH(x)-14*z*(1-z)*2,1.5*(1-z)+.4,q>0?-.8:-2.3,9,1,0,0);}}
    // ---- clot: platelets rush to the artery and up the cut, fibrin zips straight across from wall to wall
    for(let i=0;i<52;i++){const k=easeOut(seg(t,B.clot-.05+i*.011,B.clot+.5+i*.011)),inV=i<22,y=inV?ART-6+rnd(i+80)*12:SURF+8+rnd(i+80)*165,x=X0+(rnd(i+90)-.5)*(inV?22:1.7*gapHalf(y)),t1=M0+(y-SURF)/180*(M1-M0),gz=1-seg(t,t1,t1+.2);
      if(k>0)put(lerp(X0+(i%2?75:-75),x,k),lerp(ART,y,k),(inV?3.7:4.5)*gz,i,1,gz,0,rnd(i));}
    for(let i=0;i<30;i++){const y=SURF-1+i*6.1,w=gapHalf(y)+5,k=seg(t,B.clot+.38+i*.017,B.clot+.58+i*.017),t1=M0+(y-SURF)/180*(M1-M0),gz=1-seg(t,t1,t1+.2);if(y<GUTL-2)put(X0,y,w,(i%2?Math.PI:0)+(rnd(i+3)-.5)*.34,5,Math.min(k,gz),0,rnd(i));}
    // ---- neutrophils pass first, then the macrophages walk down both walls
    for(let i=0;i<14;i++){const y=SURF+16+i*12,s=i%2?1:-1,k=smooth(seg(t,B.clot+1.05+i*.03,B.clot+1.75+i*.03)),t1=M0+(y-SURF)/190*(M1-M0),gz=1-seg(t,t1-.12,t1+.1);if(k>0)put(X0+lerp(s*(80+70*rnd(i+130)),(rnd(i+120)-.5)*1.5*gapHalf(y),k)+Math.sin(t*2+i)*2,y+Math.sin(t*3+i*2)*2,6.6*gz,Math.sin(t+i)*.5,2,gz,0,rnd(i+4));}
    for(let i=0;i<34;i++){const s=i%2?1:-1,y=SURF+18+rnd(i+400)*168,t1=M0+(y-SURF)/180*(M1-M0),k=seg(t,B.clot+1,B.clot+1.5)*(1-seg(t,t1,t1+.15));put(X0+s*(gapHalf(y)+3+5*rnd(i+401)),y,3+1.6*rnd(i+402),i,6,k,0,rnd(i));}          // dead cells along the walls
    for(let m=0;m<NM;m++){const s=m%2?1:-1,inn=smooth(seg(t,B.macro-.15+m*.05,M0+.05)),out=1-smooth(seg(t,M1+m*.05,M1+.5+m*.05)),y=macY(m,t)+Math.sin(t*9+m)*1.2,x=lerp(X0+s*170,X0+s*(gapHalf(y)*.72),inn)+Math.sin(t*5+m*2)*1.5;if(m===2)S.mac=[x-7,y-5];if(inn>0)put(x,y,12.5*out*(1+.06*Math.sin(t*11+m)),Math.sin(t*1.6+m)*.5,3,out,0,rnd(m+8));}
    // ---- satellite cells line up along the strands and fuse
    S.sat=[X0+16,300];
    for(let i=0;i<24;i++){const row=32+i%7,s=i%2?1:-1,tx=X0+s*(4+Math.floor(i/7)*9+rnd(i+60)*3),ty=8.6*(row+.6)-3*Math.sin(tx*.02)-1.5*Math.sin(tx*.05+1),k=smooth(seg(t,B.regrow-.05+rnd(i)*.3,B.regrow+.6+rnd(i)*.3)),fu=1-smooth(seg(t,B.regrow+.8+rnd(i+5)*.7,B.regrow+1.25+rnd(i+5)*.7));
      if(k<=0||ty>BACK-13)continue;const x=lerp(X0+s*(120+50*rnd(i+61)),tx,k)+Math.sin(t*3+i)*1.2,y=lerp(ty+(rnd(i+62)-.5)*30,ty,k);if(i===9)S.sat=[x+3,y];put(x,y,11*Math.min(1,fu+.25),(1-k)*(rnd(i+63)-.5)*2,4,fu,0,0);}
    // ---- the white sheet: messy threads first, then every thread turns, lines up and pulls flat
    const flat=smooth(seg(t,B.tighten,B.tighten+.75)),done=1-seg(t,B.tighten+1.0,B.tighten+1.35);S.fib=[X0+20,FAS+4];
    for(let i=0;i<46;i++){const k=seg(t,B.weave+.35+i*.042,B.weave+.62+i*.042),y0=FAS-4+rnd(i+700)*21,y1=FAS+1+(i%8)*1.4,a0=(rnd(i+710)-.5)*2.2;put(X0+(rnd(i+720)-.5)*9*(1-flat),lerp(y0,y1,flat),lerp(8+7*rnd(i+730),13,flat),(i%2?Math.PI:0)+a0*(1-flat),5,Math.min(k,done),i%3?1:0,rnd(i)*(1-flat*.9));}
    for(let i=0;i<8;i++){const s=i%2?1:-1,k=smooth(seg(t,B.weave-.1+i*.06,B.weave+.5+i*.06)),off=smooth(seg(t,B.tighten+.55+i*.03,B.tighten+1.2+i*.03)),ph=t*(3.3+.5*rnd(i))+i*1.7,sw=Math.sin(ph),x=lerp(X0+s*150,X0+sw*(gapHalf(FAS+3)+13)+s*3,k)+s*150*off,y=FAS+6+(i-3.5)*3.1+Math.cos(ph*.5+i)*3.5;if(i===5)S.fib=[x,y-2];if(k>0&&off<1)put(x,y,10.5,Math.cos(ph)*.35*(1-flat)+(Math.cos(ph)<0?Math.PI:0),4,1,1,rnd(i));}
    // mint glints wherever the healing is happening
    for(let i=0;i<12;i++){const f=t*1.6+rnd(i+70),c=Math.floor(f),k=f-c;if(t<B.clot+.6||t>B.tighten+1.6)continue;const a=rnd(i*13+c*7)*6.283,r=rnd(i*17+c*5),yc=t<M0?270:t<B.regrow?230+80*eat:t<B.epi?302:t<B.epi+1.2?SURF+10:FAS+6;put(X0+Math.cos(a)*r*44,yc+Math.sin(a)*r*(t<B.regrow?60:20),5*Math.sin(k*3.1416),0,7,1,4,0);}
    // scab chunks come off when the skin closes under them
    for(let i=0;i<7;i++){const t0=B.epi+1.2,k=seg(t,t0,t0+.75);if(t>B.clot+1.2)put(X0-21+i*7+(62+(i-3)*24)*k,SURF-3-V('uSwell')-(i%2)*2-(150+30*(i%3))*Math.sin(k*2.1)+60*k*k,7.2,i+k*5,6,(t>B.clot+1.2+i*.04&&k<1)?1:0,0,rnd(i));}
    A.needsUpdate=Bb.needsUpdate=true;g.instanceCount=n;}
  // locked for the injury, a push for the cell work, down to the sheet, back out for the closing look
  function camera(t){set('uZoom',keys(t,[[B.clot+1.2,1],[B.macro+.35,1.3],[B.epi+1.3,1.3],[B.weave+.35,1.62],[B.tighten+.5,1.62],[B.tighten+1.35,1]]));
    U.uCam.value.set(135,240+keys(t,[[B.clot+1.2,0],[B.macro+.35,4],[B.regrow-.1,14],[B.regrow+.4,14],[B.epi-.2,10],[B.epi+.3,-14],[B.epi+1.3,-14],[B.weave+.35,-3],[B.tighten+.5,-3],[B.tighten+1.35,0]]));
    if(t>=B.muscle-.06&&t<B.guard+.5){let y=0;for(const [q,a] of [[B.muscle-.05,4],[B.artery,4],[B.guard,6]])if(t>=q&&t<q+.2)y+=a*(1-(t-q)/.2)*(Math.floor((t-q)*30+.01)%2?-1:1);U.uCam.value.y+=Math.round(y);}}
  const toScreen=(x,y)=>[Math.round(135+(x-U.uCam.value.x)*V('uZoom')),Math.round(240+(y-U.uCam.value.y)*V('uZoom'))];
  const T={tip:()=>[X0-2,S.tip-8],skin:()=>[X0+5,SURF+14],sheet:()=>[X0-14,FAS+7],guard:()=>[X0+34,GUTL+2],muscle:()=>[X0-gapHalf(300)-3,300],wave:()=>[X0-44,S.wave],clot:()=>[X0+5,286],macro:()=>S.mac,
    satellite:()=>[clamp(S.sat[0],X0+4,X0+52),S.sat[1]],epi:()=>[X0-gapHalf(SURF+6)-3,SURF+6],fibro:()=>[clamp(S.fib[0],X0-10,X0+48),S.fib[1]],seam:()=>[X0-3,FAS+6]};
  return {scene,cam,update,camera,target:id=>T[id]?toScreen(...T[id]()):null};
}
