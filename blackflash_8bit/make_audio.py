"""8-bit soundtrack + one SFX per action, synthesised from timeline.json. Usage: python make_audio.py  -> render/audio.wav
Four-voice console model: pulse 1 (lead + SFX), pulse 2 (arp / echo), 4-bit triangle (bass), LFSR noise (drums + SFX)."""
import json, os, wave
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); TL=json.load(open(os.path.join(HERE,'timeline.json'),encoding='utf8'))
SR=44100; D=TL['duration']; B=TL['beats']; BEAT=60/TL['bpm']; N=int(round(D*SR))
mus=np.zeros(N+SR); sfx=np.zeros(N+SR); duck=np.ones(N+SR)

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
# hook, 0 - 3.33 s (beats 0-7): E minor leaning on the flat second, no build-up
groove(0,['Em','F','Em','B'],[(76,.25),(R,.25),(76,.5),(71,.5),(74,.5), (77,.75),(76,.25),(72,.5),(69,.5), (71,.5),(76,.25),(79,.25),(83,.5),(82,.5), (81,.5),(78,.5),(75,1)],.9,1)
# SLOW, 3.73 - 9.17 s: a held low B (it wants to fall to E) and a heartbeat that slows while time stands still
def drone(t0,t1,note,g): n=n_(t1-t0); put(mus,t0,tri(hz(note),n)*np.minimum(1,np.minimum(np.arange(n)/600,(n-np.arange(n))/900)),g)
drone(B['slow'],B['spark']-2/30,35,.17); drone(B['spark'],B['bleed']-.04,35,.2)
for k,g in ((9.5,.3),(10.5,.3),(11.5,.28),(12.5,.26),(13.5,.26),(14.5,.24),(16,.22),(18.5,.24),(19.5,.3),(20.5,.3),(21.25,.3)): kick(k,g); kick(k+.3,g*.6)
n=n_(B['spark']-2/30-B['energy']); put(mus,B['energy'],pulse(np.array([hz(x) for x in (59,60,66)])[(np.arange(n)/SR*30).astype(int)%3],n,.125)*steps(np.linspace(0,1,n)**1.5,15),.06)   # tension arp swells into the gap
# bleeding, beats 22-27: full groove lands exactly when blood starts; healing force, beats 28-35: turns to the major
groove(22,['Em','C','Am'],[(83,.5),(79,.25),(76,.25),(78,.5),(79,.5), (76,.5),(72,.5),(74,.25),(76,.25),(79,.5), (81,.5),(76,.5),(72,.25),(74,.25),(75,.5)],1.1)
groove(28,['G','D','Em','C'],[(83,.5),(86,.5),(83,.25),(81,.25),(79,.5), (81,.75),(78,.25),(74,.5),(78,.5), (79,.5),(76,.5),(74,.25),(76,.25),(71,.5), (72,.5),(76,.5),(79,.75),(76,.25)],1.)
arp(36,[62,66,69],2,.045); lead(36,74,.5); lead(36.5,78,.5); lead(37,74,.5); lead(37.5,71,.5)                                    # two beats to step down
for q in (0,.5,1,1.5): bass(36+q,[38,42,40,43][int(q*2)],.5)
kick(36,.3); snare(36.5,.1); kick(37,.3); snare(37.5,.1)
# immune cells, beats 38-42: breakdown, so the gulps read; last beat rolls into the rebuild
for i,c in enumerate(['C','Am']):
    arp(38+i*2,[x+12 for x in CH[c]],2,.055); bass(38+i*2,RT[c],1.5,.19)
    for j in range(4): hat(38+i*2+j*.5,.028)
