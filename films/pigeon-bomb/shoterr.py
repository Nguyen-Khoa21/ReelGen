"""Runs every shot at a few points and lists the ones that throw: python shoterr.py"""
import json, film_config
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']); pg=b.new_page()
    pg.on('pageerror',lambda e:print('ERR',str(e)[:200],(e.stack or '')[:300])); pg.goto(f'http://localhost:{film_config.PORT}/index.html'); pg.wait_for_function('window.ready === true',timeout=40000)
    S=json.load(open('shots.json',encoding='utf-8')); bad=0
    for s in S:
        for u in (0.02,0.5,0.97):
            f=int((s['start']+(s['end']-s['start'])*u)*30)
            r=pg.evaluate("f=>{try{window.renderFrame(f);return ''}catch(e){return (e.stack||String(e)).slice(0,260)}}",f)
            if r: print(s['name'][:40],u,r); bad+=1; break
    print('shots',len(S),'bad',bad); b.close()
