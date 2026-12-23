// The camp's goal line is a button: press it with a real tap and see what opens. node studio/camp-goal-look-2026-12-23.mjs <url> <outDir>
import { createRequire } from 'node:module';
import { defaultProfile } from '../src/game/save.ts';
const { webkit } = createRequire(import.meta.url)('playwright');
const [url, out] = process.argv.slice(2), b = await webkit.launch();
for (const [locale, width, height] of [['ar', 390, 844], ['en', 320, 568]]) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, locale }), p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((v) => { if (!localStorage.getItem('almo7areboon.save.v1')) localStorage.setItem('almo7areboon.save.v1', v); }, JSON.stringify({ ...defaultProfile(), enemyAge: 1, furthestBattle: 1, wins: 2, coins: 6000 }));
  await p.goto(url); await p.waitForTimeout(3000);
  const goal = () => p.evaluate(() => { const g = document.querySelector('.camp-goal'); if (!g || !g.offsetParent) return null; const r = g.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); return { tag: g.tagName, text: g.innerText, station: g.dataset.campStation, w: Math.round(r.width), h: Math.round(r.height), x, y, onTop: !!top && g.contains(top) }; });
  let g = null; const seen = [];
  const press = (re) => p.evaluate((src) => { const all = [...document.querySelectorAll('button')].filter((e) => e.offsetParent); const x = all.find((e) => new RegExp(src, 'i').test((e.innerText.trim() || e.ariaLabel || ''))); x?.click(); return x ? x.innerText.trim() || x.ariaLabel : 'NONE of: ' + all.map((e) => e.innerText.trim() || e.ariaLabel).join(' | '); }, re);
  for (const re of ['camp|معسكر|مخيّ?م|الدار|القلعة']) { seen.push(await press(re)); await p.waitForTimeout(1600); await p.screenshot({ path: `${out}/cg-${locale}-step${seen.length}.png` }); }
  g = await goal();
  console.log(locale, 'pressed', seen, '\ngoal', g); await p.screenshot({ path: `${out}/cg-${locale}-1.png` });
  if (g) { await p.touchscreen.tap(g.x, g.y); await p.waitForTimeout(900); console.log('after', (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 260)); await p.screenshot({ path: `${out}/cg-${locale}-2.png` }); }
  console.log('errors', errs); await c.close();
}
await b.close();
