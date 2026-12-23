"""8-bit soundtrack + one SFX per action, synthesised from timeline.json. Usage: python make_audio.py  -> render/audio.wav
Four-voice console model: pulse 1 (lead + SFX), pulse 2 (arp / echo), 4-bit triangle (bass), LFSR noise (drums + SFX)."""
import json, os, wave
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); TL=json.load(open(os.path.join(HERE,'timeline.json'),encoding='utf8'))
SR=44100; D=TL['duration']; B=TL['beats']; BEAT=60/TL['bpm']; N=int(round(D*SR))
mus=np.zeros(N+SR); sfx=np.zeros(N+SR); duck=np.ones(N+SR); side=np.zeros(N+SR)

# ---------- voices ----------
def hz(n): return 440*2**((n-69)/12)
def steps(x,n): return np.round(x*n)/n                                   # stair-stepped volume / pitch, the console sound
def phase(f,n): return np.cumsum(np.broadcast_to(f,(n,))/SR)
def pulse(f,n,duty=.25): return np.where(phase(f,n)%1<duty,1.,-1.)
def tri(f,n): p=phase(f,n)%1; return np.round((4*np.abs(p-.5)-1)*7.5)/7.5  # 16 levels up, 16 down
def _lfsr(short):
    r=1; o=[]
    for _ in range(93 if short else 32767):
        b=(r^(r>>(6 if short else 1)))&1; r=(r>>1)|(b<<14); o.append(1. if r&1 else -1.)
    return np.array(o)
LF={0:_lfsr(0),1:_lfsr(1)}
def noise(rate,n,short=0): return LF[short][(np.cumsum(np.broadcast_to(rate,(n,))/SR)).astype(int)%len(LF[short])]
def env(n,a=.002,d=None,hold=0.,end=0.):                                   # attack, then 16-step decay
    t=np.arange(n)/SR; d=d or n/SR
    e=np.clip(1-(t-a-hold)/max(d-a-hold,1e-4),end,1)*np.clip(t/a,0,1); return steps(e,15)
def sweep(a,b,n,curve=1.): return a*(b/a)**(np.linspace(0,1,n)**curve)
def put(buf,t,x,g):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    m=min(len(x),len(buf)-i); buf[i:i+m]+=x[:m]*g
def n_(s): return max(8,int(s*SR))
def add(a,b): o=np.zeros(max(len(a),len(b))); o[:len(a)]+=a; o[:len(b)]+=b; return o   # layers may differ in length

# ---------- music (own melody: E minor with a flat second for menace -> G major) ----------
def lead(b,note,beats,g=.13,duty=.25,buf=mus):
    n=n_(beats*BEAT*.92); t=np.arange(n)/SR; vib=1+.006*np.sin(2*np.pi*6*t)*(t>.14)
    x=pulse(hz(note)*vib,n,duty)*env(n,.002,n/SR*1.5); put(buf,b*BEAT,x,g); put(buf,(b+.75)*BEAT,x*.5,g*.42)   # one quiet dotted echo
def bass(b,note,beats,g=.24): n=n_(beats*BEAT*.9); put(mus,b*BEAT,tri(hz(note),n)*env(n,.002,n/SR*3),g)
def arp(b,notes,beats,g=.055):
    n=n_(beats*BEAT); k=(np.arange(n)/SR*30).astype(int)%len(notes); f=np.array([hz(x) for x in notes])[k]; put(mus,b*BEAT,pulse(f,n,.125)*env(n,.002,n/SR*1.6),g)
