// Monster hide in cross-section: one fullscreen shader in "tissue space" (270x480 cells, y down) + instanced cell sprites + the black blade.
// Three identical slashes come down the same slanted line LINE(y); what changes is the hide: scar -> thicker horn -> bone plate -> overlapping plates.
import * as THREE from 'three';
import {seg,smooth,easeOut,lerp,rnd,keys,clamp} from './util.js';
const SURF=160,HB=174,FAT=232,FAS=286,MUS=291,DEEP=368,ART=350,BONE=418,TX=146,TY=200,SP=52,TILT=.28,TL2=46;   // layer depths; plate row
const LINE=y=>150-.36*(y-TY);
const COMMON=/*glsl*/`
precision highp float;
vec3 H(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h22(vec2 p){return vec2(h2(p),h2(p+37.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec4 vor(vec2 p,float j){vec2 n=floor(p),f=fract(p),mr;vec2 mid;float md=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mid=n+g;}}
  float b=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y),o=.5+(h22(n+g)-.5)*j,r=g+o-f;if(dot(r-mr,r-mr)>1e-5)b=min(b,dot(.5*(mr+r),normalize(r-mr)));}
  return vec4(sqrt(md),b,mid);}
`;
const FRAG=COMMON+/*glsl*/`
varying vec2 vUv;uniform vec2 uCam,uTip;
uniform float uZoom,uT,uBw,uBa,uOpenY,uGap,uClD,uClF,uClM,uGap2,uDent,uDentX,uPool,uPoolX,uPulse,uFlow,uReach,uFillY,uClotY,uGranY,uRed,uScar,uKer,uKerN,uBone,uCrack,uCallus,uNew,uBlue,uWave,uWaveX,uFlare,uScrX,uHeat,uScute;
uniform float uPl[7];
const float SURF=160.,HB=174.,FAT=232.,FAS=286.,MUS=291.,DEEP=368.,ART=350.,BONE=418.,TX=146.,TY=200.,SP=52.,TILT=.28,TL2=46.;
float lineX(float y){return 150.-.36*(y-TY);}
float topY(float x){float t=SURF+floor(2.1*sin(x*.042)+1.5*sin(x*.11+2.)+.3)-uKer*22.;
  float g=(x-TX+TL2)/SP,i=clamp(floor(g)+3.,0.,6.);t-=uScute*uPl[int(i)]*11.*(1.-fract(g));
  return t+uDent*7.*exp(-(x-uDentX)*(x-uDentX)/420.);}
float wound(float y){float r=0.;
  if(uGap>.005&&y<DEEP){float f=clamp((y-SURF)/(DEEP-SURF),0.,1.),b=mix(15.,6.5,f)*sqrt(clamp((DEEP-y)/16.,0.,1.));
    if(y>FAS-3.&&y<MUS+3.)b*=.62;if(y>MUS+3.)b*=1.25;b+=1.3*sin(y*.21)*step(4.,b);
    float cl=mix(mix(uClD,uClF,smoothstep(FAT-8.,FAT+8.,y)),uClM,smoothstep(FAS-6.,FAS+8.,y));
    r=b*uGap*(1.-cl)*clamp((uOpenY-y)/46.,0.,1.);}
  if(uGap2>.005&&y<194.)r=max(r,uGap2*mix(4.,9.,clamp((194.-y)/56.,0.,1.)));
  return max(r,0.);}
// the slash: a long black needle, pointed at both ends. returns half width at distance u from the tip
float bw(float u){if(u<0.||u>340.||uBw<.02)return 0.;float q=abs(u/170.-1.);return uBw*9.*pow(1.-q,.82);}
float pool(float x){float ad=abs(x-uPoolX),lead=sqrt(clamp((uReach-ad)/14.,0.,1.));
  return uPool*((19.+8.*uPulse)*exp(-ad*ad/620.)+lead*(8.+2.5*sin(ad*.13-uT*9.)*uFlow));}
vec3 liquid(float v,float w,float rim){float n=vn(vec2(v*.055,w*.3))+.35*vn(vec2(v*.13+7.,w*.7));
  vec3 c=n>.92?H(0xe0485a):n>.74?H(0xc01c2e):n>.42?H(0xa3121f):H(0x7d0e1a);
  if(rim<1.2)c=H(0x560610);else if(rim>2.2&&rim<4.&&vn(vec2(v*.09,3.))>.42)c=vn(vec2(v*.2,9.))>.66?H(0xffb3b0):H(0xe0485a);return c;}
vec3 glow(float k){return k>.8?mix(H(0xffe9a8),H(0xeafcff),uBlue):k>.5?mix(H(0xf0a030),H(0x6fd6ff),uBlue):k>.25?mix(H(0xb85a18),H(0x2a86c8),uBlue):mix(H(0x5e3018),H(0x1b4a7c),uBlue);}
vec3 woven(vec2 q){float a=sin(q.x*.9+q.y*.55+2.*vn(q*.12)),b=sin(q.x*.7-q.y*.95+2.*vn(q*.1+9.));return max(a,b)>.72?H(0xfff4d6):min(a,b)<-.72?H(0xb58e5c):H(0xe8cd98);}
vec3 rubber(vec2 q){vec4 v=vor(q/6.6,.75);vec3 c=v.x<.17?H(0x4f7fa6):v.x<.3?H(0xeaf8ff):v.y<.07?H(0x8fb6d2):h2(v.zw)>.5?H(0xc2deef):H(0xaccfe6);return c;}
// plates, front to back (the right-hand neighbour lies on top, so a blade moving left never catches an edge)
bool plate(vec2 q,out vec4 res){res=vec4(0.);
  for(int i=6;i>=0;i--){float k=uPl[i];if(k<.02)continue;bool mainP=i==3;float s=1.-k;
    vec2 c=vec2(TX+float(i-3)*SP+s*44.,TY+s*12.);float u=q.x-c.x,v=q.y-c.y-TILT*u+.0022*u*u-2.;
    float g=mainP?uBone:1.,T=(9.+(mainP?1.2*uNew:0.))*(mainP?smoothstep(0.,.45,g):min(1.,k*1.4));
    float cu=6.+7.*(abs(fract(v/11.+.2)-.5)-.25)+1.5*sin(v*.9);                       // zigzag of the crack
    if(mainP&&uCallus>.01){float R=mix(1.,.72,uNew),e=length(vec2((u-6.)/(21.*uCallus),v/((T+8.*R)*min(1.,uCallus*1.3))));
      if(e<1.+.12*vn(q*.2)){bool nb=uNew>.01&&e>1.12-1.25*uNew;res=nb?vec4(woven(q),20.):vec4(rubber(q),19.);
        if(uNew>.01&&uNew<.98&&abs(e-1.12+1.25*uNew)<.07)res.rgb=H(0xffffff);else if(e>.86&&v<0.)res.rgb=min(res.rgb*1.15,1.);else if(e>.8&&v>0.)res.rgb*=.8;return true;}}
    float e=abs(u)/TL2;if(e>=1.)continue;T*=sqrt(1.-pow(e,5.));if(abs(v)>T)continue;
    if(mainP&&g<.995){float a=min(min(abs(u+25.),abs(u-2.)),abs(u-28.))-g*27.+5.*vn(q*.22);if(a>0.)continue;if(a>-4.){res=vec4(vn(q*.6)>.5?H(0xd8b4d0):H(0xb98ab4),17.);return true;}}
    if(mainP&&uCrack>.01){float w=uCrack*(1.7+.11*(9.-v));if(abs(u-cu)<w){res=vec4(abs(u-cu)<w*.55?H(0x1c060c):H(0x6e1420),12.);return true;}
      if(uCrack>.5&&v>-3.&&(abs(u-cu-(v+3.)*1.7)<.8||abs(u-cu+(v-1.)*2.1)<.8&&v>1.)){res=vec4(H(0x5a3a2c),18.+float(i)*.1);return true;}}
    float d=T-abs(v),lv=(v+T)/(2.*T);vec3 b=lv<.3?H(0xfbf0d2):lv<.72?H(0xe9d6aa):H(0xc9ac7c);
    if(d>3.4&&e<.93){vec4 w=vor(vec2(u,v)/vec2(6.4,4.8)+float(i)*7.,.8);if(w.y>.2){float gl=uBlue*(.55+.45*sin(uT*4.2+float(i)));b=mix(H(0x8c5a48),gl>.75?H(0x9ce8ff):H(0x3f9fd4),smoothstep(.2,.7,uBlue));if(w.x<.16)b=mix(H(0x5e2c30),H(0xe8fcff),smoothstep(.2,.7,uBlue));}else b=lv<.5?H(0xf4e4bc):H(0xd8be8e);}
    if(d>1.&&d<2.2&&lv<.4)b=H(0xfffbea);
    if(k<.98&&k>.6&&d<2.6)b=H(0xffffff);
    float wv=abs(abs(q.x-uWaveX)-uWave*230.);wv+=5.*vn(q*.25)+.5*v;if(uWave>0.&&uWave<1.&&wv<17.&&(wv<11.||mod(floor(q.x)+floor(q.y),2.)<1.))b=min(b*vec3(.62,.95,1.12)+(wv<6.?vec3(.3,.26,.24):vec3(.06,.13,.17)),1.);
    res=vec4(b,18.+float(i)*.1);return true;}
  return false;}
vec4 tissue(vec2 p){
  float lx=lineX(p.y),dx=p.x-lx,ad=abs(dx),s=dx<0.?-1.:1.,hw=wound(p.y);
  vec2 dir=vec2(sin(uBa),-cos(uBa));float along=dot(p-uTip,dir);if(uBa<.5)hw=max(hw,bw(along)>0.?bw(along)*1.06+.9:0.);
  vec2 q=p;q.x-=s*min(ad,hw)*exp(-max(ad-hw,0.)/38.);
  float top=topY(q.x),bt=pool(p.x);
  if(uScrX<270.&&q.x>uScrX&&q.x<176.&&uKer>.5)top+=2.5;
  if(p.y<top||q.y<top){float ht=top-p.y;
    if(uPool>.01&&ht<bt)return vec4(liquid(abs(p.x-uPoolX)-uT*85.*uFlow,ht*1.4,bt-ht),13.);
    float cell=floor(p.x/37.),sx=(cell+.25+.5*h1(cell+3.))*37.,sh=7.+7.*h1(cell+9.),lean=(p.x-sx)+.35*ht;   // horn bristles
    if(ht>=0.&&ht<sh&&abs(lean)<2.6*(1.-ht/sh)+.3&&abs(sx-lineX(SURF))>26.)return vec4(lean<-.2?H(0x3d5c58):H(0x9fc0aa),2.);
    float hz=p.y+5.*vn(vec2(p.x*.03,uT*.12))+3.*sin(p.x*.02);
    vec3 sky=hz<52.?H(0x0b0914):hz<92.?H(0x0f0c1a):hz<122.?H(0x151022):H(0x1c1530);if(ht<9.&&mod(floor(p.x)+floor(p.y),2.)<1.&&ht>=0.)sky=mix(sky,glow(.3),.35);
    return vec4(sky,0.);}
  if(ad<hw){                                                                                                    // inside a cut
    if(q.y>uGranY){vec4 v=vor(p/6.5,.85);vec3 c=v.y<.09?H(0xb84a5c):h2(v.zw)>.5?H(0xeb98a0):H(0xdb7885);if(v.x<.2)c=H(0x9c3d58);return vec4(c,8.);}
    if(q.y>uClotY){vec4 v=vor(p/5.6,.88);vec3 c=v.y<.1?H(0x3f0616):h2(v.zw)>.62?H(0x92202c):h2(v.zw)>.3?H(0x741522):H(0x5a0f1c);if(v.x<.2&&v.y>.1)c*=1.25;return vec4(c,7.);}
    if(q.y>uFillY)return vec4(liquid(q.y+uT*180.*uFlow,dx*.9,min(hw-ad,uFillY>SURF?q.y-uFillY:9.)),13.);
    return vec4(vn(q*vec2(.3,.08))>.6?H(0x2c060e):H(0x1a0408),6.);}
  float edge=smoothstep(20.,0.,ad-hw)*uRed;
  if(hw>1.2&&ad-hw<1.4&&uRed>.2&&q.y<DEEP)return vec4(vn(vec2(q.y*.7,s))>.6?H(0xe0485a):H(0x8f1220),15.);        // raw wet edge
  float lum=0.;
  if(q.y<FAT+2.*sin(q.x*.09)){
    vec4 pr;if(q.y>HB&&plate(q,pr)){if(pr.a>18.5&&pr.a<21.)return pr;pr.rgb=mix(pr.rgb,H(0xb0203a),edge*.18);return pr;}
    vec4 gv=vor(q/vec2(58.,40.)+.55*vec2(vn(q*.05),vn(q*.05+5.))+vec2(.3,.1),.9);                                 // glowing cracks in the hide
    float pls=.5+.5*sin(uT*3.1+q.x*.03+q.y*.05),gw=gv.y*42.;
    float wv=abs(abs(q.x-uWaveX)-uWave*230.);if(uWave>0.&&uWave<1.&&wv<16.)pls=1.6;
    pls+=uFlare;
    float hb=HB+3.2*sin(q.x*.23)+2.*sin(q.x*.51+1.);
    vec3 c;float id;
    if(q.y<hb){id=1.;                                                                                             // horn: dead scales stacked from below, rows ride up with the surface
      float d=q.y-top+1.3*sin(q.x*.05+floor((q.y-top)/4.4)),r=floor(d/4.4),f=fract(d/4.4),n=floor((q.x+r*17.)/19.+h1(r)),fx=fract((q.x+r*17.)/19.+h1(r));
      float tone=h2(vec2(n,r));c=tone>.66?H(0x7fa496):tone>.33?H(0x66897f):H(0x56776f);if(r<1.)c=H(0x9dbaa2);
      if(f<.24)c=H(0xb4cdb2);else if(f>.8)c=H(0x33504e);if(fx<.06)c=H(0x2f4a49);
      float nb=hb-q.y;if(uKerN>.02&&nb<6.5)c=mix(c,nb<3.?H(0xf4fff0):H(0xc6ecc8),uKerN);
    }else{id=3.;                                                                                                  // living hide: woven fibres
      float w=vn(q*vec2(.035,.07)),a=sin(q.y*.62+q.x*.12+7.*w),b=sin(q.y*.5-q.x*.17+6.*vn(q*vec2(.05,.05)+4.));
      c=a>.62?H(0x3f8488):a>.1?H(0x2d686e):a>-.5?H(0x235259):H(0x193e46);if(b>.86)c=H(0x5ba6a2);if(b<-.93)c=H(0x12303a);
      float nn=h2(floor(q/vec2(9.,7.)));vec2 nf=fract(q/vec2(9.,7.))-.5;if(nn>.8&&length(nf*vec2(1.,1.6))<.2)c=nn>.9?H(0x8e6fb4):H(0x57458a);
      if(q.y<hb+2.2)c=H(0x74b0a4);
      float vy=q.y-(FAT-13.+4.*sin(q.x*.05+.6));if(abs(vy)<2.6)c=abs(vy)<1.2?H(0xc84656):H(0x5c1626);              // small vessel
      float vz=q.y-(FAT-21.+4.*sin(q.x*.043+2.4));if(abs(vz)<1.9)c=abs(vz)<.8?H(0x7d78c8):H(0x2c2a5e);
      vec2 gc=vec2(mod(q.x+20.,74.)-37.,q.y-(FAT-29.));float gr=length(gc*vec2(1.,1.15));if(gr<6.5&&uBone<.05)c=gr>5.3?H(0x173038):vor(gc/3.2,.5).y<.14?H(0x4a3a68):H(0xa58ac8);}
    if(gw<2.6){lum=gw<.8?.9:gw<1.6?.6:.3;lum*=.55+.45*pls;c=lum>.18?glow(lum):c;}else if(gw<7.&&mod(floor(q.x)+floor(q.y),2.)<1.)c=mix(c,glow(.3),.5*(1.-gw/7.)*(.6+.4*pls));
    float sd=ad-hw;if(uScar>.02&&id>2.){if(sd<2.2)c=mix(c,vn(vec2(q.x,q.y*.3))>.5?H(0xffe6dc):H(0xeec0b8),step(.3,uScar));else if(sd<8.&&fract((q.y+.5*sd)/5.)<.28)c=mix(c,H(0xc8a8a4),.75*uScar);}
    else if(uScar>.02&&sd<1.6)c=mix(c,H(0xe6c8b8),uScar*.8);
    return vec4(mix(c,H(0xb0203a),edge*.42),id);}
  if(q.y<FAS+2.*sin(q.x*.05)){vec2 g=vec2(q.x/18.,(q.y-FAT)/15.5);vec4 v=vor(g,.62);float r=h2(v.zw);vec2 o=g-(v.zw+.5+(h22(v.zw)-.5)*.62);
    vec3 c=r>.6?H(0xf0c878):r>.3?H(0xe5bd66):H(0xd9a85a);if(o.x+o.y>.3)c=H(0xc6903e);if(o.x+o.y<-.22&&v.y>.14)c=H(0xf8e0a4);
    if(length((o+vec2(.18,.2))*vec2(1.,.8))<.09)c=H(0xfffbe6);if(length((o-vec2(.24,.2))/vec2(.11,.1))<1.)c=H(0x8a4a58);
    if(v.y<.07)c=fract(q.x/9.)<.4?H(0xc4303f):H(0xb45a65);else if(v.y<.12)c=H(0x9a6430);
    if(uScar>.02&&ad-hw<2.)c=mix(c,H(0xf4c0b4),uScar);
    return vec4(mix(c,H(0xb0203a),edge*.35),10.);}
  if(q.y<MUS+2.*sin(q.x*.05)){float f=q.y-FAS-2.*sin(q.x*.05);return vec4(mix(f<1.6?H(0xf0f4fa):f<3.4?H(0xb6c6dc):H(0x8494b8),H(0xb0203a),edge*.35),11.);}
  if(q.y<BONE+3.*sin(q.x*.02+1.)){float m=(q.y-MUS+3.*sin(q.x*.025)+1.5*sin(q.x*.06+1.))/8.4,r=floor(m),f=fract(m);
    vec3 c=h1(r)>.6?H(0xc24450):h1(r)>.3?H(0xb0364a):H(0x9e2c40);
    if(f<.13)c=H(0xf0bcae);else if(f<.22)c=H(0x6e1a30);else{if(f<.4)c=min(c*1.2+.03,1.);if(f>.82)c*=.78;if(mod(floor(q.x+r*3.),4.)<1.)c*=.88;
      float u=fract((q.x+h1(r+4.)*90.)/32.)-.5;if(abs(u)<.08&&abs(f-.38-.3*h1(r+7.))<.12)c=abs(u)<.03?H(0xc070a0):H(0x5c1a50);}
    float av=q.y-ART-3.*sin(q.x*.038+1.5);if(abs(av)<6.4){float e=6.4-abs(av);c=e<1.2?H(0x3e080c):e<2.8?(av<0.?H(0xf6c4b4):H(0xdf8f88)):H(0x8a1c2c);}
    if(uScar>.02&&ad-hw<1.4&&q.y<DEEP)c=mix(c,H(0xf0b0a8),uScar);
    return vec4(mix(c,H(0x8f1220),edge*.4),21.);}
  float bd=q.y-BONE-3.*sin(q.x*.02+1.);vec4 v=vor(q/vec2(11.,8.),.8);                                                // the shoulder blade underneath
  vec3 c=bd<2.?H(0xdfe6ee):bd<11.?(fract(bd*.3+.3*vn(q*.05))<.25?H(0xa89878):H(0xc8b898)):v.y>.17?(v.x<.2?H(0xa03a48):H(0x5c1f2c)):H(0xb09c7c);return vec4(c,23.);}
void main(){
  vec2 sp=vec2(vUv.x*270.,(1.-vUv.y)*480.),p=uCam+(sp-vec2(135.,240.))/uZoom;float px=1./uZoom;
  p.y+=.9*sin(uT*1.93+p.x*.018)*smoothstep(120.,260.,p.y);                                                         // breathing
  vec4 a=tissue(p);vec3 c=a.rgb;vec4 uu=tissue(p-vec2(0,px)),ll=tissue(p-vec2(px,0)),rr=tissue(p+vec2(px,0));
  if(a.a>0.&&(uu.a!=a.a||ll.a!=a.a||rr.a!=a.a)){
    if(uu.a==0.&&a.a>=1.&&a.a!=13.&&a.a!=2.)c=mix(min(c*1.35+.1,1.),glow(.9),.25);
    else if(a.a!=13.&&a.a!=15.&&a.a!=8.&&a.a!=2.)c*=.5;}
  if(uScrX<270.&&p.x>uScrX&&p.x<176.&&uKer>.5){float t=p.y-topY(p.x)-2.5;if(t>=-.2&&t<1.4)c=mix(H(0xf6fff8),H(0xffa040),uHeat*step(vn(vec2(p.x*.3,floor(uT*15.))),.6));}
  vec2 dir=vec2(sin(uBa),-cos(uBa));vec2 r=p-uTip;float al=dot(r,dir),of=r.x*dir.y-r.y*dir.x,w=bw(al);
  if(w>0.||bw(al+1.5)>0.){float e=abs(of)-w;if(e<0.)c=H(0x0a0808);if(e>-.45&&e<1.95*min(1.,uBw*2.))c=of>0.?H(0xf2f4f8):H(0xc9ccd4);}
  gl_FragColor=vec4(c,1.);}`;
