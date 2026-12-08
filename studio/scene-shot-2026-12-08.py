#!/usr/bin/env python3
"""Title, then a battle a few seconds in, at 2x on a 390x844 phone (asset placement pass)."""
import os, subprocess, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'studio', 'play', 'evidence')
p = subprocess.Popen(['npx','vite','preview','--host','127.0.0.1','--port','4313','--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(4)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
        pg = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, locale='ar', has_touch=True).new_page()
        pg.goto('http://127.0.0.1:4313/'); pg.wait_for_timeout(6000); pg.screenshot(path=f'{OUT}/2026-12-08-scene-title.png')
        btns = pg.evaluate("() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim().slice(0,30))")
        print('buttons', btns)
        pg.get_by_role('button', name='العب').click(); pg.wait_for_timeout(5000); pg.screenshot(path=f'{OUT}/2026-12-08-scene-play1.png')
        print('buttons2', pg.evaluate("() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim().slice(0,30))"))
        pg.wait_for_timeout(8000); pg.screenshot(path=f'{OUT}/2026-12-08-scene-play2.png')
        b.close()
finally:
    p.terminate()
