// The Pink-Haired Caster, second model, seen from the waist up: same hair, eye band, chest and arm markings, now sculpted, with a face that reacts.
// Screen coordinates (270 x 480 canvas). Body centre x=190; the wound sits at (159,381).
import {makePaint,INK} from './paint.js';import {lerp,clamp} from './util.js';
const SKIN=['#4a2018','#8a4a34','#bd7552','#e3a679','#f7d2a4','#fff0d0'],HAIR=['#3a1019','#6a2430','#a8465a','#d47482','#f2aeb0'],GI=['#3c3e60','#6a6e92','#a6a8c0','#dcdae8','#f8f4fa','#ffffff'],MARK='#1c1418',RED=['#3c0406','#7d0206','#a80a12','#d8202a','#ff6a58'];
const CX=190,mir=P=>P.map(([x,y,...r])=>[2*CX-x,y,...r]);
const BACK=[[200,296,238,310,10,3],[202,290,258,300,13,4],[202,280,264,274,14,5],[198,272,252,248,15,5],[176,274,146,262,10,-3],[172,284,142,284,9,-3]];
const TOP=[[194,274,230,238,14,4],[176,272,158,242,12,-3],[186,272,196,238,13,2],[168,278,150,254,9,-3]];
const FRONT=[[198,280,240,266,11,4],[202,288,244,292,10,3],[176,274,152,262,9,-3],[178,270,168,240,10,-2],[196,274,226,246,11,4],[187,270,196,238,12,2]];
const FRINGE=[[184,258,161,292,10,-7],[198,260,212,302,10,7],[186,258,171,290,9,-4],[194,258,199,294,9,4],[190,256,183,293,9,-1]];
export function drawCaster(g,{hit=0,face='calm',breath=0}={}){
  const p=makePaint(270,480),h=hit,br=-breath,hx=h*7,hy=5+h*2+br,an=h*.17,ca=Math.cos(an),sa=Math.sin(an),PX=192,PY=334;
  const T=P=>P.map(([x,y,...r])=>{const a=x-PX,b=y-PY;return [PX+a*ca-b*sa+hx,PY+a*sa+b*ca+hy,...r];}),TL=([a,b,c,d,...r])=>{const [[x,y],[u,v]]=T([[a,b],[c,d]]);return [x,y,u,v,...r];};   // head: tips back when he is hit
  const B=P=>P.map(([x,y,...r])=>[x+h*3*clamp((374-y)/22),y-h*5*clamp((376-y)/18)*clamp(Math.abs(x-190)/40)+(y<420?br:br*(460-Math.min(460,y))/40),...r]);
  for(const s of BACK)p.lock(TL(s),HAIR,{dim:1});
  // far arm: fist closes on the hit
  const bands=(P,ks,m)=>{for(const [a,b] of ks){const at=k=>{const n=(P.length-1)*k,i=Math.min(P.length-2,Math.floor(n));return [0,1,2].map(q=>lerp(P[i][q],P[i+1][q],n-i));},s=at(a),e=at(b),dx=P[P.length-1][0]-P[0][0];const i=Math.min(P.length-2,Math.floor((P.length-1)*(a+b)/2)),L=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),ax=(P[i+1][0]-P[i][0])/L,ay=(P[i+1][1]-P[i][1])/L,half=Math.hypot(e[0]-s[0],e[1]-s[1])/2,mx=(s[0]+e[0])/2,my=(s[1]+e[1])/2;
      for(let y=Math.floor(my-24);y<my+24;y++)for(let x=Math.floor(mx-24);x<mx+24;x++){if(x<0||x>269||y<0||y>479||!m[y*270+x])continue;const u=(x+.5-mx)*ax+(y+.5-my)*ay,v=-(x+.5-mx)*ay+(y+.5-my)*ax,w=u+ (v*v)*.018;if(Math.abs(v)<=(s[2]+e[2])/2+1.5&&Math.abs(w)<=half)p.set(x,y,Math.abs(w)>half-.9?'#0c0808':v*-ay*0+(x-mx)>4&&(x-mx)<9?'#54464e':MARK);}}};
  const armR=B([[241,372,17],[250,398,14.4],[255,424,11],[257,448,11.6],[255,474,8]]);const mR=p.limb(armR,{ramp:SKIN,bias:-.05});bands(armR,[[.3,.38],[.62,.67]],mR);
  p.stroke(B([[249,392],[245,410],[249,424]]),1,1,SKIN[1],{clip:mR});
  // trousers and sash
  const tr=p.part([[146,462],[190,466],[234,462],[246,482],[250,500],[130,500],[134,482]],{ramp:GI,R:14});for(const q of [[164,466,158,490],[178,468,176,490],[204,468,208,490],[218,466,226,490]])p.stroke([[q[0],q[1]],[q[2],q[3]]],1,3,GI[2],{clip:tr});
  // torso
  const t=p.part(B([[174,344],[206,344],[222,352],[243,358],[252,374],[246,396],[236,416],[230,438],[232,468],[148,468],[150,438],[144,416],[134,396],[128,374],[137,358],[158,352]]),{ramp:SKIN,R:15,puff:.75,blur:3,
    bumps:B([[167,379,24,17,.1,11],[213,379,24,17,-.1,11],[165,357,24,8,-.25,6],[215,357,24,8,.25,6],
      [181,405,9.6,8,.1,7],[199,405,9.6,8,-.1,7],[181,420.5,9.4,7.6,0,7],[199,420.5,9.4,7.6,0,7],[181.4,436,9,7.8,0,7],[198.6,436,9,7.8,0,7],[182,453,8.4,9.4,0,5.5],[198,453,8.4,9.4,0,5.5],
      [160,405,7,5,.7,5],[156,415,7,5,.7,5],[220,405,7,5,-.7,5],[224,415,7,5,-.7,5],[160,437,9,17,.12,5.5],[220,437,9,17,-.12,5.5],[142,392,8,20,-.25,5],[238,392,8,20,.25,5]])});
  const cl={clip:t},S=(P,a,b,k,m)=>{p.stroke(B(P),a,b,k,{clip:t,wm:m});},S2=(P,a,b,k,m)=>{S(P,a,b,k,m);S(mir(P),a,b,k,m);};
  S([[190,364],[190.6,392],[190,414],[190,458]],1.2,1,SKIN[0],2);S2([[146,390],[158,397],[174,397.4],[188,392]],1,1,SKIN[0],2.6);S2([[172,412.6],[181,413.6],[189,412.6]],1,1,SKIN[1],1.6);S2([[172,428],[181,429],[189,428]],1,1,SKIN[1],1.6);S2([[173,444],[182,445],[189,444]],1,1,SKIN[1],1.6);
  S2([[171,402],[170,424],[173,448]],1,1,SKIN[1],2);S2([[186,361],[174,360],[158,356],[144,360]],2,1,SKIN[1],2);S2([[186,359],[172,357.6],[156,353.6]],1,1,SKIN[4]);S2([[150,452],[160,462],[170,467]],1,1,SKIN[1],2);
  p.stroke(B([[188.6,450],[190.4,453],[190,456]]),1.6,1,SKIN[0]);
  // chest marks and shoulder patches
  S2([[176,369],[163,367.6],[150,371.6]],1,1.4,MARK,4);S2([[178,388.6],[182,384]],2,1,MARK,2.6);
  p.part([[150,461],[190,465.4],[230,461],[231,469],[190,474],[149,469]],{ramp:GI,R:4});
  // neck
  const nk=p.part([[176+hx*.5,322],[199+hx*.8,328],[205,342+br],[218,353+br],[190,362+br],[162,353+br],[175,342+br]],{ramp:SKIN,R:12,bias:-.16,rim:null});p.stroke([[204+hx*.6,328],[198,346+br],[192,359+br]],1,2,SKIN[1],{clip:nk});p.stroke([[180+hx*.5,332],[184,348+br],[188,359+br]],1,2,SKIN[1],{clip:nk});p.stroke([[175+hx*.5,328],[175,342+br],[164,352+br]],1,1,INK);p.stroke([[203+hx*.8,330],[205,342+br],[216,352+br]],1,1,INK);
  // head, three-quarter view toward the shooter
  p.part(T([[204,297],[210,294],[215,299],[213,310],[207,315],[203,310]]),{ramp:SKIN,R:4,bias:-.06});p.stroke(T([[210,298],[211,304],[208,309]]),1,1,SKIN[1]);
  const FP=T([[164,284],[170,272],[186,267],[202,272],[208,286],[208,303],[203,316],[193,326],[181,333],[172,332],[167,326],[165.4,319],[164,314.4],[160.4,310.6],[163.4,304],[162.6,296]]);
  const f=p.part(FP,{ramp:SKIN,R:13,puff:.7,bias:.09}),F=(P,a,b,k,m)=>p.stroke(T(P),a,b,k,{clip:f,wm:m});
  for(const s of FRINGE)p.lock(TL([s[0]-2,s[1]+5,s[2]-2,s[3]+5,s[4],s[5]]),HAIR,{flat:SKIN[2],clip:f});
  F([[204,304],[200,317],[190,327]],1,1,SKIN[1],3);
  // band of black paint across the eyes, ragged at both ends
  F([[162,299.6],[172,300.6],[186,300.6],[202,297]],6,3.4,MARK,10.5);F([[196,296],[206,293]],3,1,MARK);F([[196,302],[205,303]],3,1,MARK);F([[182,304],[185,309]],3,1,MARK);
  const pain=face==='pain',shock=face==='shock';
  const eye=(x,y,w2,o,ir)=>{for(let b=-6;b<=6;b+=.5)for(let a=-w2;a<=w2;a+=.5){const u=a/w2,top=-o*Math.sqrt(1-u*u)*(.72+(shock?.3:0))+u*(shock?0:-.9)-.2,bot=o*.72*Math.sqrt(1-u*u);if(b<top||b>bot)continue;const q=Math.hypot(a-ir,b);const k=shock?(q<.9?'#1a0406':q<2.1?'#e8202c':'#f8f0ea'):(q<.8?'#1a0406':q<2.6?(b<0?'#ff3a36':'#c01420'):'#f4e8e4');const [[X,Y]]=T([[x+a,y+b]]);p.set(X,Y,k);}};
  if(pain){eye(171,300.4,4,1.7,-.8);F([[186,298],[192,300.6],[199,298]],1,1,'#f0b08a',1.4);F([[186,303.6],[192,301.6],[199,303.6]],1,1,'#7a4a40');}else{eye(170.6,300.2,4.6,shock?4.4:2.9,-1);eye(192,300.2,6,shock?4.8:3.1,-1.6);}
  // brows, nose
  const b=pain?3:shock?-2.4:1;F([[163.6,290+b*.4],[169,290.4+b*.5],[176,293+b]],2.4,2,HAIR[1],3);F([[184,293+b],[192,289.6+b*.4],[202,289-b*.2]],2,1.4,HAIR[1],3.4);if(pain){F([[178,289],[179,294]],1,1,SKIN[1]);F([[182,289],[181,294]],1,1,SKIN[1]);}
  F([[173,305],[170,311],[167,314]],1,1.4,SKIN[2]);F([[163.6,314],[167.4,315.4],[171,313.6]],1,1,SKIN[1],2);F([[164,306],[163,310]],1,1,SKIN[5]);
  // mouth
  const poly=(P,k,rim)=>p.part(T(P),{ramp:[k,k],flat:k,rim,sharp:false,clip:f});
  if(shock){poly([[169.6,321],[174,320],[179,321.4],[179,326],[174.6,327.6],[170,325.6]],'#4a0c12',INK);p.stroke(T([[172,322],[177.4,322.2]]),1.4,1.4,'#fff6ea');}
  else if(pain){poly([[167,320.6],[176,319],[187,321.4],[186,326.4],[176,326.8],[168,326]],'#fff6ea',INK);p.stroke(T([[168,323.4],[186,323.8]]),1,1,SKIN[0]);for(const x of [171,174.6,178.2,181.8])p.stroke(T([[x,320.4],[x+.2,326]]),1,1,'#b8a49a');p.stroke(T([[173,326],[174,333]]).concat([[179+hx*.6,353]]),2.6,1.4,RED[1]);p.stroke(T([[173,326],[174,333]]).concat([[179+hx*.6,352]]),1.4,1,RED[3]);}
  else{F([[167,322.6],[175,322.6],[183,321],[186.6,318.4]],1,1,SKIN[0],1.8);F([[172,326.6],[179,326.4]],1.6,1,SKIN[2]);}
  // cheek and chin lines
  F([[197,306],[200,312],[199,318]],1,1,MARK,2);F([[191,308],[194,314],[193,321]],1,1,MARK,2);F([[173,330],[180,330.4]],1,1,MARK,1.6);
  if(pain||shock)for(const [x,y] of [[186,284],[203,309]]){const [[X,Y]]=T([[x,y]]);p.stroke([[X,Y-3],[X,Y+2]],1,2.6,'#ffffff');p.set(X+1,Y+1,'#9cc4e0');}
  for(const s of TOP)p.lock(TL(s),HAIR);for(const s of FRINGE)p.lock(TL(s),HAIR);for(const s of FRONT)p.lock(TL(s),HAIR,{soft:1});
  // near arm: hangs at his side, or comes up and grips the chest under the wound
  const el=[lerp(125,117,h),lerp(424,425,h)],wr=[lerp(125,139,h),lerp(472,418,h)],mid=[lerp(123,127,h),lerp(446,424,h)];
  const ua=B([[139,373,17],[lerp(130,126,h),399,14.6],[...el,11.4]]),fa=B([[...el,11.4],[...mid,11.6],[...wr,8]]);
  const mU=p.limb(ua.concat(fa.slice(1)),{ramp:SKIN});bands(ua,[[.42,.56]],mU);p.stroke(B([[lerp(136,134,h),390],[lerp(138,136,h),404],[lerp(132,128,h),418]]),1,1,SKIN[1],{clip:mU});const mF=mU;
  p.stroke(B(h>.5?[[121,412],[127,414],[132,411]]:[[116,424],[122,428],[129,426]]),1,1,SKIN[1],{clip:mU,wm:2});
  if(h>.1){bands(fa,[[.86,.98]],mF);const ox=wr[0]-139,oy=wr[1]-418,G=P=>B(P.map(([x,y,q])=>[x+ox,y+oy,q]));                             // hand spread over the ribs
    p.limb(G([[143,415,7.6],[150,410,8.4]]),{ramp:SKIN});for(const [i,q] of [[165,398],[170,403.6],[171,409.6],[167,415]].entries())p.limb(G([[151+i*.6,404+i*4,3.6],[lerp(152,q[0],.55),q[1]-1+i*.8,3.3],[q[0],q[1]+2,2.7]]),{ramp:SKIN});p.limb(G([[147,405,3.6],[150,398,3.2],[154,394,2.6]]),{ramp:SKIN});}
  p.blit(g);}
