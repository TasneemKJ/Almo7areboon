// Blind critic 1, staged camp (studio/play/2026-12-09-camp-critic1.md): in the dusk raid the gate fell 396 to 0
// "with no enemy I could see attacking". Raiders show only in lamplight, and a raider at the home gate (x 90) stayed at
// 0.1 unless a hung lamp happened to reach it. The home gate carries its own lamp: what strikes it is always seen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { duskSight, LAMP_REACH } from '../src/game/dusk-raid.ts';
test('a raider at the home gate is seen with the lamps hung far away', () => {
  const s = { dusk: { lamps: [500, 600, 700] } };
  assert.equal(duskSight(s, 90), 1); assert.equal(duskSight(s, 90 + LAMP_REACH), 1);
  assert.equal(duskSight(s, 900), .1, 'the enemy gate keeps the dark');
  assert.equal(duskSight({ dusk: { lamps: [] } }, 120), 1, 'even before a lamp is hung');
});
