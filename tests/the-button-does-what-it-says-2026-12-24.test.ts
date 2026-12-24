// Turn 2, 2026-12-24. A battle always starts on the press that says so: broken swords still lying are carried home by the company
// (before, the ready field opened with them and asked for a second press). The pressed buttons are in main-integration.test.ts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { fieldBlades, blades } from '../src/game/smithy.ts';

const veteran = () => { const p = defaultProfile(); Object.assign(p, { played: true, wins: 2, furthestBattle: 1, enemyAge: 1, coins: 900 }); return p; };
test('Battle in the camp starts at once, broken swords or not', () => {
  const p = veteran(); p.smithy = { next: 2, blades: [], field: [{ id: 1, chapter: 1, kind: 0, x: 300, lane: 1 }] };
  const g = new Game(p); assert.equal(g.dispatch({ type: 'start' }), true);
  assert.deepEqual([fieldBlades(g.profile).length, blades(g.profile).length], [0, 1]);
});
