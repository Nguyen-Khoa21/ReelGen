// The Adapting Monster (original design): a low, heavy, four-limbed beast. A real 3D shape, marched and lit on the 270x480 grid, then cut down to a few inks.
// Model space: y up, ground y=0, faces +z; the +x side is the one that gets cut and faces the viewer.
export const BEAST=/*glsl*/`
precision highp float;precision highp int;
#define PI 3.14159265
#define BX .24                                                                  // the beast stands a little right of the middle so its muzzle stays in frame
uniform vec2 uC,uMid;uniform float uZoom,uT,uPl,uBlue,uWound,uJaw,uScratch,uFlowL,uPoolR,uBreath,uFlash2,uYaw;
uniform mat4 uBI,uHI;uniform vec3 uAN[4],uAF[4],uW,uWd,uWn;                  // body / head inverse, near + far foreleg joints, wound point, slit direction, its cross direction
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
float gK,gHorn;vec3 gQ;                                                      // plate cover, place along the horn, body-space point
// roof-tile pattern: every tile's raised tail lies over the next tile's head. returns height, sets gK
float gE;float tiles(vec2 u,float seed){for(int k=1;k>=0;k--){float r=floor(u.y)-float(k),l=u.y-r,x=u.x+.5*mod(r,2.),c=floor(x),cu=fract(x)-.5,lim=1.46-1.5*cu*cu;
    float on=clamp((uPl*1.35-h2(vec2(c+seed,r)))/.3,0.,1.);if(on<=0.||l>lim||abs(cu)>.49*on)continue;gK=on;gE=min((lim-l)*.8,(.5-abs(cu)));return on*(.022+.05*l);}
  gK=0.;gE=1.;return 0.;}
float plates(vec3 q,vec3 m,int part){
  if(part==0){float f=atan(q.x,q.y-.72);if(q.z>.98||q.z<-1.25||abs(f)>1.75){gK=0.;return 0.;}return tiles(vec2(f/.52,(1.-q.z)/.27),0.);}
  vec3 a=uAN[0]+vec3(0,.26,0),b=uAN[2],ba=b-a,pa=m-a;float y=dot(pa,ba)/dot(ba,ba);if(y>.93||y<-.05){gK=0.;return 0.;}
  vec3 w=normalize(ba),s=normalize(cross(w,vec3(0,0,1))),t=cross(w,s);pa-=w*dot(pa,w);return tiles(vec2(atan(dot(pa,s),dot(pa,t))/.8+.2,y/.2),9.);}
vec2 leg(vec3 m,vec3 a,vec3 b,vec3 c,vec3 d,float s){                         // shoulder, elbow, wrist, toes
  float r=ell(m-a,vec3(.3,.36,.33)*s);r=smin(r,cap(m,a,b,.25*s,.19*s),.1);r=smin(r,length(m-b)-.185*s,.05);r=smin(r,cap(m,b+vec3(0,-.03,0),c,.2*s,.145*s),.06);
  r=smin(r,ell(m-mix(c,d,.6)-vec3(0,-.02,0),vec3(.24,.13,.27)*s),.09);
  float k=1e3;vec3 f=normalize(d-c+vec3(0,1e-4,0));f.y=0.;f=normalize(f);vec3 sd=vec3(f.z,0.,-f.x);
  for(int i=-1;i<=1;i++){vec3 o=d+sd*float(i)*.15*s;r=smin(r,length((m-o-vec3(0,.0,0))*vec3(1.,1.15,1.))-.1*s,.05);k=min(k,cap(m,o+f*.06*s+vec3(0,.02,0),o+f*.24*s+vec3(0,-.05*s,0),.058*s,.008));}
  return vec2(r,k);}
vec2 beast(vec3 p){p.x-=BX;
  float cy=cos(uYaw),sy=sin(uYaw);vec3 m=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);
  vec3 q=(uBI*vec4(m,1.)).xyz;gQ=q;vec3 a=vec3(abs(q.x),q.yz);float br=1.+.018*uBreath;
  float d=ell(q-vec3(0,1.02,.38),vec3(.53,.5,.54)*br);
  d=smin(d,ell(q-vec3(0,1.37,.16),vec3(.4,.31,.5)),.16);                      // hump
  d=smin(d,ell(q-vec3(0,.93,-.36),vec3(.47*br,.46*br,.62)),.14);              // barrel
  d=smin(d,ell(q-vec3(0,.97,-.86),vec3(.43,.42,.38)),.12);                    // hips
  d=smin(d,cap(q,vec3(0,1.16,.62),vec3(0,1.04,1.02),.37,.27),.12);            // neck
  d=smin(d,ell(a-vec3(.2,.78,.78),vec3(.2,.24,.17)),.07);                     // breast muscles
  vec2 r=vec2(d,1.);
  if(uPl>0.&&d<.16&&d>-.1){r.x-=plates(q,m,0)*.9;}
  float sp=1e3;for(int i=0;i<6;i++){float z=.62-float(i)*.32,h=i==0?1.5:i==1?1.66:i==2?1.62:i==3?1.44:i==4?1.36:1.3,s=i<4?1.:.8;sp=min(sp,cap(q,vec3(0,h-.12,z),vec3(0,h+.2*s,z-.17),.085*s,.008));}
  if(sp<r.x)r=vec2(sp,9.);
  vec2 n=leg(m,uAN[0],uAN[1],uAN[2],uAN[3],1.);if(uPl>0.&&n.x<.16&&n.x>-.1)n.x-=plates(q,m,1);
  if(n.x<r.x)r=vec2(smin(n.x,r.x,.07),2.);else r.x=smin(n.x,r.x,.07);if(n.y<r.x)r=vec2(n.y,8.);
  vec2 f=leg(m,uAF[0],uAF[1],uAF[2],uAF[3],1.);if(f.x<r.x)r=vec2(smin(f.x,r.x,.07),3.);else r.x=smin(f.x,r.x,.07);if(f.y<r.x)r=vec2(f.y,8.);
  vec3 ab=vec3(abs(m.x),m.yz);float hl=ell(ab-vec3(.4,.8,-.84),vec3(.25,.37,.36));hl=smin(hl,cap(ab,vec3(.46,.62,-.7),vec3(.5,.26,-.98),.2,.12),.08);hl=smin(hl,ell(ab-vec3(.52,.09,-.8),vec3(.18,.11,.27)),.08);if(hl<r.x)r=vec2(hl,4.);
  // head
  vec3 h=(uHI*vec4(m,1.)).xyz,b=vec3(abs(h.x),h.yz);
  float e=ell(h,vec3(.27,.24,.3));e=smin(e,ell(b-vec3(.17,-.08,.08),vec3(.15,.17,.2)),.06);e=smin(e,ell(h-vec3(0,-.09,.36),vec3(.18,.135,.27)),.08);
  e=smin(e,ell(b-vec3(.09,-.05,.56),vec3(.09,.085,.09)),.04);e=smin(e,ell(b-vec3(.13,.115,.24),vec3(.15,.06,.12)),.04);
  float cj=cos(uJaw),sj=sin(uJaw);vec3 j=h-vec3(0,-.14,.06);j.yz=vec2(cj*j.y+sj*j.z,-sj*j.y+cj*j.z);float jw=ell(j-vec3(0,-.09,.24),vec3(.155,.075,.28));
  if(e<r.x)r=vec2(smin(e,r.x,.05),6.);if(jw<r.x)r=vec2(jw,6.5);
  float mo=ell(h-vec3(0,-.19,.28),vec3(.13,.07+.1*uJaw,.27));if(mo<r.x&&uJaw>.05&&mo<.0)r=vec2(max(r.x,-mo),12.);
  float ey=length(b-vec3(.142,.035,.27))-.062;if(ey<r.x)r=vec2(ey,7.5);
  float tk=cap(b,vec3(.1,-.17,.53),vec3(.115,-.31,.56),.034,.006);tk=min(tk,cap(b,vec3(.14,-.17,.42),vec3(.15,-.26,.43),.026,.005));
  vec3 jb=vec3(abs(j.x),j.yz);tk=min(tk,cap(jb,vec3(.125,-.06,.42),vec3(.185,.13,.5),.042,.006));if(tk<r.x)r=vec2(tk,8.);
  float ho=1e3,ht=0.;vec3 pr=vec3(.13,.17,-.02);if(length(b-vec3(.5,.1,-.12))<1.1)for(int i=1;i<=11;i++){float t=float(i)/11.,an=-.55+t*5.9,R=.345*(1.-.5*t);vec3 c=vec3(.3+.27*t+.36*R*sin(an),.06+R*cos(an),-.08-R*sin(an)*.8+.12*t);
    vec3 ba=c-pr,pa=b-pr;float k=clamp(dot(pa,ba)/dot(ba,ba),0.,1.),w=t-(1.-k)/11.,dd=length(pa-ba*k)-(.148*(1.-w)+.018);if(dd<ho){ho=dd;ht=w;}pr=c;}
  ho-=.012*sin(ht*85.);if(ho<r.x){r=vec2(ho,7.);gHorn=ht;}
  return r;}
float rock(vec3 p,vec3 c,float r,float s){vec3 q=p-c;return (ell(q,vec3(r,r*.72,r*.9))-r*.32*(vn3(q*3./r*.6+s)-.5));}
vec2 world(vec3 p,bool bs){
  vec2 r=vec2(p.y+.05*(vn(p.xz*1.3)-.5),10.);
  if(p.z>1.5||p.z<-1.2||abs(p.x)>1.){float k=1e3;k=min(k,rock(p,vec3(-1.02,.06,2.5),.26,1.));k=min(k,rock(p,vec3(.95,.03,2.9),.24,5.));k=min(k,rock(p,vec3(-.3,-.02,3.7),.13,3.));k=min(k,rock(p,vec3(1.75,.25,-1.9),.62,7.));k=min(k,rock(p,vec3(-1.9,.2,-2.4),.7,9.));k=min(k,rock(p,vec3(.35,-.02,3.3),.09,8.));k=min(k,rock(p,vec3(-1.35,.02,.6),.2,4.));if(k<r.x)r=vec2(k,11.);}
  if(bs){float g=length(p-vec3(BX,.95,.1))-1.95;if(g<.25){vec2 b=beast(p);if(b.x<r.x)r=b;}else if(g<r.x)r=vec2(g+.1,0.);}
  return r;}
vec3 nrm(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*world(p+e.xyy,true).x+e.yyx*world(p+e.yyx,true).x+e.yxy*world(p+e.yxy,true).x+e.xxx*world(p+e.xxx,true).x);}
vec3 ramp(float l,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){return l<.16?a:l<.36?b:l<.6?c:l<.82?d:e;}
vec3 glow(float k){return k>.75?mix(H(0xffe9a8),H(0xeafcff),uBlue):k>.45?mix(H(0xf6a430),H(0x6fd6ff),uBlue):mix(H(0xa84e18),H(0x2a78b8),uBlue);}
vec3 sky(vec2 s){                                                            // dusk over a quarry: banded sky, low sun, three rows of cut cliffs
  float y=s.y+3.*vn(vec2(s.x*.02,1.))+1.5*vn(vec2(s.x*.09,4.));float dt=mod(floor(s.x)+floor(s.y),2.)*7.;y+=dt;
  vec3 c=y<38.?H(0x1d1530):y<78.?H(0x2a1b3c):y<118.?H(0x3d2446):y<152.?H(0x58304c):y<182.?H(0x7c4250):H(0xa85c50);
  float cl=vn(vec2(s.x*.016+uT*0.,s.y*.075));if(cl>.7&&s.y>40.&&s.y<165.)c=mix(c,H(0xb8685c),cl>.8?.42:.22);
  vec2 su=s-vec2(214.,150.);float r=length(su);if(r<25.)c=r>23.?H(0xffb878):H(0xffdca0);else if(r<34.&&mod(floor(s.x)+floor(s.y),2.)<1.)c=mix(c,H(0xf0906c),.6);
  if(s.y<110.&&h2(floor(s))>.9965)c=H(0xe8d8f0);
  for(int i=0;i<3;i++){float f=float(i),st=floor((s.x+f*31.)/(26.-f*4.)),b=168.+f*15.-(26.-f*3.)*h1(st+f*11.)*(1.+.9*step(.7,h1(st+f*5.)))+2.*vn(vec2(s.x*.25,f));
    if(s.y>b){float sh=vn(vec2(s.x*.13+f*7.,s.y*.02));float ln=mod(floor(s.y-b+2.*vn(vec2(s.x*.05,f*3.))),7.+2.*f);
      vec3 k=i==0?H(0x8a4c58):i==1?H(0x633850):H(0x452a42);if(sh>.62)k*=1.17;else if(sh<.33)k*=.83;if(ln<1.)k*=.85;if(s.y-b<1.5)k=min(k*1.45,1.);if(fract((s.x+f*31.)/(26.-f*4.))<.07)k*=.72;c=k;}}
  return c;}
vec4 shade(vec2 cell){
  vec2 s=uMid+(cell-uC)/uZoom;                                               // the zoom is a zoom into the picture, but re-marched, so close-ups gain detail
  vec3 ro=vec3(0,1.32,9.),rd=normalize(vec3((s.x-135.)/930.,(226.-s.y)/930.,-1.));
  float t=4.5;vec2 h=vec2(1,0);vec3 p;bool hit=false;for(int i=0;i<110;i++){p=ro+rd*t;h=world(p,true);if(h.x<.0014){hit=true;break;}t+=h.x*.78;if(t>19.)break;}
  if(!hit)return vec4(sky(s),0.);
  if(t>18.)return vec4(sky(vec2(s.x,min(s.y,229.))),0.);
  vec3 n=nrm(p);h=world(p,true);vec3 q=gQ;float hn=gHorn;int id=int(h.y+.01);bool jaw=h.y>6.4&&h.y<6.6,eye=h.y>7.4&&h.y<7.6;
  float cy=cos(uYaw),sy=sin(uYaw);vec3 m=vec3(cy*(p.x-BX)+sy*p.z,p.y,-sy*(p.x-BX)+cy*p.z);
  vec3 L=normalize(vec3(.62,.72,.42));float df=max(dot(n,L),0.),sh=1.,tt=.05;
  for(int i=0;i<26;i++){float d=world(p+n*.02+L*tt,true).x;sh=min(sh,9.*d/tt);tt+=clamp(d,.03,.2);if(sh<.02||tt>3.)break;}sh=clamp(sh,0.,1.);
  float ao=clamp(world(p+n*.13,true).x/.13,0.,1.)*.6+clamp(world(p+n*.3,true).x/.3,0.,1.)*.4;
  float l=.72*df*sh+.22*ao*(.6+.4*n.y)+.1*ao;vec3 c;
  float rim=pow(1.-max(dot(n,-rd),0.),2.6)*smoothstep(-.1,.5,n.x);
  if(id==10){                                                                // quarry floor
    float g=vn(p.xz*vec2(2.2,3.))*.6+vn(p.xz*vec2(9.,12.))*.4,v=.36+.42*df*sh+.12*ao+(g-.5)*.34;vec2 cr=p.xz*vec2(.95,1.3)+.35*vec2(vn(p.xz*3.),vn(p.xz*3.+9.));
    c=ramp(v,H(0x2a1a2e),H(0x452a3c),H(0x6b3f48),H(0x8c5450),H(0xaa6c58));float ck=vor3(vec3(cr,1.)).y;if(ck<.045)c*=.6;else if(ck<.075)c=min(c*1.16,1.);
    float peb=h2(floor(p.xz*vec2(17.,11.)));vec2 pf=fract(p.xz*vec2(17.,11.))-.5;if(peb>.9&&length(pf)<.3)c=pf.y<0.?min(c*1.35,1.):c*.65;
    float fz=smoothstep(3.,-7.,p.z);c=mix(c,H(0x6d3d4c),fz*.75);c*=mix(.52,1.,smoothstep(4.6,2.,p.z));
    if(uPoolR>.01){vec2 o=(p.xz-(vec2(cy*uAN[2].x-sy*uAN[2].z,sy*uAN[2].x+cy*uAN[2].z)+vec2(.12+BX,.2)))*vec2(1.,1.35);float R=uPoolR*(.8+.4*vn(normalize(o)*2.4+3.)),e=R-length(o);if(e>0.){c=e<.025?H(0x560610):H(0x8f1220);if(e>.05&&e<.09&&o.y<0.)c=H(0xe0485a);else if(vn(p.xz*vec2(5.,16.))>.68)c=H(0xc01c2e);if(ao<.5)c*=.6;}}
    return vec4(c,10.*10.+t*.1);}
  if(id==11){float v=l+.25*(vn3(p*7.)-.5);c=ramp(v,H(0x21162a),H(0x3c2538),H(0x5e3845),H(0x86504e),H(0xb87860));if(p.z>1.8)c*=.72;return vec4(c,110.+t*.1);}
  // creature inks
  bool hide=id<=6;float pk=0.,pe=1.;
  if(hide){float bl=vn3(q*3.3)*.5+vn3(q*8.)*.5;vec2 sc=vor3((id==2||id==3?m-(id==2?uAN[1]:uAF[1]):q)*13.);float v=l+(bl-.5)*.22+(sc.y<.13?-.1:sc.x<.26?.075:0.);
    c=ramp(v,H(0x0c1c26),H(0x173842),H(0x24555c),H(0x3b7d7c),H(0x6db09c));
    float und=smoothstep(.72,.5,q.y);if(id==1&&und>0.&&q.z>-.9)c=mix(c,c*vec3(1.12,.95,.92),und);
    if(id==6&&!jaw){vec3 hh=(uHI*vec4(m,1.)).xyz;vec2 no=vec2(abs(hh.x)-.085,hh.y+.045);if(hh.z>.6&&length(no*vec2(1.,1.5))<.028)c=H(0x081018);}
    if(uPl>0.&&(id==1||id==2)){plates(q,m,id==1?0:1);pk=gK;pe=gE;}
    if(pk>.02){float w=l+.18*(vn3(q*11.)-.5)+.05;c=ramp(w,H(0x54404a),H(0x8f7664),H(0xc4aa84),H(0xe9d6aa),H(0xfff4d6));if(pe<.055)c=H(0x5a4238);else if(pe<.13)c=min(c*1.14,1.);
      if(vor3(q*17.).x<.17)c*=.78;}
    else{vec3 cq=(id==2?m-uAN[1]+vec3(3.):id==3?m-uAF[1]+vec3(7.):id==4?m+11.:q)*2.15;cq+=.32*vec3(vn3(cq*2.),vn3(cq*2.+5.),vn3(cq*2.+9.));float ck=vor3(cq).y,z=.022;   // glowing cracks
      float pls=.75+.25*sin(uT*2.*PI*25./32.5+q.z*3.);if(id!=6&&ck<z*3.6){if(ck<z)c=glow(.95*pls);else if(ck<z*1.9)c=glow(.6*pls);else c=mix(c,glow(.2),.55);}
      if(id==6&&ck<z*1.3)c=mix(c,glow(.6*pls),.85);}
    vec3 o=p-uW;float a=dot(o,uWd),b=dot(o,uWn)+.012*sin(a*40.);                // the cut itself
    if((id==1||id==2)&&length(o)<.75){float w=.105*uWound*sqrt(max(0.,1.-a*a/.16));if(abs(b)<w){float e=w-abs(b);c=e<.012?H(0xf2c0a0):e<.026?H(0xe5bd66):e<.045?H(0xc24450):e<.062?H(0x7d0e1a):H(0x2c060e);if(e>.026&&e<.045&&fract(a*22.+b*8.)<.3)c=H(0xe0485a);}
      else if(abs(b)<w+.02&&uWound>.1)c=H(0x3a0a14);
      if(uScratch>.01&&abs(a)<.3*uScratch){float w=.034*(1.-abs(a)/.33);if(abs(b)<w)c=b>.3*w?H(0x8f5f3f):H(0x24141e);else if(b<0.&&b>-w-.016)c=H(0xffffff);}}
    if(uFlowL>.01&&(id==2||id==1)){float dn=uW.y-p.y;for(int i=0;i<4;i++){float f=float(i),x0=(f-1.4)*.075,ln=uFlowL*(1.-.2*h1(f+3.))*1.75;float x=p.x-uW.x-x0*(1.-.35*dn)-.045*sin(dn*6.+f*2.)-.02*sin(dn*17.+f)+.1*dn;float w=(.024+.02*h1(f))*(1.-.35*dn/max(ln,.1));
        if(dn>-.05+abs(x0)*.6&&dn<ln&&abs(x)<w&&p.z>uW.z-.9){float hl=x/w;c=abs(hl)>.72?H(0x560610):hl>.1&&hl<.5&&vn(vec2(dn*9.-uT*5.,f))>.45?H(0xe0485a):l>.35?H(0xb01626):H(0x7d0e1a);}}}
  }else if(id==7&&!eye){float v=l+.12*(vn(vec2(hn*60.,p.y*9.))-.5);c=ramp(v,H(0x2c1a24),H(0x59352f),H(0x8f5f3f),H(0xc49460),H(0xf0d09a));if(sin(hn*85.)<-.72)c*=.62;}
  else if(eye){vec3 hh=(uHI*vec4(m,1.)).xyz;c=hh.y>.055?H(0x0c1c26):glow(abs(abs(hh.x)-.142)<.016?.5:.95);}
  else if(id==8)c=ramp(l,H(0x4a3a40),H(0x8a7464),H(0xc8b08a),H(0xefe0b8),H(0xfffbe8));
  else if(id==9)c=ramp(l,H(0x0c141e),H(0x1c2c38),H(0x34505a),H(0x608880),H(0xa8ccb0));
  else c=H(0x3a0a1c);
  if(rim>.34&&pk<.02&&sh>.3)c=mix(c,H(0xffc890),.42);
  if(p.y<.14)c*=mix(.62,1.,smoothstep(0.,.14,p.y));
  float k=id==1||id==2||id==3?1.:h.y;return vec4(c,k*10.+t*.1);}
void main(){vec2 cell=vec2(vUv.x*270.,(1.-vUv.y)*480.);gl_FragColor=shade(cell);}`;
// second pass: dark one-pixel outline wherever the depth jumps
export const INK=/*glsl*/`varying vec2 vUv;uniform sampler2D tG;uniform float uZ;
void main(){vec2 g=floor(vUv*vec2(270.,480.)),px=1./vec2(270.,480.),u=(g+.5)*px;vec4 a=texture2D(tG,u);vec3 c=a.rgb;float o=0.;
  for(int i=0;i<4;i++){vec2 d=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);float b=texture2D(tG,u+d*px).a;
    bool A=a.a>5.&&a.a<99.,Q=b>5.&&b<99.;if(A&&!Q)o=max(o,2.);else if(A&&Q){float da=fract(a.a*.1)*100.,db=fract(b*.1)*100.;if(floor(a.a*.1)!=floor(b*.1)&&db>da)o=max(o,1.);else if(db-da>.16/max(1.,uZ*.4))o=max(o,1.);}
    else if(a.a>105.&&b<105.&&b<5.)o=max(o,1.);}
  if(o>1.5)c*=.28;else if(o>.5)c*=.48;gl_FragColor=vec4(c,1.);}`;
