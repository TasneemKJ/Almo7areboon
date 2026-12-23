// Each chapter as a player who has not moved camp sees it. node studio/chapter-places-look-2026-12-23.mjs <url> <outDir>
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const r = createRequire(import.meta.url); let pw; try { pw = r('playwright'); } catch { pw = r('playwright-core'); }
const [url, out] = process.argv.slice(2);
const { defaultProfile } = await import('../src/game/save.ts');
const b = await pw.chromium.launch({ channel: 'chrome' });
for (const [age, enemyAge] of [[0, 0], [0, 1], [0, 2], [1, 2], [2, 1]]) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const profile = { ...defaultProfile(), age, enemyAge, furthestBattle: enemyAge };
  const raw = JSON.stringify(profile);
  await p.addInitScript((v) => { localStorage.setItem('almo7areboon.save.v1', v); }, raw);
  await p.goto(url); await p.waitForTimeout(3500);
  // Title, then whatever stands between it and the field (a story, a notebook): press on until the battle's canvas is bare.
  for (let i = 0; i < 8; i++) {
    const hit = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.offsetParent && /^\s*(Play|العب|Continue|تابع|Skip|تخطّ?ي|To battle|March|Begin)/i.test(e.innerText)); if (x) { x.click(); return x.innerText.trim(); } });
    if (!hit) break; await p.waitForTimeout(1600);
  }
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}/place-${age}-${enemyAge}.png` }); console.log(age, enemyAge, errs);
  await p.close();
}
await b.close();
