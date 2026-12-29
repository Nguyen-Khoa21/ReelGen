"""Tay với không tới đích thì báo. python thieu_tay.py [ten...]"""
import sys; A=sys.argv[1:]; sys.argv=['x','khong']
import render as R; from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,pg,logs=R.mo(pw); print('Cảnh | tay thiếu bao nhiêu mét (lớn nhất) @ giây')
    for c in R.CANH:
        if A and c['ten'] not in A: continue
        d={}
        for f in range(c['f0'],c['f1'],4):
            pg.evaluate('()=>{window.__tay=[]}'); pg.evaluate('n=>{renderFrame(n,108,192,.3);return 0}',f)
            for k,m in pg.evaluate('()=>window.__tay'):
                if m>d.get(k,(0,))[0]: d[k]=(round(m,2),round((f-c['f0'])/30,1))
        if d: print(c['ten'],d)
