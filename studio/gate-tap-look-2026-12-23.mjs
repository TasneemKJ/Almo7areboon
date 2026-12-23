// First battle, the field waiting for an order: which control answers a tap on each gate, and does the field move on?
// node studio/gate-tap-look-2026-12-23.mjs <url> <outDir>
import { createRequire } from 'node:module';
const { webkit } = createRequire(import.meta.url)('playwright');
const [url, out] = process.argv.slice(2);
const b = await webkit.launch();
for (const [name, x, y] of [['theirs', 332, 445], ['theirs-door', 335, 462], ['own', 61, 445], ['own-door', 80, 470]]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ar' }), p = await c.newPage();
  await p.goto(url); await p.waitForTimeout(3000);
  await p.touchscreen.tap(196, 746); await p.waitForTimeout(2500);
  const waiting = () => p.evaluate(() => /تنتظر أمرك|waits for you/.test(document.querySelector('#field-cue')?.innerText ?? ''));
  for (let i = 0; i < 60 && !(await waiting()); i++) { if (i % 4 === 0) await p.touchscreen.tap(320, 812); await p.waitForTimeout(500); }
  const at = () => p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), t = e?.closest('button,[id]'); return `${t?.tagName}#${t?.id} ${t?.dataset.fieldGate ?? t?.dataset.command ?? ''} disabled=${t?.getAttribute('aria-disabled')}`; }, [x, y]);
  const before = await waiting(), hit = await at();
  const grid = await p.evaluate(() => [...document.querySelectorAll('[data-field-gate],#field-standard,#field-enemy,#field-supplies')].filter((e) => !e.hidden).map((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return `${e.id || e.dataset.fieldGate} x${Math.round(r.left)}-${Math.round(r.right)} y${Math.round(r.top)}-${Math.round(r.bottom)} z${s.zIndex} pe=${s.pointerEvents}`; }));
  await p.touchscreen.tap(x, y); await p.waitForTimeout(1200);
  const after = await waiting();
  console.log(name, JSON.stringify({ waitingBefore: before, hit, waitingAfter: after, cue: await p.evaluate(() => document.querySelector('#field-cue')?.innerText) }));
  if (name === 'theirs') console.log(grid.join('\n'));
  await p.screenshot({ path: `${out}/gate-${name}.png` }); await c.close();
}
await b.close();