def kick(b,g=.36): n=n_(.13); put(mus,b*BEAT,tri(sweep(210,42,n,.55),n)*env(n),g)
def snare(b,g=.15): n=n_(.13); put(mus,b*BEAT,noise(9000,n)*env(n)+.5*tri(sweep(260,150,n),n)*env(n),g)
def hat(b,g=.045,l=.03): n=n_(l); put(mus,b*BEAT,noise(28000,n)*env(n),g)
CH={'Em':[52,55,59],'F':[53,57,60],'C':[48,52,55],'D':[50,54,57],'G':[55,59,62],'Am':[57,60,64],'Bm':[47,50,54],'B':[47,51,54]}
RT={'Em':40,'F':41,'C':36,'D':38,'G':43,'Am':45,'Bm':47,'B':35}
def groove(b0,chords,mel,drums=1.,busy=1):
    assert abs(sum(l for _,l in mel)-2*len(chords))<1e-6,(b0,sum(l for _,l in mel))
    for i,c in enumerate(chords):
        b=b0+i*2; r=RT[c]
        for j,o in enumerate([0,12,0,7]): bass(b+j*.5,r+o,.5)
        for j in range(4): arp(b+j*.5,[x+12 for x in CH[c]],.5)
        kick(b,.36*drums); kick(b+1.5,.2*drums) if busy else None; snare(b+1,.15*drums)
        for j in range(8 if busy else 4): hat(b+j*(.25 if busy else .5),.045*drums*(1 if j%2==0 else .6))
    b=b0
    for note,l in mel:
        if note: lead(b,note,l)
        b+=l
R=0
# hook, 0 - 3.33 s (beats 0-7): E minor leaning on the flat second, falling in blade-like jumps, no build-up
groove(0,['Em','F','Em','B'],[(88,.25),(R,.25),(83,.25),(79,.25),(76,.5),(77,.5), (81,.5),(77,.25),(76,.25),(72,.5),(77,.5), (79,.25),(76,.25),(83,.5),(82,.25),(83,.25),(88,.5), (87,.5),(83,.5),(78,1)],.9,1)
# SLOW, 3.73 - 9.17 s: a held low B (it wants to fall to E) and a heartbeat that slows while the blade goes in
def drone(t0,t1,note,g): n=n_(t1-t0); put(mus,t0,tri(hz(note),n)*np.minimum(1,np.minimum(np.arange(n)/600,(n-np.arange(n))/900)),g)
drone(B['slow'],B['bleed']-.06,35,.18)
for k,g in ((9.5,.3),(10.5,.3),(11.5,.28),(13,.3),(14.25,.26),(15.5,.26),(17,.24),(19.5,.3),(20.5,.28)): kick(k,g); kick(k+.3,g*.6)
def swell(t0,t1,notes,g): n=n_(t1-t0); put(mus,t0,pulse(np.array([hz(x) for x in notes])[(np.arange(n)/SR*30).astype(int)%len(notes)],n,.125)*steps(np.linspace(0,1,n)**1.5,15),g)
swell(B['fascia'],B['muscle']-.06,(59,60,66),.05); swell(B['guard']+.1,B['bleed']-.04,(59,63,66,69),.06)       # tension while the sheet holds, then into the drop
# emergency, beats 22-28: the full groove lands exactly on the first blood
groove(22,['Em','C','Am'],[(76,.25),(79,.25),(83,.5),(81,.25),(79,.25),(78,.5), (79,.75),(76,.25),(72,.5),(76,.5), (72,.25),(76,.25),(81,.5),(79,.25),(78,.25),(76,.5)],1.1)
arp(28,[59,63,66,69],1,.06); bass(28,35,1); kick(28,.36)
for j in range(4): snare(28+j/4,.05+.025*j)
# reversed energy and clot, beats 29-37: turns to the major
groove(29,['G','D','Em','C'],[(79,.5),(83,.5),(86,.75),(83,.25), (81,.5),(78,.25),(81,.25),(86,1), (83,.5),(79,.25),(76,.25),(79,.5),(83,.5), (84,.5),(83,.25),(79,.25),(76,1)],1.)
arp(37,[62,66,69],1,.045); lead(37,74,.5); lead(37.5,71,.5); bass(37,38,.5); bass(37.5,43,.5); kick(37,.3); snare(37.5,.1)
# macrophages, beats 38-42: breakdown, so the gulps read; last beat rolls into the rebuild
for i,c in enumerate(['C','Am']):
    arp(38+i*2,[x+12 for x in CH[c]],2,.055); bass(38+i*2,RT[c],1.5,.19)
    for j in range(4): hat(38+i*2+j*.5,.028)