// ---- cell sprites
const SV=/*glsl*/`
attribute vec4 aA;attribute vec4 aB;varying vec2 vP;varying vec4 vB;varying float vS;uniform vec2 uCam;uniform float uZoom;
void main(){float ext=aA.z+3.;vec2 l=position.xy*2.*ext;if(aB.x==9.)l.x*=2.1;if(aB.x==5.||aB.x==4.)l.y=position.y*2.*(aB.x==5.?3.:aA.z*.5+3.);
  float c=cos(aA.w),s=sin(aA.w);vP=l;vB=aB;vS=aA.z;vec2 w=aA.xy+mat2(c,s,-s,c)*l;w=(w-uCam)*uZoom;gl_Position=vec4(w.x/135.,-w.y/240.,0.,1.);}`;
const SF=COMMON+/*glsl*/`
varying vec2 vP;varying vec4 vB;varying float vS;uniform float uPass,uT;
void main(){int T=int(vB.x+.5);float r=length(vP),a=atan(vP.y,vP.x);vec3 c;if(vB.y<=0.)discard;
  if(T==0){// red cell; tone 1 = old and brown
    if(uPass<.5){if(length(vP+vec2(0,1.2))>vS+.6)discard;c=mix(H(0xe88a94),H(0x8a4038),vB.z);}
    else if(uPass<1.5){if(r>vS)discard;c=mix(r>vS-1.4?H(0x4a0710):vP.x+vP.y<-vS*.55?H(0xd8344a):vP.x+vP.y>vS*.7?H(0x8f1220):H(0xb01a2a),H(0x54200f),vB.z);}
    else{float k=length(vP/vec2(1.,.55+.45*vB.w));if(k>vS*.5){if(max(abs(vP.x),abs(vP.y))>.9||vS<4.5)discard;c=mix(H(0xffc2c4),H(0x9a4c2c),vB.z);}else c=mix(vP.x+vP.y<0.?H(0x5e0a14):H(0x8f1220),H(0x7a3420),vB.z);}
  }else if(T==9){// blood drop, tail along -x
    float w=vP.x>0.?sqrt(max(vS*vS-vP.x*vP.x,0.)):vS*pow(max(1.+vP.x/(vS*1.7),0.),.65);if(vP.x<-vS*1.7||vP.x>vS)w=-9.;float o=uPass<.5?1.2:0.;
    if(uPass>1.5){if(abs(vP.y+vS*.25)>vS*.24||abs(vP.x)>vS*.5)discard;c=vP.x>0.?H(0xffb3b0):H(0xe0485a);}
    else{if(abs(vP.y)>w+o)discard;c=uPass<.5?H(0x560610):vP.y>w*.3?H(0x7d0e1a):H(0xb01626);}
  }else{if(uPass<1.5)discard;
    if(T==1){float R=vS*(.8+.2*sin(a*5.+vB.w*9.));if(r>R)discard;c=r>R-1.1?H(0x7a4318):vP.y<-.5?H(0xf6c878):H(0xd99544);}                 // platelet
    else if(T==3){// macrophage: big pale cell, arms, bean nucleus, swallowed bits
      float R=vS*(.76+.13*sin(a*3.+vB.w*9.+uT*1.7)+.1*sin(a*5.-uT*2.3+vB.w*4.)+.05*sin(a*9.+vB.w));if(r>R)discard;
      c=r>R-1.2?H(0x5a3f78):r>R-3.2?H(0xb79ccc):vP.x+vP.y<-vS*.25?H(0xffffff):vP.x+vP.y>vS*.45?H(0xcdb8de):H(0xeee2f4);
      vec2 n=vP-vec2(vS*.18,-vS*.1);float nu=max(length(n)-vS*.32,vS*.2-length(n-vec2(vS*.2,-vS*.22)));if(nu<0.)c=nu>-1.1?H(0x5e3488):n.x+n.y<0.?H(0xa878cc):H(0x8450ac);
      for(int i=0;i<4;i++){float f=float(i);vec2 o=vec2(cos(f*1.7+vB.w*6.+uT*.8),sin(f*1.7+vB.w*6.+uT*.8))*vS*.45;float d=length(vP-o),z=vS*.13*step(f+.5,vB.z);if(d<z)c=d>z-1.?H(0x6a2430):H(0xc05060);}}
    else if(T==4){float w=vS*.3*(1.-pow(abs(vP.x)/vS,1.3));if(abs(vP.y)>w)discard;                                                       // fibroblast
      c=abs(vP.y)>w-1.1?H(0x7a3a1c):vP.y<0.?H(0xffe0ae):H(0xeba860);if(length(vP/vec2(1.7,1.))<vS*.15)c=H(0x8a3a5a);}
    else if(T==5){if(vP.x>vS*(2.*vB.y-1.)||abs(vP.x)>vS)discard;float y=vP.y-1.6*sin(vP.x*.25+vB.w*20.);                                  // thread: 0 fibrin, 1 collagen
      if(vB.z<.5){if(abs(y)>.55)discard;c=H(0xfff0d0);}else{if(abs(y)>1.25)discard;c=y<-.3?H(0xffffff):fract(vP.x*.25)<.5?H(0xf0dcec):H(0xb896c0);}}
    else if(T==6){float R=vS*(.8+.2*sin(floor(a*1.3)*3.+vB.w*30.));if(r>R)discard;c=r>R-1.3?H(0x2a0a08):vP.y<0.?H(0x8a4028):H(0x54200f);} // debris, scab
    else if(T==7){if(abs(vP.x)+abs(vP.y)>vS*(abs(vP.x)<.8||abs(vP.y)<.8?1.:.45))discard;c=vB.z<.5?H(0xffffff):vB.z<1.5?H(0xffe27a):vB.z<2.5?H(0xff9030):(r<vS*.25?H(0xf2fff7):H(0x8cf2ff));}   // spark
    else if(T==8){vec2 e=abs(vP)/vS;float d=pow(pow(e.x,3.)+pow(e.y,3.),.3333)+.05*sin(a*5.+vB.w*9.);if(d>.95)discard;                     // bone-building cell: boxy, mint
      c=d>.95-1.25/vS?H(0x1f5c50):vP.x+vP.y<-vS*.4?H(0xd0fff0):vP.y>vS*.35?H(0x4fb098):H(0x7fdcc0);float n=length(vP-vec2(0.,-vS*.12));if(n<vS*.36)c=n>vS*.36-1.1?H(0x27605e):H(0x3f8c9c);}
    else if(T==11){vec2 e=abs(vP)/vec2(vS,vS*.62);if(e.x+e.y*.6>1.||e.y>.95)discard;c=e.x+e.y*.6>.8||e.y>.7?H(0x2f5a56):vP.y<0.?H(0xc4e8cc):H(0x8fc0ac);if(length(vP)<vS*.2)c=H(0x3a6a78);}   // hide cell
    else if(T==12){if(abs(vP.y)>vS*.32*(1.-abs(vP.x)/vS)+.4||abs(vP.x)>vS)discard;c=vP.y<0.?H(0xb4cdb2):H(0x56776f);}                       // flake
    else if(T==13){if(r>vS)discard;c=vB.z<.5?H(0x4a3a68):H(0x7a5a50);}                                                                     // dust mote
    else if(T==14){if(abs(vP.y)>max(.5,vS*.09)*(vP.x>0.?1.:1.+vP.x/vS)||abs(vP.x)>vS)discard;c=vP.x>vS*.3?H(0xffffff):vB.z<.5?H(0xffe27a):vP.x>-vS*.3?H(0xffb040):H(0xe05820);}   // spark streak, head at +x
    else discard;}
  gl_FragColor=vec4(c,1.);}`;
