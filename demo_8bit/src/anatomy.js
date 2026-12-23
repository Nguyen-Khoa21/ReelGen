// Cross-section: one fullscreen shader in "tissue space" (270x480 cells, y down) + instanced cell sprites.
import * as THREE from 'three';
import {seg,smooth,easeOut,easeIn,lerp,rnd,keys,clamp} from './util.js';
export const SURF=168, X0=135, DEPTH=226, VESSEL=352;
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
uniform vec2 uCam;uniform float uZoom,uT,uGap,uTip,uDent,uClot,uGran,uEpi,uScab,uSwell,uRed,uScar,uCutOpen,uPulse,uFlow,uFill,uPool,uReach;
const float SURF=168.,X0=135.,DEPTH=226.;
// voronoi: x=dist to centre, y=dist to border, zw=cell id
vec4 vor(vec2 p,float j){vec2 n=floor(p),f=fract(p),mr;vec2 mid;float md=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mid=n+g;}}
  float b=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;if(dot(r-mr,r-mr)>1e-5)b=min(b,dot(.5*(mr+r),normalize(r-mr)));}
  return vec4(sqrt(md),b,mid);}
float blade(float y){float u=uTip-y;return u<=0.?0.:min(30.,u*.115+sqrt(u)*.25);}
float gap(float y){float d=(y-SURF)/DEPTH;float g=d>1.?0.:uGap*pow(1.-max(d,0.),.55);
  if(d<.28)g*=1.-uEpi;
  g=max(g,y>SURF-30.?blade(y):0.);return g>.4?g+(vn(vec2(y*.22,3.))-.5)*2.2:g;}
float vesselY(float x){return 352.+5.*sin(x*.03+1.)+2.*sin(x*.09);}
// height of the liquid blood standing on the skin: a pulsing dome over the wound + a sheet running both ways with a fat front
float pool(float x){float ad=abs(x-X0),lead=sqrt(clamp((uReach-ad)/14.,0.,1.));
  return uPool*((30.+9.*uPulse)*exp(-ad*ad/1000.)+lead*(12.+2.5*sin(ad*.13-uT*9.)*uFlow+1.5*sin(x*.31))+4.*exp(-pow(ad-uReach+14.,2.)/70.)*step(18.,uReach));}
// liquid blood: v runs along the flow, w across it, rim = distance to the liquid's own edge
vec3 liquid(float v,float w,float rim){
  float n=vn(vec2(v*.055,w*.3))+.35*vn(vec2(v*.13+7.,w*.7));
  vec3 c=n>.92?H(0xe0485a):n>.74?H(0xc01c2e):n>.42?H(0xa3121f):H(0x7d0e1a);
  if(rim<1.2)c=H(0x560610);else if(rim>2.2&&rim<4.&&vn(vec2(v*.09,3.))>.42)c=vn(vec2(v*.2,9.))>.66?H(0xffb3b0):H(0xe0485a);
  return c;}
