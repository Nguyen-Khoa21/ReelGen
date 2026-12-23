"""Loads the page and prints errors: python err.py"""
import sys, re, film_config
from playwright.sync_api import sync_playwright
src=open('render.py',encoding='utf-8').read(); args=re.search(r'launch\((.*?)\)\s*[\n;]',src,re.S)
with sync_playwright() as p:
    b=eval('p.chromium.launch('+args.group(1)+')'); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',str(e)[:300],(e.stack or '')[:500])); pg.on('console',lambda m:print('CON',m.type,m.text[:300]) if m.type=='error' else None); pg.on('requestfailed',lambda r:print('FAIL',r.url)); pg.on('response',lambda r:print(r.status,r.url) if r.status>=400 else None)
    pg.goto(f'http://localhost:{film_config.PORT}/index.html')
    for i in range(20):
        pg.wait_for_timeout(1000)
        if pg.evaluate('!!(window.READY||window.ready||window.renderFrame)'): print('ready',i); break
    b.close()
