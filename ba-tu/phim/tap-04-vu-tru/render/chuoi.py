import sys
from PIL import Image
out,*f=sys.argv[1:]
fr=[int(x) for x in f]
W=324;H=576;S=Image.new('RGB',(W*6,H*((len(fr)+5)//6)))
import glob
base=sorted(glob.glob('render/frames/*.jpg'))
for i,k in enumerate(fr): S.paste(Image.open(base[k]).convert('RGB').resize((W,H)),(i%6*W,i//6*H))
S.save(f'render/xem/{out}.jpg',quality=88)
