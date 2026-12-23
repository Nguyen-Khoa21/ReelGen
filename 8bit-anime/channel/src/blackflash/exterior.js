// Exterior: real 3D body and fist, quantised to 5 palette tones. 1 world unit = 2 cells (PX) at zoom 1, drawn into a 270x480 target.
import * as THREE from 'three';
import {seg,smooth,easeOut,easeIn,lerp,rnd,clamp,keys} from './util.js';
import {hall,tears,lantern} from './props.js';
import {HW,HH,headArt} from './head.js';
export const W={x:6,y:30};                                             // wound: front of the chest, a few units inside the silhouette
export const PX=2,Z0=.88;                                                     // cells per world unit
const FS1=.82,CY=22,LX=60,FRONT=12.6,FLOOR=-101,SEAT=-59,G=300;                            // chest silhouette at the wound's height, floor, underside of the thigh, gravity (units/s2)
const v3=h=>new THREE.Color(h),pal=a=>a.map(v3);
const TONES={skin:pal(['#a5574a','#d08468','#e6a183','#f5c09f','#fdd9bd']),cloth:pal(['#08080a','#19191c','#303032','#474747','#62625f']),sash:pal(['#050507','#0e0e12','#1a1a20','#2a2a32','#4c4c58']),slacks:pal(['#5a5a88','#8a8fb8','#c3c7e0','#f1f2fa','#ffffff']),boot:pal(['#08070d','#14121b','#23202c','#3b3746','#77728a']),
  fist:pal(['#9a4a38','#cd7856','#e19570','#f2b48c','#fbcda6']),navy:pal(['#0b1026','#141c3d','#1f2b58','#2e3e78','#4f64a6']),nail:pal(['#d9a08c','#f0c4b0','#fbdccb','#ffeee2','#ffffff'])};
const KIND={skin:1,cloth:2,slacks:4,boot:6,fist:1,navy:2,sash:2,nail:8};
const NOISE=/*glsl*/`
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 H(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}`;
// jacket hem, and the ragged hole the flash rips in the chest: rest space, shared by the cloth and its outline
const CUT=/*glsl*/`uniform float uCoat,uSnap,uTime,uDur,uHole,uMend;uniform vec2 uW;
float hemY(float x){return -10.5+.4*sin(x*.3+1.);}
float holeM(vec2 q){vec2 d=(q-uW-vec2(-6.,3.))*vec2(1.,.74);float a=atan(d.y,d.x);return uHole*(17.5+3.4*abs(fract(a*2.2+.3)*2.-1.)+2.4*abs(fract(a*5.1)*2.-1.)+1.6*(vn(q*.6)-.5))-length(d)-3.;}      // > 0 inside the hole
float colY(float x){return 63.6-.12*(x+38.);}
bool cut(vec2 q){return uCoat>.5&&(q.y<hemY(q.x)||q.y>colY(q.x)||(holeM(q)>0.&&h2(floor(q*2.)+.5)>=uMend));}`;
const VS=/*glsl*/`varying vec3 vN,vR;uniform float uHull,uDent,uLean,uBreath,uFlap,uTime,uDur,uBody,uCoat;
void main(){vec3 p=position;vR=p;vN=normalize(mat3(modelMatrix)*normal);
  if(uBody>.5){float dy=p.y-30.;p.x-=uDent*exp(-dy*dy/150.)*smoothstep(-22.,12.,p.x);p.x+=uDent*.28*exp(-(abs(dy)-21.)*(abs(dy)-21.)/70.)*smoothstep(-10.,10.,p.x);  // pushed in, flesh bulges round it
    float up=max(0.,(p.y+32.)/90.);p.x-=uLean*up*up*1.1;p.y-=uLean*.12*up;
    p.x+=uBreath*1.7*exp(-dy*dy/1100.)*smoothstep(-45.,10.,p.x);p.y+=uBreath*1.1*smoothstep(-20.,50.,p.y);
    if(uCoat>.5){float w=6.2832*uTime/uDur,f=smoothstep(30.,-50.,p.y);f*=smoothstep(2.,-34.,p.x);p.x-=f*uFlap*(2.+1.2*sin(p.y*.4+uTime*31.));}}
  vec4 w=modelMatrix*vec4(p,1.);w.xyz+=vN*uHull;gl_Position=projectionMatrix*viewMatrix*w;}`;
