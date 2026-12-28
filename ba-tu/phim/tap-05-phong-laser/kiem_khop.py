import json,subprocess,numpy as np,sys
sys.stdout.reconfigure(encoding='utf-8')
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','render/loi.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
e=20*np.log10(np.sqrt(np.convolve(a**2,np.ones(160)/160,'same')[::80])+1e-6); q=e<-42
W=json.load(open('words.json',encoding='utf-8')); bad=0
for i,w in enumerate(W[1:],1):
    if w['start']<W[i-1]['start'] or w['end']<=w['start']: print('thứ tự',i,w)
i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        if j-i>=24:
            t=j*.005; n=min(W,key=lambda w:abs(w['start']-t)); d=n['start']-t
            if abs(d)>.06: print(f"{t:.2f} chữ '{n['w']}' lệch {d:+.2f}"); bad+=1
        i=j
    else: i+=1
print('lệch:',bad)
