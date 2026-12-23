// 5x7 pixel font; each character = 7 rows, each row one base-32 digit (5 bits)
const G={A:'ehhvhhh',B:'uhhuhhu',C:'ehggghe',D:'uhhhhhu',E:'vgguggv'.replace(' ',''),F:'vgguggg',G:'ehgnhhe',H:'hhhvhhh',I:'e44444e',J:'11111he',
K:'hikokih',L:'ggggggv',M:'hrllhhh',N:'hpljhhh',O:'ehhhhhe',P:'uhhuggg',Q:'ehhhlid',R:'uhhukih',S:'fgge11u',T:'v444444',U:'hhhhhhe',V:'hhhhha4',
W:'hhhllrh',X:'hha4ahh',Y:'hha4444',Z:'v1248gv',0:'ehjlphe',1:'4c4444e',2:'eh1248v',3:'u11e11u',4:'hhhv111',5:'vggu11u',6:'egguhhe',7:'v124444',
8:'ehhehhe',9:'ehhf11e','-':'000v000','/':'112488g','%':'oq248bj'};
const ADV=6;
export function text(c,s,x,y,col,out){
  const draw=(ox,oy,k)=>{c.fillStyle=k;for(let i=0;i<s.length;i++){const g=G[s[i]];if(!g)continue;
    for(let r=0;r<7;r++){const b=parseInt(g[r],32);for(let q=0;q<5;q++)if(b>>(4-q)&1)c.fillRect(x+i*ADV+q+ox,y+r+oy,1,1);}}};
  if(out)for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]])draw(a,b,out);
  draw(0,0,col);
}
export function line(c,x0,y0,x1,y1,k,col){                          // Bresenham, drawn to fraction k
  x0|=0;y0|=0;x1|=0;y1|=0;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1),m=Math.round(n*k);c.fillStyle=col;
  for(let i=0;i<=m;i++)c.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1);
}
function icon(c,kind,x,y,out){
  const n=kind.length,left=kind[0]=='<';
  const tri=(ox,oy,k)=>{c.fillStyle=k;for(let i=0;i<n;i++)for(let q=0;q<5;q++){const h=9-2*q,px=left?x+i*6+4-q:x+i*6+q;c.fillRect(px+ox,y+q+oy,1,h);}};
  if(out)for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])tri(a,b,out);
  tri(0,0,'#ffffff');return n*6+3;
}
const AMBER='#f0c850',WHITE='#ffffff',OUT='#0a0808';
const plate=(c,x,y,w,h)=>{c.fillStyle='#ffffff';c.fillRect(x-1,y-1,w+2,h+2);c.fillStyle='#120c18';c.fillRect(x,y,w,h);};   // solid sign behind text on the busy outside view
export function drawHud(c,t,TL,target,outlined){
  c.clearRect(0,0,270,480);const out=outlined?OUT:null;
  for(const [a,b,ic,w,hx=12] of TL.hud)if(t>=a&&t<b){
    if(t-a<0.05)continue;                                             // 1-frame blink on change
    if(hx!==12)plate(c,hx-4,29,ic.length*6+w.length*ADV+9,17);const x=hx+icon(c,ic,hx,33,out);let px=x;
    for(const part of w.split(' ')){text(c,part,px,34,/^\d+$/.test(part)?AMBER:WHITE,out);px+=(part.length+1)*ADV;}
  }
  for(const [a,b,l1,l2,x,y,id] of TL.labels)if(t>=a&&t<b){
    const tg=target(id);if(!tg)continue;
    const grow=Math.min(1,(t-a)/0.1),gone=Math.max(0,(t-(b-0.14))/0.14);
    const all=(l1+l2).length,n=Math.floor(Math.max(0,t-a-0.05)/0.009)+1;  // ~110 characters per second: whole label up in a quarter second
    const full=gone>0?Math.floor(all*(1-gone)):Math.min(all,n);
    const w=Math.max(l1.length,l2.length)*ADV-1,bot=y+(l2?18:7);
    const sx=Math.round(Math.min(x+w,Math.max(x,tg[0]))),sy=tg[1]<y?y-5:bot+3;
    const k=gone>0?1-gone:grow;
    if(out)for(const [q,r] of [[1,0],[-1,0]])line(c,sx+q,sy+r,tg[0]+q,tg[1]+r,k,out);
    line(c,sx,sy,tg[0],tg[1],k,WHITE);
    if(k>=1){c.fillStyle='#120808';c.fillRect(tg[0]-2,tg[1]-2,5,5);c.fillStyle=WHITE;c.fillRect(tg[0]-1,tg[1]-1,3,3);}
    if(id==='ext'&&t-a>0.05&&gone<.6)plate(c,x-4,y-4,w+8,26);
    if(t-a>0.05){text(c,l1.slice(0,full),x,y,WHITE,out);if(l2&&full>l1.length)text(c,l2.slice(0,full-l1.length),x,y+11,AMBER,out);}
  }
}