const HULL=NOISE+CUT+`varying vec3 vR;void main(){if(cut(vR.xy+vec2(-.6,.6)))discard;gl_FragColor=vec4(.05,.035,.06,1.);}`;
const FS=NOISE+CUT+/*glsl*/`varying vec3 vN,vR;uniform vec3 uTone[5];uniform vec3 uLight;uniform float uKind,uVert,uFist,uBody,uSplit,uBlood,uDrip,uSplat,uHalo,uAfter,uDry,uDent,uGlow,uKnuck;
float gS;                                                              // -1..1 across the stream we are in
// depth inside the blood, in world units (>0 = wet). One pool at the wound + seven streams that run down skin, sash and trousers alike.
float blood(vec2 d){float uT=uAfter>.5?3.:uTime,bl=uBlood*(6.6+7.*(vn(d*.33+7.)-.5)),m=bl-length(d*vec2(.95,.9));gS=d.x/max(bl,.1);
  for(int k=0;k<7;k++){float f=float(k),w=k==2?3.3:k==4?2.5:k==1?1.8:k==5?1.5:1.1,LM=k==2?88.:k==4?85.:k==1?80.:k==5?74.:k==0?52.:k==3?64.:40.;
    float L=LM*clamp(uDrip*(1.4-.12*h2(vec2(f,3.)))-(k==2?0.:.1+.28*h2(vec2(f,8.))),0.,1.),e=d.y+L;if(d.y>1.||e<0.)continue;
    float x=d.x+4.5*smoothstep(4.,26.,-d.y)-(f-2.6)*2.9*min(1.,.35-d.y*.05)-1.2*sin(d.y*.15+f*2.)-.6*sin(d.y*.43+f);
    float hw=w*(.72+.6*vn(vec2(f*7.,d.y*.13+uT*1.9)));              // bulges travel down the stream
    hw=min(hw,.4+sqrt(e)*1.5);hw=max(hw,sqrt(max(0.,w*w*1.5-(e-w*1.2)*(e-w*1.2))));   // fat round tip
    if(hw-abs(x)>m){m=hw-abs(x);gS=x/hw;}}
  if(uKind==4.){vec2 s=(d-vec2(-3.,-55.))/vec2(19.,4.2);float p=(clamp(uDrip*1.6-.75,0.,1.)-length(s)-.25*(vn(d*.3)-.5))*4.;if(p>m){m=p;gS=s.x;}}       // lies in the lap
  return m;}
vec3 wet(float m,vec2 d,float l){float f=vn(vec2(d.x*.8,d.y*.17+uTime*2.8));                                     // streaks slide down
  if(m<.55)return H(0x560610);if(gS>-.62&&gS<-.2&&f>.42)return f>.7?H(0xffb3b0):H(0xe0485a);
  if(gS>.42||l<.3)return H(0x7d0e1a);return f>.62?H(0xc01c2e):H(0xa3121f);}
float ln(float v,float w){return step(abs(v),w);}
void main(){vec2 q=vR.xy;if(cut(q))discard;vec3 N=normalize(vN);float l=dot(N,normalize(uLight))*.5+.5;vec2 px=floor(q*2.);
  bool tee=uKind==2.&&uCoat>.5&&q.y<62.;bool chest=uKind==1.&&uBody>.5&&uFist<.5&&q.y>-34.&&q.y<66.&&vR.z<30.&&uVert<.5;
  float pecY=20.5+.012*(q.x+4.)*(q.x+4.)+1.2*sin(q.x*.2);
  bool shirt=uKind==2.&&uFist<.5;if(shirt)l-=.03;
  if(chest||tee){                                                      // painted muscle forms, still inside the five tones
    float under=pecY-q.y;l-=.2*step(0.,under)*step(under,3.2+.8*sin(q.x*.7))*smoothstep(-24.,-12.,q.x);if(q.y>pecY)l+=.07*smoothstep(26.,0.,abs(q.y-36.));
    if(q.y<pecY-3.){float ab=q.x-(-1.+.02*q.y);float row=fract((q.y+30.)/14.5);l+=(ab>0.?.09:-.02)*(smoothstep(0.,.25,row)*smoothstep(1.,.75,row)-.45);l-=.09*exp(-(ab+1.)*(ab+1.)/6.);}
    float dd=length((q-uW)*vec2(1.,.8));l-=uDent*.045*smoothstep(15.,3.,dd);l+=uDent*.02*smoothstep(5.,0.,abs(dd-17.));}
  l+=((vn(q*vec2(.05,.13))-.5)*.16+(vn(q*.55)-.5)*.11)*(shirt?.35:1.);                  // large painted shapes + ragged, mottled borders
  int i=l<.2?0:l<.4?1:l<.62?2:l<.91?3:4;float s=0.;vec3 tint=vec3(1.);vec2 d=q-uW;bool chk=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.;
  if(uKind==1.){
    if(N.z<.42&&l<.22)i=1;                                             // bounce light just inside the shadow edge
    float r=h2(px);if(r>.988)s-=1.;else if(r<.007)s+=1.;                // pores
    if(chest){vec2 hc=vec2(6.,8.),hi=floor(q/hc),hp=fract(q/hc)*hc-vec2(1.+3.*h2(hi),2.+3.*h2(hi+9.));   // fine hairs, one stroke per box
      if(h2(hi+4.)>.55&&hp.y>0.&&hp.y<2.6&&abs(hp.x-hp.y*.45)<.27)s-=1.;
      if(q.x>-26.)s-=ln(q.y-pecY,.45);                                                                                  // under the pec
      if(q.y<pecY-4.&&q.y>-8.&&q.x<-2.){float rb=(q.y+.55*q.x+.012*q.x*q.x*-1.)/6.4,g=abs(fract(rb)-.5);if(g<.075&&vn(q*vec2(.25,.7))>.33)s-=1.;else if(g>.4&&vn(q*.5)>.45)s+=1.;}   // ribs
      float ab=q.x-(-1.+.02*q.y);if(q.y<pecY-3.&&q.y>-28.){if(abs(ab)<.42&&vn(q*vec2(.5,.2))>.25)s-=1.;if(ab>0.&&abs(fract((q.y+30.)/14.5)-.02)*14.5<.45)s-=1.;if(abs(ab-7.2+.8*sin(q.y*.4))<.35&&vn(q*.4)>.5)s-=1.;}
      float nv=length((q-vec2(3.3,-13.))*vec2(1.1,.7));if(nv<1.3)s-=2.;else if(nv<2.2&&q.y<-13.)s+=1.;                    // navel
      if(abs(q.y-54.-.32*q.x-1.2*sin(q.x*.2))<.5&&q.x>-24.&&q.x<4.)s-=1.;if(abs(q.y-56.2-.32*q.x-1.2*sin(q.x*.2))<.6&&q.x>-22.)s+=1.;                                             // collar bone
      if(abs(q.y+16.+.7*(q.x+12.))<.45&&q.x<-6.&&vn(q*.5)>.3)s-=1.;                                                       // groin line
      float ve=q.x+9.+2.*sin(q.y*.16)+.7*sin(q.y*.4);if(abs(ve)<.5&&q.y>24.&&q.y<52.&&vn(q*vec2(.3,.12)+3.)>.45)tint=vec3(.86,.93,1.04);
      if(length(q-vec2(-10.,6.))<.8||length(q-vec2(-4.,44.))<.75)tint=vec3(.55,.42,.4);}
    else if(q.y>62.&&uFist<.5&&uBody>.5){float a=q.x+20.-(q.y-62.)*.35;if(abs(a)<.5&&q.y<92.)s-=1.;if(abs(a-6.)<.45&&q.y<84.&&vn(q*.5)>.35)s-=1.;}                                       // neck
  }else if(shirt){if(tee){float ab=q.x-(-1.+.02*q.y);                                      // skin-tight cotton: flat tones, hard black muscle lines
      if(q.x>-27.&&q.x<12.){float u=pecY-q.y;if(u>-.8&&u<1.5)s-=3.;else if(u>=1.5&&u<4.2)s-=1.;}
      if(q.y>pecY&&q.y<51.){float bx=q.x+1.-.05*(q.y-20.);if(abs(bx)<.8)s-=2.;else if(bx>0.&&bx<2.2)s-=1.;}
      if(q.y<pecY-4.&&q.y>-9.){float rw=fract((q.y+30.)/9.4-.1);bool gap=rw<.17;if(abs(ab)<.8||(abs(ab+11.)<.8))s-=2.;else if(ab>-11.&&gap)s-=2.;else if(ab>-11.&&rw>.62&&rw<.9)s+=1.;else if(ab<-11.&&abs(fract((q.y+.6*q.x)/8.)-.5)<.09)s-=1.;}
      if(q.x<-20.&&q.y>28.&&abs(q.x+27.-.02*(q.y-40.)*(q.y-40.))<.7)s-=1.;}
    if(uCoat>.5){if(q.y>colY(q.x)-1.8)s-=3.;}else if(abs(fract((q.x*.8+q.y*.35)/7.)-.5)<.06)s-=1.;                               // crew neck; two creases on the sleeve
  }else if(uKind==2.){float f=vn(vec2(q.x*.2-q.y*.05,q.y*.035+q.x*.04)*1.3);if(f>.64&&f<.7)s+=1.;else if(f>.3&&f<.38)s-=1.;                     // folds hang from the shoulder
    if(mod(px.x+px.y*2.,4.)<1.)s-=vn(q*.2)>.5?1.:0.;  }else if(uKind==3.){if(uVert<.5){if(abs(fract((q.y+.1*q.x)/3.4)-.5)<.12)s-=1.;}else if(mod(px.x,4.)<1.)s-=1.;if(h2(px)>.93)s-=1.;}
  else if(uKind==4.){vec2 k=q-vec2(37.,-37.);float a=atan(k.y,k.x),r=length(k);float f=vn(vec2(a*3.2,r*.06+2.))*.7+vn(vec2(q.x*.05+q.y*.09,q.y*.03-q.x*.12)*1.6)*.3;                     // folds fan out of the bent knee
    if(q.y<-52.&&q.x>14.)f=vn(vec2(q.x*.24+.06*q.y,q.y*.045));if(q.x<-30.)f=vn(vec2((q.x*.72-q.y*.62)*.17+.6*sin((q.x+q.y)*.03),(q.x*.62+q.y*.78)*.017+5.));
    if(f>.7&&f<.74)s+=1.;else if(f>.33&&f<.4)s-=1.;else if(f>.3&&f<=.33)s-=2.;if(mod(px.x+px.y,3.)<1.&&vn(q*.16)>.62)s-=1.;if(abs(q.y+39.+.04*q.x)<.35&&q.x>-14.&&q.x<34.&&mod(px.x,4.)<2.5)s-=1.;}
  else if(uKind==5.){float v=uVert>.5?q.y+.35*q.x:q.x+.42*q.y,b=v/4.6,g=fract(b+.12*sin((uVert>.5?q.x:q.y)*.3));if(g<.13)s-=2.;else if(g<.24)s+=1.;else if(g>.86)s-=1.;
    float x2=uVert>.5?q.x:q.y;if(abs(fract((v*.5-x2*1.3)/9.)-.5)<.03)s-=1.;if(h2(px)>.95)s-=1.;}
  else if(uKind==6.){float f=vn(vec2(q.x*.05,q.y*.2)*1.5);if(f>.6&&f<.68)s+=1.;else if(f>.3&&f<.4)s-=1.;if(mod(px.x-px.y*2.,4.)<1.&&vn(q*.2)>.5)s-=1.;}
  else if(uKind==7.){float f=vn(vec2(q.x*.5+q.y*.25,q.y*.06));if(f>.6)s+=1.;else if(f<.32)s-=1.;}
  i=clamp(i+int(s),0,4);vec3 c=uTone[i]*tint;
  if(uCoat>.5){float h=q.y-hemY(q.x),m=-holeM(q);if(h<.6)c=H(0x08080a);
    if(uHole>.02&&uMend<.99){if(m<.6)c=vn(q*1.3)>.5?H(0xb0b0ac):H(0x74746f);else if(m<1.5)c=H(0x08080a);else if(m<4.5&&vn(vec2(atan(q.y-uW.y,q.x-uW.x)*9.,1.))>.6)c=H(0x08080a);}}     // frayed threads, scorched rim
  if(uGlow>.01&&(N.x>1.-uGlow*.42||(chk&&N.x>.9-uGlow*.42)))c=mix(c,H(0x9fd0ff),.5);                                                // blue light on everything that faces the fist
  if(uKind==1.&&uFist<.5&&uBody>.5){
    if(l>1.03&&N.z>.45)c=H(0xfff5e6);
    if(uAfter<.5){float r=length(d*vec2(.9,.8))+2.*(vn(q*.3)-.5);if(r<uHalo*13.&&(r<uHalo*9.||chk))c=mix(c,H(0xb02a44),.45);}
    else if(uHalo>.02){float n=vn(q*.7)-.5,sx=abs(d.x+.25*d.y+1.4*n),L=11.*uHalo-abs(d.y),f=min(abs(d.y-.9*d.x-2.),abs(d.y+1.1*d.x+3.))+.8*n;   // a closed star: pale seam, pink forks
      if(L>0.&&sx<1.+.28*L)c=mix(c,H(0xc8384a),(sx<.4+.16*L||chk)?.5:.25);if(f<.75&&length(d)<9.*uHalo)c=mix(c,H(0xc8384a),.5);
      if(sx<.75&&abs(d.y)<7.5*uHalo)c=H(0xfbdcd0);}}
  if(uKnuck>.01&&q.x<19.&&vn(q*.62+3.)*.6+vn(q*.21+9.)*.4>.68-.3*smoothstep(17.,-1.,q.x))c=vn(q*.5)>.55?H(0xc01c2e):H(0x8f1220);        // the fist carries blood away
  if(uBlood>.01&&uFist<.5&&!(uAfter>.5&&uKind==1.)&&h2(px+.5)>=uDry){float m=blood(d);if(m>0.)c=wet(m,d,l);
    else if(uSplat>.01){vec2 g=floor(d/2.6);float r=h2(g+31.);vec2 o=(fract(d/2.6)-.5)*2.6;if(r>.88&&length(g*2.6)<uSplat*(18.+34.*h2(g+5.))&&length(o)<.4+.9*h2(g+2.))c=o.x<-.2&&o.y>.2?H(0xe0485a):H(0x8f1220);}}
  // split skin: a ragged star, not a clean slit
  if(uKind==1.&&uSplit>.01&&uFist<.5){vec2 e=d+vec2(.9*(vn(d*.6)-.5)*2.,0.);float w=2.6*sqrt(max(0.,1.-e.y*e.y/72.)),m=w-abs(e.x+.22*e.y);
    m=max(m,(1.-abs(e.x-e.y*1.1)/1.3)*step(length(e),5.5)*1.2*(1.-length(e)/5.6)+.0);m=max(m,(1.-abs(e.y+e.x*.35+1.)/1.2)*step(length(e),6.)*1.2*(1.-length(e)/6.));m-=2.6*(1.-uSplit);
    if(m>.75)c=vn(q*.8+3.)>.62?H(0x5e0a14):H(0x230206);else if(m>.05)c=d.x<0.?H(0xf0808a):H(0xc8384a);}
  gl_FragColor=vec4(c,1.);}`;