arp(42,[62,66,69,74],1,.06); bass(42,38,1,.2)
for j in range(8): snare(42+j/8,.03+.011*j)
# repair, beats 43-60: groove returns in G major and climbs a step at a time
groove(43,['G','D','Em','C'],[(74,.5),(79,.5),(78,.25),(79,.25),(81,.5), (78,1),(74,.5),(76,.5), (79,.5),(83,.5),(81,.25),(79,.25),(78,.5), (76,1),(79,.5),(81,.5)])
groove(51,['Am','D'],[(84,.5),(81,.5),(76,.25),(79,.25),(81,.5), (78,.75),(81,.25),(74,.5),(78,.5)])
groove(55,['G','D','C'],[(83,.5),(79,.25),(83,.25),(86,1), (84,.25),(83,.25),(81,.5),(78,.5),(81,.5), (84,.5),(88,.5),(86,.25),(84,.25),(86,.5)],1.05)
# remodel, beats 61-63: arrives on the tonic and lets go: one long note while the sacs breathe together
kick(61,.36); hat(61,.05,.25); bass(61,43,1.5); bass(62.5,38,.5); bass(63,43,1); arp(61,[67,71,74,79],3,.06); lead(61,91,1,.09); lead(62,86,.5,.1); lead(62.5,83,.5,.1); lead(63,86,1,.1)
for j in range(6): hat(61+j*.5,.03)
# result, beats 64-71: easy G major; last bar (72-73) turns minor again and opens straight into beat 0
groove(64,['G','C','G','D'],[(83,.5),(81,.25),(79,.25),(74,1), (76,.5),(79,.5),(81,1), (83,.75),(79,.25),(86,1), (81,.5),(78,.5),(74,1)],.75,0)
groove(72,['B'],[(75,.5),(78,.5),(81,.25),(82,.25),(83,.5)],.9)
# no music at all during the VHS rewind
i0,i1=int((B['rewind']-.02)*SR),int(B['slow']*SR); mus[i0:i1]*=np.r_[np.linspace(1,0,400),np.zeros(i1-i0-400)]
# two frames of total silence in front of each echo blast (music AND effects); applied to the finished mix
GAPS=[(B['flash'],B['flash']+2/30),(B['spark']-2/30,B['spark'])]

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
    # energy kit
    if name=='charge': return .6*pulse(sweep(200,1800,n,1.3),n,.125)*(.6+.4*np.sign(np.sin(2*np.pi*np.cumsum(14+16*u)/SR)))*steps(.25+.75*u,15)       # tremolo speeds up as it climbs
    if name=='echoblast':                                                 # the hit itself; the 2 silent frames in front of it are GAPS
        d=2/30 if abs(t0-B['flash'])<.02 else 0.; m=n_(L-d); v=np.linspace(0,1,m); o=1.3*tri(sweep(300,30,m,.5),m)*env(m)+.4*pulse(sweep(900,60,m,.45),m,.25)*env(m,.002,.3)
        for k,at in enumerate((0,.075,.135,.24,.36)):                       # stutter: uneven spacing, each burst darker and shorter
            q=n_(.055-.006*k); a=int(at*SR); o[a:a+q]+=(noise(26000-4000*k,q,1)*.75+noise(20000,q)*.5)*env(q)*(1-.14*k)
        return np.r_[np.zeros(int(round(d*SR))),o]
    if name=='crack':                                                      # six dry snaps, uneven, one per star spark
        o=np.zeros(n+n_(.06))
        for k,(at,a) in enumerate(((0,1),(.12,.55),(.21,.8),(.45,.6),(.58,.9),(.86,.5))):
            q=n_(.028); i=int(at*n); o[i:i+q]+=a*(zz(13000-1500*k,q)+.6*pulse(sweep(1400,300,q),q,.25)*env(q))
        return o
    if name=='ripple': return 1.1*tri(sweep(90,45,n)*(1+.22*np.sin(2*np.pi*11*u*L)),n)*steps(np.minimum(1,u*12)*(1-u)**.6,15)+.22*pulse(sweep(180,90,n)*(1+.22*np.sin(2*np.pi*11*u*L)),n,.5)*env(n)
    if name=='invert':                                                     # charge running backwards, held breath, then a major arpeggio exactly one beat later
        a=n_(.27); o=np.zeros(n+n_(.2)); o[:a]+=.6*pulse(sweep(1800,200,a),a,.125)*(.65+.35*np.sign(np.sin(2*np.pi*24*np.arange(a)/SR)))*steps(np.linspace(1,.3,a),15)
        for k,x in enumerate((67,71,74,79,83,86,91)):
            q=n_(.2 if k==6 else .1); i=int((BEAT+k*.062)*SR); o[i:i+q]+=(.5*pulse(hz(x),q,.25)*env(q))[:len(o)-i]
        return o
    if name=='strum':                                                      # eight plucked strings, each a step higher, sharp attack and ringing tail
        def pl(u_,r): q=n_(.17); f=hz([55,59,62,64,67,71,74,79][int(round(u_*7))]); return pulse(f*(1+.03*np.exp(-np.arange(q)/SR*60)),q,.25)*env(q)**1.6+.5*pulse(f*2,q,.125)*env(q)**3
        return many(L,8,pl,0)*.6
    raise KeyError(name)
