import test from 'node:test';
import assert from 'node:assert/strict';
import { probe } from '../tools/pressure-probe.ts';
// kit/PRESSURE.md marks. 2026-12-09 blind round: "spam-tap wins". Hold became a 4 s brace and a charger hits an
// Advance line's gate twice as hard, so watching for the charger pays and casting orders blind costs gate.
test('pressure probe: watching beats idle, blind order spam does not', () => {
  const seeds = [1, 2, 3, 4, 5, 6];
  const mean = (p: 'idle' | 'attentive' | 'spam') => seeds.reduce((a, s) => a + probe(p, s).loss, 0) / seeds.length;
  const idle = mean('idle'), attentive = mean('attentive'), spam = mean('spam');
  const r = probe('idle', 1);
  assert.ok(r.firstThreat !== null && r.firstThreat <= 90, `first threat ${r.firstThreat}`);
  assert.ok(idle >= 0.15 * r.holding, `idle loss ${idle}`);
  assert.ok(attentive <= 0.5 * idle, `attentive ${attentive} vs idle ${idle}`);
  // Since 2026-12-23 a sign has two answers, so blind orders are right half the time: mashing is judged by what it costs.
  assert.ok(spam >= 2 * attentive, `spam ${spam} vs attentive ${attentive}`);
  assert.ok(seeds.filter((s) => probe('spam', s).firstStakeLost).length >= 3, 'mashing loses the first stake at least half the time');
  assert.equal(r.firstStakeLost, true, 'idle loses the first stake outright');
  assert.equal(probe('attentive', 1).firstStakeLost, false, 'attentive keeps the first stake');
  assert.ok(Math.min(...seeds.flatMap((s) => probe('idle', s).warn)) >= 2, 'every charger cue lasts 2 s or more');
});
