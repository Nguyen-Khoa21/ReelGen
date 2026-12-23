// The Blood Shooter, second model: same person as the owner's drawing (dark spikes, long black mark, purple cowl, blood on joined hands), now with a face, sculpted light and real hands.
// Screen coordinates, 270 x 262. Joined fingertips sit at (128,172).
import {makePaint,INK} from './paint.js';
const SKIN=['#5a2c20','#9a5a40','#c98a62','#f0c08c','#fbdcae','#fff0d2'],HAIR=['#120a08','#26160c','#3d2614','#5e3d20','#8a6236'],ROBE=['#150932','#241256','#3a2484','#583fa6','#7a60c8','#a892ea'],RED=['#3c0406','#7d0206','#a80a12','#d8202a','#ff6a58'];
const C=128,mir=P=>P.map(([x,y,...r])=>[2*C-x,y,...r]);
const BACK=[[92,78,16,60,15,-4],[90,62,24,30,15,-4],[94,50,42,6,15,-4],[100,42,62,-22,15,-3],[110,36,90,-26,14,-2],[90,90,28,86,12,-4],[90,98,38,108,11,-4],[92,104,56,126,9,-3],
  [164,78,240,66,15,4],[166,62,238,28,15,4],[162,50,216,2,15,4],[156,42,196,-20,15,3],[146,36,168,-26,14,2],[166,90,228,90,12,4],[166,98,216,110,11,4],[164,104,200,128,9,3]];
