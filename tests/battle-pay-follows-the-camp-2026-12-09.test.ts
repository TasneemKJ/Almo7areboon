// Two blind critics, staged camp (studio/play/2026-12-09-camp-critic1.md, -critic2.md): a replay paid 5,800 against a
// 2,500 move, and one battle took coins 1.9k to 21k against a 20k goal. Battle pay grew x8 per enemy chapter while
// prices grow x8 per camp, so a camp one chapter behind earned 8x its prices and every goal fell in one battle.
// Fighting ahead of the camp still pays more, x6 per chapter ahead (swept at 12 seeds: x4 and below lean on the pacing director in chapters 3-6), never x8.
import test from 'node:test';
import assert from 'node:assert/strict';
import { battleCoinScale, eraEconomyScale } from '../src/game/data.ts';
import { readFileSync } from 'node:fs';
test('a battle ahead of the camp pays x6 per chapter ahead, at the camp the era scale', () => {
  assert.equal(battleCoinScale({ age: 0, enemyAge: 1 }), 6);
  assert.equal(battleCoinScale({ age: 1, enemyAge: 2 }), 48);
  assert.equal(battleCoinScale({ age: 0, enemyAge: 2 }), 36);
  assert.equal(battleCoinScale({ age: 2, enemyAge: 2 }), eraEconomyScale(2));
  assert.equal(battleCoinScale({ age: 2, enemyAge: 0 }), 1, 'an old chapter replayed pays its own era');
});
test('the simulation credits battle coins with the camp-relative scale', () => {
  const src = readFileSync(new URL('../src/game/simulation.ts', import.meta.url), 'utf8');
  assert.match(src, /coins \* battleCoinScale\(this\.profile\)/);
});
