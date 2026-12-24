import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// A blind player, 2026-12-24: "Result buttons sit where the unit cards were, so late taps dropped me to camp and then the title".
test('the result board takes no taps for a beat after it rises', () => {
  const nav = readFileSync(new URL('../src/app/navigation.ts', import.meta.url), 'utf8'), css = readFileSync(new URL('../src/ui/continuation.css', import.meta.url), 'utf8');
  const ms = Number(nav.match(/RESULT_SETTLES=(\d+)/)?.[1]); assert.ok(ms >= 500 && ms <= 900, String(ms));
  assert.match(nav, /if\(fresh&&navState\.modal==='result'[^\n]*dataset\.settling='true'[^\n]*delete layer\.dataset\.settling/); assert.match(css, /#modal-layer\[data-settling\] \.result-dialog button \{ pointer-events:none; \}/);
});
test('one pair of orders on the screen: an asked gate wears no second label', () => { assert.match(readFileSync(new URL('../src/ui/world-play.css', import.meta.url), 'utf8'), /\.gate-hit\.asked \.world-target-name\{display:none\}/); });
