// Chest wall and lung in cross-section: one fullscreen shader in "tissue space" (270 cells wide, y down) + instanced cell sprites.
// The jet passes between two ribs, punctures both linings, air fills the space and the lung shrinks away; then everything is undone.
import * as THREE from 'three';
import {seg,smooth,easeOut,easeIn,lerp,rnd,keys,clamp} from './util.js';
export const SURF=168, X0=135, RY=301, WALL=328, LUNG=334, LT=369;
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
uniform vec2 uCam;uniform float uZoom,uT,uClock,uGap,uHead,uTail,uJet,uClot,uMus,uEpi,uSwell,uRed,uPulse,uFlow,uFill,uPool,uReach,uBr,uSink,uLake,uHole,uPlug,uLeak,uAura,uRing,uSoak,uTorn,uLakeRed;
uniform sampler2D tSac;
const float SURF=168.,X0=135.,RY=301.,WALL=328.,LUNG=334.,LT=369.;
// voronoi: x=dist to centre, y=dist to border, zw=cell id
vec4 vor(vec2 p,float j){vec2 n=floor(p),f=fract(p),mr;vec2 mid;float md=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mid=n+g;}}
  float b=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;if(dot(r-mr,r-mr)>1e-5)b=min(b,dot(.5*(mr+r),normalize(r-mr)));}
  return vec4(sqrt(md),b,mid);}
float mrow(float x,float y){return (y+3.*sin(x*.02)+1.5*sin(x*.05+1.))/8.6;}
// half width of the needle track at tissue height y. It exists only behind the jet's head; each muscle strand frays, then closes, on its own
float gap(vec2 q){if(uGap<.01||q.y>uHead||q.y>WALL+6.)return 0.;float g=uGap*min(1.,.35+(uHead-q.y)/30.),k=uEpi;
  if(q.y>238.){float r=floor(mrow(q.x,q.y));g+=uGap*(.7*h1(r+3.)-.2);k=smoothstep(0.,1.,clamp(uMus*1.8-h1(r)*.8,0.,1.));}else if(q.y>SURF+44.)k=max(uMus,uEpi);
  g*=1.-k;return g>.4?g+(vn(vec2(q.y*.22,3.))-.5)*1.6:0.;}
float pool(float x){float ad=abs(x-X0),lead=sqrt(clamp((uReach-ad)/14.,0.,1.));
  return uPool*((30.+9.*uPulse)*exp(-ad*ad/1000.)+lead*(12.+2.5*sin(ad*.13-uT*9.)*uFlow+1.5*sin(x*.31))+4.*exp(-pow(ad-uReach+14.,2.)/70.)*step(18.,uReach));}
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
vec3 spongy(vec2 q){vec4 v=vor(vec2(q.x/11.,q.y/8.5),.85);float r=h2(v.zw);
  if(v.y<.13)return q.y<301.?H(0xf4e6c6):H(0xe2cfa4);if(v.y<.18)return H(0x8a4a3a);
  vec3 c=r>.6?H(0xa8283a):r>.25?H(0x8f1f32):H(0x741628);if(h2(floor(q*.6))>.88)c=H(0xe8b060);else if(h2(floor(q*.7)+9.)>.9)c=H(0xd8505c);return c;}
