"""Ghép ba giọng (kể, Bà Tư, Bé Bún) thành lời hoàn chỉnh: gọt khoảng lặng, chèn nhịp nghỉ, chỉnh âm lượng.
Ra: render/loi.wav, words.json, canh.json (mốc cắt cảnh), timing.json, render/captions.ass"""
import json, re, subprocess, sys, pathlib
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
FPS, SR = 30, 48000
G = 'am-thanh/goc/'
# (giọng, các câu theo thứ tự đọc). Số thứ hai của mỗi mục trong DONG là nhịp nghỉ SAU câu đó (giây).
KICH_BAN = {
 'ke': ["Bà Tư đang trôi tuốt ngoài vũ trụ. Vậy mà bà cứ ném khoai lang, từng củ một.",
  "Anh Phượt trôi trước bà. Bộ đồ phi hành gia, ba trăm tỷ.",
  "Anh bơi ếch. Anh bơi sải. Bơi muốn xỉu, mà vẫn y chỗ cũ.",
  "Bà Tư nhìn đồng hồ. Bốn giờ. Năm giờ phải có cà ri, mà con tàu thì cách hai chục thước.",
  "Trong tàu có người la: bơi mạnh lên bà ơi!",
  "Rồi bà quay lưng lại phía tàu, ném một củ khoai ra trước.",
  "Củ khoai bay tới. Còn bà thì trôi lui, về phía tàu!",
  "Ngoài này không có nước, không có gió, quạt tay cỡ nào cũng vô ích. Muốn đi, phải có cái để đẩy.",
  "Bà đẩy củ khoai, thì củ khoai đẩy bà lại. Tên lửa cũng y chang, chỉ khác là nó ném khói.",
  "Một củ thì bà trôi chậm rì. Nhưng ở đây không có gì cản. Ném hai chục củ, là mau gần bằng người đi bộ.",
  "Ngang anh Phượt, bà nắm chân ảnh kéo theo. Mà khoai thì hết sạch.",
  "Ba lô hai chục ký, bà đạp một cái. Đồ càng nặng, đẩy càng mạnh. Hai người vèo thẳng vô cửa tàu!",
  "Bốn giờ năm mươi lăm, nồi cà ri sôi. Bé Bún hỏi:", "Bà ngó ra cửa sổ.", "Rồi bà xách giỏ, đi ra vũ trụ."],
 'ba': ["Có nước đâu mà bơi.", "Đưa ba lô đây con.", "Để đó, còn xài được."],
 'bun': ["Ngoại, cà ri sao không có khoai?"]}
TEMPO = {'ke': 1.15, 'ba': 1.08, 'bun': 1.0}
# cảnh, giọng, câu số, nghỉ sau câu, nghỉ riêng trong câu {chữ thứ mấy: giây}
DONG = [(1,'ke',0,.28,{}),(2,'ke',1,.26,{}),(3,'ke',2,.42,{2:.34,5:.40}),(4,'ke',3,.26,{4:.26,6:.28}),(5,'ke',4,.24,{}),(5,'ba',0,.42,{}),
 (6,'ke',5,.34,{}),(7,'ke',6,.42,{3:.34}),(8,'ke',7,.40,{14:.34}),(9,'ke',8,.40,{9:.38}),(10,'ke',9,.40,{6:.34,13:.28}),(11,'ke',10,.30,{8:.34}),(11,'ba',1,.36,{}),
 (12,'ke',11,.50,{8:.36,14:.34}),(13,'ke',12,.18,{}),(13,'bun',0,.42,{}),(14,'ke',13,.50,{}),(14,'ba',2,.42,{}),(14,'ke',14,1.1,{})]
# mốc cắt: tên cảnh, dòng thứ mấy trong DONG, chữ thứ mấy (từ 0), lệch khung hình
CAT = [('1a',0,0,0),('1b',0,12,-6),('2a',1,0,-6),('2b',1,5,-3),('3a',2,0,-5),('3b',2,6,-4),
 ('4a',3,0,-5),('4b',3,5,-3),('4c',3,7,-3),('4d',3,13,-3),('5a',4,0,-5),('5b',5,0,-5),('6a',6,0,-6),
 ('7a',7,0,-6),('7b',7,4,-4),('8a',8,0,-6),('8b',8,15,-4),('9a',9,0,-6),('9b',9,10,-4),('10a',10,0,-6),('10b',10,7,-4),('10c',10,14,-4),
 ('11a',11,0,-6),('11b',11,9,-4),('11c',12,0,-5),('12a',13,0,-6),('12b',13,9,-4),('12c',13,15,-4),
 ('13a',14,0,-6),('13b',14,9,-3),('13c',15,0,-2),('14a',16,0,-5),('14b',17,0,-4),('14c',18,0,-5)]
def load(p):
    r = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).copy()
