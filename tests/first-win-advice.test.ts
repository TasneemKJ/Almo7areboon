// studio/level2-trace-2026-12-08.ts, 200 seeds: unlocking the hunter with the first coins loses level 2 every time,
// even with upgrades after; the camp lantern's path (storehouse, then gate) wins. The win card says the same.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('the first win card sends the player to the storehouse, not to the hunter', () => {
  const src = readFileSync(new URL('../src/ui/results-screen.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /unlock your ranged hunter|لفتح الرامي/);
  assert.match(src, /Fill the storehouse at Camp first/);
});