arp(42,[62,66,69,74],1,.06); bass(42,38,1,.2)
for j in range(8): snare(42+j/8,.03+.011*j)
# muscle and skin, beats 43-52: groove returns and climbs
groove(43,['G','C','D','Em','D'],[(71,.5),(74,.5),(79,.75),(78,.25), (76,.5),(79,.5),(84,1), (81,.5),(78,.5),(74,.25),(78,.25),(81,.5), (83,.75),(79,.25),(76,.5),(79,.5), (78,.5),(81,.5),(86,1)])
# fascia, beats 53-62: thinner and busier, short stitched notes; opens up when the threads pull straight
groove(53,['Em','C','D'],[(76,.25),(83,.25),(76,.25),(83,.25),(79,.5),(83,.5), (76,.25),(84,.25),(76,.25),(84,.25),(79,.5),(84,.5), (78,.25),(86,.25),(78,.25),(86,.25),(81,.5),(86,.5)],.8)
groove(59,['C','D'],[(84,.5),(88,.5),(86,.25),(84,.25),(83,.5), (81,.5),(86,.5),(90,1)],1.05)
kick(63,.36); hat(63,.05,.25); bass(63,43,1); arp(63,[67,71,74,79],1,.06); lead(63,91,1,.1)
# result, beats 64-71: easy G major; last bar (72-73) turns minor again and opens straight into beat 0
groove(64,['G','C','G','D'],[(83,.5),(79,.5),(74,1), (76,.5),(79,.25),(81,.25),(84,1), (83,.5),(86,.5),(91,1), (90,.5),(86,.5),(81,1)],.75,0)
groove(72,['B'],[(78,.5),(83,.5),(87,.25),(83,.25),(87,.5)],.9)
# no music at all during the VHS rewind
i0,i1=int((B['rewind']-.02)*SR),int(B['slow']*SR); mus[i0:i1]*=np.r_[np.linspace(1,0,400),np.zeros(i1-i0-400)]
# total silence before the cut lands and while the slashes hang; applied to the finished mix
GAPS=[(.233,.3),(B['hold']+.013,B['open'])]

