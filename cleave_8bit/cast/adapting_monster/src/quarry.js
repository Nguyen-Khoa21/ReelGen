// The place: a quarry at dusk, marched on the 270x480 grid. Alpha > 99 = ground or rock, 0 = sky.
export const QUARRY=/*glsl*/`
precision highp float;precision highp int;
#define PI 3.14159265
uniform vec2 uC,uMid;uniform float uZoom,uT;
varying vec2 vUv;
vec3 H(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 vor3(vec3 p){vec3 n=floor(p),f=fract(p);float a=9.,b=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z),c=n+g,o=vec3(h3(c),h3(c+17.3),h3(c+41.9));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float rock(vec3 p,vec3 c,float r,float s){vec3 q=p-c;return (ell(q,vec3(r,r*.72,r*.9))-r*.32*(vn3(q*3./r*.6+s)-.5));}
vec2 world(vec3 p,bool bs){
  vec2 r=vec2(p.y+.05*(vn(p.xz*1.3)-.5),10.);
  if(p.z>1.5||p.z<-1.2||abs(p.x)>1.){float k=1e3;k=min(k,rock(p,vec3(-1.02,.06,2.5),.26,1.));k=min(k,rock(p,vec3(.95,.03,2.9),.24,5.));k=min(k,rock(p,vec3(-.3,-.02,3.7),.13,3.));k=min(k,rock(p,vec3(1.75,.25,-1.9),.62,7.));k=min(k,rock(p,vec3(-1.9,.2,-2.4),.7,9.));k=min(k,rock(p,vec3(.35,-.02,3.3),.09,8.));k=min(k,rock(p,vec3(-1.35,.02,.6),.2,4.));if(k<r.x)r=vec2(k,11.);}
  return r;}
vec3 nrm(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*world(p+e.xyy,false).x+e.yyx*world(p+e.yyx,false).x+e.yxy*world(p+e.yxy,false).x+e.xxx*world(p+e.xxx,false).x);}
vec3 ramp(float l,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){return l<.16?a:l<.36?b:l<.6?c:l<.82?d:e;}
vec3 sky(vec2 s){                                                            // dusk over a quarry: banded sky, low sun, three rows of cut cliffs
  float y=s.y+3.*vn(vec2(s.x*.02,1.))+1.5*vn(vec2(s.x*.09,4.));float dt=mod(floor(s.x)+floor(s.y),2.)*7.;y+=dt;
  vec3 c=y<38.?H(0x1d1530):y<78.?H(0x2a1b3c):y<118.?H(0x3d2446):y<152.?H(0x58304c):y<182.?H(0x7c4250):H(0xa85c50);
  float cl=vn(vec2(s.x*.016+uT*0.,s.y*.075));if(cl>.7&&s.y>40.&&s.y<165.)c=mix(c,H(0xb8685c),cl>.8?.42:.22);
  vec2 su=s-vec2(38.,150.);float r=length(su);if(r<25.)c=r>23.?H(0xffb878):H(0xffdca0);else if(r<34.&&mod(floor(s.x)+floor(s.y),2.)<1.)c=mix(c,H(0xf0906c),.6);
  if(s.y<110.&&h2(floor(s))>.9965)c=H(0xe8d8f0);
  for(int i=0;i<3;i++){float f=float(i),st=floor((s.x+f*31.)/(26.-f*4.)),b=168.+f*15.-(26.-f*3.)*h1(st+f*11.)*(1.+.9*step(.7,h1(st+f*5.)))+2.*vn(vec2(s.x*.25,f));
    if(s.y>b){float sh=vn(vec2(s.x*.13+f*7.,s.y*.02));float ln=mod(floor(s.y-b+2.*vn(vec2(s.x*.05,f*3.))),7.+2.*f);
      vec3 k=i==0?H(0x8a4c58):i==1?H(0x633850):H(0x452a42);if(sh>.62)k*=1.17;else if(sh<.33)k*=.83;if(ln<1.)k*=.85;if(s.y-b<1.5)k=min(k*1.45,1.);if(fract((s.x+f*31.)/(26.-f*4.))<.07)k*=.72;c=k;}}
  return c;}
vec4 shade(vec2 cell){
  vec2 s=uMid+(cell-uC)/uZoom;                                               // the zoom is a zoom into the picture, but re-marched, so close-ups gain detail
  vec3 ro=vec3(0,1.32,9.),rd=normalize(vec3((s.x-135.)/930.,(226.-s.y)/930.,-1.));
  float t=4.5;vec2 h=vec2(1,0);vec3 p;bool hit=false;for(int i=0;i<110;i++){p=ro+rd*t;h=world(p,false);if(h.x<.0014){hit=true;break;}t+=h.x*.78;if(t>19.)break;}
  if(!hit)return vec4(sky(s),0.);
  if(t>18.)return vec4(sky(vec2(s.x,min(s.y,229.))),0.);
  vec3 n=nrm(p);h=world(p,false);int id=int(h.y+.01);
  vec3 L=normalize(vec3(.62,.72,.42));float df=max(dot(n,L),0.),sh=1.,tt=.05;
  for(int i=0;i<26;i++){float d=world(p+n*.02+L*tt,false).x;sh=min(sh,9.*d/tt);tt+=clamp(d,.03,.2);if(sh<.02||tt>3.)break;}sh=clamp(sh,0.,1.);
  float ao=clamp(world(p+n*.13,false).x/.13,0.,1.)*.6+clamp(world(p+n*.3,false).x/.3,0.,1.)*.4;
  float l=.72*df*sh+.22*ao*(.6+.4*n.y)+.1*ao;vec3 c;
  if(id==10){                                                                // quarry floor
    float g=vn(p.xz*vec2(2.2,3.))*.6+vn(p.xz*vec2(9.,12.))*.4,v=.36+.42*df*sh+.12*ao+(g-.5)*.34;vec2 cr=p.xz*vec2(.95,1.3)+.35*vec2(vn(p.xz*3.),vn(p.xz*3.+9.));
    c=ramp(v,H(0x2a1a2e),H(0x452a3c),H(0x6b3f48),H(0x8c5450),H(0xaa6c58));float ck=vor3(vec3(cr,1.)).y;if(ck<.045)c*=.6;else if(ck<.075)c=min(c*1.16,1.);
    float peb=h2(floor(p.xz*vec2(17.,11.)));vec2 pf=fract(p.xz*vec2(17.,11.))-.5;if(peb>.9&&length(pf)<.3)c=pf.y<0.?min(c*1.35,1.):c*.65;
    float fz=smoothstep(3.,-7.,p.z);c=mix(c,H(0x6d3d4c),fz*.75);c*=mix(.52,1.,smoothstep(4.6,2.,p.z));
    return vec4(c,10.*10.+t*.1);}
  if(id==11){float v=l+.25*(vn3(p*7.)-.5);c=ramp(v,H(0x21162a),H(0x3c2538),H(0x5e3845),H(0x86504e),H(0xb87860));if(p.z>1.8)c*=.72;return vec4(c,110.+t*.1);}
  return vec4(sky(s),0.);}
void main(){vec2 cell=vec2(vUv.x*270.,(1.-vUv.y)*480.);gl_FragColor=shade(cell);}`;