const S={uLight:{value:new THREE.Vector3(.55,.75,.6)},uW:{value:new THREE.Vector2(W.x,W.y)},uDur:{value:25}};
for(const k of ['uTime','uSplit','uBlood','uDrip','uSplat','uPool','uHalo','uAfter','uDry','uDent','uLean','uBreath','uFlap','uSnap','uGlow','uKnuck','uTear','uHole','uMend'])S[k]={value:0};
const hullU={value:1};
const flags=o=>({uBody:{value:o.fist?0:1},uFist:{value:o.fist?1:0},uCoat:{value:o.coat?1:0},uVert:{value:o.vert?1:0}});
const mat=(kind,o={})=>{const f=flags(o),knuck=o.fist?S.uKnuck:{value:0};return [new THREE.ShaderMaterial({uniforms:{...S,...f,uKnuck:knuck,uGlow:o.fist?{value:0}:S.uGlow,uHull:{value:0},uTone:{value:TONES[kind]},uKind:{value:KIND[kind]}},vertexShader:VS,fragmentShader:FS}),
  new THREE.ShaderMaterial({uniforms:{...S,...f,uHull:hullU},vertexShader:VS,fragmentShader:HULL,side:THREE.BackSide})];};
function solid(geo,[m,h],grp){const g=new THREE.Group();g.add(new THREE.Mesh(geo,m),new THREE.Mesh(geo,h));grp.add(g);return g;}
// a limb: rings along a smoothed path [x,y,z,r,rz]; the ring plane follows the path (or stays level), both ends are capped round
function tube(pts,{level=0,n=40,pow=1,sub=6}={}){
  const P=[];for(let i=0;i<pts.length-1;i++)for(let j=0;j<sub;j++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(pts.length-1,i+2)],k=j/sub;P.push(b.map((_,q)=>.5*(2*b[q]+(c[q]-a[q])*k+(2*a[q]-5*b[q]+4*c[q]-d[q])*k*k+(3*b[q]-a[q]-3*c[q]+d[q])*k*k*k)));}
  P.push([...pts[pts.length-1]]);
  const v=[],id=[],rows=[];
  const T=P.map((_,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],L=Math.hypot(x,y)||1;return level?[0,Math.sign(y)||1]:[x/L,y/L];});
  const cap=(i,s)=>{for(let j=0;j<5;j++){const a=(s<0?j:4-j)/5*Math.PI/2+(s<0?0:Math.PI/10*1),q=s<0?Math.sin(a):Math.sin(a-Math.PI/10+.0001),o=s<0?-Math.cos(a):Math.cos(a-Math.PI/10);rows.push([P[i],T[i],q,o]);}};
  cap(0,-1);for(let i=0;i<P.length;i++)rows.push([P[i],T[i],1,0]);cap(P.length-1,1);
  const f=x=>Math.sign(x)*Math.abs(x)**pow;
  for(const [p,t,q,o] of rows)for(let k=0;k<n;k++){const a=k/n*Math.PI*2,c=f(Math.cos(a))*p[3]*q,s=f(Math.sin(a))*p[4]*q,e=o*Math.min(p[3],p[4])*.55;v.push(p[0]+t[1]*c+t[0]*e,p[1]-t[0]*c+t[1]*e,p[2]+s);}
  for(let r=0;r<rows.length-1;r++)for(let k=0;k<n;k++){const a=r*n+k,b=r*n+(k+1)%n,c=a+n,d=b+n;id.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(id);g.computeVertexNormals();
  // outward check: flip if the first real ring points inwards
  const nr=g.attributes.normal,ri=(5+Math.floor(P.length/2))*n;if(nr.getX(ri)*T[Math.floor(P.length/2)][1]-nr.getY(ri)*T[Math.floor(P.length/2)][0]<0){for(let i=0;i<id.length;i+=3)[id[i],id[i+1]]=[id[i+1],id[i]];g.setIndex(id);g.computeVertexNormals();}
  return g;}
