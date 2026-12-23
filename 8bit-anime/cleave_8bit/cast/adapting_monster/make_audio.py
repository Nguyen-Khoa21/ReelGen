"""8-bit soundtrack + SFX for "How Adapting to Cleave Works" (32.5 s, 144 bpm, 78 beats).
Four-voice console model: pulse 1 (lead + SFX), pulse 2 (arp / echo), 4-bit triangle (bass), LFSR noise (drums + SFX).
Music: original A-minor chiptune, different from the previous film.  Motif: a rising 4-note figure that
returns louder each time the hide grows tougher. SFX: one effect per visible action, all defined here."""
import json, os, wave
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); TL=json.load(open(os.path.join(HERE,'timeline.json'),encoding='utf8'))
TL['sfx']=json.load(open(os.path.join(HERE,'sfx.json'),encoding='utf8'))
SR=44100; D=TL['duration']; B=TL['beats']; BEAT=60/TL['bpm']; N=int(round(D*SR))
mus=np.zeros(N+SR); sfx=np.zeros(N+SR); duck=np.ones(N+SR); side=np.zeros(N+SR)

# ---------- voices ----------
def hz(n): return 440*2**((n-69)/12)
def steps(x,n): return np.round(x*n)/n                                   # stair-stepped volume / pitch
def phase(f,n): return np.cumsum(np.broadcast_to(f,(n,))/SR)
def pulse(f,n,duty=.25): return np.where(phase(f,n)%1<duty,1.,-1.)
def tri(f,n): p=phase(f,n)%1; return np.round((4*np.abs(p-.5)-1)*7.5)/7.5  # 16 levels
def _lfsr(short):
    r=1; o=[]
    for _ in range(93 if short else 32767):
        b=(r^(r>>(6 if short else 1)))&1; r=(r>>1)|(b<<14); o.append(1. if r&1 else -1.)
    return np.array(o)
LF={0:_lfsr(0),1:_lfsr(1)}
def noise(rate,n,short=0): return LF[short][(np.cumsum(np.broadcast_to(rate,(n,))/SR)).astype(int)%len(LF[short])]
def env(n,a=.002,d=None,hold=0.,end=0.):
    t=np.arange(n)/SR; d=d or n/SR
    e=np.clip(1-(t-a-hold)/max(d-a-hold,1e-4),end,1)*np.clip(t/a,0,1); return steps(e,15)
