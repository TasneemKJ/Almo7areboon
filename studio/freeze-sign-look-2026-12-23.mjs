// Chapter 2, "choose an enemy, then Freeze": tap the sign itself, then Freeze. node studio/freeze-sign-look-2026-12-23.mjs <url> <outDir>
import { createRequire } from 'node:module';
import { defaultProfile } from '../src/game/save.ts';
const { webkit } = createRequire(import.meta.url)('playwright');
const [url, out] = process.argv.slice(2);
const b = await webkit.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'en' }), p = await c.newPage();
await p.addInitScript((v) => localStorage.setItem('almo7areboon.save.v1', v), JSON.stringify({ ...defaultProfile(), enemyAge: 1, furthestBattle: 1, wins: 1 }));
await p.goto(url); await p.waitForTimeout(3000);
for (let i = 0; i < 6; i++) { const hit = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.offsetParent && /^\s*(Play|Continue|Skip|Begin)/i.test(e.innerText)); x?.click(); return !!x; }); if (!hit) break; await p.waitForTimeout(1600); }
const sign = () => p.evaluate(() => { const e = document.querySelector('#field-enemy[data-teach-skill="true"]:not([hidden]) .world-target-name'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
let at = null;
for (let i = 0; i < 200 && !(at = await sign()); i++) { if (i % 6 === 0) await p.touchscreen.tap(70, 812); await p.waitForTimeout(300); }
console.log('sign at', at); if (at) { await p.touchscreen.tap(...at); await p.waitForTimeout(400); }
await p.screenshot({ path: `${out}/freeze-1.png` });
const freeze = await p.evaluate(() => { const e = document.querySelector('#field-context:not([hidden]) [data-skill="freeze"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.height]; });
console.log('freeze button', freeze); if (freeze) { await p.touchscreen.tap(freeze[0], freeze[1]); await p.waitForTimeout(500); }
await p.screenshot({ path: `${out}/freeze-2.png` });
console.log('sign still asking', !!(await sign())); await b.close();