def atempo(x,t):
    if t==1: return x
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={t}','-f','f32le','-'],input=x.tobytes(),capture_output=True,check=True).stdout,np.float32).copy()
bare = lambda s: re.sub(r'[^\w]','',s.lower())
AU, CAU = {}, {}
for v, cau in KICH_BAN.items():
    a = AU[v] = load(G+v+'.mp3'); tag, ws = False, []
    for w in json.load(open(G+v+'.json',encoding='utf-8'))['words']:
        if w['type']!='word': continue
        if w['text'].startswith('['): tag = True
        if not tag: ws.append([w['text'],w['start'],w['end']])
        if w['text'].endswith(']'): tag = False
    script = ' '.join(cau).split(); assert [bare(w[0]) for w in ws]==[bare(s) for s in script], v
    for w, s in zip(ws, script): w[0] = s   # dấu câu theo kịch bản, giọng đọc có thể thêm dấu than
    # khoảng lặng thật trong file, đo theo mức to từng 10 ms
    h = SR//100; e = 20*np.log10(np.sqrt(np.convolve(a**2,np.ones(h*2)/(h*2),'same')[::h])+1e-6); q = e < e.max()-36
    sil, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if j-i >= 7: sil.append((i/100,j/100))
            i = j
        else: i += 1
    for k, w in enumerate(ws):       # kéo mốc chữ về đúng mép khoảng lặng
        for s, t in sil:
            if abs(w[1]-t)<.3 and s<w[1]+.05 and (k==0 or t>ws[k-1][1]+.05) and t<w[2]: 
                if k==0 or abs(ws[k-1][2]-s)<.6: w[1]=t; 
                if k and s>ws[k-1][1]+.05: ws[k-1][2]=min(ws[k-1][2],s) if ws[k-1][2]>s else ws[k-1][2]
                break
    if ws[-1][2] > len(a)/SR: ws[-1][2] = len(a)/SR
    k = 0; CAU[v] = []
    for c in cau: n = len(c.split()); CAU[v].append((ws[k:k+n],sil)); k += n
def lufs(x):
    e = subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode('utf-8','ignore')
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
GAIN = {v: 10**((-17-lufs(a)+(0 if v=='ke' else 1 if v=='ba' else 0))/20) for v,a in AU.items()}
KEEP = {'.':.24,'?':.26,':':.18,',':.13}
out, words, T = [np.zeros(int(.10*SR),np.float32)], [], .10
def fade(x):
    n = int(.006*SR); x = x.copy(); r = np.linspace(0,1,n); x[:n]*=r; x[-n:]*=r[::-1]; return x
for d,(canh,v,c,nghi,rieng) in enumerate(DONG):
    ws, sil = CAU[v][c]; a, tp = AU[v], TEMPO[v]
    A = max(0,ws[0][1]-.05); B = ws[-1][2]
    nxt = [s for s,t in sil if s>ws[-1][1]+.08]; B = min(nxt[0]+.05,len(a)/SR) if nxt and nxt[0]<B+.45 else min(B+.05,len(a)/SR)
    pos = A
    for k in range(len(ws)):
        last = k==len(ws)-1; w0 = pos if k==0 else None
        end = B if last else None
        if not last:
            gap = [(s,t) for s,t in sil if s>ws[k][1]+.04 and t<=ws[k+1][1]+.06 and t>s]
            want = rieng.get(k,KEEP.get(ws[k][0][-1]))
        if last or (gap and want is not None):
            cut = B if last else gap[-1][0]+.03
            x = atempo(fade(a[int(pos*SR):int(cut*SR)]),tp)*GAIN[v]
            for u in range(len(words)-1,-1,-1):
                if words[u].get('_p')!=len(out): break
            out.append(x)
            base = T
            for u in seg if k and 'seg' in globals() and seg else []: u['start']=base+(u['_s']-pos)/tp; u['end']=base+(u['_e']-pos)/tp
            words.append({'w':ws[k][0],'v':v,'d':d,'canh':canh,'start':base+(ws[k][1]-pos)/tp,'end':base+(min(ws[k][2],cut)-pos)/tp}); seg=[]
            T += len(x)/SR
            g = nghi if last else want-.05
            out.append(np.zeros(int(g*SR),np.float32)); T += int(g*SR)/SR
            if not last: pos = gap[-1][1]-.02
        else:
            u = {'w':ws[k][0],'v':v,'d':d,'canh':canh,'_s':ws[k][1],'_e':ws[k][2]}
            if k==0: seg=[]
            seg.append(u); words.append(u)