const ball=(x,y,z,rx,ry,rz,a=0)=>{const g=new THREE.SphereGeometry(1,36,24);g.scale(rx,ry,rz);g.rotateZ(a);g.translate(x,y,z);return g;};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t;};
const plane=(t,w,h)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.5}));
const flat=(w,h,uniforms,fs)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.ShaderMaterial({uniforms,transparent:true,vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+fs}));
// puddle on the floor: flat ellipse with a ragged edge, a lit rim and rings under the pour
const POOL=/*glsl*/`varying vec2 vP;uniform float uPool,uTime,uDry,uAfter;void main(){vec2 e=vP/vec2(41.,9.);float r=length(e)+.3*(vn(vP*vec2(.12,.4))-.5),R=uPool;if(R<.02||r>R||h2(floor(vP*2.)+.5)<uDry)discard;
  vec3 c=r>R-.07?H(0x560610):H(0x8f1220);float g=fract(length(vP*vec2(1.,3.6))*.075-uTime*2.6);if(r<R-.07){if(uAfter<.5&&g<.16&&length(e)<R*.75)c=H(0xc8283a);if(vP.y>0.&&r>R-.2&&vn(vP*vec2(.2,.6))>.5)c=H(0xe0485a);if(vn(vP*vec2(.1,.7)+20.)>.78)c=H(0xffb3b0);}gl_FragColor=vec4(c,1.);}`;
// cursed energy round the fist: tongues of flame streaming backwards; flips to black with a red rim once it has caught up
const AURA=/*glsl*/`varying vec2 vP;uniform float uTime,uLag,uDark,uPow;void main(){vec2 p=floor(vP*2.)/2.;float x=p.x+75.-uLag,y=p.y-.05*max(x,0.);
  float n=vn(vec2(x*.045-uTime*9.,y*.12+4.))*.65+vn(vec2(x*.12-uTime*17.,y*.3))*.35;
  float w=x<16.?21.*sqrt(max(0.,1.-pow((16.-x)/19.,2.))):21.+3.*sin((x-16.)*.06)+(x-16.)*.03;if(x<-3.)discard;
  float tong=vn(vec2(x*.03-uTime*7.,floor(y/7.)*3.1));float m=(w+13.*(tong-.25)*smoothstep(0.,30.,x))*uPow-abs(y)-9.*n+3.;if(m<0.)discard;
  vec3 c=m<2.1?H(0x1b3f9c):m<6.?H(0x3a7bff):m<10.5?H(0x9fd0ff):H(0xe8f6ff);if(m>=2.1&&m<6.&&vn(vec2(x*.1-uTime*20.,y*.6))>.72)c=H(0x9fd0ff);
  if(uDark>.5)c=m<2.?H(0xd60010):m<9.?H(0x0a0808):m<10.5?H(0xd60010):H(0x1c060a);gl_FragColor=vec4(c,1.);}`;
