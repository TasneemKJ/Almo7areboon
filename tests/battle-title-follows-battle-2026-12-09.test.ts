import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Two blind critics (2026-12-09 camp round and charger-critic2) saw «النيران الأولى» over the Olive Terraces battle:
// the HUD title and subtitle followed the camp's era (p.age) while every landscape plate follows the battle (p.enemyAge).
test('the battle HUD names the place being fought, as the landscape does', () => {
  const src = readFileSync(new URL('../src/ui/hud-sync.ts', import.meta.url), 'utf8');
  assert.match(src, /\$\('age-title'\),chapterPresentation\(p\.enemyAge\)\.title/);
  assert.match(src, /\$\('scene-name'\),chapterPresentation\(p\.enemyAge\)\.subtitle/);
});
