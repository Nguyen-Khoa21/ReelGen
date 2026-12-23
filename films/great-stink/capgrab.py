import subprocess,os
from concurrent.futures import ThreadPoolExecutor
s=lambda t:sum(float(x)*m for x,m in zip(t.split(':'),(3600,60,1)))
os.makedirs('caps',exist_ok=True)
ev=[l.split(',',9) for l in open('captions.ass',encoding='utf-8') if l.startswith('Dialogue')]
fr=[int((s(e[1])+s(e[2]))/2*30) for e in ev]
def g(x):
    return subprocess.run(['ffmpeg','-y','-nostdin','-loglevel','error','-ss',f'{x/30:.4f}','-i','out.mp4','-frames:v','1','-vf','scale=360:640','-q:v','3',f'caps/{x:05d}.jpg']).returncode
with ThreadPoolExecutor(5) as ex: r=list(ex.map(g,fr))
print(len(fr),'cards, failures',sum(map(bool,r)))