vec3 cortex(vec2 q,float e){                                           // e = 0 at the outside .. 1 inside
  float row=floor(q.y/2.6);vec3 c=e<.18?H(0xffffff):e<.62?H(0xf6ecd2):H(0xe6d5ac);
  if(fract(q.y/2.6)<.3)c*=.94;float u=(q.x+h1(row)*60.)/22.;if(abs(fract(u)-.5)<.1&&h2(vec2(floor(u),row))>.45)c=H(0xa8895c);   // canals and bone cells
  if(h2(floor(q*vec2(.5,1.)))>.965)c=H(0x8a6a48);return c;}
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
// how far the lung surface has sunk away from the chest wall
float sink(float x){float d=x-X0;return uSink*(52.+22.*exp(-d*d/5200.)+2.*sin(x*.07+uClock*1.3)+1.2*sin(x*.19-uClock*2.));}
float jetW(float y){float w=4.3+1.2*vn(vec2(y*.09-uClock*26.,2.))+.6*sin(y*.4-uClock*60.);float u=uHead-y;return w*(u<0.?0.:min(1.,sqrt(u/16.)));}
vec3 jet(float e,float y){float n=vn(vec2(e*.7+3.,y*.045-uClock*20.)),r=abs(e);vec3 c=n>.7?H(0xff6a5a):n>.42?H(0xe01c2c):H(0xb80a1c);if(r<.18)c=n>.5?H(0xffe2d2):H(0xff8a74);else if(r>.8)c=H(0x5a0410);else if(r>.62)c=H(0x8c0614);return c;}
vec3 clotv(vec2 p){vec4 v=vor(p/6.,.9);vec3 c=v.y<.12?H(0x3f0616):h2(v.zw)>.55?H(0x7d1522):H(0x5e0f1c);if(v.x<.18)c=H(0x9c1f2c);return c;}
// returns colour, a = material id
vec4 tissue(vec2 p){
  if(uJet>.5&&p.y<uHead&&p.y>uTail){float w=jetW(p.y),e=(p.x-X0-.7*sin(p.y*.05-uClock*30.));if(abs(e)<w)return vec4(jet(e/w,p.y),27.);}
  float ad0=abs(p.x-X0),dl=max(p.y-SURF,0.),wall=1.-smoothstep(300.,330.,p.y);
  p.y+=uSwell*exp(-ad0*ad0/1800.)*clamp(1.-dl/110.,0.,1.)+1.2*uBr*wall;
  float press=uJet*exp(-pow((p.y-uHead)/16.,2.))*step(uHead,p.y+16.);if(p.y>uHead&&p.y<WALL)p.y-=5.*uJet*exp(-ad0*ad0/160.)*exp(-(p.y-uHead)/14.);          // tissue dents just ahead of the needle
  float dx=p.x-X0,ad=abs(dx),s=dx<0.?-1.:1.,hw=gap(p);
  vec2 q=p;q.x-=s*min(ad,hw)*exp(-max(ad-hw,0.)/24.);
  float top=SURF+floor(2.*sin(q.x*.05)+1.5*sin(q.x*.13+2.)+.5)+floor(h1(floor(q.x/9.))*2.)*1.2,d=q.y-SURF;
  float bt=pool(p.x);
  if(q.y<top){
    float ht=top-q.y;if(uPool>.01&&ht<bt)return vec4(liquid(ad-uT*45.*uFlow,ht*1.6,bt-ht),13.);
    float hx=q.x<X0?38.:226.,cu=hx+ht*(q.x<X0?-.3:.34)+ht*ht*(q.x<X0?-.006:.007);if(ht<34.&&abs(q.x-cu)<1.5-ht*.026)return vec4(q.x<cu?H(0x7a4a30):H(0x3a1c14),14.);
    return vec4(p.y<112.?H(0x0d0a1c):H(0x120f24),0.);}
  // ---- the needle track: clot, liquid blood, or empty
  if(ad<hw&&p.y<WALL){
    float lvl=mix(WALL+4.,SURF-2.,uClot),fl=mix(WALL+6.,SURF-3.,uFill);
    if(p.y>lvl){vec3 c=clotv(p);if(d<11.){vec4 v=vor(p/6.,.9);c=v.y<.12?H(0x2a0a08):v.x<.2?H(0x9a4c2c):h2(v.zw)>.5?H(0x7a3420):H(0x54200f);}return vec4(c,7.);}
    if(p.y>fl)return vec4(liquid(p.y+uT*90.*uFlow,dx*1.6+1.5*sin(p.y*.06+uT*5.),hw-ad),13.);
    return vec4(vn(p*vec2(.3,.08))>.6?H(0x2c060e):H(0x1a0408),6.);}
  float edge=smoothstep(18.,0.,ad-hw)*uRed;
  if(hw>1.&&p.y<WALL&&ad-hw<1.+2.4*vn(vec2(p.y*.4,s*9.))&&d>3.&&uRed>.3&&uClot<.95)return vec4(vn(vec2(p.y*.7,s))>.55?H(0xe0485a):H(0x8f1220),15.);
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
  // ---- chest muscle: long strands, pale seams, stripes, nuclei
  if(q.y>=240.&&q.y<280.){float m=mrow(q.x,q.y),r=floor(m),v=fract(m);vec3 c=h1(r)>.6?H(0xc24450):h1(r)>.3?H(0xb0364a):H(0x9e2c40);
    if(v<.15)c=H(0xf0bcae);else if(v<.24)c=H(0x6e1a30);else{if(v<.42)c=min(c*1.2+.03,1.);if(v>.82)c*=.78;if(mod(floor(q.x+r*3.),4.)<1.)c*=.88;
      float u=fract((q.x+h1(r+4.)*90.)/31.)-.5;if(abs(u)<.085&&abs(v-.36-.4*h1(r+7.))<.13)c=abs(u)<.03?H(0xc070a0):H(0x5c1a50);}
    if(q.y<242.||q.y>277.5)c=H(0xe8b4a8);float bk=clamp(uMus*1.8-h1(r)*.8,0.,1.);if(uMus>.01&&ad<26.&&bk>.5&&v>.24)c=min(c*1.15+.05*(1.-smoothstep(16.,26.,ad)),1.);
    return vec4(mix(c,H(0x8f1220),edge*.4),21.);}
  // ---- thin chest fat, one row of shiny lobules
  if(q.y>=222.+1.5*sin(q.x*.09)&&q.y<240.){vec2 g=vec2(q.x/19.,(q.y-221.)/18.);vec4 v=vor(g,.5);float r=h2(v.zw);vec2 o=g-(v.zw+.5+(h22(v.zw)-.5)*.5);
    vec3 c=r>.6?H(0xf0c878):r>.3?H(0xe5bd66):H(0xd9a85a);if(o.x+o.y>.3)c=H(0xc6903e);if(o.x+o.y<-.2&&v.y>.14)c=H(0xf8e0a4);if(length((o+vec2(.18,.2))*vec2(1.,.8))<.09)c=H(0xfffbe6);if(length((o-vec2(.24,.2))/vec2(.11,.1))<1.)c=H(0x8a4a58);
    if(v.y<.07)c=fract(q.x/9.)<.4?H(0xc4303f):H(0xb45a65);else if(v.y<.12)c=H(0x9a6430);return vec4(mix(c,H(0xb0203a),edge*.3),10.);}
  if(p.y<276.){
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
  // ---- two ribs cut across, with the muscle that ties them together. The needle goes between them; they are never touched
  if(p.y>=276.&&p.y<WALL){
    float sd=p.x<X0?-1.:1.;vec2 rc=vec2(X0+sd*68.,RY),e=(p-rc)/vec2(47.,20.5);float k=pow(pow(abs(e.x),2.5)+pow(abs(e.y),2.5),.4);
    if(k<1.){float in_=(1.-k)*20.5;vec3 c;if(in_<1.8)c=in_<.9?H(0xb0606c):H(0xf0b0a4);else if(in_<8.)c=cortex(p,(in_-1.8)/6.);else c=spongy(p);
      if(e.y<-.35&&in_>1.8&&in_<3.6)c=H(0xffffff);if(e.y>.5&&in_>1.8&&in_<8.)c=min(c,H(0xd8c69a));return vec4(c,20.);}
    // vein, artery, nerve tucked under the lower edge of the upper rib
    vec2 v1=p-vec2(X0-25.,309.),v2=p-vec2(X0-33.,320.),v3=p-vec2(X0-21.5,319.5);
    float r1=length(v1),r2=length(v2),r3=length(v3);
    if(r1<5.6)return vec4(r1>4.4?H(0x3e080c):r1>3.?H(0x8a5a80):vn(vec2(p.x*.4+uT*3.,p.y*.4))>.5?H(0x7a1a4a):H(0x480c34),19.);
    if(r2<5.4)return vec4(r2>4.3?H(0x3e080c):r2>2.6?H(0xe07a78):vn(vec2(p.x*.4-uT*4.,p.y*.4))>.5?H(0xc01c2e):H(0x8a101e),9.);
    if(r3<3.6)return vec4(r3>2.6?H(0x9a6a28):h2(floor(p*.7))>.5?H(0xfff0b8):H(0xecc870),18.);
    if(p.y>319.&&p.y<326.&&ad>max(hw+5.,13.)&&(p.x>X0||p.x<X0-44.)){float v=p.y-322.5;return vec4(tube(3.4-abs(v),v,p.x,p.x<X0?.5:-.5,1.4,true),17.5);}   // small veins in the lining
    float w=fract((p.y*1.-abs(q.x-X0)*.45+2.*sin(p.x*.2))/6.);vec3 c=w<.16?H(0xeaa9a0):w<.28?H(0x6e1a30):w<.62?H(0xc04a56):H(0x9e2c40);if(mod(floor(q.x*.8+p.y*.5),4.)<1.)c*=.9;if(k<1.09)c=H(0xe8b4a8);
    return vec4(mix(c,H(0x8f1220),edge*.4),12.);}
  // ---- outer lining, stuck to the chest wall
  float sk=sink(p.x),lt=LUNG+sk;
  if(p.y>=WALL&&p.y<WALL+3.4){if(ad<uTorn*(1.-uMus)*7.)return vec4(H(0x1a0408),28.);return vec4(p.y<WALL+1.6?H(0xffeedd):H(0xf0c0b4),11.);}
  // ---- trapped air, and the spilled blood lying on the shrunken lung
  if(p.y<lt){float lake=LUNG+uSink*74.+3.-uLake*(32.+1.5*sin(p.x*.12+uClock*3.)*uSink);
    if(sk>4.&&uLake>.01&&p.y>lake){float rim=p.y-lake;vec3 c=liquid(p.x+uClock*6.,p.y*1.5,rim);if(rim>1.2)c=mix(c,H(0x4a0a2c),.35);return vec4(c,13.5);}
    if(sk<4.)return vec4(fract(p.x/23.-uClock*.3)<.14?H(0x7fb0b4):H(0x24101c),29.);
    float n=vn(vec2(p.x*.02+uClock*.35,p.y*.06));vec3 c=n>.62?H(0x3a6076):n>.4?H(0x2c4a62):H(0x223a52);if(p.y<WALL+6.4)c=H(0x14202f);
    return vec4(c,29.);}
  // ---- the lung: its own thin lining, then the air sacs
  float ly=p.y-lt,hl=uHole*(exp(-ly/26.)+.5)*(1.-uPlug*.0),hx_=p.x-X0+2.5*sin(ly*.09)*step(4.,ly);
  if(uHole>.3&&p.y<uHead-6.&&abs(hx_)<hl){float e=hl-abs(hx_);
    if(ly<mix(-2.,70.,uPlug)){vec3 c=clotv(p);if(ly<3.)c=H(0xd99a6a);return vec4(c,7.);}
    if(e<1.3)return vec4(H(0xe0485a),15.);return vec4(ly>10.&&uLeak<.5?liquid(p.y,hx_*2.,e):vn(p*vec2(.3,.1)-vec2(0.,uClock*3.))>.6?H(0x3a0a18):H(0x1c0510),6.);}
  if(ly<2.6)return vec4(ly<1.4?H(0xffe6d8):H(0xe0a098),11.);if(ly<3.6)return vec4(H(0x8a3a50),11.);
  vec2 l=vec2(X0+dx*(1.+.16*uSink),LT+ly*(1.+.62*uSink));l=vec2(X0,LT)+(l-vec2(X0,LT))/(1.+.085*uBr);vec4 r=lung(l);if(uSink>.05)r.rgb=mix(r.rgb,r.rgb*H(0xd89ab4),uSink*.7);return r;
}
void main(){
  vec2 sp=vec2(vUv.x*270.,(1.-vUv.y)*480.),cell_=floor(sp);
  vec2 p=uCam+(sp-vec2(135,240))/uZoom;float px=1./uZoom;bool chk=mod(cell_.x+cell_.y,2.)<1.;
  vec4 a=tissue(p);vec3 c=a.rgb;vec4 u=tissue(p-vec2(0,px)),l=tissue(p-vec2(px,0)),r=tissue(p+vec2(px,0));
  if(a.a>0.&&(u.a!=a.a||l.a!=a.a||r.a!=a.a)){
    if(u.a==0.&&a.a>1.&&a.a!=13.&&a.a!=27.)c=min(c*1.25+.08,1.);
    else if(a.a==13.5&&u.a==29.)c=H(0xff8a90);
    else if(a.a<24.&&a.a!=13.&&a.a!=13.5&&a.a!=15.&&(a.a!=3.||u.a!=2.))c*=.55;}
  if(uJet>.5){float ay=uHead-p.y,ax=abs(p.x-X0);                         // pressure arcs racing off the tip
    for(int k=0;k<3;k++){float f=fract(uClock*3.2+float(k)/3.),R=6.+30.*f;vec2 o=vec2(p.x-X0,p.y-uHead+6.);float rr=length(o);if(o.y>rr*.35&&abs(rr-R)<.9&&(f<.6||chk))c=H(0xfff0d8);}
    if(p.y>uTail&&ay>0.&&a.a!=27.&&ax<11.&&chk&&a.a>0.)c=mix(c,H(0xff5a4a),.45);}
  if(uAura>.01&&a.a>0.){vec2 o=(p-vec2(X0,330.))*vec2(1.,.8);float rr=length(o),n=vn(vec2(atan(o.y,o.x)*3.,rr*.05-uClock*3.)),R=uAura*(38.+8.*uPulse+16.*n);
    if(rr<R){if(rr>R-1.8)c=H(0xf2fff7);else if(rr>R-5.)c=H(0x8cf2d1);else if(chk&&n>.35)c=mix(c,H(0x8cf2d1),.75);else c=mix(c,H(0xf2fff7),.16);}
    for(int k=0;k<4;k++){float Rk=uRing-float(k)*66.,z=abs(rr-Rk);if(Rk>34.&&Rk<270.){if(z<1.3)c=H(0xf2fff7);else if(z<3.2)c=H(0x8cf2d1);else if(rr<Rk&&z<22.&&chk)c=mix(c,H(0x8cf2d1),.5*(1.-z/22.));}}}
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
    else if(T==11){ // wrong-type red cell: plum, with yellow surface tags. vB.z: how much of its red has leaked out
      float R=vS,kn=cos(a*7.+vB.w*20.);if(r>R+1.6||(r>R&&kn<.72))discard;
      if(r>R)c=H(0xffe04a);else c=r>R-1.3?H(0x2a0620):vP.x+vP.y<-R*.5?H(0xe070b8):vP.x+vP.y>R*.7?H(0x701a56):H(0xa82e82);
      if(r<R*.5)c=vP.x+vP.y<0.?H(0x4a0e3c):H(0x7a1e5e);if(r<=R-1.3)c=mix(c,H(0xf2cfe2),vB.z);if(max(abs(vP.x+R*.45),abs(vP.y+R*.45))<.9)c=H(0xffd8f0);}
    else if(T==12){ // antibody: a Y whose two arms (towards -x) grip the cell
      float d=9.;if(vP.x>=-.5&&vP.x<vS)d=abs(vP.y);float ar=abs(abs(vP.y)+vP.x*.85)*.76;if(vP.x<.5&&vP.x>-vS*.85)d=min(d,ar);if(d>2.)discard;c=d>1.05?H(0x0c2c4a):vP.x<-vS*.45?H(0xffffff):vP.x<0.?H(0x9fe8ff):H(0x58b8f0);}
    else if(T==13){if(r>vS||r<vS*.3)discard;c=r>vS-1.||r<vS*.3+.9?H(0x6a3c08):vP.y<0.?H(0xffe88a):H(0xf0b030);if(r<vS*.3+.3)c=H(0x2a0620);}   // complement ring
    else if(T==14){float R=vS*(.62+.38*sin(floor(a*1.1+vB.w*7.)*2.7+vB.w*30.));if(r>R)discard;c=r>R-1.?H(0x2a0620):vP.y<0.?H(0xd884b8):H(0x9c2a78);}   // shard of a burst cell
    else if(T==15){if(r>vS)discard;if(r<vS-1.15){bool gl=length(vP-vec2(-vS*.32,-vS*.36))<max(vS*.2,.8);if(!gl&&(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.||r<vS*.55))discard;c=gl?H(0xffffff):H(0x9fdcec);}else c=vP.x+vP.y<0.?H(0xf4ffff):H(0x7cc4dc);}   // air bubble
    else if(T==10){vec2 q=abs(vP)-vec2(vS*.62,vS*.42);float k=length(max(q,0.));if(k>vS*.4)discard;c=k>vS*.4-1.2?H(0x1f6a58):vP.y<-vS*.3?H(0xdffff0):H(0x7fe0bc);float z=length(vP-vec2(vS*.3,0.));if(z<vS*.34)c=z<vS*.15?H(0xf2fff7):H(0x2a7a68);}   // osteoblast
    else {vec2 q=abs(vP)-vec2(vS*.6,0.);float k=length(max(q,0.));if(k>vS*.55)discard;c=k>vS*.55-1.1?H(0x2f6a28):H(0x8fe05a);}
  }
  gl_FragColor=vec4(c,1.);}`;
const VQ=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const UN=['uZoom', 'uT', 'uClock', 'uGap', 'uHead', 'uTail', 'uJet', 'uClot', 'uMus', 'uEpi', 'uSwell', 'uRed', 'uPulse', 'uFlow', 'uFill', 'uPool', 'uReach', 'uBr', 'uSink', 'uLake', 'uHole', 'uPlug', 'uLeak', 'uAura', 'uRing', 'uSoak', 'uTorn', 'uLakeRed', 'uPass'];
export function makeAnatomy(B){
  const U={};for(const k of UN)U[k]={value:0};U.uCam={value:new THREE.Vector2(135,240)};
  const sacD=new Float32Array(NX*NY*4),sacT=new THREE.DataTexture(sacD,NX,NY,THREE.RGBAFormat,THREE.FloatType);sacT.minFilter=sacT.magFilter=THREE.NearestFilter;U.tSac={value:sacT};
  const SAC=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=j*NX+i,ox=.5+(rnd(n+400)-.5)*.5+(j%2?.22:-.22),oy=.5+(rnd(n+500)-.5)*.36,x=OX+GX*(i+ox),y=OY+GY*(j+oy);SAC.push({n,ox,oy,x,y,d:Math.abs(x-X0)+(y-LT)*.05});}
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:VQ,fragmentShader:FRAG,depthTest:false,depthWrite:false}));bg.renderOrder=0;scene.add(bg);
  const MAX=1100,g=new THREE.InstancedBufferGeometry();g.index=new THREE.PlaneGeometry(1,1).index;g.setAttribute('position',new THREE.PlaneGeometry(1,1).attributes.position);
  const A=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4),Bb=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);g.setAttribute('aA',A);g.setAttribute('aB',Bb);
  for(let i=0;i<3;i++){const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,uPass:{value:i}},vertexShader:SV,fragmentShader:SF,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=1+i;m.frustumCulled=false;scene.add(m);}
  let n=0;const put=(x,y,s,rot,type,vis,tone,seed)=>{if(n>=MAX||vis<=0||s<=.3)return;A.array.set([x,y,s,rot],n*4);Bb.array.set([type,vis,tone,seed],n*4);n++;};
  const S={},V=k=>U[k].value,set=(k,v)=>{U[k].value=v;},fr=x=>x-Math.floor(x);
  const surf=(x,k=V('uSink'))=>LUNG+k*(52+22*Math.exp(-((x-X0)**2)/5200));                    // same curve as sink() in the shader
  // ---- wrong-type cells: a row lying on the lung, some in the track. Each has its own moments for tagging, bursting and being eaten
  const FC=[];for(let i=0;i<28;i++){const inT=i>=22,row=i%2,x=inT?X0+(rnd(i+20)-.5)*5:X0+((i+.5)/22-.5)*232+(rnd(i+21)-.5)*5;
    FC.push({i,inT,x,up:inT?0:8+row*14+3*rnd(i+22),y:SURF+16+(i-22)*20,r:inT?4.6:7.2+1.5*rnd(i+23),born:B.leak+.35+rnd(i+24)*.55,tag:B.tag+.12+.9*rnd(i+25),pop:B.pop+.38+1.15*rnd(i+26),seed:rnd(i+27)});}
  const near=(x,j)=>FC.filter(c=>!c.inT&&c.up>j).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
  const HT=near(112,12),HP=near(156,12);HT.tag=B.tag+.12;HP.pop=B.pop+.42;HP.tag=B.tag+.4;
  const NM=6,routes=Array.from({length:NM},(_,m)=>FC.filter(c=>!c.inT&&Math.floor((c.x-X0+116)/232*NM)===m).sort((a,b)=>(m%2?1:-1)*(a.x-b.x)));
  const M0=B.macro+.3,M1=B.soak-.35;routes.forEach(L=>L.forEach((c,i)=>{c.eat=M0+(M1-M0)/L.length*(i+.35);}));
  const HEAD=[[B.skin-.25,-10],[B.skin,SURF],[B.skin+.25,SURF+16],[B.muscle,240],[B.ribs,282],[B.ribs+1.5,312],[B.leak-.02,WALL-3],[B.leak+.1,LUNG+6],[B.leak+.75,430],[B.leak+1.1,560]];
  const fibPt=i=>{const a=rnd(i+300)*3.1416;return [X0+(rnd(i+301)-.5)*12,(rnd(i+302)-.2)*12,a];};
  function update(t){n=0;set('uT',t);set('uClock',t);
    const lin=(ks)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0])return lerp(ks[i-1][1],ks[i][1],seg(t,ks[i-1][0],ks[i][0]));return ks[ks.length-1][1];};
    const head=lin(HEAD),tail=lin([[B.leak+.55,-20],[B.leak+1.35,560]]),on=t>B.skin-.25&&t<B.leak+1.35;S.head=head;
    set('uJet',on?1:0);set('uHead',on?head:999);set('uTail',tail);
    set('uGap',t<B.skin?0:keys(t,[[B.skin,5.2],[B.leak+1.2,5.2],[B.air+.4,4.6],[B.energy+1,4]]));
    set('uTorn',t>B.leak?1:0);set('uFill',easeOut(seg(t,B.leak+.7,B.air+.3)));
    const beat=Math.pow(.5+.5*Math.cos((t-B.leak)*2.4*Math.PI*2),3),flow=seg(t,B.leak+.8,B.air)*(1-smooth(seg(t,B.energy,B.energy+1)));
    set('uFlow',flow);set('uPulse',beat);
    set('uPool',.34*smooth(seg(t,B.leak+.8,B.air+.6))*(1-smooth(seg(t,B.fibrin,B.fibrin+1.4))));set('uReach',70*Math.pow(seg(t,B.leak+.8,B.air+1),.8));
    set('uRed',keys(t,[[B.skin,.5],[B.air,1],[B.macro,.7],[B.newskin+1.5,0]]));set('uSwell',keys(t,[[B.air,0],[B.tag+1,6],[B.soak,5],[B.newskin+1.2,0]]));
    set('uClot',smooth(seg(t,B.energy+.5,B.fibrin+.8)));set('uMus',smooth(seg(t,B.macro,B.inflate-.3)));set('uEpi',smooth(seg(t,B.newskin+.15,B.newskin+1.15)));
    // ---- lung: leaks, sinks, is plugged, comes back
    const sink=keys(t,[[B.air-.15,0],[B.air+.35,.3],[B.air+1.55,1],[B.soak+.15,1],[B.inflate-.15,.42],[B.inflate+.95,0]]);set('uSink',sink);
    set('uHole',keys(t,[[B.leak+.02,0],[B.leak+.14,6.5],[B.air,6],[B.fibrin+1,6],[B.inflate,4.5],[B.inflate+1.1,2],[B.newskin+.4,0]])*(t>B.leak+.02?1:0));
    set('uPlug',smooth(seg(t,B.fibrin+.3,B.fibrin+1.15)));set('uLeak',t>B.leak+1.35?1:0);
    set('uLake',smooth(seg(t,B.air+.25,B.air+1.5))*(1-smooth(seg(t,B.macro+.5,B.soak+.1))));
    set('uBr',keys(t,[[B.slow,.8],[B.leak,.4],[B.leak+.3,0],[B.inflate+.7,0],[B.inflate+1.3,1],[B.wipeOut,1]])*Math.sin((t-B.inflate-.75)*2.62));
    set('uAura',easeOut(seg(t,B.energy,B.energy+.35))*(1-smooth(seg(t,B.fibrin-.25,B.fibrin+.2))));set('uRing',(t-B.energy-.08)*235);
    for(const s of SAC){const near_=s.d<30,f=near_?seg(t,B.leak+.25+(s.y-LT)*.005,B.leak+.7+(s.y-LT)*.005)*(.55+.4*rnd(s.n+800)):0,e=1-smooth(seg(t,B.macro+.4+rnd(s.n)*1.2,B.macro+1+rnd(s.n)*1.2));
      sacD.set([s.ox,s.oy,easeOut(f)*e,s.d<14?seg(t,B.leak+.15,B.leak+.3)*(1-seg(t,B.soak,B.inflate)):0],s.n*4);}sacT.needsUpdate=true;
    const Y=x=>surf(x,sink);
    // ---- jet: wrong cells race down inside it, blood spits back off the skin, sparks at each layer
    if(on){for(let i=0;i<16;i++){const y=fr(t*2.1+rnd(i+40))*620-40;if(y>tail+4&&y<head-6)put(X0+(rnd(i+41)-.5)*3,y,3.4,t*9+i,11,1,0,rnd(i));}
      for(let i=0;i<70;i++){const life=.42+.3*rnd(i+50),c=Math.floor((t-B.skin)/life+rnd(i+51)),te=B.skin+(c-rnd(i+51))*life,a=t-te;if(te<B.skin||te>B.leak+1.1||a<0)continue;const j=i*7+c*13,vx=(rnd(j)-.5)*230,vy=-(60+130*rnd(j+1)),y=SURF-3+vy*a+260*a*a;if(y<SURF)put(X0+vx*a,y,1.4+2*rnd(j+2),Math.atan2(vy+520*a,vx),9,1,0,0);}}
    const burst=(t0,x,y,c,rx,ry,tone,sz,o)=>{for(let i=0;i<c;i++){const a=i/c*6.283+o,k=seg(t,t0+.01*i,t0+.34+.01*i);if(k>0&&k<1)put(x+Math.cos(a)*(6+rx*easeOut(k)),y+Math.sin(a)*(4+ry*easeOut(k)),sz*(1-k)+2,0,7,1,tone<0?i%3:tone,0);}};
    burst(B.skin,X0,SURF+2,10,52,20,-1,6,.1);burst(B.muscle,X0,240,8,36,16,2,5,.3);burst(B.leak,X0,WALL,12,62,22,-1,8,.2);
    // ---- wrong cells: thrown out of the track, land on the lung, get tagged, burst
    S.tag=null;S.pop=null;const ab=[];
    for(const c of FC){const k=easeOut(seg(t,c.born,c.born+1.3));if(k<=0)continue;let x,y;
      if(c.inT){x=c.x;y=lerp(c.y+40,c.y,k);}else{x=lerp(X0,c.x,k);y=lerp(LUNG+2,Y(c.x)-c.up,k)+1.4*Math.sin(t*2.2+c.i)*sink;x+=1.2*Math.sin(t*1.7+c.i*2);if(t<B.air+.6)y=Math.min(y,Y(x)-3);if(t<B.air+.4)y=Math.max(y,WALL+4);}
      const small=c.inT?1:clamp((Y(c.x)-WALL)/30,.35,1),ak=seg(t,c.pop-.32,c.pop),al=t<c.pop;
      if(al){const sw=1+.38*easeIn(ak),sh=ak>.2?(Math.floor(t*30)%2-.5)*1.4:0;put(x+sh,y,c.r*sw*small,Math.sin(t+c.i)*.3,11,1,.55*ak,c.seed);
        for(let j=0;j<3;j++){const a=c.seed*6+j*2.09,q=smooth(seg(t,c.tag+j*.07,c.tag+.5+j*.07));if(q<=0||t<B.tag-.05)continue;const R=c.r*sw+5.2+(1-q)*(70+60*rnd(c.i*4+j)),aa=a+(1-q)*1.6;ab.push([x+Math.cos(aa)*R,y+Math.sin(aa)*R,5.4,aa]);}
        for(let j=0;j<3;j++){const a=c.seed*6+.8+j*2.09,q=smooth(seg(t,c.pop-.75+j*.06,c.pop-.4+j*.06));if(q<=0)continue;const R=c.r*sw*.8+(1-q)*60;ab.push([x+Math.cos(a)*R,y+Math.sin(a)*R,3.7,0,13]);}}
      else{const b=t-c.pop,e=c.inT?B.fibrin+.6+c.seed:c.eat,gz=1-smooth(seg(t,e-.12,e+.12));
        if(b<.3)for(let j=0;j<8;j++){const a=j*.785+c.seed*6,r=c.r+34*easeOut(b/.3);ab.push([x+Math.cos(a)*r,y+Math.sin(a)*r,4.4*(1-b/.3)+1,0,7,j%2?0:2]);}
        for(let j=0;j<7;j++){const a=j*.9+c.seed*9,r=(c.inT?3:4+13*rnd(c.i*7+j))*easeOut(seg(b,0,.5)),fall=c.inT?0:Math.min(9*smooth(seg(b,.2,1)),c.up-3);const X=x+Math.cos(a)*r;put(X,Math.min(y+Math.sin(a)*r*.6+fall,c.inT?999:Y(X)-2),(2.4+2.1*rnd(c.i*7+j+3))*gz,j+c.i+b*2*(b<1?1:0),14,gz>0?1:0,0,rnd(c.i+j));}}
      if(c===HT)S.tag=[x-c.r-4,y-c.r-3];if(c===HP)S.pop=[x-2,y-c.r];}
    for(const q of ab)put(q[0],q[1],q[2],q[3],q[4]||12,1,q[5]||0,0);
    // free antibodies drifting in the lake
    if(t>B.tag-.1&&t<B.energy)for(let i=0;i<9;i++){const k=smooth(seg(t,B.tag+rnd(i)*.4,B.tag+.7+rnd(i)*.4))*(1-seg(t,B.energy-.4,B.energy)),x=X0+(rnd(i+61)-.5)*230+Math.sin(t*1.3+i)*6;put(x,lerp(WALL+4,Y(x)-14-26*rnd(i+62),k),4.6*k,t*.9+i*2,12,k,0,0);}
    // ---- air: bubbles stream out of the hole and up into the space
    const leak=(1-smooth(seg(t,B.fibrin+.3,B.fibrin+.9)))*seg(t,B.leak+.12,B.leak+.4);
    if(leak>0)for(let i=0;i<30;i++){const life=.75+.5*rnd(i+70),f=t/life+rnd(i+71),c=Math.floor(f),k=f-c,te=(c-rnd(i+71))*life;if(te<B.leak+.1||rnd(i+c*3)>leak)continue;const j=i*11+c*7,y0=Y(X0),span=Math.max(y0-WALL,3),side=(rnd(j)-.5)*2;
      const inside=k<.35,x=inside?X0+(rnd(j+1)-.5)*7:X0+side*(8+70*Math.pow((k-.35)/.65,.8)*(1-.35*(k-.35))),y=inside?y0+34-34*k/.35:lerp(y0,WALL+7+rnd(j+2)*span*.5,Math.pow((k-.35)/.65,.7));const z=(2+3.6*rnd(j+3))*Math.min(1,k*5)*(span<14?.62:1)*(1-seg(k,.88,1));put(x,y,z,0,15,1,0,0);}
    // floating air in the space, then pulled up into the small veins and carried off as tiny dots
    S.soak=[X0+44,322];
    for(let i=0;i<34;i++){const inn=smooth(seg(t,B.air+.3+rnd(i)*1.1,B.air+.9+rnd(i)*1.1));if(inn<=0||t>B.inflate+.3)continue;const x=X0+(rnd(i+80)-.5)*250+Math.sin(t*.9+i)*4,sp=Math.max(Y(x)-WALL-30*V('uLake')-8,2),y=WALL+8+rnd(i+81)*sp*.85+Math.sin(t*1.6+i*2)*1.6;
      const s0=B.soak+.15+1.55*rnd(i+82),k=smooth(seg(t,s0,s0+.5)),z=(2.6+3.2*rnd(i+83))*inn;let vx=x;const bad=x>X0-46&&x<X0+16;if(bad)vx=x<X0-14?X0-52:X0+20;
      if(k<1)put(lerp(x,vx,k),lerp(y,323,k),lerp(z,1.7,k),0,15,1,0,0);
      const a=t-s0-.5;if(a>0){const dir=vx<X0?-1:1;for(let j=0;j<3;j++){const X=vx+dir*(a*(46+20*rnd(i+84))-j*5);if(a*46>j*5&&Math.abs(X-X0)<150&&(X>X0+13||X<X0-45))put(X,322.6+(j%2)*1.2-.6,1.5,0,1.5*10,1,0,0);}}}
    // ---- fibrin net and platelets over the hole in the lung
    for(let i=0;i<26;i++){const [fx,fy,fa]=fibPt(i),k=seg(t,B.fibrin+.12+i*.03,B.fibrin+.4+i*.03),gz=1-seg(t,B.inflate+.2+rnd(i)*.8,B.inflate+.7+rnd(i)*.8);put(fx,Y(X0)+fy,13+7*rnd(i+303),(rnd(i+304)-.5)*2.2+(i%2?.5:-.5),5,Math.min(k,gz),0,rnd(i));}
    for(let i=0;i<20;i++){const k=easeOut(seg(t,B.fibrin-.1+i*.025,B.fibrin+.45+i*.025)),a=rnd(i+310)*6.283,q=Math.sqrt(rnd(i+311)),gz=1-seg(t,B.inflate+rnd(i)*.8,B.inflate+.5+rnd(i)*.8),s=i%2?1:-1;if(k>0)put(lerp(X0+s*(90+60*rnd(i+312)),X0+Math.cos(a)*q*13,k),lerp(Y(X0+s*90)-8,Y(X0)+2+Math.sin(a)*q*9,k),4.2*gz,i,1,gz,0,rnd(i));}
    // ---- track clot threads
    for(let i=0;i<16;i++){const y=SURF+4+i*9.6,k=seg(t,B.energy+.8+(15-i)*.05,B.energy+1.1+(15-i)*.05),gz=1-seg(t,y<SURF+44?B.newskin:B.macro+rnd(i)*1.5,(y<SURF+44?B.newskin:B.macro+rnd(i)*1.5)+.4);put(X0,y,8,(rnd(i+3)-.5)*1.7,5,Math.min(k,gz),0,rnd(i));}
    // ---- macrophages crawl along the lung and clear the shards
    S.mac=[X0+30,Y(X0+30)-12];
    routes.forEach((L,m)=>{if(!L.length)return;const inn=smooth(seg(t,B.macro-.2+m*.05,M0+.05)),out=smooth(seg(t,M1+.1+m*.05,M1+.7+m*.05));if(inn<=0||out>=1)return;let i=0;while(i<L.length-1&&t>L[i].eat+.12)i++;const cu=L[i],pv=L[Math.max(i-1,0)],k=i?smooth(seg(t,pv.eat+.12,cu.eat-.02)):1;
      let x=lerp(pv.x,cu.x,k),y=Y(x)-11-Math.abs(Math.sin(t*5+m))*1.6;const s=x<X0?-1:1;x=lerp(X0+s*(170+m*6),x,inn)+s*160*easeIn(out);if(m===3)S.mac=[x-6,y-8];put(x,y-(m%2)*3,12.5,Math.sin(t*1.3+m)*.3,3,1,0,rnd(m+8));});
    // ---- mint glints wherever the healing is happening
    for(let i=0;i<14;i++){const f=t*1.6+rnd(i+90),c=Math.floor(f),k=f-c;if(t<B.energy+.6||t>B.wipeOut+.3)continue;const r=rnd(i*17+c*5),a=rnd(i*13+c*7)*6.283,yc=t<B.fibrin?330:t<B.newskin?Y(X0)-6:SURF+16;put(X0+Math.cos(a)*r*(t<B.newskin?80:44),yc+Math.sin(a)*r*22,4.6*Math.sin(k*3.1416),0,7,1,4,0);}
    // ---- skin: epidermis cells slide in from both rims, scab comes off
    S.epi=[X0-3,SURF+5];
    for(let i=0;i<12;i++){const s=i%2?1:-1,k=smooth(seg(t,B.newskin+.1+Math.floor(i/2)*.07,B.newskin+.95+Math.floor(i/2)*.05)),gz=1-seg(t,B.newskin+1.05,B.newskin+1.45);if(k>0&&k<1||gz>0&&k>0)put(X0+s*lerp(34+4*(i>>1),2.6+1.1*(i>>1),k),SURF+5+(i>>1)*3.6-V('uSwell'),4.6*gz,0,10,gz,0,rnd(i));}
    for(let i=0;i<5;i++){const t0=B.newskin+.75,k=seg(t,t0,t0+.8);if(t>B.fibrin+.7&&k<1)put(X0-12+i*6+(i-2)*26*k,SURF-2-V('uSwell')-(i%2)*2-(150+30*(i%3))*Math.sin(k*2.1)+60*k*k,6.2*seg(t,B.fibrin+.7+i*.05,B.fibrin+1+i*.05),i+k*5,6,1,0,rnd(i));}
    A.needsUpdate=Bb.needsUpdate=true;g.instanceCount=n;}
  function camera(t){const K=[[B.slow,1,135,240],[B.ribs-.2,1,135,240],[B.ribs+.35,1.25,135,268],[B.leak-.2,1.25,135,274],[B.leak+.3,1.3,135,302],[B.air-.1,1.3,135,306],[B.air+.6,1,135,300],[B.tag-.02,1,135,300],[B.tag+.4,1.7,135,362],[B.pop-.1,1.7,132,364],[B.pop+.3,1.7,140,364],[B.energy-.08,1.7,140,364],[B.energy+.3,1,135,300],[B.fibrin-.15,1,135,300],[B.fibrin+.35,1.75,135,372],[B.macro-.1,1.75,135,372],[B.macro+.35,1.35,135,352],[B.soak-.05,1.35,135,350],[B.soak+.4,1.45,150,338],[B.inflate-.05,1.45,150,334],[B.inflate+.45,1,135,304],[B.newskin-.1,1,135,300],[B.newskin+.4,1.6,135,206],[B.wipeOut+.3,1.6,135,204]];
    const f=j=>keys(t,K.map(k=>[k[0],k[j]]));set('uZoom',f(1));U.uCam.value.set(f(2),f(3));
    let y=0;for(const [q,a] of [[B.skin,5],[B.muscle,3],[B.leak,7]])if(t>=q&&t<q+.22)y+=a*(1-(t-q)/.22)*(Math.floor((t-q)*30+.01)%2?-1:1);U.uCam.value.y+=Math.round(y);}
  const toScreen=(x,y)=>[Math.round(135+(x-U.uCam.value.x)*V('uZoom')),Math.round(240+(y-U.uCam.value.y)*V('uZoom'))];
  const T={jet:()=>[X0-5,clamp(S.head-30,112,205)],ribs:()=>[X0-62,288],leak:()=>[X0-9,WALL+1],air:()=>[X0-70,WALL+Math.max(3,V('uSink')*24)],tag:()=>S.tag,pop:()=>S.pop,energy:()=>[X0-26,306],fibrin:()=>[X0-9,surf(X0)-2],macro:()=>S.mac,soak:()=>S.soak,inflate:()=>[X0-52,surf(X0-52)+26],newskin:()=>S.epi};
  return {scene,cam,update,camera,target:id=>T[id]&&T[id]()?toScreen(...T[id]()):null};
}