const BURST=/*glsl*/`varying vec2 vP;void main(){float a=atan(vP.y,vP.x),r=length(vP),k=floor(a*6.5),f=abs(fract(a*6.5)-.5)*2.;float R=34.+58.*h2(vec2(k,3.))*(1.-f)+16.*(1.-f);if(r>R)discard;gl_FragColor=r>R-3.?vec4(.84,.0,.06,1.):vec4(1.,1.,1.,1.);}`;
export function makeExterior(TL){
  const B=TL.beats,D=TL.duration,BEAT=60/TL.bpm;S.uDur.value=D;
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-67.5,67.5,120,-120,-400,400);
  const bg=plane(cv(400,600,hall),200/Z0,300/Z0);bg.position.set(0,CY+6/Z0,-200);scene.add(bg);
  const torn=new THREE.Mesh(new THREE.PlaneGeometry(200/Z0,300/Z0),new THREE.ShaderMaterial({uniforms:{uMap:{value:cv(400,600,tears)},uTear:S.uTear},transparent:true,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:NOISE+'varying vec2 vU;uniform sampler2D uMap;uniform float uTear;void main(){vec4 c=texture(uMap,vU);if(c.a<.5||h2(floor(vU*vec2(400.,600.)))>=uTear)discard;gl_FragColor=vec4(c.rgb,1.);}'}));torn.position.set(0,CY+6/Z0,-199);scene.add(torn);
  const lamp=new THREE.Group(),lm=plane(cv(64,128,lantern),32/Z0,64/Z0);lm.position.y=-32/Z0;lamp.add(lm);lamp.position.set(LX,CY+123/Z0,-190);scene.add(lamp);
  const burst=flat(260,260,{},BURST);burst.position.set(W.x+4,W.y,-150);scene.add(burst);
  const body=new THREE.Group();scene.add(body);
  const skin=mat('skin'),cloth=mat('cloth',{coat:1}),sleeve=mat('cloth'),gi=mat('slacks'),boot=mat('boot'),hand=mat('skin',{vert:1});
  // torso rows: y, back x, front x, half depth
  const row=(y,b,f,z)=>[(b+f)/2,y,0,(f-b)/2,z],TR=[[-40,-41,0,20],[-28,-39,-1,20],[-14,-38,-.6,20],[0,-39,1.2,20.5],[8,-41,3.4,22],[15,-44,6.6,24],[21,-46,9,25.6],[26,-47.4,10.6,26.8],[33,-49,11.8,27.2],[42,-49,11.8,27.2],[48,-49,8.6,26.5],[54,-46,.6,22]];
  solid(tube(TR.map(r=>row(...r)),{level:1,pow:.86,n:56}),skin,body);
  const JR=[[-20,-41,1.6,22.6],[-10,-40.6,1.8,22.8],[2,-41.6,3.4,23.4],[10,-44,6,25],[16,-47,8.4,27],[22,-49.4,11.4,28.6],[32,-51.4,13.6,29.6],[43,-51.4,13.4,30],[51,-49.6,8.6,28],[56,-46,1.6,24],[60,-41.5,-4.6,19.5],[64,-39.5,-8,16.6]];
  solid(tube(JR.map(r=>row(...r)),{level:1,pow:.86,n:72}),cloth,body);solid(tube([[50,-41,-9,14],[58,-38,-10.4,13.4],[64,-35.6,-11.6,12.4],[69,-34.4,-12.6,11.6]].map(r=>row(...r)),{level:1,pow:.9,n:48}),skin,body);                 // neck
  solid(tube([[-11.5,-42,3.2,24],[-20,-44.4,4.6,25],[-30,-48.6,8,26.6],[-42,-51.4,10.2,28],[-56,-52,9,28]].map(r=>row(...r)),{level:1,pow:.86,n:72}),gi,body);                    // baggy trousers, gathered at the waist
  const sash=mat('sash');solid(tube([[-16.6,-44,3.8,25.4],[-19,-44.6,4.6,26],[-21.6,-45.4,5.4,26.2]].map(r=>row(...r)),{level:1,pow:.86,n:72}),sash,body);        // black sash, knot and two loose ends
  solid(tube([[-20,-17,31,3,2],[-24,-28,33,4.4,2],[-27,-39,35,4,2],[-27,-45,35,2.4,1.6]],{n:20}),sash,body);solid(tube([[-18,-17,32,3,2],[-17,-27,34,4.2,2],[-16,-37,36,3.8,2],[-16.4,-43,36,2.2,1.6]],{n:20}),sash,body);solid(ball(-19,-19,31,5.2,4.2,4,.2),sash,body);
  const HU={uMap:{value:cv(HW,HH,c=>c.drawImage(headArt(),0,0))},uGlow:S.uGlow,uWhip:{value:0}},head=new THREE.Mesh(new THREE.PlaneGeometry(HW/2/Z0,HH/2/Z0),new THREE.ShaderMaterial({uniforms:HU,transparent:true,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 vU;uniform sampler2D uMap;uniform float uGlow,uWhip;void main(){vec2 R=vec2('+HW+'.,'+HH+'.),p=floor(vU*R);float k=max(0.,p.y-68.)/75.;p.x+=floor(uWhip*k*k*26.+.5);vec4 c=texture(uMap,(p+.5)/R);if(c.a<.5||p.x<0.||p.x>=R.x)discard;'
      +'float w=floor(uGlow*3.9);if(w>.5&&texture(uMap,(p+.5+vec2(w,0.))/R).a<.5&&c.r+c.g>.35)c.rgb=mix(c.rgb,vec3(.62,.82,1.),.6);gl_FragColor=vec4(c.rgb,1.);}'}));body.add(head);
  const HX=-23.5+(HW/2-57)/2/Z0,HY=73+(134-HH/2)/2/Z0;                                                                       // chin sits just above the collar
  // legs: front thigh, shin, back leg
  solid(tube([[-24,-50,0,23,24],[-4,-43,-2,22.5,23],[18,-39,-3,20.5,21],[36,-39,-3,16.5,17]]),gi,body);
  solid(tube([[36,-37,-3,15.5,16.5],[39,-52,-3,14.5,15],[38,-68,-3,15,15],[37,-82,-3,16.5,16],[37,-88,-3,16.8,16]]),gi,body);
  solid(tube([[-26,-46,4,23,24],[-42,-64,8,21.5,23],[-60,-84,10,21,22],[-84,-108,12,20,20],[-110,-134,12,20,20]]),gi,body);
  solid(tube([[37,-82,-3,10.6,10.6],[37.4,-92,-3,9.4,10],[38,-97,-3,9,10]]),boot,body);solid(tube([[31,-96.4,-3,6.4,8],[41,-94.6,-3,8.2,9],[51,-96.6,-3,6.6,9],[59,-98.4,-3,4.6,8.4],[63,-98.8,-3,3.6,7]]),boot,body);solid(tube([[27,-100.4,-3,1.8,8],[45,-100.6,-3,1.8,9.4],[65,-100.4,-3,1.8,7.6]]),boot,body);
  // near arm, pulled back to the hip
  solid(tube([[-33,49,20,11,11],[-41,38,25,12.2,12],[-49,25,29,11.4,11.6],[-53,14,32,9.6,10],[-47,6,35,10.4,10.4],[-37,.6,37,9,9.4],[-28,-3.6,38,7,7.6]],{sub:8}),hand,body);
  solid(tube([[-28,54,16,12.6,13],[-35,47.5,21,13.6,13.4],[-42,37.6,25,13.4,13.2],[-44.6,33,26.4,13.6,13.4]],{sub:8}),sleeve,body);
  solid(tube([[-31,-2,38,7.4,8],[-22,-6.5,38,7.6,8]]),hand,body);solid(ball(-14,-9.5,38,9.4,9,9,-.3),hand,body);for(let i=0;i<4;i++)solid(tube([[-14+i*1.1,-2.5-i*4.1,46,2.6,2.6],[-7.5+i*.4,-5.2-i*3.9,45,2.7,2.7]],{sub:3,n:20}),hand,body);solid(tube([[-19,-4,47,2.7,2.7],[-13,-1,49,2.7,2.7],[-8,-3,49,2.5,2.5]],{sub:3,n:20}),hand,body);
  // floor: contact shadows and the puddle
  const shade=(x,y,w,h)=>{const m=plane(cv(w*2,h*2,c=>{for(let y=0;y<h*2;y++){const q=w*2*Math.sqrt(1-((y+.5-h)/h)**2);c.fillStyle='#241620';c.fillRect(Math.round(w-q/2),y,Math.round(q),1);}}),w,h);m.position.set(x,y,-150);scene.add(m);};
  shade(44,-103,62,9);shade(-46,-108,70,15);
  const pool=flat(120,34,S,POOL);pool.position.set(-2,FLOOR-2,-100);scene.add(pool);
  // the fist, built with its knuckles at x=0, arm running off to the right
  const fist=new THREE.Group();scene.add(fist);const fw=mat('fist',{fist:1}),fs=mat('fist',{fist:1,vert:1}),fp=mat('navy',{fist:1}),fc=fp;
  solid(tube([[8,1,-2,12.4,11],[18,1.4,-2,13,12],[28,1.6,-2,10.6,11],[36,2,-2,9.4,10],[52,3,-2,10.6,11],[64,3.6,-2,11.6,12]],{pow:.8}),fw,fist);                      // bare hand and wrist
  for(let i=2;i>=1;i--)solid(tube([[6-i*1.7,9.4+i*.5,2-i*6,5,4],[4.6-i*1.7,0,2-i*6,5,4],[6-i*1.7,-8.6-i*1.6,2-i*6,4.8,4]]),fs,fist);
  solid(tube([[13,9.6,10,4.6,4.2],[7.4,8.4,11,5.2,4.8],[5.2,2.4,12,4.9,4.8],[5.4,-3.6,12,4.7,4.6],[8.4,-8.4,12,4.5,4.4],[14,-9.8,12,4.2,4.2],[19,-8.2,11,3.8,3.8]],{n:28}),fs,fist);                    // index finger: wrapped to the joint, then curled back
  solid(tube([[31,-2.6,8,5.4,5],[23,-4.4,15,4.9,4.4],[16.6,-3.6,19,4.3,4],[11,-.6,20,3.7,3.4]],{n:28}),fs,fist);solid(ball(10.8,.3,23.4,2.1,1.5,1,-.4),mat('nail',{fist:1}),fist);                                        // thumb across, nail
  solid(tube([[41,2.4,-2,13.4,13.8],[44,2.6,-2,13.8,14.2],[47,2.8,-2,13.6,14]],{sub:3}),fc,fist);solid(tube([[47,2.8,-2,13,13.4],[62,3.8,-2,14.2,14.6],[90,6,-2,16.4,17],[125,8.6,-2,18.6,19],[175,12,-2,21,21]]),fp,fist);        // dark school uniform sleeve, plain cuff
  const AU={uTime:S.uTime,uLag:{value:0},uDark:{value:0},uPow:{value:1}},aura=flat(230,110,AU,AURA);aura.position.set(75,0,-32);fist.add(aura);                                  // aura local x=-75 is the knuckle line
  const beat=e=>Math.exp(-(((e-B.pull)/BEAT)%1)*2.6);                   // heart pulse, locked to the music: 1 on the beat, falling to .07
  const F0=B.flash-.001,F1=B.flash+2/30-.001;
  function fistX(t){                                                    // x of the knuckles
    if(t>B.wipeOut-.3)return lerp(100,28,easeOut(seg(t,B.loop+.1,D)));                                                      // comes back in, arrives at frame 0's place
    const y=lerp(28,FRONT-7,easeIn(seg(t,0,B.impact))*.75+.25*seg(t,0,B.impact));const h=t-B.impact;
    return y+(h>0&&t<B.pull?1.3*Math.sin(h*80)*Math.exp(-((t>B.flash)?t-B.flash:h)*7):0)-(t>B.flash&&t<B.pull?2.4*Math.exp(-(t-B.flash)*5):0)+190*easeIn(seg(t,B.pull,B.pull+.32));}
  function update(t,o){
    const after=t>B.wipeOut-.3;S.uTime.value=t;const fl=t>=F0&&t<F1;
    const fx_=fistX(t),shown=t<B.pull+.4||t>B.loop;fist.visible=shown;fist.scale.setScalar(FS1);fist.position.set(fx_,W.y+(after?lerp(3,0,seg(t,B.loop,D)):0),90);fist.rotation.z=t>B.impact&&t<B.pull?Math.sin((t-B.impact)*60)*.02*Math.exp(-(t-B.impact)*5):0;
    AU.uLag.value=after?11:lerp(11,-3,smooth(seg(t,B.impact,B.flash)));AU.uDark.value=!after&&t>=F0?1:0;AU.uPow.value=!after&&t>=F0?1.05*(1-.45*seg(t,B.flash,B.pull)):1;
    S.uGlow.value=after?.35*seg(t,B.loop+.2,D):t<F0?lerp(.35,1,seg(t,0,B.flash)):0;S.uKnuck.value=!after&&t>=F1?1:0;
    const h1=t-B.impact,h2=t-B.flash,hit=h1>=0&&t<2.4?Math.exp(-h1*8):0,hit2=h2>=0&&t<2.8?Math.exp(-h2*4.2):0;
    S.uDent.value=t<B.pull&&!after?7.5*easeOut(seg(t,B.impact-.02,B.impact+.05))+2*hit2*(h2>=0?1:0):after?0:7.5*(1-smooth(seg(t,B.pull,B.pull+.16)))+1.6*(t<2.4?Math.exp(-(t-B.pull)*6)*Math.sin((t-B.pull)*34):0);
    S.uLean.value=after?0:5*easeOut(seg(t,B.impact,B.impact+.08))*(1-smooth(seg(t,.95,1.75)))+6*easeOut(seg(t,B.flash,B.flash+.1))*(1-smooth(seg(t,.9,1.9)));
    S.uFlap.value=after?0:Math.max(easeOut(seg(t,B.impact,B.impact+.1))*.7,h2>0?easeOut(seg(h2,0,.1)):0)*(1-smooth(seg(t,.75,1.6)));S.uSnap.value=after?0:S.uFlap.value;
    S.uBreath.value=after?Math.sin(Math.PI*seg(t,B.breath,B.breath+1.25))**2:0;
    body.position.y=-3*hit*Math.cos(h1*30);head.position.set(HX-S.uLean.value*1.75,HY-S.uLean.value*.16,0);head.rotation.z=S.uLean.value*.014;HU.uWhip.value=after?0:Math.max(0,S.uFlap.value)*(1+.12*Math.sin(t*34));S.uHole.value=after?1:t>=F0?easeOut(seg(t,F0,F1+.1)):0;S.uMend.value=0;S.uAfter.value=after?1:0;
    if(!after){S.uSplit.value=t>=F1?.55+.45*easeOut(seg(t,B.pull,B.pull+.15)):0;S.uBlood.value=t<F0?0:.45*easeOut(seg(t,B.flash,B.flash+.15))+.55*easeOut(seg(t,B.pull,B.pull+.3));
      S.uDrip.value=.2*smooth(seg(t,B.flash+.05,B.pull))+.8*smooth(seg(t,B.pull,B.pull+1.05));
      S.uSplat.value=easeOut(seg(t,B.flash,B.flash+.3));S.uPool.value=easeOut(seg(t,B.pull+.8,B.crash+.45))*1.05;S.uDry.value=0;
      S.uHalo.value=easeOut(seg(t,B.pull,B.crash));S.uTear.value=t>=F0?1:0;}
    else{const dry=S.uDry.value=smooth(seg(t,B.breath+.5,B.loop-.05));S.uSplit.value=0;S.uBlood.value=dry<1?1:0;S.uDrip.value=1;S.uSplat.value=1;S.uPool.value=1.05;S.uTear.value=1-dry;S.uMend.value=dry;
      S.uHalo.value=(1-smooth(seg(t,B.settle+.2,B.loop-.467)));}
    bg.material.color.setRGB(...(fl?[40,40,40]:[1,1,1]));torn.visible=!fl;lamp.visible=!fl;burst.visible=fl;pool.visible=!fl;
    lamp.rotation.z=after?0:h1>0?.3*Math.sin(h1*5.2)*Math.exp(-h1*.75)*seg(h1,0,.15):0;
    // camera: slow creep, then an accelerating crash zoom that rolls a quarter turn, so the punch side ends on top; mirrored on the way out
    let k=after?1-easeOut(seg(t,B.pullback-.2,B.settle)):easeIn(seg(t,B.crash,B.wipeIn+.1));
    const creep=after?0:smooth(seg(t,.9,B.crash))*.1;let z=Z0*Math.exp(Math.log(1+creep)*(1-k)+Math.log(9/Z0)*k);
    const f=smooth(clamp((z/Z0-1-creep)/1.2)),shk=Math.max(hit>.05?hit:0,t>=F1&&hit2>.12&&t<1.2?hit2*1.4:0);let cx=lerp(5,FRONT-4,f),cy=lerp(CY,W.y,f),roll=k,sh=shk?Math.round(4*shk*Math.sin(t*90)):0,sx=shk?Math.round(2*shk*Math.cos(t*70)):0;
    if(o){z=o.z;cx=o.cx;cy=o.cy;roll=o.roll;sh=sx=0;}
    cx+=sx;cy+=sh;cam.zoom=z;cam.position.set(cx,cy,0);cam.rotation.z=-Math.PI/2*roll;cam.updateProjectionMatrix();hullU.value=1.3/z;bg.position.x=torn.position.x=cx*.35;lamp.position.x=LX+cx*.35;
    const rz=cam.rotation.z,toCell=(x,y)=>{const dx=(x-cx)*z,dy=(y-cy)*z,c=Math.cos(-rz),s=Math.sin(-rz);return [(67.5+dx*c-dy*s)*PX,(120-(dx*s+dy*c))*PX];};
    // the room leans toward the fist for four frames, then springs back
    const b=t-F1;const bend=o||after||fl||b<0?0:b<4/30?.2:b<.75?.2*Math.exp(-(b-4/30)*9)*Math.cos((b-4/30)*24):0;
    return {z,k,toCell,bend,flash:fl?1:0,cover:!!o};
  }
  // ---------- flying blood: burst, jet, drips, falling rope, splashes. Every drop is a closed-form throw, so any frame can be drawn alone ----------
  const LAND=B.pull+.62;                                               // the first stream leaves the thigh
  function flyingBlood(P,t,info){
    if(t<F1||t>B.wipeIn+.3)return;const drops=[],put=(x,y,r)=>{const [a,b]=info.toCell(x,y);drops.push([a,b,r*PX*info.z]);},
      fly=(x,y,r,vx,vy)=>{const v=Math.hypot(vx,vy)||1,n=Math.min(5,1+v*.035);for(let q=0;q<n;q++)put(x-vx/v*q*r*.95,y-vy/v*q*r*.95,r*(1-q/n*.75));};       // teardrop: a tail behind the head
    for(let i=0;i<54;i++){const a=t-F1+.02,an=1.45*(rnd(i)-.5)*2+(i%3?0:.3),v=70+150*rnd(i+5),vx=Math.cos(an)*v*(i%4==3?-.45:1),vy=Math.sin(an)*v+30,y=W.y+vy*a-.5*G*a*a;if(a<.75&&y>FLOOR)fly(W.x+vx*a,y,.45+.85*rnd(i+9),vx,vy-G*a);}        // burst at the flash
    for(let i=0;i<30;i++){const a=t-B.pull-.03-rnd(i)*.14;if(a>0){const vx=110+130*rnd(i+4),vy=10+70*rnd(i+8),y=W.y+(rnd(i+3)-.5)*8+vy*a-.5*G*a*a;if(y>FLOOR)fly(W.x+4+vx*a,y,.55+.8*rnd(i),vx,vy-G*a);}}                      // dragged out by the fist
    for(let i=0;i<460;i++){const e=B.pull+.1+i*.005,a=t-e;if(a<=0)break;const p=beat(e)*(1-.25*seg(e,B.pull,B.wipeIn)),side=i%11==3?-.35:1,sp=.72+.5*rnd(i);              // the pulsing jet
      const vx=side*(20+92*p)*sp,vy=(12+74*p)*(.7+.5*rnd(i+70)),x=W.x+2+vx*a,y=W.y+vy*a-.5*G*a*a,r=(.6+1.25*p)*(.55+.75*rnd(i+4)**2)*(side<0?.7:1)*(1+.5*Math.exp(-a*9));
      if(y>FLOOR-3*rnd(i+2)){if(x<80)fly(x,y,r,vx,vy-G*a);}
      else{const g=a-(vy+Math.sqrt(vy*vy+2*G*(W.y-FLOOR)))/G;if(g>0&&g<.2&&i%2&&x<78)put(x+(i%4>1?9:-9)*g*4,FLOOR+42*g-210*g*g,.5);}}
    for(const [x,y0,s] of [[-9,SEAT-3,0],[4.5,SEAT,.07],[11,SEAT+2,-.1],[-15,SEAT-5,.05],[17,SEAT+3,.2]])for(let i=0;i<26;i++){const e=LAND+s+i*(.13+.05*rnd(s*90+3)),a=t-e;if(a<=0)break;          // drips from the edges
      const y=y0-.5*G*a*a;if(y>FLOOR)for(let q=0;q<3;q++)put(x+.5*rnd(i),y+q*1.1*Math.min(1,a*6),1.15-.32*q);
      else{const g=a-Math.sqrt(2*(y0-FLOOR)/G);if(g<.22)for(const v of [-1,1])put(x+v*34*g,FLOOR+55*g-260*g*g,.55);}}
    const rope=t-LAND;if(rope>0){const len=Math.min(SEAT+1-FLOOR,.5*G*rope*rope);for(let q=0;q<len;q+=.55){const w=(1.45-.4*q/42)*(.75+.5*Math.sin(q*.16-t*26)*.5+.45*beat(t-q*.003));put(.6+.7*Math.sin(q*.09+t*7),SEAT+1-q,w);}  // the pour itself
      if(len>40)for(let i=0;i<11;i++){const g=((t*3.1+rnd(i))%1)*.24;put(.6+(rnd(i+Math.floor(t*3.1+rnd(i))*7)-.5)*130*g,FLOOR+72*g-290*g*g,.6);}}
    // three passes so neighbours merge into one liquid: dark rim, body, highlight
    const blob=(x,y,r,k)=>{const n=Math.max(0,Math.round(r));for(let q=-n;q<=n;q++){const w=Math.round(Math.sqrt(Math.max(0,r*r-q*q)));P(x-w,y+q,2*w+1,1,k);}};
    for(const [x,y,r] of drops)blob(x,y,r+1,'#560610');for(const [x,y,r] of drops)blob(x,y,r,'#a3121f');
    for(const [x,y,r] of drops)if(r>=1.6){const h=Math.max(1,Math.round(r*.4));P(x-r*.45,y-r*.5,h,h,r>2.6?'#ffb3b0':'#e0485a');}
  }
  // ---------- lightning: a seeded, forking walk in screen cells, drawn rim -> core -> hot line so branches merge ----------
  function bolts(P,list,cols){const seg=[];
    const walk=(x,y,a,len,w,s,dep)=>{let q=0,i=0,b=a;while(q<len&&i<60){const st=7+19*rnd(s+i*3),j=(rnd(s+i*7+1)-.5)*1.7;b=a+j;const nx=x+Math.cos(b)*st,ny=y+Math.sin(b)*st,k=1-q/len;seg.push([x,y,nx,ny,Math.max(.4,w*(.35+.65*k))]);
        if(dep<1+(w>3?1:0)&&rnd(s+i*11+2)>.7)walk(nx,ny,b+(rnd(s+i*13)>.5?1:-1)*(.5+.6*rnd(s+i)),(len-q)*(.3+.35*rnd(s+i*5)),w*.55,s*1.7+i*17+5,dep+1);x=nx;y=ny;q+=st;i++;}};
    for(const [x,y,a,len,w,s] of list)walk(x,y,a,len,w,s,0);
    const draw=(e,k,min=0)=>{for(const [x0,y0,x1,y1,w] of seg){if(w<min)continue;const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))),r=w+e;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;P(x-r,y-r,Math.max(1,2*r),Math.max(1,2*r),k);}}};
    draw(cols[3]||1.6,cols[0]);draw(0,cols[1]);if(cols[2])draw(-9,cols[2],1.4);}
  const RED='#cc0000',INK='#0a0808',BLACK=[RED,INK,0,2];                      // solid black core, solid red edge
  // the loose marks round the lightning: red diamonds with a black heart, short black diagonal ticks, thin black cracks
  function marks(P,wx,wy,s,n,R0,R1){for(let i=0;i<n;i++){const a=rnd(s+i*5)*6.283,r=R0+(R1-R0)*rnd(s+i*7+2),x=Math.round(wx+Math.cos(a)*r),y=Math.round(wy+Math.sin(a)*r*1.25),f=rnd(s+i*3)>.5?1:-1;
      if(i%3==0){for(let q=-6;q<=6;q++){const m=f>0?Math.min(4,7-Math.abs(q)):Math.abs(q)>4?0:7-Math.max(0,Math.abs(q)-1)*1.5;if(m>0)P(x-m,y+q,2*m+1,1,RED);}P(x-(f>0?1:3),y-(f>0?3:1),f>0?3:7,f>0?7:3,INK);}
      else if(i%3==1){P(x,y,3,3,INK);P(x+3*f,y+3,3,3,INK);}
      else{let u=x,v=y,b=a+(rnd(s+i)-.5);for(let j=0;j<7;j++){const e=b+(j%2?1:-1)*(.35+.45*rnd(s+i*9+j)),L=7+13*rnd(s+i*4+j);for(let q=0;q<L;q++){u+=Math.cos(e);v+=Math.sin(e);P(u,v,2,2,INK);}}}}}
  // 270x480 pixel FX: blood, impact burst, lightning, sparks, reticle, speed lines
  function fx(c,t,info){c.clearRect(0,0,270,480);const [wx,wy]=info.toCell(W.x,W.y),P=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
    const Z=Math.sqrt(info.z),fr=Math.round(t*TL.fps),re=Math.floor(fr/2),[ex,ey]=info.toCell(W.x+10,W.y),dir=Math.atan2(ey-wy,ex-wx);                        // dir: screen angle toward the fist
    if(info.flash){                                                    // the one impact frame: three inks
      for(let i=0;i<54;i++){const a=i/54*6.283+(rnd(i)-.5)*.1,r0=205+70*rnd(i+3),w=.03+.05*rnd(i+7);for(let r=r0;r<560;r+=1.5){const h=w*(r-r0*.8);P(wx+Math.cos(a)*r-h/2,wy+Math.sin(a)*r-h/2,h,h,i%4==1?RED:INK);}}
      bolts(P,[[wx,wy,-2.35,360,8,71],[wx,wy,-.95,300,7,22],[wx,wy,.95,330,7,35],[wx,wy,2.6,300,7,44],[wx,wy,1.75,360,8,63]],[RED,INK,0,3]);marks(P,wx,wy,5,45,50,215);
      for(let i=0;i<9;i++){const a=i/9*6.283+.2,L=18+22*rnd(i+4);for(let q=8;q<L;q++){const w=Math.max(1,6*(1-q/L));P(wx+Math.cos(a)*q-w/2,wy+Math.sin(a)*q-w/2,w,w,'#ffffff');}}return;}
    if(!info.cover)flyingBlood(P,t,info);
    const h=t-B.impact;
    if(h>=0&&t<F0){const k=easeOut(h/.12);for(let i=0;i<9;i++){const a=dir+Math.PI+(i/8-.5)*4.4,r0=20+34*k,L=(26*(1-k*.5)+5)*(.6+.7*rnd(i+2));for(let q=0;q<L;q++){const w=5*(1-q/L)+1;P(wx+12+Math.cos(a)*(r0+q)-w/2,wy+Math.sin(a)*(r0+q)-w/2,w,w,i%3?'#fff5e6':'#f7e3a0');}}}
    const q=t-F1;
    if((q>=0&&q<.36)||info.cover){const k=info.cover?0:q/.36,s=info.cover?91:re*37,n=info.cover?6:Math.round(6*(1-k*.5));                // black flash: forks over the chest and out of the frame
      if(!info.cover)for(let a=0;a<6.283;a+=.006){const r=(36+190*easeOut(k));if(rnd(Math.floor(a*20)+re)>.25){P(wx+Math.cos(a)*r,wy+Math.sin(a)*r,2,2,k<.5?RED:'#8a1424');if(k<.6)P(wx+Math.cos(a)*(r-5),wy+Math.sin(a)*(r-5),2,2,'#0a0808');}}
      bolts(P,Array.from({length:n},(_,i)=>[wx,wy,dir+Math.PI*(.35+i/Math.max(1,n-1)*1.3)+(rnd(s+i)-.5)*.6,(info.cover?210:300*(1-k*.6))*(.6+.6*rnd(s+i+4)),(4.6-2.4*k),s+i*13]).concat([[wx,wy,dir+.55+.5*rnd(s),190*(1-k*.5),3,s+77],[wx,wy,dir-.55-.5*rnd(s+1),190*(1-k*.5),3,s+99]]),BLACK);if(k<.8)marks(P,wx,wy,s+3,info.cover?18:Math.round(24*(1-k)),40,130);
      if(k<.2&&!info.cover)for(let i=0;i<10;i++){const a=i*.628+rnd(re+i),L=10+20*rnd(i+re);for(let w=6;w<L;w++)P(wx+Math.cos(a)*w,wy+Math.sin(a)*w,3,3,'#fff5e6');}}
    if(info.bend){c.clearRect(0,0,270,2);c.clearRect(0,478,270,2);c.clearRect(0,0,2,480);c.clearRect(268,0,2,480);}
    // sparks crawling over the flying fist
    if(!info.cover&&(t<F0||t>B.loop+.15)){const fxx=fistX(t),n=t<F0?4:3;for(let i=0;i<n;i++){if(rnd(re*3+i)<.3)continue;const [x,y]=info.toCell(fxx+8+rnd(re+i*5)*46,W.y+(rnd(re*2+i)-.5)*40);bolts(P,[[x,y,rnd(re+i*9)*6.28,16+24*rnd(i+re),1.3,re*7+i*31]],BLACK);}
      for(let i=0;i<16;i++){const [x,y]=info.toCell(0,W.y+(rnd(i+3)-.5)*92),L=24+rnd(i)*52,s=((rnd(i+9)*360-t*1500)%360+360)%360-40;if(t<B.impact&&(s>90+30*rnd(i)||Math.abs(y-wy)>50))P(s,y,L,i%3?1:2,i%3?'#ffffff':'#9fd0ff');}}
    // residual sparks round the wound until the dive
    if(q>.3&&t<B.wipeIn+.1)for(let i=0;i<3;i++){const s=re*5+i*17;if(rnd(s)<.42)continue;const a=rnd(s+1)*6.28,r=(10+24*rnd(s+2))*Z;bolts(P,[[wx+Math.cos(a)*r,wy+Math.sin(a)*r,a+(rnd(s+3)-.5)*2.4,(12+24*rnd(s+4))*Z,1.1,s]],BLACK);}
    // torn paper drifting down
    if(q>=0&&q<1.7)for(let i=0;i<34;i++){const x0=-30+rnd(i+60)*100,y0=10+rnd(i+70)*80,vx=(10-60*rnd(i+80)),y=y0+18*Math.sin(Math.min(q*5,1.5))*rnd(i)-34*q*(.6+rnd(i+90))-20*q*q,x=x0+vx*Math.min(q,.5+.2*q)+4*Math.sin(q*6+i),[a,b]=info.toCell(x,y);if(rnd(i+5)<seg(q,1.1,1.7))continue;const w=2+3*Math.abs(Math.cos(q*9+i*2)),hh=2+2*rnd(i+8);P(a-1,b-1,w+2,hh+2,'#5a4a78');P(a,b,w,hh,i%3?'#f6ecee':'#d8c6d6');}
    const r=t-B.reticle;if(r>=0&&t<B.wipeIn+.05){const k=easeOut(clamp(r/.16)),Q=lerp(68,26,k)*Math.max(1,Z),rot=(1-k)*.8,arm=Math.max(8,Q*.42),co=Math.cos(rot),si=Math.sin(rot);if(!(r>.2&&r<.24))
      for(const [o,k2] of [[2,'#0a2a22'],[0,'#d8fff0']])for(let i=0;i<4;i++){const sx=i%3?1:-1,sy=i<2?-1:1;for(let q=0;q<arm;q++)for(const [x,y] of [[sx*(Q-q),sy*Q],[sx*Q,sy*(Q-q)]])P(wx+x*co-y*si+o-1,wy+x*si+y*co+o-1,2,2,k2);}}
    const cz=t<B.worst+.9?seg(t,B.crash,B.wipeIn):0,cb=t>B.wipeOut?1-seg(t,B.pullback-.1,B.settle-.2):0,s=Math.max(cz>0?1:0,cb>0&&cb<1?.7:0);
    if(s)for(let i=0;i<34;i++){const a=i/34*6.283+rnd(i),r0=92+((rnd(i+9)*160+(cz>0?-1:1)*t*600)%120+120)%120,L=16+rnd(i)*28;for(let q=0;q<L;q++)P(135+Math.cos(a)*(r0+q),240+Math.sin(a)*(r0+q)*1.5,i%3?1:2,i%3?1:2,'#ffffff');}
    // blue glint at the right edge: the next one is coming
    const g=t-B.loop+.05;if(g>0&&g<.36){const k=Math.sin(g/.36*Math.PI),L=34*k,y=info.toCell(0,W.y)[1];for(let q=0;q<L;q++){const w=3*(1-q/L);P(264-q,y-w/2,1,w,q<L*.4?'#ffffff':'#9fd0ff');P(264-w/2,y-q*1.5,w,2,q<L*.4?'#ffffff':'#9fd0ff');P(264-w/2,y+q*1.5,w,2,q<L*.4?'#ffffff':'#9fd0ff');if(q<L*.5)P(264-q,y-q,2,2,'#3a7bff'),P(264-q,y+q,2,2,'#3a7bff');}}
  }
  return {scene,cam,update,fx};
}