def sweep(a,b,n,curve=1.): return a*(b/a)**(np.linspace(0,1,n)**curve)
def put(buf,t,x,g):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    m=min(len(x),len(buf)-i); buf[i:i+m]+=x[:m]*g
def n_(s): return max(8,int(s*SR))
def add(a,b): o=np.zeros(max(len(a),len(b))); o[:len(a)]+=a; o[:len(b)]+=b; return o
def many(L,count,fn,jit=.3,seed=3):
    r=np.random.default_rng(seed); out=np.zeros(n_(L)+SR//2)
    for k in range(count): put(out,(k+jit*r.random())/count*L,fn(k/max(count-1,1),r),1)
    return out

# ---------- music: original A-minor chiptune, 144 bpm, 78 beats = 32.5 s ----------
# Motif: rising 4-note figure 64-67-69-72 (E4-G4-A4-C5), appears 3× growing louder
def lead(b,note,beats,g=.13,duty=.25,buf=mus):
    n=n_(beats*BEAT*.92); t=np.arange(n)/SR; vib=1+.006*np.sin(2*np.pi*6*t)*(t>.14)
    x=pulse(hz(note)*vib,n,duty)*env(n,.002,n/SR*1.5); put(buf,b*BEAT,x,g); put(buf,(b+.75)*BEAT,x*.5,g*.42)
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
def drone(t0,t1,note,g): n=n_(t1-t0); put(mus,t0,tri(hz(note),n)*np.minimum(1,np.minimum(np.arange(n)/600,(n-np.arange(n))/900)),g)
def swell(t0,t1,notes,g): n=n_(t1-t0); put(mus,t0,pulse(np.array([hz(x) for x in notes])[(np.arange(n)/SR*30).astype(int)%len(notes)],n,.125)*steps(np.linspace(0,1,n)**1.5,15),g)
R=0  # rest

# --- SECTION 1: hook, beats 0-8 (0-3.333 s): full groove, A minor, tense ---
# motif 1st appearance: rising figure 64-67-69-72 at the top of the Am bars (tense, urgent)
groove(0,['Am','G','F','Am'],[
    (64,.25),(67,.25),(69,.25),(72,.25),(71,.5),(69,.5),   # Am: motif rises then falls
    (67,.25),(65,.25),(64,.25),(62,.25),(60,.5),(62,.5),   # G: descend
    (60,.5),(R,.25),(62,.25),(64,.5),(65,.5),              # F: held + step up
    (64,.25),(67,.25),(69,.25),(72,.25),(69,.5),(67,.5),   # Am: motif again
    ],1.0,1)

# --- SECTION 2: slow replay, beats 9-11.88 (3.75-4.95 s): drone + heartbeat ---
drone(B['slow'],B['bleed']-.06,33,.15)                    # low A1 drone, waiting
for bk in (9.1,9.9,10.7,11.4): kick(bk,.24); kick(bk+.25,.12)   # slow double-kicks

# tension swell just before bleed
swell(B['keratin']-(B['keratin']-B['slow'])*.45,B['bleed']-.05,(57,60,64),.04)

# --- SECTION 3: bleed+clot sparse, beats ~12-18 (5.0-7.5 s): light arp, no drums ---
for b in (12,14,16):
    c='Am' if b!=14 else 'G'; arp(b,[x+12 for x in CH[c]],2,.040); bass(b,RT[c],2,.07)
for b in range(12,18): hat(b,.018)

# --- SECTION 4: macro-fibro-scar gentle, beats 18-27 (7.5-11.25 s) ---
# thin groove (not busy): slow melody, curious
groove(18,['Am','C','G'],[
    (60,.5),(R,.5),(62,.5),(60,.5),                        # Am: sparse
    (64,.75),(62,.25),(60,.5),(R,.5),                      # C: held
    (62,.5),(64,.5),(65,.5),(R,.5),                        # G: rising
    ],.55,0)                                               # beats 18-24
# beats 24-27 sparse (scar forming):
for b in (24,26): c='Am' if b==24 else 'G'; arp(b,[x+12 for x in CH[c]],2 if b==24 else 1,.035); bass(b,RT[c],2 if b==24 else 1,.08)
for b in range(24,27): hat(b,.016)

# --- SECTION 5: keratin building, beats 27-33 (11.25-13.75 s): groove, no busy drums ---
# motif 2nd appearance: 67-69-71-72 (brighter, slightly louder) in the G bar
groove(27,['Am','C','G'],[
    (57,.25),(60,.25),(64,.5),(67,.5),(64,.5),             # Am: low to high
    (67,.5),(69,.5),(72,.5),(71,.5),                       # C: mid climb
    (67,.25),(69,.25),(71,.25),(72,.25),(71,.5),(69,.5),   # G: motif 2 (brighter)
    ],.7,0)

# --- SECTION 6: bone full groove, beats 33-41 (13.75-17.083 s): full busy groove ---
groove(33,['Am','C','G','F'],[
    (57,.25),(60,.25),(64,.5),(67,.5),(64,.5),             # Am
    (67,.25),(69,.25),(72,.5),(71,.5),(69,.5),             # C
    (67,.25),(71,.25),(74,.5),(72,.5),(71,.5),             # G: build to cut2
    (69,.25),(67,.25),(65,.5),(64,.5),(60,.5),             # F: descend into cut2
    ],1.0,1)

# --- CUT2 music stop (around 17.083 s = beat 41) ---
i2a=int((B['cut2']-.08)*SR); i2b=int((B['cut2']+.26)*SR)
n2=i2b-i2a; mus[i2a:i2b]*=np.r_[np.linspace(1,0,n2//2),np.zeros(n2-n2//2)]

# --- SECTION 7: uneasy after crack, beats 42-46 (17.5-19.167 s) ---
groove(42,['Em','Am'],[
    (52,.5),(55,.5),(52,.5),(R,.5),                        # Em: unresolved, minor
    (57,.5),(55,.5),(52,.5),(R,.5),                        # Am: hanging
    ],.7,0)

# --- SECTION 8: rising through callus/newbone/plates, beats 46-60 (19.167-25.0 s) ---
groove(46,['Am','G','C','G'],[
    (57,.25),(60,.25),(62,.5),(64,.5),(67,.5),             # Am
    (67,.5),(69,.5),(67,.25),(65,.25),(64,.5),             # G
    (67,.25),(69,.25),(72,.5),(71,.5),(69,.5),             # C
    (67,.25),(71,.25),(74,.5),(72,.25),(71,.25),(69,.5),   # G: strong build
    ],1.0,1)
groove(54,['C','G','Am'],[
    (72,.5),(74,.5),(76,.5),(74,.5),                       # C: triumphant climb
    (74,.5),(72,.5),(71,.5),(69,.5),                       # G
    (69,.25),(72,.25),(74,.5),(72,.5),(71,.5),             # Am: motif preview
    ],1.1,1)

# --- CUT3 gap: handled by GAPS below ---

# --- SECTION 9: triumphant skid, beats 61-65 (25.417-27.083 s) ---
# motif 3rd appearance: 72-74-76-79 (C5-D5-E5-G5) = full major triumph
groove(61,['C','G'],[
    (72,.25),(74,.25),(76,.25),(79,.25),(76,.5),(74,.5),   # C: motif triumphant
    (74,.5),(72,.5),(71,.5),(69,.5),                       # G: resolve
    ],1.3,1)

# --- SECTION 10: victory outside, beats 65-73 (27.333-30.417 s) ---
groove(65,['C','G','Am','F'],[
    (72,.5),(74,.5),(76,.75),(74,.25),                     # C: broad
    (74,.5),(72,.5),(71,.5),(69,.5),                       # G
    (72,.25),(76,.25),(79,.5),(76,.5),(74,.5),             # Am: motif full
    (72,.5),(71,.5),(69,.5),(67,.5),                       # F: resolve downward
    ],1.1,0)

# --- SECTION 11: plates shed + reenter tension, beats 73-78 (30.417-32.5 s) ---
arp(73,[x+12 for x in CH['Am']],1,.035); bass(73,RT['Am'],1,.07); hat(73,.022); hat(73.5,.018)
arp(74,[x+12 for x in CH['Em']],1,.040); bass(74,RT['Em'],1,.09); kick(74,.22)
arp(75,[x+12 for x in CH['Am']],1,.045); bass(75,RT['Am'],1,.11); kick(75,.28); hat(75,.030); hat(75.5,.025)
# reenter: ascending motif fragment, urgent drive into the loop point
lead(76,60,.25,.10); lead(76.25,62,.25,.10); lead(76.5,64,.25,.12); lead(76.75,67,.25,.14)
bass(76,36,.5,.14); bass(76.5,40,.5,.14); kick(76,.32); kick(76.5,.20); hat(76,.038); hat(76.25,.030); hat(76.5,.038); hat(76.75,.030)
lead(77,64,.25,.14); lead(77.25,67,.25,.14); lead(77.5,69,.25,.16); lead(77.75,72,.25,.18)
bass(77,40,.5,.17); bass(77.5,44,.5,.17); kick(77,.36); kick(77.5,.22); snare(77,.12)
for j in range(8): hat(77+j*.125,.048)

# --- VHS rewind: silence music entirely ---
i0,i1=int((B['rewind']-.02)*SR),int(B['slow']*SR)
mus[i0:i1]*=np.r_[np.linspace(1,0,400),np.zeros(i1-i0-400)]

# --- pre-cut3 brief music gap ---
i3a=int((B['cut3']-.10)*SR); i3b=int(B['cut3']*SR)
mus[i3a:i3b]*=np.linspace(1,0,i3b-i3a)

# --- silence gates applied to full mix ---
GAPS=[(.233,.30),(24.90,25.00)]

# ---------- SFX: one recipe per visible action ----------
def zz(rate,n,d=None,short=0): return noise(rate,n,short)*env(n,.002,d)
def fx(name,L,t0=0.):
    n=n_(L); u=np.linspace(0,1,n)
    # --- original sample effects ---
    if name=='fall':    return .6*pulse(sweep(1500,320,n),n,.125)*steps(.25+.75*u,15)
    if name=='hit':     return 1.1*tri(sweep(240,38,n,.4),n)*env(n)+.9*zz(sweep(14000,1200,n),n,.22)
    if name=='schwing': return .5*pulse(sweep(900,3400,n,.5),n,.125)*env(n)+.35*zz(sweep(6000,30000,n),n)
    if name=='bloom':   return .55*pulse(steps(sweep(520,170,n)/20,1)*20,n,.5)*env(n)
    if name=='lock':    return many(L,3,lambda u_,r:pulse(hz(88 if u_<1 else 93),n_(.05),.25)*env(n_(.05)),0)*.6
    if name=='crash':   return .55*pulse(sweep(140,1900,n,1.8),n,.25)*steps(u,15)+.45*noise(sweep(1500,26000,n),n)*steps(u**1.5,15)
    if name=='wipe':    return .8*noise(np.r_[sweep(4000,30000,n//2),sweep(30000,6000,n-n//2)],n)*steps(np.sin(np.pi*u),15)+.25*pulse(sweep(700,2200,n),n,.125)*env(n)
    if name=='rewind':  f=sweep(300,2600,n)*(1+.35*np.sign(np.sin(2*np.pi*12*u*L/.4*1.0))); return .55*pulse(f,n,.125)*(.55+.45*np.sign(np.sin(2*np.pi*30*u*L)))+.3*noise(12000,n,1)*steps(1-u,15)
    if name=='descend': return .45*noise(sweep(900,5200,n),n)*steps(u,15)+.3*tri(sweep(160,70,n),n)
    if name=='thud':    return 1.2*tri(sweep(170,46,n,.5),n)*env(n)
    if name=='slice':   return .8*noise(sweep(20000,5000,n,.6),n)*env(n)*(.6+.4*np.sign(np.sin(2*np.pi*38*u*L)))+.6*tri(sweep(120,50,n),n)*env(n)
    if name=='snap':    return many(L,3,lambda u_,r:add(pulse(sweep(2600-600*u_,260,n_(.1)),n_(.1),.25)*env(n_(.1)),.6*zz(16000,n_(.05))),0)*.7
    if name=='bubbles': return many(L,11,lambda u_,r:tri(sweep(300+500*r.random(),900+700*r.random(),n_(.075)),n_(.075))*env(n_(.075)),.5)*.7
    if name=='ticks':   return many(L,8,lambda u_,r:pulse(hz(84+[0,3,5,7,10,12,15,17][int(u_*7)]),n_(.035),.5)*env(n_(.035)),0)*.5
    if name=='zips':    return many(L,9,lambda u_,r:pulse(sweep(600+300*u_,2600,n_(.06)),n_(.06),.125)*env(n_(.06)),.2)*.5
    if name=='settle':  return .55*pulse(sweep(620,120,n),n,.5)*env(n)+.5*zz(2600,n,.18)
    if name=='blips':   return many(L,7,lambda u_,r:pulse(sweep(1700,1100,n_(.05)),n_(.05),.25)*env(n_(.05)),.4)*.45
    if name=='gulps':   return many(L,6,lambda u_,r:add(tri(sweep(760,150,n_(.13),.7),n_(.13))*env(n_(.13)),.25*pulse(sweep(500,140,n_(.09)),n_(.09),.5)*env(n_(.09))),.25)*.8
    if name=='grow':    return .5*pulse(sweep(hz(57),hz(81),n)*(1+.03*np.sin(2*np.pi*9*u*L)),n,.25)*steps(np.sin(np.pi*u)**.6,15)
    if name=='weave':   return many(L,16,lambda u_,r:zz(16000 if r.random()>.5 else 9500,n_(.03))+.7*pulse(800+320*u_,n_(.03),.125)*env(n_(.03)),.1)*.5
    if name=='rise':    return many(L,10,lambda u_,r:pulse(hz([60,62,64,67,69,72,74,76,79,84][int(u_*9)]),n_(.08),.25)*env(n_(.08)),0)*.5
    if name=='crunch':  return many(L,6,lambda u_,r:zz(5000+6000*r.random(),n_(.05),None,1),.4)*.6
    if name=='chime':   return many(L*.45,3,lambda u_,r:pulse(hz([84,88,91][int(u_*2)]),n_(.32),.5)*env(n_(.32)),0)*.45
    if name=='pull':    return .5*pulse(sweep(1500,180,n),n,.25)*env(n)+.35*noise(sweep(22000,2000,n),n)*env(n)
    if name=='spurt':   return .7*noise(sweep(3000,15000,n,.5),n)*env(n)+.55*tri(sweep(190,620,n,.6),n)*env(n)+.25*pulse(sweep(700,240,n),n,.5)*env(n)
    if name=='pour':
        t=np.arange(n)/SR; e=np.minimum(1,u*8)*np.minimum(1,(1-u)*5)*(.55+.45*np.exp(-((t/BEAT)%1)*3))
        return .5*noise(3800+1500*np.sin(2*np.pi*5*t),n)*steps(e,15)+.6*many(L,int(L*17),lambda u_,r:tri(sweep(200+260*r.random(),520+520*r.random(),n_(.045)),n_(.045))*env(n_(.045)),.9,5)[:n]
    if name=='splat':   return .9*zz(sweep(9000,1400,n),n,.12)+.8*tri(sweep(300,55,n,.4),n)*env(n)+.3*many(L,5,lambda u_,r:pulse(sweep(900,300,n_(.03)),n_(.03),.5)*env(n_(.03)),.8,9)[:n]
    if name=='drip':    return many(L,3,lambda u_,r:tri(sweep(420+80*r.random(),1250,n_(.055)),n_(.055))*env(n_(.055)),.5,11)*.7
    # retained cleave-film effects (not used here but kept for completeness)
    if name=='cleave':
        d=int((B['impact']-t0)*SR); m=n-d; o=1.2*tri(sweep(180,40,m,.5),m)*env(m); q=n_(.018); o[:q]+=.9*noise(32000,q); q=n_(.05); o[:q]+=.4*pulse(sweep(3600,900,q),q,.125)*env(q)
        return np.r_[np.zeros(d),o]
    if name=='volley':
        o=np.zeros(n+n_(.06))
        for k,at in enumerate((0,.07,.17,.24,.38,.47,.62,.70,.86)):
            q=n_(.03); i=int(at*n); o[i:i+q]+=(.8*noise(30000-1200*k,q)+.45*pulse(sweep(4200-250*k,1500,q),q,.125))*env(q)
        return o
    if name=='scan':    return many(L,6,lambda u_,r:pulse(hz([88,84,79,76,71,64][int(round(u_*5))]),n_(.11),.5)*env(n_(.11))**1.3,0)*.6
    if name=='strain':  return .7*pulse(sweep(90,160,n)*(1+.02*np.sin(2*np.pi*30*u*L)),n,.25)*(.6+.4*np.sign(np.sin(2*np.pi*(18+14*u)*u*L)))*steps(.4+.6*u,15)
    if name=='clash':   return (.7*noise(sweep(15000,8000,n),n,1)*(.55+.45*np.sign(np.sin(2*np.pi*34*u*L)))+.35*pulse(sweep(2900,2300,n),n,.125)+.5*zz(26000,n,.06))*steps((1-u)**.8,15)
    if name=='creak':
        o=np.zeros(n+n_(.2))
        for k,(at,f) in enumerate(((0,112),(.3,96),(.46,104),(.8,78))):
            q=n_(.11); i=int(at*n); o[i:i+q]+=(.7*pulse(sweep(f,f*1.35,q)*(1+.05*np.sign(np.sin(np.arange(q)/SR*2*np.pi*46))),q,.25)+.25*noise(2600,q))*env(q)
        return o
    if name=='invert':
        a=n_(.27); o=np.zeros(n+n_(.2)); o[:a]+=.6*pulse(sweep(1800,200,a),a,.125)*(.65+.35*np.sign(np.sin(2*np.pi*24*np.arange(a)/SR)))*steps(np.linspace(1,.3,a),15)
        for k,x in enumerate((67,71,74,79,83,86,91)):
            q=n_(.2 if k==6 else .1); i=int((BEAT+k*.062)*SR); o[i:i+q]+=(.5*pulse(hz(x),q,.25)*env(q))[:len(o)-i]
        return o
    if name=='strum':
        def pl(u_,r): q=n_(.17); f=hz([55,59,62,64,67,71,74,79][int(round(u_*7))]); return pulse(f*(1+.03*np.exp(-np.arange(q)/SR*60)),q,.25)*env(q)**1.6+.5*pulse(f*2,q,.125)*env(q)**3
        return many(L,8,pl,0)*.6
    # --- new effects for "How Adapting to Cleave Works" ---
    if name=='impact':   # heavy sword hit on flesh: low thud + midrange crunch + noise spray
        return (1.3*tri(sweep(220,36,n,.45),n)*env(n) +
                .9*zz(sweep(16000,2000,n),n,.25) +
                .6*pulse(sweep(600,180,n),n,.25)*env(n))
    if name=='fat_slice':  # fat layer cut: lower and wetter than skin slice
        return (.75*noise(sweep(14000,3000,n,.5),n)*env(n)*(.6+.4*np.sign(np.sin(2*np.pi*22*u*L))) +
                .7*tri(sweep(90,38,n),n)*env(n) +
                .4*zz(5000,n,.12))
    if name=='deep_slice': # muscle cut: lowest and wettest
        return (.8*noise(sweep(10000,2000,n,.4),n)*env(n)*(.55+.45*np.sign(np.sin(2*np.pi*14*u*L))) +
                .9*tri(sweep(70,28,n),n)*env(n) +
                .5*zz(3000,n,.15))
    if name=='thwack':   # cut2 muffled hit on hardened keratin plate
        return (.9*tri(sweep(180,55,n,.5),n)*env(n) +
                .7*noise(sweep(8000,800,n,.6),n)*env(n,.002,.12) +
                .4*pulse(sweep(2200,400,n,.3),n,.5)*env(n))
    if name=='clang':    # cut3 metallic blade hits bone plate (less penetration)
        return (.8*noise(sweep(22000,6000,n,.7),n,1)*(.6+.4*np.sign(np.sin(2*np.pi*45*u*L))) +
                .6*pulse(sweep(3200,1800,n),n,.25)*env(n,.001,.18) +
                .5*tri(sweep(380,160,n,.4),n)*env(n))
    if name=='skid':     # long metallic skid with sparks (25.417-26.5 s)
        spark=many(L,int(L*18),lambda u_,r:zz(18000+8000*r.random(),n_(.025),None,1),.8)[:n]
        return (.6*noise(sweep(6000,2000,n),n,1)*(.55+.45*np.sign(np.sin(2*np.pi*(40-20*u)*u*L))) +
                .4*tri(sweep(2200,800,n),n)*steps((1-u)**.7,15) +
                spark*.5)
    if name=='clink':    # hard plate clacks: 5 descending metallic taps
        return many(L,5,lambda u_,r:add(zz(26000-4000*u_,n_(.035),None,1),
                    .55*pulse(sweep(4000-1500*u_,1600,n_(.04)),n_(.04),.25)*env(n_(.04))),.35)*.8
    if name=='plop':     # clot forming: soft wet plops (deeper than bubbles)
        return many(L,6,lambda u_,r:add(tri(sweep(620-200*u_,160,n_(.08),.6),n_(.08))*env(n_(.08)),
                    .6*zz(2800+1200*r.random(),n_(.05),.08)),.5)*.75
    if name=='tap_up':   # keratin taps: 8-note rising scale (like rise but sharper)
        notes=[60,62,64,67,69,71,74,76]
        return many(L,8,lambda u_,r:pulse(hz(notes[min(7,int(round(u_*7)))]),n_(.05),.5)*env(n_(.05)),0)*.55
    if name=='squelch':  # callus soft tissue: wet squish with low blips
        return (.7*zz(sweep(2200,600,n),n,.25) +
                .6*tri(sweep(140,55,n,.5),n)*env(n) +
                .4*many(L,5,lambda u_,r:tri(sweep(240+80*r.random(),80,n_(.06)),n_(.06))*env(n_(.06)),.4)[:n])
    # --- single hits, one per picture event ---
    if name=='gulp':    return add(tri(sweep(760,150,n,.7),n)*env(n),.25*pulse(sweep(500,140,n),n,.5)*env(n))
    if name=='layer':   # one horn layer locks on; each of the four is a step higher
        f=hz([57,60,64,69][min(3,int((t0-B['keratin'])/.38))]); return .6*pulse(f,n,.25)*env(n)+.6*zz(9000,n,.05)
    if name=='plate':   # one bone plate lands: hard clack with a short ring
        return .8*zz(18000,n,.04,1)+.6*pulse(sweep(2300,1500,n),n,.25)*env(n,.001,.09)+.7*tri(sweep(260,110,n,.5),n)*env(n)
    raise KeyError(name)

GAIN={'cleave':.62,'volley':.5,'clash':.42,'slice':.5,'thud':.6,'snap':.45,'rewind':.42,'crash':.42,'wipe':.4,'spurt':.42,'splat':.45,
      'impact':.6,'fat_slice':.5,'deep_slice':.5,'thwack':.55,'clang':.45,'skid':.38}
TINY={'scan':.5,'creak':.6,'strum':.45,'invert':.42,'ticks':.55,'zips':.5,'blips':.6,'gulps':.55,'weave':.6,'rise':.45,'drip':.55,'crunch':.45,
      'tap_up':.5,'clink':.55,'plop':.55,'squelch':.6,'gulp':.6,'layer':.42,'plate':.5}
BED={'pour':.26}
SOLO={'strain':.42,'grow':.4,'settle':.4,'chime':.44}
for t,name,L in TL['sfx']:
    g={**GAIN,**TINY,**BED,**SOLO}.get(name,.3)
    if name=='grow' and t>B['settle']: g*=.55
    x=fx(name,L,t); put(sfx,t,x,g)
    if name=='volley': put(side,t,x*np.linspace(.75,-.75,len(x)),g)        # volley sweeps right→left
    if name=='skid':   put(side,t,x*np.linspace(-.6,.6,len(x)),g)          # skid sweeps right→left
    i,j=int(t*SR),int((t+L)*SR)
    duck[i:j]=np.minimum(duck[i:j],.35 if name=='cleave' else .5 if name in GAIN else .9 if name in BED else .62 if name in TINY else .78)

k=np.hanning(1201); k/=k.sum(); duck=np.convolve(duck,k,'same')
gate=np.ones(N)
for a,b_ in GAPS: i,j=int(round(a*SR)),int(round(b_*SR)); gate[i:j]=0; gate[i-90:i]=np.linspace(1,0,90)
for b_ in (mus,sfx): b_[:SR]+=b_[N:N+SR]                   # tails wrap round for seamless loop

if __name__=='__main__':
    x=(mus*duck+sfx)[:N]; x-=x.mean()
    k=10**(-15.2/20)/np.sqrt((x**2).mean()); c=10**(-2.8/20); lim=lambda y:np.where(np.abs(y)<.45,y,np.sign(y)*(.45+(c-.45)*np.tanh((np.abs(y)-.45)/(c-.45))))*gate
    st=np.stack([lim(k*(x+side[:N])),lim(k*(x-side[:N]))],1); x=lim(k*x); assert len(x)==N and np.isfinite(x).all()
    os.makedirs(os.path.join(HERE,'render'),exist_ok=True)
    with wave.open(os.path.join(HERE,'render','audio.wav'),'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype('<i2').tobytes())
    db=lambda y:20*np.log10(np.sqrt((y**2).mean())+1e-9)
    print(f'length {len(x)/SR:.3f}s  rms {db(x):.1f} dB  peak {20*np.log10(np.abs(x).max()+1e-9):.1f} dBFS')
    print('per second (dB)',[round(db(x[i*SR:(i+1)*SR]),1) for i in range(int(D))])
    print('silent gaps peak',[float(np.abs(x[int(round(a*SR))+1:int(round(b_*SR))-1]).max()) for a,b_ in GAPS],'loop step',round(float(abs(x[0]-x[-1])),4))
    print('SFX vs ducked music dB',[(round(t,2),nm,round(db(sfx[int(t*SR):int((t+L)*SR)])-db((mus*duck)[int(t*SR):int((t+L)*SR)]),1)) for t,nm,L in TL['sfx']])
    print('rewind gap music only',round(db(mus[i0+400:i1]),1),'dB')
    # near-silence checks for rewind and cut2 music-stop
    print('cut2 music stop dB',round(db(mus[i2a:i2b]),1),'(should be near silence)')
    # loop seam continuity: last 10 and first 10 samples of gated output
    print('loop seam (last5,first5)',list(np.round(x[-5:],4)),list(np.round(x[:5],4)))
    # spectrogram saved as tiny PNG for visual check
    try:
        import matplotlib
        matplotlib.use('Agg')
        import matplotlib.pyplot as plt
        fig,axes=plt.subplots(2,1,figsize=(12,5))
        axes[0].plot(np.arange(N)/SR,x,linewidth=.3,color='steelblue'); axes[0].set_title('waveform'); axes[0].set_xlabel('time (s)'); axes[0].set_ylim(-1.1,1.1)
        axes[1].specgram(x,NFFT=2048,Fs=SR,noverlap=1536,cmap='inferno'); axes[1].set_title('spectrogram'); axes[1].set_ylabel('freq (Hz)'); axes[1].set_xlabel('time (s)')
        plt.tight_layout(); plt.savefig(os.path.join(HERE,'render','audio_check.png'),dpi=80); plt.close()
        print('spectrogram saved to render/audio_check.png')
    except Exception as e:
        print('spectrogram skipped:',e)