for w in words: w.pop('_s',None); w.pop('_e',None); w['start']=round(float(w['start']),3); w['end']=round(float(w['end']),3)
frames = round(T*FPS); y = np.concatenate(out); y = np.pad(y,(0,max(0,int(frames/FPS*SR)-len(y))))[:int(frames/FPS*SR)]
pathlib.Path('render').mkdir(exist_ok=True)
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'highpass=f=75,volume={-14-lufs(y):.2f}dB,alimiter=limit=0.84:attack=2:release=40:level=disabled','-ac','2','-c:a','pcm_s16le','render/loi.wav'],input=y.astype(np.float32).tobytes(),check=True)
W = lambda d,k: [w for w in words if w['d']==d][k]
cuts = [{'ten':n,'f0':0 if i==0 else round(W(d,k)['start']*FPS)+o} for i,(n,d,k,o) in enumerate(CAT)]
for i,c in enumerate(cuts): c['f1'] = cuts[i+1]['f0'] if i+1<len(cuts) else frames
json.dump(words,open('words.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
json.dump(cuts,open('canh.json','w'),indent=0); json.dump({'fps':FPS,'frames':frames},open('timing.json','w'))
# ---- phụ đề: người kể trắng, Bà Tư vàng, Bé Bún hồng
SHOW = {'bốn giờ năm mươi lăm':'4 giờ 55'}; GLUE = ['Bà Tư','Anh Phượt','anh Phượt','đồng hồ','Bé Bún','vũ trụ','khoai lang','phi hành gia','ba trăm tỷ','bơi ếch','bơi sải','cà ri','con tàu','hai chục thước','củ khoai','quay lưng','quạt tay','vô ích','trôi lui','tên lửa','y chang','chậm rì','hai chục củ','đi bộ','hết sạch','ba lô','hai chục ký','cửa tàu','cửa sổ','xách giỏ','y chỗ cũ','muốn xỉu']
def display(ws):
    r,i=[],0
    while i<len(ws):
        for p,t in [*SHOW.items(),*[(g,None) for g in GLUE]]:
            q=p.lower().split(); s=ws[i:i+len(q)]
            if [bare(x['w']) for x in s]==q:
                l=s[-1]['w']; tail=l[len(l.rstrip('.?,:')):]; ww=(t+tail) if t else ' '.join(x['w'] for x in s)
                if t and s[0]['w'][0].isupper(): ww=ww[0].upper()+ww[1:]
                r.append({'w':ww,'start':s[0]['start'],'end':s[-1]['end'],'n':len(q)}); i+=len(q); break
        else: r.append({**ws[i],'n':1}); i+=1
    return r
def chunk(ws,ms=5,mc=18):
    ph,cur,res=[],[],[]
    for w in ws:
        cur.append(w)
        if w['w'][-1] in ',.?:': ph.append(cur); cur=[]
    if cur: ph.append(cur)
    fit=lambda c:(sum(x['n'] for x in c)<=ms and len(' '.join(x['w'] for x in c))<=mc) or len(c)==1
    for p in ph:
        n=len(p); cost=[0]+[1e9]*n; pr=[0]*(n+1)
        for j in range(1,n+1):
            for i in range(j):
                if fit(p[i:j]):
                    k=cost[i]+100+(mc-len(' '.join(x['w'] for x in p[i:j])))**2*.5
                    if k<cost[j]: cost[j],pr[j]=k,i
        c,j=[],n
        while j: c.append((pr[j],j)); j=pr[j]
        res+=[p[a:b] for a,b in reversed(c)]
    return res
ts=lambda s:f"{int(s//3600)}:{int(s%3600//60):02d}:{s%60:05.2f}"
caps=[]
for d,(canh,v,*_) in enumerate(DONG):
    for c in chunk(display([w for w in words if w['d']==d])): caps.append({'t':' '.join(x['w'] for x in c),'v':v,'s':c[0]['start'],'e':c[-1]['end']+.25})
for i,c in enumerate(caps):
    if i+1<len(caps): c['e']=caps[i+1]['s'] if caps[i+1]['s']-c['e']<.12 else c['e']
caps[0]['s']=0
st=lambda n,c:f'Style: {n},Segoe UI Black,70,{c},{c},&H00261A23,&H66000000,0,0,0,0,100,100,0,0,1,5,2,5,60,60,0,1'
ass=['[Script Info]','ScriptType: v4.00+','PlayResX: 1080','PlayResY: 1920','WrapStyle: 2','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
 st('ke','&H00FFFFFF'),st('ba','&H005AD2FF'),st('bun','&H00D9B4FF'),'','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
for c in caps: ass.append(f"Dialogue: 0,{ts(c['s'])},{ts(min(c['e'],frames/FPS))},{c['v']},,0,0,0,,{{\\pos(540,1370)}}{{\\fscx90\\fscy90\\t(0,66,\\fscx100\\fscy100)}}{c['t']}")
open('render/captions.ass','w',encoding='utf-8').write('\n'.join(ass)+'\n')
print(f'{frames} khung = {frames/FPS:.2f}s, {len(words)} chữ, {len(caps)} phụ đề')
for c in cuts: print(c['ten'],c['f0'],f"{(c['f1']-c['f0'])/FPS:.2f}s",end=' | ')
if '-v' in sys.argv:
    print()
    for c in caps: print(f"{c['s']:6.2f} {c['e']-c['s']:.2f} {c['v']:3} {c['t']}")
