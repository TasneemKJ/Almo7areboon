"""Look (Q6): the battle supplies choice says what it gives. Built dist served on 4561, WebKit 390x844, Arabic locale,
the blind critic's own taps (play 196,747; guard 322,810; supplies 338,610).
Writes studio/play/evidence/2026-12-08-food-choice-{open,zoom}.png."""
import subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]; OUT = ROOT / 'studio' / 'play' / 'evidence'
srv = subprocess.Popen(['python3', '-m', 'http.server', '4561', '-d', str(ROOT / 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(1)
    with sync_playwright() as p:
        b = p.webkit.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='ar')
        pg = ctx.new_page(); pg.goto('http://127.0.0.1:4561/'); pg.wait_for_timeout(3000)
        for x, y, w in [(196, 747, 3000), (322, 810, 2500), (322, 810, 1500), (338, 610, 900)]:
            pg.touchscreen.tap(x, y); pg.wait_for_timeout(w)
        pg.screenshot(path=str(OUT / '2026-12-08-food-choice-open.png'))
        el = pg.query_selector('#field-context [data-skill="food"]')
        print('button:', el and el.text_content(), '| visible:', el and el.is_visible())
        if el: el.screenshot(path=str(OUT / '2026-12-08-food-choice-zoom.png'))
        b.close()
finally:
    srv.terminate()