# ---------- SFX: one recipe per action name ----------
def zz(rate,n,d=None,short=0): return noise(rate,n,short)*env(n,.002,d)
def many(L,count,fn,jit=.3,seed=3):
    r=np.random.default_rng(seed); out=np.zeros(n_(L)+SR//2)
    for k in range(count): put(out,(k+jit*r.random())/count*L,fn(k/max(count-1,1),r),1)
    return out
def fx(name,L,t0=0.):
    n=n_(L); u=np.linspace(0,1,n)
    if name=='fall':   return .6*pulse(sweep(1500,320,n),n,.125)*steps(.25+.75*u,15)                         # falling whistle
    if name=='hit':    return 1.1*tri(sweep(240,38,n,.4),n)*env(n)+.9*zz(sweep(14000,1200,n),n,.22)          # body thud + noise crack
    if name=='schwing':return .5*pulse(sweep(900,3400,n,.5),n,.125)*env(n)+.35*zz(sweep(6000,30000,n),n)     # blade leaving
    if name=='bloom':  return .55*pulse(steps(sweep(520,170,n)/20,1)*20,n,.5)*env(n)                         # bruise / blood spreading
    if name=='lock':   return many(L,3,lambda u,r:pulse(hz(88 if u<1 else 93),n_(.05),.25)*env(n_(.05)),0)*.6  # reticle beeps
    if name=='crash':  return .55*pulse(sweep(140,1900,n,1.8),n,.25)*steps(u,15)+.45*noise(sweep(1500,26000,n),n)*steps(u**1.5,15)
    if name=='wipe':   return .8*noise(np.r_[sweep(4000,30000,n//2),sweep(30000,6000,n-n//2)],n)*steps(np.sin(np.pi*u),15)+.25*pulse(sweep(700,2200,n),n,.125)*env(n)
    if name=='rewind': f=sweep(300,2600,n)*(1+.35*np.sign(np.sin(2*np.pi*12*u*L/.4*1.0))); return .55*pulse(f,n,.125)*(.55+.45*np.sign(np.sin(2*np.pi*30*u*L)))+.3*noise(12000,n,1)*steps(1-u,15)
    if name=='descend':return .45*noise(sweep(900,5200,n),n)*steps(u,15)+.3*tri(sweep(160,70,n),n)
    if name=='thud':   return 1.2*tri(sweep(170,46,n,.5),n)*env(n)
    if name=='slice':  return .8*noise(sweep(20000,5000,n,.6),n)*env(n)*(.6+.4*np.sign(np.sin(2*np.pi*38*u*L)))+.6*tri(sweep(120,50,n),n)*env(n)
    if name=='snap':   return many(L,3,lambda u,r:add(pulse(sweep(2600-600*u,260,n_(.1)),n_(.1),.25)*env(n_(.1)),.6*zz(16000,n_(.05))),0)*.7  # vessel tearing: 3 zaps
    if name=='bubbles':return many(L,11,lambda u,r:tri(sweep(300+500*r.random(),900+700*r.random(),n_(.075)),n_(.075))*env(n_(.075)),.5)*.7  # water-drop blips
    if name=='ticks':  return many(L,8,lambda u,r:pulse(hz(84+[0,3,5,7,10,12,15,17][int(u*7)]),n_(.035),.5)*env(n_(.035)),0)*.5           # platelets snapping on
    if name=='zips':   return many(L,9,lambda u,r:pulse(sweep(600+300*u,2600,n_(.06)),n_(.06),.125)*env(n_(.06)),.2)*.5                  # fibrin threads
    if name=='settle': return .55*pulse(sweep(620,120,n),n,.5)*env(n)+.5*zz(2600,n,.18)                       # scab hardening
    if name=='blips':  return many(L,7,lambda u,r:pulse(sweep(1700,1100,n_(.05)),n_(.05),.25)*env(n_(.05)),.4)*.45                        # neutrophils arriving
    if name=='gulps':  return many(L,6,lambda u,r:add(tri(sweep(760,150,n_(.13),.7),n_(.13))*env(n_(.13)),.25*pulse(sweep(500,140,n_(.09)),n_(.09),.5)*env(n_(.09))),.25)*.8
    if name=='grow':   return .5*pulse(sweep(hz(57),hz(81),n)*(1+.03*np.sin(2*np.pi*9*u*L)),n,.25)*steps(np.sin(np.pi*u)**.6,15)
    if name=='weave':  return many(L,16,lambda u,r:zz(16000 if r.random()>.5 else 9500,n_(.03))+.7*pulse(800+320*u,n_(.03),.125)*env(n_(.03)),.1)*.5     # bone being laid: lower than the skin version
    if name=='rise':   return many(L,10,lambda u,r:pulse(hz([60,62,64,67,69,72,74,76,79,84][int(u*9)]),n_(.08),.25)*env(n_(.08)),0)*.5
    if name=='crunch': return many(L,6,lambda u,r:zz(5000+6000*r.random(),n_(.05),None,1),.4)*.6+0
    if name=='chime':  return many(L*.45,3,lambda u,r:pulse(hz([84,88,91][int(u*2)]),n_(.32),.5)*env(n_(.32)),0)*.45
    if name=='pull':   return .5*pulse(sweep(1500,180,n),n,.25)*env(n)+.35*noise(sweep(22000,2000,n),n)*env(n)
    # blood kit: the pour is a wet low bed, each spurt a short squirt, each landing a splat
    if name=='spurt':  return .7*noise(sweep(3000,15000,n,.5),n)*env(n)+.55*tri(sweep(190,620,n,.6),n)*env(n)+.25*pulse(sweep(700,240,n),n,.5)*env(n)
    if name=='pour':   # bed of noise that pulses on the beat + random wet blips riding on it
        t=np.arange(n)/SR; e=np.minimum(1,u*8)*np.minimum(1,(1-u)*5)*(.55+.45*np.exp(-((t/BEAT)%1)*3))
        return .5*noise(3800+1500*np.sin(2*np.pi*5*t),n)*steps(e,15)+.6*many(L,int(L*17),lambda u,r:tri(sweep(200+260*r.random(),520+520*r.random(),n_(.045)),n_(.045))*env(n_(.045)),.9,5)[:n]
    if name=='splat':  return .9*zz(sweep(9000,1400,n),n,.12)+.8*tri(sweep(300,55,n,.4),n)*env(n)+.3*many(L,5,lambda u,r:pulse(sweep(900,300,n_(.03)),n_(.03),.5)*env(n_(.03)),.8,9)[:n]
    if name=='drip':   return many(L,3,lambda u,r:tri(sweep(420+80*r.random(),1250,n_(.055)),n_(.055))*env(n_(.055)),.5,11)*.7
    # cleave kit
    if name=='cleave':                                                     # the 2 silent frames in front are a GAP; then a dry tick and a drop
        d=int((B['impact']-t0)*SR); m=n-d; o=1.2*tri(sweep(180,40,m,.5),m)*env(m); q=n_(.018); o[:q]+=.9*noise(32000,q); q=n_(.05); o[:q]+=.4*pulse(sweep(3600,900,q),q,.125)*env(q)
        return np.r_[np.zeros(d),o]
    if name=='volley':                                                     # nine blades at uneven gaps
        o=np.zeros(n+n_(.06))
        for k,at in enumerate((0,.07,.17,.24,.38,.47,.62,.70,.86)):
            q=n_(.03); i=int(at*n); o[i:i+q]+=(.8*noise(30000-1200*k,q)+.45*pulse(sweep(4200-250*k,1500,q),q,.125))*env(q)
        return o
    if name=='scan':   return many(L,6,lambda u,r:pulse(hz([88,84,79,76,71,64][int(round(u*5))]),n_(.11),.5)*env(n_(.11))**1.3,0)*.6    # one soft blip per layer, each lower
    if name=='strain': return .7*pulse(sweep(90,160,n)*(1+.02*np.sin(2*np.pi*30*u*L)),n,.25)*(.6+.4*np.sign(np.sin(2*np.pi*(18+14*u)*u*L)))*steps(.4+.6*u,15)
    if name=='clash':  return (.7*noise(sweep(15000,8000,n),n,1)*(.55+.45*np.sign(np.sin(2*np.pi*34*u*L)))+.35*pulse(sweep(2900,2300,n),n,.125)+.5*zz(26000,n,.06))*steps((1-u)**.8,15)
    if name=='creak':                                                      # muscle ends slipping back in uneven steps
        o=np.zeros(n+n_(.2))
        for k,(at,f) in enumerate(((0,112),(.3,96),(.46,104),(.8,78))):
            q=n_(.11); i=int(at*n); o[i:i+q]+=(.7*pulse(sweep(f,f*1.35,q)*(1+.05*np.sign(np.sin(np.arange(q)/SR*2*np.pi*46))),q,.25)+.25*noise(2600,q))*env(q)
        return o
    if name=='invert':                                                     # charge running backwards, held breath, then a major arpeggio exactly one beat later
        a=n_(.27); o=np.zeros(n+n_(.2)); o[:a]+=.6*pulse(sweep(1800,200,a),a,.125)*(.65+.35*np.sign(np.sin(2*np.pi*24*np.arange(a)/SR)))*steps(np.linspace(1,.3,a),15)
        for k,x in enumerate((67,71,74,79,83,86,91)):
            q=n_(.2 if k==6 else .1); i=int((BEAT+k*.062)*SR); o[i:i+q]+=(.5*pulse(hz(x),q,.25)*env(q))[:len(o)-i]
        return o
    if name=='strum':                                                      # eight plucked strings, each a step higher, sharp attack and ringing tail
        def pl(u_,r): q=n_(.17); f=hz([55,59,62,64,67,71,74,79][int(round(u_*7))]); return pulse(f*(1+.03*np.exp(-np.arange(q)/SR*60)),q,.25)*env(q)**1.6+.5*pulse(f*2,q,.125)*env(q)**3
        return many(L,8,pl,0)*.6
    raise KeyError(name)
GAIN={'cleave':.62,'volley':.5,'clash':.42,'slice':.5,'thud':.6,'snap':.45,'rewind':.42,'crash':.42,'wipe':.4,'spurt':.42,'splat':.45}
TINY={'scan':.5,'creak':.6,'strum':.45,'invert':.42,'ticks':.55,'zips':.5,'blips':.6,'gulps':.55,'weave':.6,'rise':.45,'drip':.55,'crunch':.45}        # strings of short clicks: loud enough to clear the music
BED={'pour':.26}                                                         # long beds: quiet, barely duck the music
SOLO={'strain':.42,'grow':.4,'settle':.4,'chime':.44}
for t,name,L in TL['sfx']:
    g={**GAIN,**TINY,**BED,**SOLO}.get(name,.3)
    if name=='grow' and t>B['settle']: g*=.55                              # the breath: softer
    x=fx(name,L,t); put(sfx,t,x,g)
    if name=='volley': put(side,t,x*np.linspace(.75,-.75,len(x)),g)                                                   # the volley sweeps from left to right
    i,j=int(t*SR),int((t+L)*SR)
    duck[i:j]=np.minimum(duck[i:j],.35 if name=='cleave' else .5 if name in GAIN else .9 if name in BED else .62 if name in TINY else .78)
k=np.hanning(1201); k/=k.sum(); duck=np.convolve(duck,k,'same')
gate=np.ones(N)
for a,b_ in GAPS: i,j=int(round(a*SR)),int(round(b_*SR)); gate[i:j]=0; gate[i-90:i]=np.linspace(1,0,90)
for b_ in (mus,sfx): b_[:SR]+=b_[N:N+SR]                                   # tails wrap round so the loop is seamless
if __name__=='__main__':
    x=(mus*duck+sfx)[:N]; x-=x.mean()
    k=10**(-15.2/20)/np.sqrt((x**2).mean()); c=10**(-2.8/20); lim=lambda y:np.where(np.abs(y)<.45,y,np.sign(y)*(.45+(c-.45)*np.tanh((np.abs(y)-.45)/(c-.45))))*gate
    st=np.stack([lim(k*(x+side[:N])),lim(k*(x-side[:N]))],1); x=lim(k*x); assert len(x)==N and np.isfinite(x).all()
    os.makedirs(os.path.join(HERE,'render'),exist_ok=True)
    with wave.open(os.path.join(HERE,'render','audio.wav'),'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype('<i2').tobytes())
    db=lambda y:20*np.log10(np.sqrt((y**2).mean())+1e-9)
    print(f'{len(x)/SR:.3f}s rms {db(x):.1f} peak {20*np.log10(np.abs(x).max()):.1f}')
    print('per second',[round(db(x[i*SR:(i+1)*SR]),1) for i in range(int(D))])
    print('silent gaps, peak',[float(np.abs(x[int(round(a*SR))+1:int(round(b_*SR))-1]).max()) for a,b_ in GAPS],'loop step',round(float(abs(x[0]-x[-1])),3))
    print('SFX vs ducked music, dB',[(t,nm,round(db(sfx[int(t*SR):int((t+L)*SR)])-db((mus*duck)[int(t*SR):int((t+L)*SR)]),1)) for t,nm,L in TL['sfx']])
    print('rewind gap, music only',round(db(mus[i0+400:i1]),1))