const VQ=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const UN='uZoom uT uBw uBa uOpenY uGap uClD uClF uClM uGap2 uDent uDentX uPool uPoolX uPulse uFlow uReach uFillY uClotY uGranY uRed uScar uKer uKerN uBone uCrack uCallus uNew uBlue uWave uWaveX uFlare uScrX uHeat uScute'.split(' ');
const ANG=Math.atan(.36);                                                                                       // every slash comes in at this angle
export const KSTEP=[.07,.45,.83,1.21];                                                                          // horn layers after B.keratin
export const PSTEP=[[4,.04],[2,.3],[5,.56],[1,.82],[6,1.04],[0,1.22]];                                           // plate index, start after B.plates (lands .2 s later)
export const GULP=[.42,.72,1.02,1.32];                                                                          // macrophage gulps after B.macro
export function makeAnatomy(B){
  const U={};for(const k of UN)U[k]={value:0};U.uCam={value:new THREE.Vector2(135,240)};U.uTip={value:new THREE.Vector2(400,-400)};U.uPl={value:[0,0,0,0,0,0,0]};
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:VQ,fragmentShader:FRAG,depthTest:false,depthWrite:false}));scene.add(bg);
  const MAX=900,ig=new THREE.InstancedBufferGeometry(),pg=new THREE.PlaneGeometry(1,1);ig.index=pg.index;ig.setAttribute('position',pg.attributes.position);
  const A=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4),Bb=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);ig.setAttribute('aA',A);ig.setAttribute('aB',Bb);
  for(let i=0;i<3;i++){const m=new THREE.Mesh(ig,new THREE.ShaderMaterial({uniforms:{...U,uPass:{value:i}},vertexShader:SV,fragmentShader:SF,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=1+i;m.frustumCulled=false;scene.add(m);}
  let n=0;const put=(x,y,s,rot,type,vis,tone,seed)=>{if(n>=MAX||vis<=0||s<=.3)return;A.array.set([x,y,s,rot],n*4);Bb.array.set([type,vis,tone,seed],n*4);n++;};
  const V=k=>U[k].value,set=(k,v)=>{U[k].value=v;},S={mac:[130,250],fib:[140,220],ost:[140,190]};
  const topJ=x=>{let t=SURF+Math.floor(2.1*Math.sin(x*.042)+1.5*Math.sin(x*.11+2)+.3)-V('uKer')*22;const g=(x-TX+TL2)/SP,f=g-Math.floor(g);return t-V('uScute')*U.uPl.value[clamp(Math.floor(g)+3,0,6)]*11*(1-f);};
  const woundJ=y=>{let r=0;if(V('uGap')>.005&&y<DEEP){const f=clamp((y-SURF)/(DEEP-SURF));let b=lerp(15,6.5,f)*Math.sqrt(clamp((DEEP-y)/16));if(y>FAS-3&&y<MUS+3)b*=.62;if(y>MUS+3)b*=1.25;
    const cl=y<FAT?V('uClD'):y<FAS?V('uClF'):V('uClM');r=b*V('uGap')*(1-cl)*clamp((V('uOpenY')-y)/46);}if(V('uGap2')>.005&&y<194)r=Math.max(r,V('uGap2')*lerp(4,9,clamp((194-y)/56)));return r;};
  const HITY=138,HITX=LINE(HITY-4);
  const skidX=t=>t<B.skid?HITX:HITX-250*Math.pow(seg(t,B.skid,B.skid+.72),1.35);                                 // where the third blade touches
  const plateV=(u,k)=>TY+TILT*u-.0022*u*u+2+k*13;                                                               // y on the main plate: k=-1 above the top face, 1 below the bottom one
  function update(tt){n=0;set('uT',tt);
    const c1=tt<B.keratin,c2=tt>=B.keratin&&tt<B.callus+1.5,c3=tt>=B.cut3-.2;
    // ---- the blade: same shape, same angle, three times
    let ty=-400,tx=600,ang=ANG,w=0;
    if(tt<B.clot){ty=keys(tt,[[B.slow,24],[B.skin,SURF-1],[B.skin+.07,SURF+4],[B.fat-.02,FAT-3],[B.fat+.06,FAT+3],[B.muscle-.02,FAS-1],[B.muscle+.05,MUS+3],[B.bleed-.02,DEEP-6]]);w=1-smooth(seg(tt,B.bleed+.06,B.bleed+.22));}
    else if(tt>B.cut2-.16&&tt<B.crack+.4){ty=tt<B.cut2?lerp(-40,HITY,(tt-B.cut2+.16)/.16):keys(tt,[[B.cut2,HITY],[B.cut2+.07,191]]);if(tt>B.cut2+.07&&tt<B.crack)ty+=Math.floor(tt*30)%2?.8:-.5;if(tt>=B.crack)ty=194;w=1-smooth(seg(tt,B.crack+.06,B.crack+.34));}
    else if(tt>B.cut3-.16&&tt<B.skid+.8){if(tt<B.cut3)ty=lerp(-40,HITY-4,(tt-B.cut3+.16)/.16);else{set('uKer',1);const k=smooth(seg(tt,B.skid,B.skid+.22));w=1;ang=lerp(ANG,1.22,k);}w=1;}
    set('uBw',w);set('uBa',ang);
    // ---- opening and closing of the cuts
    set('uGap',c1?smooth(seg(tt,B.skin,B.bleed+.12)):0);set('uOpenY',tt<B.bleed+.2?ty+10+30*seg(tt,B.bleed-.05,B.bleed+.1):999);
    set('uClM',smooth(seg(tt,B.fibro+.3,B.scar+.2)));set('uClF',smooth(seg(tt,B.fibro+1.2,B.scar+.9)));set('uClD',.99*smooth(seg(tt,B.scar+.05,B.scar+1.15)));
    set('uGap2',c2?keys(tt,[[B.cut2,0],[B.cut2+.08,.8],[B.crack+.1,1],[B.crack+1,.85],[B.callus+1.1,0]]):0);
    set('uDentX',LINE(SURF));set('uDent',tt<B.clot?seg(tt,B.skin-.12,B.skin)*(1-seg(tt,B.skin+.03,B.skin+.14)):0);
    // ---- blood
    const flow=c1?seg(tt,B.bleed-.03,B.bleed+.12)*(1-smooth(seg(tt,B.clot+.2,B.clot+1))):.5*seg(tt,B.crack,B.crack+.2)*(1-smooth(seg(tt,B.crack+.7,B.crack+1.2)));
    const beat=Math.pow(.5+.5*Math.cos((tt-B.bleed)*2.4*Math.PI*2),3);set('uFlow',flow);set('uPulse',beat*flow);
    set('uFillY',c1?keys(tt,[[B.bleed-.05,DEEP],[B.bleed+.04,ART-20],[B.bleed+.18,SURF-8]]):keys(tt,[[B.crack,196],[B.crack+.25,120]]));
    set('uPoolX',LINE(c1?SURF:HITY));
    set('uPool',c1?smooth(seg(tt,B.bleed+.1,B.bleed+.3))*(1-smooth(seg(tt,B.clot+.5,B.clot+1.5))):.42*smooth(seg(tt,B.crack+.15,B.crack+.45))*(1-smooth(seg(tt,B.crack+.8,B.callus+.1))));
    set('uReach',c1?120*Math.pow(seg(tt,B.bleed+.1,B.clot+.4),.75):34*seg(tt,B.crack+.15,B.crack+.7));
    set('uClotY',c1?keys(tt,[[B.clot,DEEP],[B.clot+1.5,SURF-8]]):keys(tt,[[B.crack+.6,196],[B.callus-.1,120]]));
    set('uGranY',c1?keys(tt,[[B.macro+.2,DEEP],[B.fibro,FAT+16],[B.fibro+1.5,SURF-8]]):999);
    set('uRed',keys(tt,[[B.skin,0],[B.bleed+.1,.9],[B.macro,.9],[B.fibro,.6],[B.scar+.6,0],[B.cut2,0],[B.crack,.6],[B.callus,.45],[B.callus+1.3,0]]));
    set('uScar',keys(tt,[[B.scar+.5,0],[B.scar+1.3,1],[B.bone,.85],[B.cut2-.5,.35],[B.newbone,.2]]));
    // ---- armour
    let ks=0,kn=0;for(const s of KSTEP){const k=easeOut(seg(tt,B.keratin+s,B.keratin+s+.24));ks+=k/4;if(k>0)kn=Math.max(kn,1-seg(tt,B.keratin+s+.1,B.keratin+s+.34));}
    set('uKer',ks);set('uKerN',tt<B.keratin+KSTEP[0]?0:kn);
    set('uBone',tt<B.bone?0:seg(tt,B.bone+.3,B.cut2-.45));
    set('uCrack',tt<B.crack?0:Math.min(1.15,seg(tt,B.crack,B.crack+.06)*1.15)*(1-.15*seg(tt,B.crack+.06,B.crack+.2)));
    set('uCallus',easeOut(seg(tt,B.callus+.1,B.callus+1.5)));set('uNew',smooth(seg(tt,B.newbone+.1,B.newbone+1.35)));
    set('uBlue',keys(tt,[[B.bone+.7,0],[B.cut2-.3,.6],[B.newbone,.7],[B.plates+1.2,1]]));
    const P=U.uPl.value;P[3]=tt>B.bone+.2?1:0;let land=0;for(const [i,s] of PSTEP){const k=seg(tt,B.plates+s,B.plates+s+.2);P[i]=k*k*(3-2*k);land=Math.max(land,seg(tt,B.plates+s+.12,B.plates+s+.2)*(1-seg(tt,B.plates+s+.2,B.plates+s+.36)));}
    set('uScute',smooth(seg(tt,B.plates,B.plates+.3)));
    set('uWaveX',HITX-6);set('uWave',tt>=B.cut3&&tt<B.skid+.9?(tt<B.skid?seg(tt,B.cut3,B.skid):seg(tt,B.skid+.35,B.skid+.85)):tt>=B.skid+1.1?seg(tt,B.skid+1.1,B.skid+1.7):0);
    set('uFlare',c3?.8*Math.max(0,1-(tt-B.cut3)/.5)*(tt>=B.cut3?1:0)+.35*Math.max(0,Math.sin((tt-B.skid)*7.5))*seg(tt,B.skid,B.skid+.3):.5*land);
    if(tt>=B.cut3&&tt<B.skid+.8){tx=skidX(tt);ty=topJ(tx)+(tt<B.skid?3.5+(Math.floor(tt*30)%2?.7:-.4):1.5);}else tx=LINE(ty);
    U.uTip.value.set(tx,ty);set('uScrX',tt>=B.cut3?Math.min(tx,HITX-3):999);set('uHeat',tt>=B.skid?1-seg(tt,B.skid+.5,B.skid+1.3):1);
    // ---- cells. dust in the air first
    for(let i=0;i<14;i++){const u=(rnd(i+900)+tt*(.03+.03*rnd(i+901)))%1;put(270*rnd(i+902)+8*Math.sin(tt+i),130-120*u,.8+.5*rnd(i),0,13,Math.sin(u*3.14)>.2?1:0,i%2,0);}
    const artY=x=>ART+3*Math.sin(x*.038+1.5),wa=LINE(ART);
    for(let i=0;i<34;i++){const x=((rnd(i)*330+tt*(34+10*rnd(i+50)))%330)-30;if(tt>B.bleed-.1&&tt<B.scar+.3&&Math.abs(x-wa)<woundJ(ART)+4)continue;put(x,artY(x)+(rnd(i+9)-.5)*4.4,2.9,0,0,1,0,rnd(i+3));}
    if(tt>=B.bleed&&tt<B.fibro+1.7){                                                                              // red cells pour up the cut, then pack into the clot
      const old=smooth(seg(tt,B.macro-.4,B.macro+.6));
      for(let i=0;i<230;i++){const born=B.bleed+.02+i*.0062,age=tt-born;if(age<=0)continue;const f=rnd(i+100),y1=SURF-4+f*(DEEP-SURF-6);
        if(y1>V('uGranY')-3)continue;const eaten=seg(tt,B.fibro+.1+(1-f)*1.1,B.fibro+.4+(1-f)*1.1);if(eaten>=1)continue;
        const k=clamp(age/(.12+(ART-y1)/420)),y=lerp(ART,y1,k)+.6*Math.sin(tt*3+i)*(1-old),x=LINE(y)+(rnd(i+300)-.5)*1.75*woundJ(y);
        put(x,y,(4.1+1.3*rnd(i+5))*(1-eaten),0,0,1,old*.75,rnd(i+11));}
      for(let i=0;i<70;i++){const te=B.bleed+.12+Math.floor(i/12)*.13+rnd(i+200)*.08,age=tt-te;if(age<=0||te>B.clot+.35)continue;const vx=(rnd(i+210)-.5)*150,vy=-(80+150*rnd(i+220)),G=520,x=V('uPoolX')+vx*age,y=SURF-14+vy*age+G*age*age/2;
        if(y<SURF-pool0(x)-1)put(x,y,1.5+2.4*rnd(i+230),Math.atan2(vy+G*age,vx),9,1,0,0);}}
    if(tt>=B.clot&&tt<B.scar+.4){                                                                                 // platelets, threads, scab
      for(let i=0;i<46;i++){const y1=SURF+4+rnd(i+80)*(DEEP-SURF-20),k=easeOut(seg(tt,B.clot+.05+(DEEP-y1)/200*1.1,B.clot+.4+(DEEP-y1)/200*1.1)),out=1-seg(tt,B.macro+.3+(DEEP-y1)/200*1.4,B.macro+.6+(DEEP-y1)/200*1.4);
        if(k>0)put(LINE(y1)+(rnd(i+90)-.5)*1.7*woundJ(y1)*k+(1-k)*(i%2?26:-26),y1,4.6*out,i,1,1,0,rnd(i));}
      for(let i=0;i<34;i++){const y=DEEP-10-i*6.1,a=B.clot+.35+i*.035,k=seg(tt,a,a+.16)*(1-seg(tt,B.macro+.3+i*.045,B.macro+.5+i*.045));put(LINE(y),y,woundJ(y)+4,(i%2?Math.PI:0)+(rnd(i+3)-.5)*.9,5,k,0,rnd(i));}
      for(let i=0;i<44;i++){const u=(rnd(i+500)-.5)*2,x=LINE(SURF)+u*26,k=smooth(seg(tt,B.clot+.8+rnd(i+501)*.7,B.clot+1.2+rnd(i+501)*.7)),fall=seg(tt,B.scar-.5+rnd(i+503)*.5,B.scar-.1+rnd(i+503)*.5);
        put(x+fall*u*40,topJ(x)-1-rnd(i+502)*9*(1-u*u)-fall*22+fall*fall*30,(3.4+2*rnd(i+504))*k*(1-fall),i,6,1,0,rnd(i));}}
    if(tt>=B.macro-.3&&tt<B.fibro+.6){                                                                            // macrophages crawl in and swallow the debris
      const M=[[1,FAT+24,18],[-1,SURF+34,15],[1,MUS+22,16],[-1,FAS-18,16],[1,SURF+16,13]];
      for(let m=0;m<5;m++){const [si,y0,r]=M[m],inn=smooth(seg(tt,B.macro-.3+m*.1,B.macro+.4+m*.12)),out=smooth(seg(tt,B.fibro-.15+m*.08,B.fibro+.45+m*.03)),y=y0-10*seg(tt,B.macro+.3,B.fibro)+2*Math.sin(tt*2.6+m*2);
        let bite=0,ate=0;for(const g of GULP){const d=tt-(B.macro+g+m*.06);if(d>0){ate++;bite=Math.max(bite,1-d/.2);}}
        const x=LINE(y)+si*lerp(120,3+m*.8,inn)-si*out*130+3*Math.sin(tt*3.4+m);if(m===0)S.mac=[x-6,y-6];
        for(let j=0;j<4;j++){const g=B.macro+GULP[j]+m*.06,k=seg(tt,g-.26,g);if(k<1&&tt>B.macro-.1){const an=j*1.9+m*2.3,d=lerp(r+9,2,k*k);const dy=y0-6+Math.sin(an)*(r+6);put(lerp(LINE(dy)+Math.cos(an)*woundJ(dy)*.9,x,k*k),lerp(dy,y,k*k),4.2*(1-.5*k),an,6,seg(tt,B.macro-.1,B.macro+.1),0,rnd(j+m*4));}}
        put(x,y,r*(1+.14*Math.max(0,bite))*(1-.5*out),0,3,out<1?1:0,Math.min(4,ate),rnd(m+8));}}
    if(tt>=B.fibro-.1&&tt<B.scar+1.3){                                                                            // fibroblasts stitch collagen across, from the bottom up
      for(let i=0;i<46;i++){const y=FAS+12-i*3.1,a=B.fibro+.2+i*.034,k=seg(tt,a,a+.2)*(tt<B.scar+1.1?1:0);if(y>SURF-2)put(LINE(y),y,woundJ(y)+5*(1-seg(tt,B.scar,B.scar+1.1))+1.5,(i%2?Math.PI:0)+(rnd(i+13)-.5)*1.1,5,k,1,rnd(i+3));}
      for(let i=0;i<13;i++){const si=i%2?1:-1,inn=smooth(seg(tt,B.fibro-.1+i*.07,B.fibro+.5+i*.07)),out=smooth(seg(tt,B.scar+.15+i*.04,B.scar+.7+i*.04)),y=lerp(FAS-4-i*4,SURF+22+((i*37)%13)*7.5,smooth(seg(tt,B.fibro+.2,B.scar-.2))),ph=tt*3.4+i*1.7,sw=Math.sin(ph)*(woundJ(y)+7),x=LINE(y)+lerp(si*120,sw,inn)+out*si*110;
        if(i===4)S.fib=[x,y];put(x,y,13,.35*Math.sin(ph*.7+i)+(Math.cos(ph)<0?Math.PI:0),4,out<1&&inn>0?1:0,1,rnd(i));}}
    if(tt>=B.scar&&tt<B.keratin+.3)for(let i=0;i<12;i++){const y=SURF+6+i*9,k=seg(tt,B.scar+.2+i*.05,B.scar+.45+i*.05)*(1-seg(tt,B.scar+.9+i*.05,B.scar+1.15+i*.05));for(const s of [-1,1])put(LINE(y)+s*(woundJ(y)+16-10*k),y,5*Math.sin(k*3.14),0,7,1,3,0);}   // glints run up the closing seam
    if(tt>=B.keratin-.1&&tt<B.bone+.3){                                                                           // hide cells climb, flatten and join the horn
      for(let i=0;i<54;i++){const st=B.keratin-.08+KSTEP[i%4]-.1+rnd(i+600)*.06,k=seg(tt,st,st+.5),x=20+rnd(i+601)*250;if(k>0&&k<1)put(x,lerp(FAT-12,HB,smooth(k)),6.2*Math.min(1,k*5)*(1-.35*k),0,11,1,0,rnd(i));}
      for(let i=0;i<16;i++){const st=B.keratin+KSTEP[i%4]+.05+rnd(i+610)*.1,k=seg(tt,st,st+.7),x=30+rnd(i+611)*220;if(k>0&&k<1)put(x+k*26*(rnd(i+612)-.5),topJ(x)-4-26*k+22*k*k,4.4,k*5+i,12,1,0,0);}}
    if(tt>=B.bone-.1&&tt<B.cut2-.1){                                                                              // bone cells line up on both faces of the plate and lay it down
      for(let i=0;i<18;i++){const top=i%2,u=-40+(i>>1)*10+(top?4:0),k=smooth(seg(tt,B.bone-.1+(i%9)*.05,B.bone+.35+(i%9)*.05)),out=seg(tt,B.cut2-.42+i*.008,B.cut2-.24+i*.008),tap=Math.max(0,Math.sin(tt*13+i*1.9)),g=.35+.65*smooth(clamp(V('uBone')*1.8));
        const x=TX+u+(1-k)*(u<0?-110:110),y=plateV(u,(top?-1:1)*g)+(top?1.8:-1.8)*tap+(1-k)*(top?-4:24);if(i===7)S.ost=[x,y];put(x,y,6.3*(1-out),TILT*.9,8,k>0?1:0,0,rnd(i+70));}}
    if(tt>=B.cut2&&tt<B.crack+.7){                                                                                // cut 2: chips and sparks at the plate, then the crack
      for(let i=0;i<34;i++){const t0=i<20?B.cut2+.05+.02*(i%5):B.crack+.01,age=tt-t0;if(age<=0||age>.42)continue;const an=-1.57+(rnd(i+20)-.5)*2.6,v=60+130*rnd(i+21),vx=Math.cos(an)*v,vy=Math.sin(an)*v+260*age;put(LINE(HITY)+vx*age,HITY-2+Math.sin(an)*v*age+130*age*age,(i%3?6:4)*(1-age/.5),i%3?Math.atan2(vy,vx):0,i%3?14:7,1,i%2,0);}
      for(let i=0;i<12;i++){const age=tt-B.crack;if(age<=0||age>.5)continue;const an=rnd(i+30)*6.28,d=easeOut(age/.5)*(9+14*rnd(i+31));put(TX+8+Math.cos(an)*d*1.5,TY+2+Math.sin(an)*d*.7,3.2*(1-age/.6),i+age*9,7,1,0,0);}}
    if(tt>=B.crack+.1&&tt<B.callus)for(let i=0;i<14;i++){const age=tt-B.crack-.12-rnd(i+40)*.5;if(age<=0)continue;const vx=(rnd(i+41)-.5)*60,vy=-60-50*rnd(i+42),y=HITY-6+vy*age+260*age*age;if(y<topJ(HITX+vx*age))put(HITX+vx*age,y,1.4+1.3*rnd(i),Math.atan2(vy+520*age,vx),9,1,0,0);}
    if(tt>=B.newbone&&tt<B.plates)for(let i=0;i<8;i++){const u=-14+(i>>1)*13,top=i%2,k=smooth(seg(tt,B.newbone+i*.03,B.newbone+.3+i*.03)),out=seg(tt,B.plates-.3,B.plates-.08),x=TX+u+(1-k)*(u<4?-80:80),y=plateV(u,top?-1.75:1.75)+(top?1.8:-1.8)*Math.max(0,Math.sin(tt*13+i*2));put(x,y,6.3*(1-out),TILT*.9,8,k>0?1:0,0,rnd(i+75));}
    if(tt>=B.plates&&tt<B.cut3)for(const [i,s] of PSTEP)for(let j=0;j<7;j++){const age=tt-(B.plates+s+.19);if(age<=0||age>.32)continue;const an=j*.9+i,d=6+34*easeOut(age/.32);put(TX+(i-3)*SP-34+Math.cos(an)*d*.7,TY-14+Math.sin(an)*d*.45,5*(1-age/.34),0,7,1,j%2?3:0,0);}
    if(tt>=B.cut3&&tt<B.wipeOut+.3){                                                                              // cut 3: sparks fan out while it grinds, then stream behind the sliding tip
      for(let i=0;i<330;i++){const t0=i<80?B.cut3+.41*(i/80):B.skid+.66*((i-80)/250),age=tt-t0,life=.28+.4*rnd(i+52);if(age<=0||age>life)continue;const x0=skidX(t0),y0=topJ(x0)-1,an=i<80?-1.57+(rnd(i+50)-.5)*2.7:-.25-1.1*rnd(i+50),v=(i<80?90:120)+190*rnd(i+51),vx=Math.cos(an)*v,vy=Math.sin(an)*v,x=x0+vx*age,y=y0+vy*age+190*age*age;
        if(y<topJ(x))put(x,y,(i%4?7.5:5)*(1-.7*age/life),i%4?Math.atan2(vy+380*age,vx):0,i%4?14:7,1,i%4?i%2:1+i%2,0);}
      for(let i=0;i<18;i++){const x=20+rnd(i+700)*150,f=tt*1.7+rnd(i+701),k=f-Math.floor(f);if(tt>B.skid+.75)put(x,topJ(x)-2-14*k,3.6*Math.sin(k*3.14),0,7,1,3,0);}}
    if(tt>=B.clot+.9&&tt<B.scar+1.6)for(let i=0;i<9;i++){const f=tt*1.6+rnd(i+70),c=Math.floor(f),y=(tt<B.fibro?FAS:FAT-20)+(rnd(i*17+c*5)-.5)*90;put(LINE(y)+(rnd(i*13+c*7)-.5)*70,y,4*Math.sin((f-c)*3.14),0,7,1,3,0);}
    A.needsUpdate=Bb.needsUpdate=true;ig.instanceCount=n;}
  const pool0=x=>{const a=Math.abs(x-V('uPoolX'));return V('uPool')*(19*Math.exp(-a*a/620)+8*Math.sqrt(clamp((V('uReach')-a)/14)));};
  function camera(tt){                                                                                            // locked for every cut, close for the cells
    const K=[[B.slow,1,135,240],[B.clot+.2,1,135,240],[B.clot+1.2,1.16,133,243],[B.macro-.1,1.16,133,243],[B.macro+.5,1.36,131,248],[B.fibro+.2,1.36,133,246],[B.fibro+1.2,1.42,142,236],[B.scar+1.2,1.42,144,234],[B.keratin,1.45,148,222],[B.keratin+1.4,1.45,148,216],[B.cut2-.6,1.45,147,214],[B.cut2-.2,1.14,140,228],[B.crack+.5,1.14,140,228],[B.callus+.4,1.5,150,214],[B.newbone+1.3,1.5,150,214],[B.plates+.5,1.12,135,226],[B.wipeOut+.4,1.12,135,226]];
    const g=i=>keys(tt,K.map(k=>[k[0],k[i]]));let y=g(3),x=g(2);
    for(const [a,m] of [[B.skin,2],[B.cut2,5],[B.crack,3],[B.cut3,5],[B.skid,2]])if(tt>=a&&tt<a+.2){const q=m*(1-(tt-a)/.2),s=Math.floor(tt*30)%2?-1:1;y+=Math.round(q*s);x+=Math.round(q*.5*s);}
    set('uZoom',g(1));U.uCam.value.set(x,y);}
  const T={cut1:()=>[LINE(MUS+20)-woundJ(MUS+20)-1,MUS+20],clot:()=>[LINE(FAT+10),FAT+10],macro:()=>S.mac,fibro:()=>S.fib,scar:()=>[LINE(198),198],keratin:()=>[160,topJ(160)+9],bone:()=>S.ost,
    crack:()=>[TX+7,TY],callus:()=>[TX+3,TY-2],newbone:()=>[TX+10,TY-1],plates:()=>[TX-SP-22,TY-10],skid:()=>[Math.max(24,U.uTip.value.x>400||V('uBw')<.1?96:Math.max(U.uTip.value.x,96)),topJ(96)+1]};
  return {scene,cam,update,camera,target:id=>{if(!T[id])return null;const [x,y]=T[id]();return [Math.round(135+(x-U.uCam.value.x)*V('uZoom')),Math.round(240+(y-U.uCam.value.y)*V('uZoom'))];}};}
