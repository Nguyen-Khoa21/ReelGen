"""Ghép ba giọng (kể, Bà Tư, Bé Bún) thành lời hoàn chỉnh: gọt khoảng lặng, chèn nhịp nghỉ, chỉnh âm lượng.
Ra: render/loi.wav, words.json, canh.json (mốc cắt cảnh), timing.json, render/captions.ass"""
import json, re, subprocess, sys, pathlib
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
FPS, SR = 30, 48000
G = 'am-thanh/goc/'
# (giọng, các câu theo thứ tự đọc). Số thứ hai của mỗi mục trong DONG là nhịp nghỉ SAU câu đó (giây).
KICH_BAN = {
 'ke': ["Bà Tư bị nhốt trong phòng đầy tia laser. Vậy mà bà cứ đứng rắc bột năng.",
  "Anh Phượt đi trước bà. Cái kính điệp viên, năm chục triệu.",
  "Anh lộn. Anh uốn. Anh né y như trong phim. Mà né trúng phóc một tia!",
  "Báo động hú. Cửa sắt sập xuống một nửa. Đụng thêm tia nữa là khỏi về.",
  "Bà Tư nhìn đồng hồ. Bốn giờ. Năm giờ phải có nồi chè, mà cửa thì ở tuốt đầu kia.",
  "Ông bảo vệ la: chạy lẹ lên bà ơi!",
  "Rồi bà bốc một nhúm bột năng, rắc nhẹ lên trời.",
  "Bột rơi tới đâu, tia laser hiện ra tới đó!",
  "Trên phim, tia nào cũng đỏ rực. Ngoài đời, nó chạy thẳng một mạch, không quẹo vô mắt mình, nên mình đâu có thấy.",
  "Gặp hột bột, nó văng tứ tung, văng vô mắt. Vậy là thấy! Y như tia nắng xiên qua khói bếp.",
  "Thấy rồi thì dễ ợt. Tia cao, bà chui. Tia thấp, bà bước qua. Như luồn dây phơi đồ.",
  "Tới chỗ anh Phượt, bà rắc thêm nhúm nữa. Một tia nằm ngay trước mũi ảnh!",
  "Bà để hũ bột xuống, gập ảnh lại như gập ghế bố, rồi đẩy tuốt ra cửa.",
  "Bốn giờ năm mươi lăm, nồi chè sôi. Bé Bún hỏi:", "Bà ngó vô giỏ. Hũ bột năng, còn nằm trong phòng laser.",
  "Rồi bà xách giỏ, chui vô phòng laser."],
 'ba': ["Chạy sao lẹ bằng ánh sáng.", "Đứng im nghe con.", "Để đó, còn xài được."],
 'bun': ["Ngoại, sao chè lỏng le vậy?"]}
TEMPO = {'ke': 1.15, 'ba': 1.08, 'bun': 1.0}
# cảnh (= số câu trong kịch bản), giọng, câu số, nghỉ sau câu, nghỉ riêng trong câu {chữ thứ mấy: giây}
DONG = [(1,'ke',0,.28,{}),(2,'ke',1,.28,{}),(3,'ke',2,.40,{1:.30,3:.30,9:.32}),(4,'ke',3,.28,{2:.26,8:.34}),(5,'ke',4,.26,{4:.28,6:.28}),(6,'ke',5,.24,{}),(7,'ba',0,.42,{}),
 (8,'ke',6,.36,{6:.26}),(9,'ke',7,.44,{}),(10,'ke',8,.40,{6:.38}),(11,'ke',9,.40,{12:.36}),(12,'ke',10,.36,{4:.28,8:.34,13:.34}),(13,'ke',11,.38,{8:.34}),(14,'ba',1,.36,{}),
 (15,'ke',12,.50,{4:.30,11:.28}),(16,'ke',13,.18,{}),(17,'bun',0,.42,{}),(18,'ke',14,.50,{3:.34}),(19,'ba',2,.42,{}),(20,'ke',15,1.1,{})]
# mốc cắt: tên cảnh, dòng thứ mấy trong DONG, chữ thứ mấy (từ 0), lệch khung hình
CAT = [('1a',0,0,0),('1b',0,9,-5),('2a',1,0,-6),('2b',1,5,-4),('3a',2,0,-5),('3b',2,2,-4),('3c',2,4,-4),('3d',2,10,-5),('4a',3,0,-4),('4b',3,3,-4),('4c',3,9,-5),
 ('5a',4,0,-5),('5b',4,5,-4),('5c',4,7,-4),('5d',4,13,-3),('6a',5,0,-5),('7a',6,0,-4),('8a',7,0,-6),('8b',7,7,-5),('9a',8,0,-6),('9b',8,4,-3),
 ('10a',9,0,-6),('10b',9,7,-5),('10c',9,14,-4),('11a',10,0,-6),('11b',10,7,-4),('11c',10,13,-5),('12a',11,0,-6),('12b',11,5,-5),('12c',11,9,-5),('12d',11,14,-5),
 ('13a',12,0,-6),('13b',12,9,-5),('14a',13,0,-5),('15a',14,0,-5),('15b',14,5,-4),('15c',14,12,-4),('16a',15,0,-6),('16b',15,8,-4),('17a',16,0,-3),('18a',17,0,-5),('18b',17,4,-5),('19a',18,0,-5),('20a',19,0,-5)]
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
SHOW = {'bốn giờ năm mươi lăm':'4 giờ 55'}; GLUE = ['Bà Tư', 'Anh Phượt', 'anh Phượt', 'đồng hồ', 'Bé Bún', 'bột năng', 'hũ bột', 'hột bột', 'tia laser', 'phòng laser', 'Cái kính điệp viên','Bà để hũ bột xuống', 'năm chục triệu', 'bảo vệ', 'cửa sắt', 'báo động', 'một nửa', 'nồi chè', 'ánh sáng', 'đỏ rực', 'tứ tung', 'khói bếp', 'tia nắng', 'ghế bố', 'phơi đồ', 'lỏng le', 'trúng phóc', 'dễ ợt', 'một mạch', 'xách giỏ', 'đầu kia']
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
        if w['w'][-1] in ',.?!:': ph.append(cur); cur=[]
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
