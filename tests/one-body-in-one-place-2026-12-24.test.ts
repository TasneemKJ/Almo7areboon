// Six of six blind players, 2026-12-24: the fight is "a mush of overlapping bodies". Every fighter has a place on the drawn road (src/view/road-places.ts); the rules are not touched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { answerDue } from '../src/game/first-push.ts';
import { drawnSpot, drawnX, glide, placesOnRoad, STEP } from '../src/view/road-places.ts';
const BODY = [30, 30, 46];
/** Share of fighters drawn more than half inside a friend, over whole fights. */
function heap(battle: number, placed: boolean) {
  let looks = 0, inside = 0;
  for (let seed = 1; seed <= 4; seed++) {
    let q = seed; const r = () => { q = (q * 48271) % 2147483647; return q / 2147483647; }, p = defaultProfile(); Object.assign(p, { played: battle > 0, wins: battle, furthestBattle: battle, enemyAge: battle }); if (battle) p.unlocked[1] = true;
    const g = new Game(p); g.dispatch({ type: 'start' }); let next = 1;
    for (let t = 0; g.state.phase === 'running' && t < 100; t += .1) {
      if (t >= next) { next += .8 + r(); const due = answerDue(g.state); if (!due || !g.dispatch({ type: 'order', order: due })) g.dispatch({ type: 'spawn', kind: battle && r() < .3 ? 1 : 0 }); }
      g.step(.1); const at = placesOnRoad(g.state.units), x = (u: { id: number; x: number }) => placed ? at.get(u.id) ?? u.x * .45 : u.x * .45;
      for (const u of g.state.units.filter(u => u.hp > 0 && !u.sign)) { looks++; if (g.state.units.some(o => o !== u && o.side === u.side && o.hp > 0 && !o.sign && Math.abs(o.lane - u.lane) <= 1 && Math.abs(x(o) - x(u)) < BODY[u.kind] / 2)) inside++; }
    }
  }
  return inside / looks;
}
test('in the first three battles hardly anybody is drawn inside a friend', () => { for (const b of [0, 1, 2]) { const was = heap(b, false), now = heap(b, true); assert.ok(was > .2, `measure sees the old heap: ${was}`); assert.ok(now < .08, `battle ${b + 1}: ${now}`); } });
const man = (id: number, x: number, lane: number, side = 'player') => ({ id, x, lane, side, hp: 10, kind: 0 }) as never;
test('who strikes keeps his spot, who waits steps back, and the enemy is the mirror', () => {
  const a = placesOnRoad([man(1, 500, 1), man(2, 495, 1)]); assert.equal(a.get(1), 225); assert.ok(a.get(1)! - a.get(2)! >= 31);
  const b = placesOnRoad([man(1, 500, 1, 'enemy'), man(2, 505, 1, 'enemy')]); assert.equal(b.get(1), 225); assert.ok(b.get(2)! - b.get(1)! >= 31);
});
test('nobody is sent behind his own gate, and a dead or signing man takes no place', () => {
  const p = placesOnRoad(Array.from({ length: 12 }, (_, i) => man(i, 140 - i * 4, i % 3))); for (const x of p.values()) assert.ok(x >= 25, String(x));
  assert.equal(placesOnRoad([{ ...(man(1, 500, 1) as object), hp: 0 } as never, { ...(man(2, 500, 1) as object), sign: 'run' } as never]).size, 0);
});
test('a blow is drawn on the one it hit', () => { const s = { time: 1, units: [man(1, 500, 2), man(2, 480, 2)] } as never; assert.equal(drawnSpot(s, 480, 2), drawnX(s, man(2, 480, 2))); });
test('a fighter steps to a new place and never jumps; a new scene is simply there', () => {
  let x = 200; for (let i = 0; i < 60; i++) { const was = x; x = glide(x, 231, 1 / 60, .33); assert.ok(Math.abs(x - was) <= STEP / 60 + 1e-9, `${was} to ${x}`); } assert.ok(Math.abs(x - 231) < 1);
  assert.equal(glide(100, 400, 1 / 60, .33), 400); assert.equal(glide(100, 120, 1 / 60, 1), 120);
});