GAIN={'echoblast':.5,'crack':.55,'hit':.55,'slice':.5,'thud':.6,'snap':.45,'rewind':.42,'crash':.42,'wipe':.4,'spurt':.42,'splat':.45}
TINY={'strum':.45,'invert':.42,'ticks':.55,'zips':.5,'blips':.6,'gulps':.55,'weave':.6,'rise':.45,'drip':.55,'crunch':.45}        # strings of short clicks: loud enough to clear the music
BED={'pour':.26}                                                         # long beds: quiet, barely duck the music
SOLO={'charge':.42,'ripple':.6,'grow':.4,'settle':.4,'chime':.36}
for t,name,L in TL['sfx']:
    g={**GAIN,**TINY,**BED,**SOLO}.get(name,.3)
    if name=='grow' and t>B['settle']: g*=.55                              # the breath: softer than the callus
    x=fx(name,L,t); put(sfx,t,x,g); i,j=int(t*SR),int((t+L)*SR)
    duck[i:j]=np.minimum(duck[i:j],.35 if name=='echoblast' else .5 if name in GAIN else .9 if name in BED else .62 if name in TINY else .78)
k=np.hanning(1201); k/=k.sum(); duck=np.convolve(duck,k,'same')
gate=np.ones(N)
for a,b_ in GAPS: i,j=int(round(a*SR)),int(round(b_*SR)); gate[i:j]=0; gate[i-90:i]=np.linspace(1,0,90)
for b_ in (mus,sfx): b_[:SR]+=b_[N:N+SR]                                   # tails wrap round so the loop is seamless
if __name__=='__main__':
    x=(mus*duck+sfx)[:N]; x-=x.mean()
    x*=10**(-15.2/20)/np.sqrt((x**2).mean()); c=10**(-2.8/20); x=np.where(np.abs(x)<.45,x,np.sign(x)*(.45+(c-.45)*np.tanh((np.abs(x)-.45)/(c-.45))))
    x=x*gate; assert len(x)==N and np.isfinite(x).all()
    os.makedirs(os.path.join(HERE,'render'),exist_ok=True)
    with wave.open(os.path.join(HERE,'render','audio.wav'),'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    db=lambda y:20*np.log10(np.sqrt((y**2).mean())+1e-9)
    print(f'{len(x)/SR:.3f}s rms {db(x):.1f} peak {20*np.log10(np.abs(x).max()):.1f}')
    print('per second',[round(db(x[i*SR:(i+1)*SR]),1) for i in range(int(D))])
    print('silent gaps, peak',[float(np.abs(x[int(round(a*SR))+1:int(round(b_*SR))-1]).max()) for a,b_ in GAPS],'loop step',round(float(abs(x[0]-x[-1])),3))
    print('SFX vs ducked music, dB',[(t,nm,round(db(sfx[int(t*SR):int((t+L)*SR)])-db((mus*duck)[int(t*SR):int((t+L)*SR)]),1)) for t,nm,L in TL['sfx']])
    print('rewind gap, music only',round(db(mus[i0+400:i1]),1))
