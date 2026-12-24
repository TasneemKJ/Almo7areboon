// Three buyers and three players, 2026-12-24: the loss page said «لُمَّ الشمل» over a broken flour cart and advised about a gate that never fell; a raid lost at the gate read as a quiet evening;
// a saying, an obvious line and «4 ألف» made them wince.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setLang } from '../src/game/locale.ts';
import { compactNumber } from '../src/game/format.ts';
const read = (p: string) => readFileSync(new URL('../src/' + p, import.meta.url), 'utf8');
test('three thousand and up take the plural, as Arabic counts', () => {
  setLang('ar');
  try { assert.deepEqual([3000, 4000, 10_000, 4500, 11_000, 2000, 5_000_000].map(compactNumber), ['3 آلاف', '4 آلاف', '10 آلاف', '4.5 ألف', '11 ألف', '2 ألف', '5 ملايين']); }
  finally { setLang('en'); }
});
test('the loss page names what fell: the gate, the cart, or the company that withdrew', () => {
  const page = read('ui/results-screen.ts');
  for (const line of ['تحطّمت العربة', 'سقطت البوّابة', 'انسحبت السَّرِيّة', 'كسر المغيرون البوّابة']) assert.ok(page.includes(line), line);
  assert.doesNotMatch(page, /لُمَّ الشمل|إلى الظلام/);
});
test('the lines that were named as cringe are gone', () => {
  const all = ['ui/camp-screen.ts', 'ui/intro-screen.ts', 'ui/field-controller.ts', 'game/chronicle.ts'].map(read).join('\n');
  assert.doesNotMatch(all, /لا تبدأ المعركة إلا|لا تملك إلا بابها|القناديل لا تقاتل|جرسٌ لا ينام/);
});
