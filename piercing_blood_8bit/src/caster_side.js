// The Pink-Haired Caster, whole body, turned to the left toward the shooter. 290 x 480 canvas. Wound at (206,252), soles at y 456.
// hit 0..1: hips give way backward, the near arm swings across and grips the chest under the wound. face: calm | shock | pain. Head coordinates are written round (186,300) and placed by T.
import {makePaint,INK} from './paint.js';import {lerp,clamp} from './util.js';
const SKIN=['#4a2018','#8a4a34','#bd7552','#e3a679','#f7d2a4','#fff0d0'],HAIR=['#3a1019','#6a2430','#a8465a','#d47482','#f2aeb0'],GI=['#3c3e60','#6a6e92','#a6a8c0','#dcdae8','#f8f4fa','#ffffff'],MARK='#1c1418',RED=['#3c0406','#7d0206','#a80a12','#d8202a','#ff6a58'];
export const HOLE=[206,252];
const BACK=[[200,296,238,312,10,3],[202,290,256,302,13,4],[202,280,262,276,14,5],[198,272,250,250,15,5],[176,274,146,262,10,-3],[172,284,144,284,9,-3]];
const TOP=[[194,274,228,236,14,4],[176,272,156,240,12,-3],[186,272,194,230,13,2],[168,278,150,254,9,-3]];
const FRONT=[[198,280,240,266,11,4],[202,288,244,292,10,3],[176,274,152,262,9,-3],[178,270,168,238,10,-2],[196,274,226,246,11,4],[187,270,196,238,12,2]];
const FRINGE=[[184,258,161,292,10,-7],[198,260,212,302,10,7],[186,258,171,290,9,-4],[194,258,199,294,9,4],[190,256,183,293,9,-1]];
export function drawCaster(g,{hit=0,face='calm',breath=0}={}){
  const p=makePaint(290,480),h=hit,br=-breath,pain=face==='pain',shock=face==='shock',s=.7;
  const an=shock?.2:pain?-.13:0,hx=shock?4:pain?-1:0,hy=(shock?1:pain?5:0)+br,ca=Math.cos(an)*s,sa=Math.sin(an)*s;
  const T=P=>P.map(([x,y,...r])=>{const a=x-194,b=y-332;return [221+a*ca-b*sa+hx,222+a*sa+b*ca+hy,...r.map(q=>q*s)];}),TL=([a,b,c,d,...r])=>{const [[x,y],[u,v]]=T([[a,b],[c,d]]);return [x,y,u,v,...r.map(q=>q*s)];};
  const B=P=>P.map(([x,y,...r])=>[x+h*9*clamp((y-256)/54)*clamp((452-y)/110),y+(y<250?h*2*clamp((250-y)/14)*clamp((x-206)/20):0)+h*4*clamp((y-262)/60)*clamp((452-y)/90)+br*clamp((306-y)/46),...r]);
  const band=(P,a,b,m)=>{const n=(P.length-1)*(a+b)/2,i=Math.min(P.length-2,Math.floor(n)),q=[0,1,2].map(k=>lerp(P[i][k],P[i+1][k],n-i)),L=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),ax=(P[i+1][0]-P[i][0])/L,ay=(P[i+1][1]-P[i][1])/L,hf=(b-a)*(P.length-1)*L/2;
    for(let y=Math.floor(q[1]-14);y<q[1]+14;y++)for(let x=Math.floor(q[0]-14);x<q[0]+14;x++){if(x<0||x>289||!m[y*290+x])continue;const dx=x+.5-q[0],dy=y+.5-q[1],u=dx*ax+dy*ay,v=-dx*ay+dy*ax;if(Math.abs(v)<=q[2]+1&&Math.abs(u+v*v*.03)<=hf)p.set(x,y,v<-q[2]*.3&&v>-q[2]*.65?'#54464e':MARK);}};
  for(const q of BACK)p.lock(TL(q),HAIR,{dim:1});
  // far arm: mostly behind the chest
  const fa=B([[213,247,7.6],[202,264,6.8],[196,282,5.8],[193+h*2,296,5.6],[192+h*4,310,4.2]]),mF=p.limb(fa,{ramp:SKIN,bias:-.2});band(fa,.3,.38,mF);band(fa,.82,.9,mF);p.part(B([[188+h*4,308],[195+h*4,308],[197+h*4,316],[194+h*4,323],[189+h*4,322],[187+h*4,315]]),{ramp:SKIN,R:4,bias:-.15});p.stroke(B([[191+h*4,315],[191+h*4,321]]),1,1,SKIN[1]);
  // feet
  const foot=(x,y,d)=>{p.part([[x-3,y-16],[x+9,y-16],[x+10,y-6],[x+12,y+2],[x-14,y+3],[x-16,y-1],[x-7,y-5]],{ramp:SKIN,R:5,bias:d});p.stroke([[x-13,y],[x-9,y-1]],1,1,SKIN[1]);p.stroke([[x-2,y-5],[x+3,y-8]],1,1,SKIN[1]);};
  foot(238,451,-.12);foot(206,453,0);
  // trousers: far leg is the left one
  const tr=(P,b)=>p.part(B(P),{ramp:GI,R:13,bias:b}),fo=(m,L)=>{for(const [P,w,k] of L)p.stroke(B(P),1,1,GI[k],{clip:m,wm:w});};
  const l2=tr([[222,306],[243,306],[250,336],[255,372],[254,410],[247,436],[230,438],[226,412],[224,372],[220,336]],-.1);fo(l2,[[[[240,316],[246,360],[242,430]],3,2],[[[232,318],[236,366],[236,432]],2.4,1],[[[246,340],[250,384],[246,424]],1.6,2]]);
  const l1=tr([[202,306],[234,306],[234,336],[228,372],[224,412],[217,438],[199,438],[193,412],[191,374],[195,336]],.02);fo(l1,[[[[208,316],[201,366],[202,430]],3,2],[[[218,316],[213,366],[209,432]],3,2],[[[228,316],[223,362],[217,418]],2.6,1],[[[213,322],[207,372],[206,430]],1.2,1]]);
  for(const [x,w] of [[208,10.5],[238.6,9.5]])p.part([[x-w,434],[x,436],[x+w,434],[x+w,439],[x,441],[x-w,439]],{ramp:GI,R:3,bias:-.12});
  // torso, chest turned to the left
  const t=p.part(B([[212,230],[226,229],[240,234],[248,244],[247,262],[242,282],[242,308],[203,308],[203,290],[202,274],[199,262],[197,251],[200,241],[206,235]]),{ramp:SKIN,R:11,puff:.75,blur:2,
    bumps:B([[205.6,251,8.6,10.6,.1,7],[224,251.6,13,10.6,-.08,8],[230,236,13,5,.3,4],[207,269.6,5.2,4.8,0,4.6],[217.4,269.6,6,4.8,0,4.6],[207.4,280,5,4.6,0,4.6],[217.4,280,5.8,4.6,0,4.6],[208,290.4,4.8,4.8,0,4.4],[217.4,290.4,5.6,4.8,0,4.4],[213,302,7,6,0,3],[229,270,5,3.4,-.6,3.6],[231,277,5,3.4,-.6,3.6],[230,292,5.6,10,.1,3.6]])});
  const S=(P,a,b,k,m)=>p.stroke(B(P),a,b,k,{clip:t,wm:m});
  S([[213.4,243],[212.6,258],[212,274],[212.4,304]],1,1,SKIN[0],1.4);S([[198.6,260],[205,262.4],[212,261]],1,1,SKIN[0],1.6);S([[213,261],[222,263],[235,259]],1,1,SKIN[0],2);
  for(const y of [274.8,285.4])S([[203,y],[212,y+.6],[223,y]],1,1,SKIN[1]);S([[224,266],[223.6,280],[222,296]],1,1,SKIN[1],1.4);S([[213,239],[222,237.6],[234,240]],1,1,SKIN[1],1.4);S([[212,239],[205,239]],1,1,SKIN[1]);S([[214,297],[214,299]],1.4,1,SKIN[0]);
  S([[211,245.4],[205,244.2],[200,246]],1,1,MARK,2);S([[216,245.6],[225,243.8],[234,246.4]],1,1,MARK,2.6);S([[217.6,256.6],[221,254]],1.4,1,MARK);
  const sa2=p.part(B([[201,303],[222,306],[244,302],[245,312],[222,316],[200,313]]),{ramp:GI,R:5});p.stroke(B([[201,308],[222,311],[245,307]]),1,1,GI[2],{clip:sa2});
  // neck
  const nx=hx*.7,ny=hy*.7,nk=p.part([[212+nx,213+ny],[229+nx,212+ny],[231,226+br],[240,235+br],[222,241+br],[207,236+br],[212,228+br]],{ramp:SKIN,R:8,bias:-.14,rim:null});p.stroke([[212+nx,215+ny],[211.6,228+br],[205,235+br]],1,1,INK);p.stroke([[230+nx,214+ny],[231.6,226+br],[241,234+br]],1,1,INK);p.stroke([[226+nx,218+ny],[221,230+br],[215,238+br]],1,1,SKIN[1],{clip:nk,wm:1.6});
  // head
  p.part(T([[204,297],[210,294],[215,299],[213,310],[207,315],[203,310]]),{ramp:SKIN,R:3,bias:-.06});p.stroke(T([[210,299],[210,308]]),1,1,SKIN[1]);
  const f=p.part(T([[164,284],[170,272],[186,267],[202,272],[208,286],[208,303],[203,316],[193,326],[181,333],[172,332],[167,326],[165.4,319],[164,314.4],[160,310.6],[163.4,304],[162.6,296]]),{ramp:SKIN,R:10,puff:.7,bias:.12}),F=(P,a,b,k,m)=>p.stroke(T(P),Math.max(1,a*s),Math.max(1,b*s),k,{clip:f,wm:m&&Math.max(1,m*s)});
  for(const q of FRINGE)p.lock(TL([q[0]-2,q[1]+5,q[2]-2,q[3]+5,q[4],q[5]]),HAIR,{flat:SKIN[2],clip:f});
  F([[204,304],[200,317],[190,327]],1,1,SKIN[1],3);
  F([[162,299.6],[172,300.6],[186,300.6],[203,297]],8,5,MARK,12.6);
  const eye=(x,y,w2,o,ir)=>{for(let b=-7;b<=6;b+=.5)for(let a=-w2;a<=w2;a+=.5){const u=a/w2,r=Math.sqrt(1-u*u),top=-o*r+u*(shock?0:-.9)-.2,bot=o*.8*r;if(b<top||b>bot)continue;const q=Math.hypot(a-ir,b),k=shock?(q<2?'#e8202c':'#f8f0ea'):(q<1?'#1a0406':q<3?(b<0?'#ff3a36':'#d01824'):'#f4e8e4'),[[X,Y]]=T([[x+a,y+b]]);p.set(X,Y,k);}};
  if(pain){eye(171,300.4,4.6,2.2,-.8);F([[185,297.6],[193,301],[201,297.6]],1,1,'#f0b08a');F([[185,304.4],[193,301.6]],1,1,'#f0b08a');}else{eye(170.6,300.2,5,shock?5:3.4,-1);eye(192,300.2,6.4,shock?5.4:3.6,-1.6);}
  const b=pain?3:shock?-3:.6;F([[163.6,289+b*.4],[169,289.4+b*.5],[176,292+b]],2.4,2,HAIR[1],3);F([[184,292+b],[192,288.6+b*.4],[202,288-b*.2]],2,1.6,HAIR[1],3.4);
  F([[173,306],[169,312]],1,1,SKIN[2]);F([[163.6,314.6],[168.6,316]],1,1,SKIN[1]);
  const poly=(P,k)=>p.part(T(P),{flat:k,rim:INK,clip:f});
  if(shock){poly([[168.4,319.6],[174,318.4],[180,320],[180,327],[174.6,329],[169,327]],'#5a0e14');p.stroke(T([[170.6,321],[178.6,321.2]]),1,1,'#fff6ea');}
  else if(pain){poly([[166.6,320],[176,318.4],[188,320.8],[187,327],[176,327.6],[167.6,326.6]],'#fff6ea');p.stroke(T([[168,323.4],[187,323.8]]),1,1,'#8a6a60');const m=T([[173,327],[175,334]]);p.stroke([...m,[m[1][0]+1,m[1][1]+7]],2,1,RED[3]);}
  else F([[167,322.6],[175,322.8],[183,321],[187,317.6]],1,1,SKIN[0]);
  F([[197,307],[200,313],[199,319]],1,1,MARK);F([[190,308],[193,314],[192,321]],1,1,MARK);
  if(pain||shock)for(const [x,y] of [[186,283],[203,311]]){const [[X,Y]]=T([[x,y]]);p.stroke([[X,Y-2],[X,Y+1]],1,2,'#ffffff');}
  for(const q of TOP)p.lock(TL(q),HAIR);for(const q of FRINGE)p.lock(TL(q),HAIR);for(const q of FRONT)p.lock(TL(q),HAIR,{soft:1});
  // near arm
  const sh=B([[238,247,10.4]])[0],el=[lerp(247,238,h),lerp(279,286,h)],wr=[lerp(244,221,h),lerp(308,271,h)],A=[sh,[lerp(sh[0],el[0],.5)+1.5,lerp(sh[1],el[1],.5),9],[el[0],el[1]+br,7.2],[lerp(el[0],wr[0],.4),lerp(el[1],wr[1],.4)+br,7.2],[wr[0],wr[1]+br,4.8]];
  const mA=p.limb(A,{ramp:SKIN,bias:.02});band(A,.27,.35,mA);band(A,.8,.88,mA);p.stroke([[sh[0]-5,sh[1]+13],[el[0]-4,el[1]-10]],1,1,SKIN[1],{clip:mA});p.stroke([[el[0]-6,el[1]-3],[el[0]+1,el[1]-1]],1,1,SKIN[1],{clip:mA});
  const X=wr[0],Y=wr[1]+br;
  if(h<.5){p.part([[X-5,Y-2],[X+4,Y-2],[X+6,Y+6],[X+3,Y+15],[X-4,Y+16],[X-7,Y+9]],{ramp:SKIN,R:5});for(const q of [-3.4,-.6,2.2])p.stroke([[X+q,Y+8],[X+q*.9,Y+14]],1,1,SKIN[1]);p.stroke([[X-5,Y+1],[X-7,Y+8]],1.6,1.6,SKIN[3]);}
  else{p.limb([[X-1,Y-1,5],[X-6,Y-4,5.6]],{ramp:SKIN});for(const [i,[a,c]] of [[-17,-9],[-19,-5],[-19,-1],[-16,2.6]].entries())p.limb([[X-7,Y-6+i*2.6,2.4],[X+a,Y+c,2]],{ramp:SKIN,bias:.03});p.limb([[X-5,Y-8,2.4],[X-9,Y-13,2]],{ramp:SKIN});}
  p.blit(g);}