const MID=[[100,60,48,40,12,-3],[98,72,42,72,11,-3],[106,48,74,10,12,-2],[156,60,210,42,12,3],[158,72,216,76,11,3],[150,48,184,8,12,2],[118,42,112,-8,12,-1],[138,42,146,-10,12,1],[128,40,130,2,10,0]];
const FRINGE=[[112,26,86,82,12,-9],[144,26,170,82,12,9],[110,24,89,108,11,-13],[146,24,168,106,11,13],[116,22,98,92,11,-7],[140,22,158,90,11,7],[120,20,109,84,10,-4],[136,20,149,80,10,4],[124,20,119,91,9.5,-2],[132,20,137,84,9.5,2],[128,18,127,72,8,0]];
const TOP=[[104,50,56,22,11,-4],[152,50,202,24,11,4],[110,42,70,-6,12,-4],[146,42,190,-8,12,4],[119,36,98,-20,12,-3],[137,36,160,-20,12,3],[128,40,130,-18,12,0]];
const WISP=[[90,84,40,70,5,-2],[90,70,34,48,5,-2],[166,84,216,60,5,2],[166,72,222,46,5,2],[92,100,48,116,5,-2],[164,98,206,120,5,2],[98,50,54,24,5,-2],[158,50,206,28,5,2]];
export function drawShooter(g,{fire=0,glow=0,blink=0,lift=0}={}){
  const p=makePaint(270,262);if(glow)p.S.glow=[128,170,120,glow];const up=P=>P.map(([a,b,...r])=>[a,b-lift,...r]),upL=([a,b,c,d,...r])=>[a,b-lift,c,d-lift,...r];
  for(const s of BACK)p.lock(upL(s),HAIR,{dim:1});
  // robe and its folds
  const robe=p.part([[-14,226],[14,206],[44,190],[74,174],[128,186],[182,174],[210,186],[242,200],[284,220],[284,280],[-14,280]],{ramp:ROBE,R:22,puff:.7,bias:-.04});
  const fold=(P,w,k)=>{p.stroke(P,1,1,k,{clip:robe,wm:w});p.stroke(mir(P),1,1,k,{clip:robe,wm:w});};
  fold([[66,190],[40,204],[20,232]],7,ROBE[1]);fold([[78,200],[58,220],[48,252]],8,ROBE[1]);fold([[92,208],[80,228],[76,256]],6,ROBE[1]);fold([[54,194],[26,212],[4,244]],3,ROBE[4]);fold([[84,206],[68,228],[62,256]],3,ROBE[4]);fold([[70,199],[52,216],[38,250]],2,ROBE[0]);
  // cowl: dark inside, neck, then the thick front roll comes after the face
  p.part([[74,136],[128,128],[182,136],[184,170],[128,192],[72,170]],{ramp:ROBE,R:10,bias:-.6});
  p.part(up([[106,138],[150,138],[153,184],[103,184]]),{ramp:SKIN,R:14,bias:-.34});
  for(const s of [-1,1]){const e=p.part(up([[C+s*38,102],[C+s*45,100],[C+s*49,107],[C+s*47,120],[C+s*42,129],[C+s*37,124]]),{ramp:SKIN,R:5,bias:-.08});p.stroke(up([[C+s*45,105],[C+s*45,114],[C+s*41,121]]),1,1,SKIN[1],{clip:e});}
  const face=p.part(up([[88,86],[90,66],[104,50],[128,46],[152,50],[166,66],[168,86],[167,108],[163,128],[153,146],[139,159],[128,162],[117,159],[103,146],[93,128],[89,108]]),{ramp:SKIN,R:17,puff:.75,
    post:(x,y,i)=>{y+=lift;const a=Math.abs(x-C);if(y>140&&a>22+(162-y)*.5)i=Math.min(i,2);if(a>26&&a<33+(y-128)*-.25&&y>126&&y<142&&x<C)i=Math.min(i,2);return i;}});
  const cl={clip:face},f=P=>up(P),st=(P,a,b,k,m)=>p.stroke(f(P),a,b,k,{clip:face,wm:m});
  for(const s of FRINGE)p.lock([s[0]-3,s[1]+6-lift,s[2]-3,s[3]+6-lift,s[4],s[5]],HAIR,{flat:SKIN[2],clip:face});                                // shadow the fringe throws on the forehead
  // eyes: heavy lids, dark red iris; they open and light up on the shot
  for(const s of [-1,1]){const ex=C+s*20.5,ey=108-lift,open=blink?0:fire?1.25:1;
    for(let y=-9;y<=9;y++)for(let x=-14;x<=14;x++){const u=x*s/11.5,X=ex+x,Y=ey+y;if(Math.abs(u)>1.04)continue;const top=(-3.6*Math.sqrt(Math.max(0,1-u*u))-u*1.5+.6)*open+(blink?1.6:0),bot=(3.2*Math.sqrt(Math.max(0,1-u*u*u*u))-u*1)*(blink?0:1)+(blink?2:0);
      let k=null;if(y>=top-2.2&&y<top)k=INK;else if(y>=top&&y<=bot&&!blink){const q=Math.hypot(x-(-s*1.2),(y-.2)*1.02);k=q<1.5?'#1a0406':q<4.1?(q>3.2?'#4a0a10':fire?(y>0?'#ff8a5a':'#ff3326'):(y>0?'#d04030':'#94161c')):y<top+1.3?'#cbb6b4':'#f8f0ea';if(Math.hypot(x+s*1.2-1.6,y+1.7)<1.05)k='#ffffff';}
      else if(y>bot&&y<bot+1.1&&Math.abs(u)<.9)k=SKIN[1];if(k)p.set(X,Y,k);}
    st([[ex-s*9,ey+lift+7],[ex,ey+lift+8.6],[ex+s*8,ey+lift+6.6]],1,1,SKIN[2]);const by=fire?2.6:0;st([[C+s*8,98.6+by],[C+s*19,94.6+by*.6],[C+s*34,95.4]],4.4,1.2,HAIR[1],4);st([[C+s*9,97.4+by],[C+s*20,93.6+by*.6]],1,1,HAIR[3]);}
  // the long black mark across the nose, as in the drawing
  st([[97,122.8],[111,121.4],[C-3,121.6]],3.4,5.4,'#0a0608',5);st([[159,122.8],[145,121.4],[C+3,121.6]],3.4,5.4,'#0a0608',5);st([[C-5,120.8],[C+5,120.8]],4,4,'#0a0608');st([[100,120],[118,119.4]],1,1,'#3a2a30');
  st([[C-3,112],[C-2.4,117]],1,1,SKIN[2]);st([[C-5,127],[C-6,133],[C-5,137]],1,2,SKIN[2]);st([[C+3,127],[C+4,133]],1.4,1.4,SKIN[4]);st([[C-5,137.4],[C-2.6,138.4]],1.5,1,SKIN[0]);st([[C+3,138.4],[C+5.4,137.4]],1,1.5,SKIN[0]);st([[C-2,139.6],[C+3,139.6]],1.6,1,SKIN[2]);
  if(fire){st([[114,149.4],[128,147.6],[143,149.4]],1.5,1.5,SKIN[0],3.4);st([[118,148.8],[139,148.8]],1,1,'#fff6ea');}else st([[114,150],[121,148.6],[128,149],[136,148.6],[142,150]],1,1,SKIN[0],2);
  st([[121,154.4],[128,155.4],[135,154.4]],1,1,SKIN[2],2);
  // hair over the face
  const cap=[[86,92],[80,74],[88,48],[106,30],[128,24],[150,30],[168,48],[176,74],[170,92],[164,72],[152,60],[128,56],[104,60],[92,72]];p.part(up(cap),{ramp:HAIR,R:14,bias:-.2,rim:HAIR[0]});
  for(const s of MID)p.lock(upL(s),HAIR);for(const s of WISP)p.lock(upL(s),HAIR);for(const s of FRINGE)p.lock(upL(s),HAIR);for(const s of TOP)p.lock(upL(s),HAIR,{soft:1});
  // front roll of the cowl
  const roll=p.part([[64,140],[76,134],[86,150],[104,168],[128,175],[152,168],[170,150],[180,134],[192,140],[202,166],[190,190],[164,207],[128,213],[92,207],[66,190],[54,166]],{ramp:ROBE,R:15,puff:.9});
  const rf=(P,w,k)=>{p.stroke(P,1,1,k,{clip:roll,wm:w});p.stroke(mir(P),1,1,k,{clip:roll,wm:w});};
  rf([[68,146],[78,168],[104,186],[124,192]],3.4,ROBE[1]);rf([[60,166],[76,186],[104,200]],2.6,ROBE[1]);rf([[72,150],[84,168],[104,180]],1.6,ROBE[4]);rf([[64,168],[78,184],[98,195]],1.4,ROBE[4]);
  // sleeves, then the hands pressed together
  for(const s of [-1,1]){const M=P=>s>0?P:mir(P),sl=p.part(M([[143,232],[154,222],[176,222],[206,240],[232,280],[140,280]]),{ramp:ROBE,R:10});p.stroke(M([[150,228],[160,244],[164,262]]),2,1,ROBE[1],{clip:sl});
    p.part(M([[131,175],[138,177],[143,188],[146,202],[150,214],[151,232],[148,270],[130,270]]),{ramp:SKIN,R:6,bias:-.24});                      // the other fingers, in shade behind the index
    const h=p.part(M([[128.6,173],[133,171.6],[136.4,176],[138,190],[140.4,203],[145,214],[146,230],[143,270],[128.6,270]]),{ramp:SKIN,R:7,bias:s<0?-.06:0});
    p.stroke(M([[131,188],[135,187.4]]),1,1,SKIN[2],{clip:h});p.stroke(M([[131,201],[138,199.6]]),1,1,SKIN[2],{clip:h});p.stroke(M([[133,172.8],[134,177]]),1,1,SKIN[5],{clip:h});
    p.part(M([[129,211],[131.6,207.6],[134.4,210],[136.6,219],[140,230],[143,244],[139,270],[129,270]]),{ramp:SKIN,R:4,bias:.02});p.stroke(M([[130.4,211],[132.4,210.4],[133,215]]),1,1,SKIN[5]);p.stroke(M([[130.6,222],[135,220.6]]),1,1,SKIN[2]);}
  p.stroke([[128,174],[128,236]],1,1,SKIN[0]);
  // blood: soaked fingertips, runs over the knuckles and down the wrists
  const run=(P,w)=>{p.stroke(P,w+1.6,2,RED[1]);p.stroke(P,w,1,RED[3]);};
  run([[122,176],[120,192],[116,206],[115,224]],3);run([[135,176],[137,196],[142,212],[143,226]],3);run([[128,176],[127,194],[129,214],[128,232]],2.6);run([[131.6,178],[133,190]],2);run([[125,178],[123.6,200]],2);
  for(let y=168;y<186;y++)for(let x=116;x<141;x++){const a=Math.abs(x+.5-128),e=8.4+1.6*Math.sin(y*1.7+(x<128?2:0)),lim=182+3.6*Math.sin(x*1.3);if(y>=171&&a<e&&a<(y-169)*2.4&&y<lim){const q=a>e-1.6?1:y>lim-1.8?1:(x<128?2:3);p.set(x,y,(Math.hypot(x-131.4,y-175)<1.5)?RED[4]:RED[q]);}}
  p.stroke([[128,173],[128,181]],1,1,RED[0]);
  p.blit(g);}