float oval(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
// returns colour, a = material id
vec4 tissue(vec2 p){
  float dx=p.x-X0,ad=abs(dx),s=dx<0.?-1.:1.;
  float hw=gap(p.y);
  float bell=exp(-dx*dx/2600.),dep=clamp(1.-(p.y-SURF)/260.,0.,1.);
  vec2 q=p;q.x-=s*min(ad,hw)*exp(-max(ad-hw,0.)/55.);          // tissue is pushed aside, never erased
  q.y-=uDent*exp(-dx*dx/260.)*exp(-(p.y-SURF)/60.);
  q.y+=uSwell*bell*dep;
  float top=SURF+floor(2.*sin(q.x*.05)+2.*sin(q.x*.13+2.)+.5)+floor(h1(floor(q.x/9.))*2.)*1.5;
  // steel blade: bevel, fuller, scratches, blood film
  float bh=blade(p.y);
  if(p.y<uTip&&ad<bh){float k=dx/bh;vec3 c=k<-.62?H(0xf4fbff):k<-.5?H(0xa9bcc6):k<-.1?H(0xc3d2da):k<.04?H(0xf4fbff):k<.5?H(0x8fa3b0):k<.62?H(0x76899a):H(0x5d7080);
    if(h2(floor(vec2(p.x*.5,p.y*.12)))>.86&&k<.0)c=H(0xdfeaf0);if(h2(floor(vec2(p.x*.7+p.y*.7,p.y*.09)))>.93)c=H(0x9fb2bd);
    if(p.y>SURF-8.||uTip>SURF+20.){float f=vn(vec2(p.x*.3,(p.y-uTip)*.05));if(f>.62)c=f>.74?H(0xa3121f):H(0x7d0e1a);}return vec4(c,1.);}
  float bt=pool(p.x);
  if(q.y<top){
    float ht=top-q.y;
    if(uPool>.01&&ht<bt)return vec4(liquid(ad-uT*95.*uFlow,ht*1.6,bt-ht),13.);
    // hairs growing out of the skin
    float hx=q.x<X0?47.:219.,cu=hx+ht*(q.x<X0?-.28:.34)+ht*ht*(q.x<X0?-.004:.005);
    if(ht<46.&&abs(q.x-cu)<1.7-ht*.022)return vec4(q.x<cu?H(0x7a4a30):H(0x3a1c14),14.);
    return vec4(p.y<112.?H(0x051212):H(0x0d1719),0.);}
  float d=q.y-SURF;
  // wound channel: new flesh, then clot, then liquid blood rushing up, then empty
  if(ad<hw){
    float lvl=mix(SURF+DEPTH,SURF-2.,uClot),gl=mix(SURF+DEPTH,SURF+6.,uGran),fl=mix(SURF+DEPTH,SURF-3.,uFill);
    if(p.y>gl){vec4 v=vor(p/7.,.9);vec3 c=v.y<.1?H(0xb84a5c):h2(v.zw)>.5?H(0xe58a92):H(0xd9727f);if(v.x<.2)c=H(0x9c3d58);else if(v.y>.3)c=H(0xf2a7ae);return vec4(c,8.);}
    if(p.y>lvl){vec4 v=vor(p/6.,.9);vec3 c=v.y<.12?H(0x3f0616):h2(v.zw)>.55?H(0x7d1522):H(0x5e0f1c);if(v.x<.18)c=H(0x9c1f2c);if(uScab>.5&&d<14.)c=v.y<.12?H(0x2a0a08):v.x<.2?H(0x9a4c2c):h2(v.zw)>.5?H(0x7a3420):H(0x54200f);return vec4(c,7.);}
    if(p.y>fl)return vec4(liquid(p.y+uT*190.*uFlow,dx*.9+2.*sin(p.y*.06+uT*5.),hw-ad),13.);
    return vec4(vn(p*vec2(.3,.08))>.6?H(0x2c060e):H(0x1a0408),6.);}
  // damaged edge next to the channel stays red until healed
  float edge=smoothstep(26.,0.,ad-hw)*uRed;
  float sc=uScar*smoothstep(11.,5.,ad+vn(p*.2)*5.)*step(d,DEPTH-20.)*step(10.,d);
  if(hw>1.&&ad-hw<1.+3.*vn(vec2(p.y*.4,s*9.))&&d>3.&&uRed>.3&&uEpi<.5)return vec4(vn(vec2(p.y*.7,s))>.55?H(0xe0485a):H(0x8f1220),15.);   // torn, wet lip
  // stratum corneum: flat dead flakes, some lifting
  if(q.y<top+10.){float r=floor((q.y-top)/2.5);float ph=q.x+r*7.+h1(r)*5.;float cx=floor(ph/15.),f=fract(ph/15.);
    vec3 c=h2(vec2(cx,r))>.66?H(0xf0c08c):h2(vec2(cx,r))>.33?H(0xe0a878):H(0xc98a5e);if(f<.08||fract((q.y-top)/2.5)<.36)c=H(0x9a5a42);if(q.y<top+1.2)c=f<.5?H(0xffe2b8):H(0xf6cfa0);return vec4(c,2.);}
  float rete=62.+7.*sin(q.x*.157)+3.*sin(q.x*.41);
  // hair follicle + oil gland (one on each side)
  float fs=q.x<X0?1.:-1.,fx=(q.x<X0?47.:219.)-fs*d*.12+fs*2.,fr=abs(q.x-fx),bulb=oval(q,vec2(fx,SURF+122.),vec2(10.,12.));
  if((d<116.&&fr<5.8)||(bulb<1.)){
    vec3 c;if(bulb<1.&&d>112.){c=bulb<.36?H(0x5f1540):bulb<.5?H(0xe884a0):bulb<.85?(fract(q.x/3.)<.35?H(0x7a2a4a):H(0xa8466a)):H(0xe6a0a8);}
    else c=fr<1.6?(q.x<fx?H(0x7a4a30):H(0x3a1c14)):fr<3.2?H(0xf0c49a):fr<5.?(mod(q.y,5.)<1.2?H(0x8c3a58):H(0xc25f80)):H(0xe6a0a8);
    return vec4(mix(c,H(0x9a1c30),edge*.4),16.);}
  vec2 gc=vec2(fx+fs*13.,SURF+84.);float gl2=oval(q,gc,vec2(10.,14.))+.12*sin(atan(q.y-gc.y,q.x-gc.x)*5.);
  if(gl2<1.&&d>rete-4.){vec4 v=vor(q/5.5,.8);vec3 c=v.y<.1?H(0xb8823c):v.x<.22?H(0x9a5a2a):h2(v.zw)>.5?H(0xf6dc92):H(0xecc870);return vec4(c,17.);}
  // epidermis: granular layer, prickle cells, one row of tall basal cells on the ridged border
  if(d<rete){float db=rete-d;vec3 c;
    if(db<1.4)c=H(0x5a1048);
    else if(db<12.){float cx=floor(q.x/6.),u=fract(q.x/6.)-.5,ny=db-6.5-2.*h1(cx);bool mel=h1(cx+3.)>.9;c=mel?H(0x8a5230):h1(cx)>.5?H(0xb84a78):H(0xa83a6b);
      if(abs(u)>.41)c=H(0x5f1540);else if(length(vec2(u*6./1.9,ny/3.))<1.)c=(u<0.&&ny>0.)?H(0x9a4a8a):mel?H(0x3a1a10):H(0x4a1040);else if(db>10.6)c=H(0xe884a0);}
    else if(d<20.){vec4 v=vor(vec2(q.x/15.,q.y/5.),.6);c=h2(v.zw)>.5?H(0xeeb0a8):H(0xe49c9c);if(v.y<.1)c=H(0xa85a62);else if(h2(floor(q))>.8)c=H(0x9c4a78);}
    else{vec2 g=vec2(q.x/11.5,q.y/10.);vec4 v=vor(g,.75);float r=h2(v.zw),k=(d-20.)/(rete-32.);vec3 a=k<.5?H(0xf2a7ae):H(0xe48098),b=k<.5?H(0xe6929e):H(0xd56c88);
      c=r>.5?a:b;vec2 o=g-(v.zw+.5+(h22(v.zw)-.5)*.75);if(o.y<-.2&&v.y>.12)c=mix(c,H(0xffdcd6),.45);if(o.y>.28)c*=.92;
      if(v.y<.05)c=H(0x9c3d58);else if(v.y<.1)c=h2(floor(q*.5))>.5?H(0xffc4c4):H(0xb85670);
      if(v.x<.27)c=H(0x8c2f55);if(v.x<.2)c=o.x<0.&&o.y<0.?H(0xf0a8bc):H(0xc05880);if(v.x<.07)c=H(0x5f1540);}
    return vec4(mix(c,H(0xb0203a),edge*.45),3.);}
  // main vessel: fibrous coat, muscle coat with nuclei, scalloped lining, streaming blood
  float vy=vesselY(q.x),vd=q.y-vy;
  float cutGap=uCutOpen*(9.+abs(vd)*.2);
  if(abs(vd)<21.&&ad>hw+cutGap*.4){float e=21.-abs(vd),lin=8.+1.8*abs(sin(q.x*.33)),dir=uCutOpen>.01?-s:-1.;vec3 c;
    if(e<1.3)c=H(0x3e080c);else if(e<4.3)c=fract((q.x+e*5.)/17.)<.12?H(0xa85a64):vd<0.?H(0xf6c4b4):H(0xdf8f88);
    else if(e<lin){float u=fract((q.x+floor(e/2.)*8.)/15.);c=u<.3?H(0x7a1c3c):u<.36?H(0xf0a0a0):vd<0.?H(0xd9606c):H(0xb84a58);}
    else if(e<lin+1.8)c=vd<0.?H(0xffd0c4):H(0xe89a94);else if(e<lin+3.)c=H(0x3e080c);
    else{float n=vn(vec2(q.x*.07+dir*uT*3.4,q.y*.32));c=n>.72?H(0xa3121f):n>.5?H(0x821321):H(0x6d0e19);}
    if(uCutOpen>.01&&ad-hw<cutGap*.4+2.5)c=H(0x2a0308);return vec4(c,9.);}
  // fat: shiny lobules, each with a squashed nucleus, tiny capillaries in the seams
  float fatTop=424.+3.*sin(q.x*.07);
  if(q.y>fatTop){vec2 g=vec2(q.x/31.,(q.y+6.)/23.);vec4 v=vor(g,.7);float r=h2(v.zw);vec2 o=g-(v.zw+.5+(h22(v.zw)-.5)*.7);
    vec3 c=r>.6?H(0xf0c878):r>.3?H(0xe5bd66):H(0xd9a85a);if(o.x+o.y>.3)c=H(0xc6903e);if(o.x+o.y<-.22&&v.y>.14)c=H(0xf8e0a4);if(length((o+vec2(.2,.22))*vec2(1.,.8))<.08)c=H(0xfffbe6);
    if(length((o-vec2(.26,.2))/vec2(.1,.09))<1.)c=H(0x8a4a58);
    if(v.y<.05)c=fract(q.x/9.)<.4?H(0xc4303f):H(0xb45a65);else if(v.y<.1)c=H(0xd9808a);else if(v.y<.13)c=H(0x9a6430);return vec4(mix(c,H(0xb0203a),edge*.3),10.);}
  // fascia: striped sheet
  if(q.y>fatTop-17.){float w=fract((q.y+2.*sin(q.x*.05))/4.);vec3 c=w<.3?H(0x8a3246):fract((q.x+floor(q.y/4.)*13.)/29.)<.1?H(0x6a1c38):w<.55?H(0xcc7078):H(0xb4525f);return vec4(c,18.);}
  // pressure sensor: onion rings beside the deep vessel
  float pc=oval(q,vec2(206.,391.),vec2(17.,11.));
  if(pc<1.){vec3 c=pc<.2?H(0xf6dc92):fract(pc*4.6)<.4?H(0xb87a86):H(0xf0d0c8);if(pc>.92)c=H(0x7a3a4a);return vec4(c,19.);}
  if(q.y<vy){
    // nerve with a touch sensor at its end
    float ny=q.y-(SURF+156.+6.*sin(q.x*.045)),nb=abs(q.x-195.-1.5*sin(q.y*.15)),tc=oval(q,vec2(195.,SURF+84.),vec2(6.,10.));
    if(tc<1.){vec3 c=tc>.8?H(0x8a5a20):fract(q.y/3.5+.12*sin(q.x))<.4?H(0xb8823c):H(0xf6e29a);return vec4(c,19.);}
    if((q.x>160.&&abs(ny)<4.)||(nb<2.2&&d>92.&&ny<0.)){float l=nb<2.2&&ny<-3.?q.y:q.x,w=nb<2.2&&ny<-3.?nb/2.2:abs(ny)/4.;vec3 c=fract(l/15.)<.1?H(0x9a6a28):w>.72?H(0xb8823c):w<.25?H(0xfff0b8):H(0xecc870);return vec4(c,20.);}
    // sweat duct ending in a coil
    float side=q.x<X0?102.:237.;vec2 co=q-vec2(side,SURF+142.);float du=abs(q.x-side-2.*sin(q.y*.06));
    if(length(co/vec2(1.25,1.))<15.){vec4 v=vor(co/9.+20.,.35);vec3 c=v.y<.07?H(0x7a3a44):v.x<.13?H(0x6a2a38):v.x<.2?H(0xfff0d8):v.x<.38?(h2(floor(q*.5))>.6?H(0xb8735a):H(0xe6b48a)):H(0xc88a6a);return vec4(c,11.);}
    if(du<5.5&&d<132.){vec3 c=du>4.3?H(0x8a4a38):mod(q.y+floor(du)*2.,6.)<1.6?H(0xb8735a):du<1.3?H(0xfff0d8):H(0xdaa077);return vec4(c,11.);}
    // capillary loops, plexus, feeder stems with cells moving in them
    float cell=floor(q.x/39.),lx=mod(q.x,39.)-19.5;lx+=1.5*sin(q.y*.12+cell*2.);float ly=q.y-(SURF+74.+4.*h1(cell));
    float r1=abs(abs(lx)-5.5);if(ly<0.)r1=abs(length(vec2(lx,ly))-5.5);
    bool loop=q.y<SURF+128.&&ly>-7.5&&r1<2.7&&cell!=2.;
    float px=abs(q.y-(SURF+128.+3.*sin(q.x*.11)));bool plex=px<2.6;
    float st=mod(q.x+20.+(q.y-SURF)*.12,78.)-39.;bool stem=q.y>SURF+128.&&abs(st)<3.4;
    float e=loop?r1:plex?px:abs(st)*.75;
    if(loop||plex||stem){float al=loop?q.y*sign(lx):plex?q.x:q.y;vec3 c=e<1.1?(fract((al+uT*22.)/6.)<.5?H(0xe0485a):H(0xba2a3c)):e<1.9?H(0x821321):H(0x4a0710);return vec4(c,9.);}
  }
  // dermis: woven collagen bundles, finer and paler right under the ridges
  float up=smoothstep(34.,18.,d-rete),hgt=up>.5?5.:8.5,wv=q.y+9.*sin(q.x*.028+1.)+4.*sin(q.x*.071)+5.*vn(q*.03);
  float row=floor(wv/hgt),len=34.+26.*h1(row+9.),lb=(q.x+h1(row)*80.)/len,uu=fract(lb)*2.-1.,vv=fract(wv/hgt)*2.-1.,hh=1.-pow(abs(uu),4.),id=h2(vec2(floor(lb),row));
  vec3 c=up>.5?H(0xbd6672):H(0xa04a5a);
  if(abs(vv)<hh*.88){c=up>.5?(id>.5?H(0xd88f94):H(0xd08289)):(id>.66?H(0xcb7a82):id>.33?H(0xc26c77):H(0xb8616d));if(fract(vv*1.5+.5*sin(q.x*.09+id*6.))<.22)c*=.88;if(vv<-hh*.55)c=min(c*1.12,1.);}
  if(id>.8&&oval(vec2(uu*len*.5,vv*hgt*.5),vec2(0.),vec2(4.5,1.5))<1.)c=H(0x6a2050);                             // fibroblast nuclei at rest
  if(abs(fract((q.y+7.*sin(q.x*.05+2.))/37.)-.5)<.014)c=H(0x7a4a80);                                                 // elastic fibres
  c=mix(c,H(0x9a1c30),edge*.55);
  if(sc>.4){float w=fract((p.y+3.*sin(p.x*.5))/5.);c=w<.3?H(0xfbe3d6):w<.55?H(0xeeb9b0):H(0xd98f92);return vec4(c,12.);}
  return vec4(c,5.);
}
void main(){
  vec2 sp=vec2(vUv.x*270.,(1.-vUv.y)*480.);
  vec2 p=uCam+(sp-vec2(135,240))/uZoom;float px=1./uZoom;
  vec4 a=tissue(p);vec3 c=a.rgb;
  vec4 u=tissue(p-vec2(0,px)),l=tissue(p-vec2(px,0)),r=tissue(p+vec2(px,0));
  bool e=u.a!=a.a||l.a!=a.a||r.a!=a.a;
  if(a.a>0.&&e){
    if(u.a==0.&&a.a>1.&&a.a!=13.)c=min(c*1.25+.08,1.);                        // light rim where tissue meets the void
    else if(a.a==1.)c=H(0x24333c);
    else if(a.a!=13.&&a.a!=15.&&(a.a!=3.||u.a!=2.))c*=.55;}                                 // one-cell dark outline between materials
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
    else if(T==7){if(abs(vP.x)+abs(vP.y)>vS*(abs(vP.x)<.8||abs(vP.y)<.8?1.:.45))discard;c=vB.z<.5?H(0xffffff):vB.z<1.5?H(0xffe27a):H(0xe03048);}
    else {vec2 q=abs(vP)-vec2(vS*.6,0.);float k=length(max(q,0.));if(k>vS*.55)discard;c=k>vS*.55-1.1?H(0x2f6a28):H(0x8fe05a);}
  }
  gl_FragColor=vec4(c,1.);}`;
const VQ=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function makeAnatomy(B){
  const U={};for(const k of ['uZoom','uT','uGap','uTip','uDent','uClot','uGran','uEpi','uScab','uSwell','uRed','uScar','uCutOpen','uPulse','uFlow','uFill','uPool','uReach','uPass'])U[k]={value:0};
  U.uCam={value:new THREE.Vector2(135,240)};
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:VQ,fragmentShader:FRAG,depthTest:false,depthWrite:false}));
  bg.renderOrder=0;scene.add(bg);
  const MAX=1100,g=new THREE.InstancedBufferGeometry();g.index=new THREE.PlaneGeometry(1,1).index;g.setAttribute('position',new THREE.PlaneGeometry(1,1).attributes.position);
  const A=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4),Bb=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);
  g.setAttribute('aA',A);g.setAttribute('aB',Bb);
  for(let i=0;i<3;i++){const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,uPass:{value:i}},vertexShader:SV,fragmentShader:SF,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=1+i;m.frustumCulled=false;scene.add(m);}
  let n=0;const put=(x,y,s,rot,type,vis,tone,seed)=>{if(n>=MAX||vis<=0||s<=.3)return;A.array.set([x,y,s,rot],n*4);Bb.array.set([type,vis,tone,seed],n*4);n++;};
  const vesselY=x=>VESSEL+5*Math.sin(x*.03+1)+2*Math.sin(x*.09);
  const S={};                                                          // state shared with labels
  function gapHalf(y){const d=(y-SURF)/DEPTH;return d>1?0:U.uGap.value*Math.pow(1-Math.max(d,0),.55);}
  const poolH=x=>{const a=Math.abs(x-X0);return U.uPool.value*((30+9*U.uPulse.value)*Math.exp(-a*a/1000)+12*Math.sqrt(clamp((U.uReach.value-a)/14)));};   // same dome as pool() in the shader
  function update(t){                                                  // t = tissue time (runs backwards during REWIND)
    const u=k=>U[k];n=0;u('uT').value=t;
    const down=seg(t,B.slow,B.touch),p1=smooth(seg(t,B.pierce,B.pierce+.3)),p2=smooth(seg(t,B.pierce+.4,B.pierce+.65)),p3=smooth(seg(t,B.vesselCut-.05,B.vesselCut+.15)),up=easeIn(seg(t,B.lift,B.bleed+.1));
    const tip=lerp(-20,SURF,easeOut(down))+66*p1+62*p2+(DEPTH-66-62)*p3-460*up;
    u('uTip').value=tip;S.tip=tip;
    u('uDent').value=t<B.pierce?10*smooth(seg(t,B.touch-.05,B.pierce)):10*(1-seg(t,B.pierce,B.pierce+.1));
    const open=seg(t,B.lift,B.bleed);
    u('uGap').value=open*keys(t,[[B.bleed,15],[B.fibrin,13],[B.neutro,12],[B.sprout,10],[B.epi,6.5],[B.epi+1.1,3.2],[B.shed+.8,0]]);
    u('uCutOpen').value=seg(t,B.vesselCut,B.vesselCut+.2)*(1-smooth(seg(t,B.sprout,B.fibro+.6)));
    u('uClot').value=smooth(seg(t,B.platelets-.1,B.fibrin+.8));
    // liquid blood: floods the channel, domes over the skin on every heartbeat, runs both ways, stops when the plug sets
    const flow=seg(t,B.bleed,B.bleed+.15)*(1-smooth(seg(t,B.platelets+.3,B.fibrin+.6))),beat=Math.pow(.5+.5*Math.cos((t-B.bleed)*2.4*Math.PI*2),3);
    u('uFlow').value=flow;u('uPulse').value=beat*flow;u('uFill').value=easeOut(seg(t,B.bleed-.12,B.bleed+.3));
    u('uPool').value=smooth(seg(t,B.bleed+.15,B.bleed+.7))*(1-smooth(seg(t,B.fibrin,B.scab-.1)));u('uReach').value=175*Math.pow(seg(t,B.bleed+.25,B.bleed+1.7),.8);S.flow=flow;u('uScab').value=t>B.scab-.1?1:0;
    u('uGran').value=.86*smooth(seg(t,B.macro+.7,B.epi));u('uEpi').value=smooth(seg(t,B.epi,B.shed));
    u('uRed').value=keys(t,[[B.pierce,0],[B.bleed,.8],[B.neutro,1],[B.sprout-.4,.8],[B.epi+.5,.15],[B.shed+.6,0]]);u('uSwell').value=keys(t,[[B.bleed,0],[B.neutro+.6,9],[B.macro+1.2,9],[B.epi-.5,0]]);
    u('uScar').value=smooth(seg(t,B.fibro+.4,B.shed));
    // vessel traffic
    const calm=seg(t,B.vesselCut,B.bleed)*(1-seg(t,B.fibro,B.epi));
    for(let i=0;i<40;i++){let x=((rnd(i)*330+t*(26+10*rnd(i+50)))%330)-30;const y=vesselY(x)+(rnd(i+9)-.5)*13;if(calm>.3&&Math.abs(x-X0)<20)continue;
      if(i%9==4)put(x,y,6.5,t+i,2,1,0,rnd(i));else if(i%5==2)put(x,y,3.4,t*2+i,1,1,0,rnd(i));else put(x,y,4.2,0,0,1,0,rnd(i+3));}
    // red cells: leave the cut, climb the channel, bead on the surface, settle into the clot
    for(let i=0;i<230;i++){const born=B.bleed+.02+i*.008,age=t-born;if(age<=0)continue;
      const k=easeOut(clamp(age/1.1)),r=rnd(i+100),inCh=i%4<1;let ty,tx;
      const set=smooth(seg(t,B.fibrin,B.scab));
      if(inCh){ty=SURF+6+r*170;tx=X0+(rnd(i+300)-.5)*1.4*gapHalf(ty);}
      else{const a=rnd(i+300)*Math.PI*2,q=Math.sqrt(r);tx=X0+Math.cos(a)*q*lerp(50,30,set);ty=SURF-lerp(rnd(i+500)*poolH(tx)*1.02-1,1-Math.sin(a)*q*8,set)+Math.sin(t*2.4+i)*2*(1-set);}
      const x=lerp(X0+(r-.5)*8,tx,smooth(k)),y=lerp(VESSEL,ty,k);
      const gone=inCh?seg(t,B.macro+.2+r*2.2,B.macro+.4+r*2.2):seg(t,B.shed+r*.2,B.shed+.5+r*.3);
      const fly=inCh?0:easeIn(seg(t,B.shed,B.shed+.75));
      put(x+(rnd(i+7)-.5)*160*fly,y-(170+90*r)*fly,(4.9+1.6*rnd(i+5))*(inCh?1-gone:1),0,0,(!inCh&&fly>=1)?0:1,inCh?set*.45:smooth(seg(t,B.scab-.3,B.scab+.5)),rnd(i+11));}
    // the stream: cells pour out of both cut ends, up the channel and away over the skin for as long as it bleeds
    const spill=B.fibrin+.1;
    for(let i=0;i<150;i++){const life=1.25+.5*rnd(i+140),ph=rnd(i+150),c=Math.floor((t-B.bleed)/life+ph),te=B.bleed+(c-ph)*life;if(te<B.bleed||te>spill)continue;
      const k=(t-te)/life,s=i%2?1:-1,w=rnd(i+160)-.5,out=w*2;let x,y;
      if(k<.14){const j=k/.14;x=X0+s*lerp(34,3,j);y=VESSEL+w*12-6*j;}
      else if(k<.55){const j=easeIn((k-.14)/.41);y=lerp(VESSEL-6,SURF-4,j);x=X0+s*3*(1-j)+out*gapHalf(y)*.6*Math.min(1,j*4);}
      else{const j=(k-.55)/.45,far=out*(40+150*j);x=X0+out*14+far*j;y=SURF-3-poolH(x)*(.35+.6*rnd(i+170))+(j>.9?(j-.9)*60:0);}
      put(x,y,4.6+1.5*rnd(i+180),0,0,k>.97?0:1,0,rnd(i+190));}
    // spurts: drops thrown up on every heartbeat, tails along the flight, landing back in the pool
    for(let i=0;i<150;i++){const b=Math.floor(i/15),te=B.bleed+.22+b/2.4+rnd(i+200)*.13,a=t-te;if(a<=0||te>spill)continue;
      const pw=1-.055*b,vx=(rnd(i+210)-.5)*170,vy=-(120+190*rnd(i+220))*pw,G=560,y=SURF-22+vy*a+G*a*a/2,x=X0+vx*a+vx*.04;
      if(y<SURF-4-poolH(x)*.5)put(x,y,1.8+2.6*rnd(i+230)*rnd(i+231)+(i%15<3?1.6:0),Math.atan2(vy+G*a,vx),9,1,0,0);
      else{const z=(a-(-vy+Math.sqrt(vy*vy+2*G*18))/G)/.2;if(z<1&&z>0)for(const q of[-1,1])put(x+q*9*z,SURF-7-poolH(x)-14*z*(1-z)*2,1.5*(1-z)+.4,q>0?-.8:-2.3,9,1,0,0);}}
    // sparks when the vessel is cut
    for(let i=0;i<9;i++){const a=i*.7+.3,k=seg(t,B.vesselCut+.02*i,B.vesselCut+.35+.02*i);if(k>0&&k<1)put(X0+Math.cos(a)*(8+34*easeOut(k)),VESSEL+Math.sin(a)*(6+26*easeOut(k)),7*(1-k)+2,0,7,1,i%3,0);}
    for(let i=0;i<12;i++){const k=seg(t,B.pierce+.01*i,B.pierce+.45);if(k>0&&k<1)put(X0+(rnd(i+60)-.5)*(20+90*k),SURF-6-50*k*rnd(i+70)+50*k*k,3,0,7,1,2,0);}
    // germs carried in by the blade
    for(let i=0;i<13;i++){const y=SURF+12+rnd(i+20)*150,side=i%2?1:-1,x=X0+side*(gapHalf(y)+3+6*rnd(i+40));const k=1-seg(t,B.neutro+.5+i*.07,B.neutro+.7+i*.07);if(t>B.bleed)put(x+Math.sin(t*3+i)*1.5,y,4*k,i+t*.4,8,k,0,0);}
    // platelets stick to the cut
    for(let i=0;i<34;i++){const k=easeOut(seg(t,B.platelets-.2+i*.018,B.platelets+.45+i*.018)),y=i<16?VESSEL-14+rnd(i+80)*30:SURF+20+rnd(i+80)*150;
      const x=X0+(rnd(i+90)-.5)*(i<16?34:1.6*gapHalf(y)),g=1-seg(t,B.macro+.5+rnd(i)*1.6,B.macro+.8+rnd(i)*1.6);if(k>0)put(lerp(X0+(i%2?60:-60),x,k),lerp(VESSEL+6,y,k),4.4*g,i,1,g,0,rnd(i));}
    // fibrin threads
    for(let i=0;i<34;i++){const y=SURF-6+i*5.6,k=seg(t,B.fibrin+i*.02,B.fibrin+.25+i*.02),g=1-seg(t,B.macro+.8+rnd(i)*1.4,B.macro+1.1+rnd(i)*1.4);put(X0,y,gapHalf(Math.max(y,SURF))+6,(rnd(i+3)-.5)*1.7,5,Math.min(k,g),0,rnd(i));}
    // neutrophils crawl out of the vessel
    for(let i=0;i<16;i++){const k=smooth(seg(t,B.neutro+i*.03,B.neutro+.9+i*.03)),s=i%2?1:-1,y=SURF+34+rnd(i+110)*140,x=X0+s*(gapHalf(y)+10+22*rnd(i+120));const g=1-seg(t,B.macro+.7+rnd(i)*.9,B.macro+1+rnd(i)*.9);
      if(k>0)put(lerp(X0+s*(50+70*rnd(i+130)),x,k)+Math.sin(t*2+i)*2,lerp(VESSEL-4,y,k),8.2*g,Math.sin(t+i)*.5,2,g,0,rnd(i+4));}
    // macrophages
    for(let i=0;i<6;i++){const k=smooth(seg(t,B.macro+i*.1,B.macro+.8+i*.1)),s=i%2?1:-1,y=SURF+22+i*30,g=1-smooth(seg(t,B.sprout+.6+i*.12,B.sprout+1.4+i*.12));const x=X0+s*(gapHalf(y)+9)+Math.sin(t*1.3+i)*7;
      if(k>0)put(lerp(X0+s*150,x,k),y+Math.sin(t*1.1+i*2)*4,16*Math.min(1,g),Math.sin(t*.8+i)*.3,3,g,0,rnd(i+8));}
    // capillary sprouts
    for(let i=0;i<8;i++){const s=i%2?1:-1,y=SURF+78+i*13,L=19;const k=seg(t,B.sprout+i*.07,B.sprout+.6+i*.07),g=1-seg(t,B.epi+i*.05,B.epi+.6+i*.05);put(X0+s*(gapHalf(y)+L-6),y,L,s>0?Math.PI+.25:-.25,5,Math.min(k,g),2,rnd(i));}
    // fibroblasts weaving collagen
    for(let i=0;i<7;i++){const s=i%2?1:-1,k=smooth(seg(t,B.fibro+i*.06,B.fibro+.7+i*.06)),g=1-seg(t,B.epi+.3+i*.08,B.epi+.9+i*.08),y=SURF+72+i*21;const x=lerp(X0+s*150,X0+s*(6+16*Math.sin(t*2.2+i*1.7)),k);if(k>0)put(x,y,19*g,.15*Math.sin(t*2+i),4,g,0,0);}
    for(let i=0;i<26;i++){const y=SURF+66+i*5.6,k=seg(t,B.fibro+.4+i*.05,B.fibro+.75+i*.05),g=1-seg(t,B.epi+.4,B.shed);put(X0,y,15,(i%2?1:-1)*.3,5,Math.min(k,g),1,rnd(i+2));}
    // scab chunks fly off
    for(let i=0;i<7;i++){const k=seg(t,B.shed,B.shed+.8);if(t>B.scab)put(X0-26+i*8.6+(i-3)*22*k,SURF-3-(i%2)*2-(150+30*(i%3))*Math.sin(k*2.1)+60*k*k,7.5,i+k*5,6,(t>B.scab+i*.05&&k<1)?1:0,0,rnd(i));}
    A.needsUpdate=Bb.needsUpdate=true;g.instanceCount=n;
  }
  // anatomy camera, measured on V2: locked for the injury, push for the immune cells, hold, pull back
  function camera(t){const z=keys(t,[[B.fibrin,1],[B.macro+.1,1.3],[B.sprout,1.3],[B.epi+.5,1.04],[B.wipeOut,1.08]]);U.uZoom.value=z;
    U.uCam.value.set(135+keys(t,[[B.slow,0],[B.fibrin,0],[B.macro+.1,4],[B.fibro+.4,-3],[B.shed,0]]),240+keys(t,[[B.fibrin,0],[B.macro+.1,-6],[B.sprout,-6],[B.epi+.5,0],[B.wipeOut-.2,-14]]));
    if(t>B.pierce&&t<B.bleed){const h=[B.pierce,B.pierce+.4,B.vesselCut].reduce((m,q)=>Math.max(m,t>=q?1-(t-q)/.16:0),0);U.uCam.value.y+=Math.round(3*Math.max(0,h));}}
  const toScreen=(x,y)=>[Math.round(135+(x-U.uCam.value.x)*U.uZoom.value),Math.round(240+(y-U.uCam.value.y)*U.uZoom.value)];
  const T={blade:()=>[X0-6,Math.max(130,S.tip-34)],skin:()=>[X0+34,SURF+30],cut:()=>[X0-19,VESSEL-4],blood:()=>[X0-18,SURF-24],platelet:()=>[X0+9,VESSEL-10],fibrin:()=>[X0-6,SURF+44],scab:()=>[X0+16,SURF-3],
    neutro:()=>[X0-30,SURF+76],macro:()=>[X0+20,SURF+52],sprout:()=>[X0-26,SURF+104],fibro:()=>[X0+14,SURF+92],epi:()=>[X0-7,SURF+20],scar:()=>[X0+2,SURF+88]};
  return {scene,cam,update,camera,target:id=>T[id]?toScreen(...T[id]()):null};
}
