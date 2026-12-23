// Freeze by one real tap on the sign over the group, then a loss with coins in hand. node studio/said-look-2026-12-23.mjs <url> <outDir>
import { createRequire } from 'node:module';
import { defaultProfile } from '../src/game/save.ts';
const { webkit } = createRequire(import.meta.url)('playwright');
const [url, out] = process.argv.slice(2), b = await webkit.launch();
for (const [locale, width, height] of [['ar', 390, 844], ['en', 320, 568]]) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, locale }), p = await c.newPage();
  await p.addInitScript((v) => localStorage.setItem('almo7areboon.save.v1', v), JSON.stringify({ ...defaultProfile(), enemyAge: 1, furthestBattle: 1, wins: 2, coins: 6000 }));
  await p.goto(url); await p.waitForTimeout(3000);
  const press = (re) => p.evaluate((src) => { const x = [...document.querySelectorAll('button')].find((e) => e.offsetParent && new RegExp(src, 'i').test(e.innerText)); x?.click(); return x?.innerText.trim() ?? null; }, re);
  await p.screenshot({ path: `${out}/said-${locale}-0.png` });
  for (let i = 0; i < 6; i++) { const t = await press('^\\s*(Play|Continue|Skip|Begin|تابع|العب|ابدأ|تخط)'); if (!t) break; await p.waitForTimeout(900); }
  await p.waitForTimeout(600); await p.screenshot({ path: `${out}/said-${locale}-1.png` });
  console.log(locale, 'goal', await p.evaluate(() => { const g = document.querySelector('.camp-goal'); const r = g?.getBoundingClientRect(); return g && [g.tagName, g.innerText, Math.round(r.width), Math.round(r.height)]; }));
  console.log('battle', await press('^\\s*.{0,3}\\s*(Battle|المعركة)')); await p.waitForTimeout(2500);
  const sign = () => p.evaluate(() => { const e = document.querySelector('#field-enemy[data-skill]:not([hidden]) .world-target-name'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, e.innerText, document.querySelector('#field-cue')?.innerText]; });
  let at = null; for (let i = 0; i < 260 && !(at = await sign()); i++) { if (i % 12 === 0) await p.touchscreen.tap(width * (locale === 'ar' ? .82 : .18), height * .955); await p.waitForTimeout(200); }
  console.log('sign', at); await p.screenshot({ path: `${out}/said-${locale}-2.png` });
  if (at) { await p.touchscreen.tap(at[0], at[1]); await p.waitForTimeout(350); } await p.screenshot({ path: `${out}/said-${locale}-3.png` });
  console.log('after the tap, sign asks for', await p.evaluate(() => document.querySelector('#field-enemy')?.dataset.skill ?? 'nothing'));
  for (let i = 0; i < 300; i++) { if (await p.evaluate(() => !!document.querySelector('.compact-result'))) break; await p.waitForTimeout(400); }
  await p.waitForTimeout(700); console.log('result', await p.evaluate(() => [...document.querySelectorAll('.compact-result button')].map((x) => x.innerText.trim()))); await p.screenshot({ path: `${out}/said-${locale}-4.png` }); await c.close();
}
await b.close();
