// How much of a heap the fight is: the share of standing fighters who are drawn mostly inside another one of their own side, looked at ten times a second over whole battles. 2026-12-24:
// six of six blind players named it ("a mush of overlapping bodies", "clones", "clumped"). Bodies are measured from the shipped strips, places from the rules and the view.
// Run: node --experimental-strip-types scripts/qa-gate/heap.ts [battle=0] [fights=20] [places=1, 0 = as the rules stand them]
import { Game } from '../../src/game/simulation.ts';
import { defaultProfile } from '../../src/game/save.ts';
import { placesOnRoad } from '../../src/view/road-places.ts';
import { answerDue } from '../../src/game/first-push.ts';
const [battle, FIGHTS, PLACED] = [0, 20, 1].map((d, i) => Number(process.argv[2 + i] ?? d));
/** Drawn width of a body and the height one row stands before the next, in art points (450 wide); xAt is x * .45. */
const BODY = [30, 30, 46], ROW = 12, INSIDE = .5;
let looks = 0, inside = 0, most = 0, won = 0;
for (let s = 1; s <= FIGHTS; s++) {
  let q = s; const r = () => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  const p = defaultProfile(); Object.assign(p, { played: battle > 0, wins: battle, furthestBattle: battle, enemyAge: battle }); if (battle) p.unlocked[1] = true;
  const g = new Game(p); g.dispatch({ type: 'start' }); let next = 1;
  for (let t = 0; g.state.phase === 'running' && t < 150; t += .1) {
    if (t >= next) { next += .8 + r(); const due = answerDue(g.state); if (!due || !g.dispatch({ type: 'order', order: due })) g.dispatch({ type: 'spawn', kind: battle && r() < .3 ? 1 : 0 }); }
    g.step(.1); const at = PLACED ? placesOnRoad(g.state.units) : null, where = (u: { id: number; x: number }) => at?.get(u.id) ?? u.x * .45;
    for (const side of ['player', 'enemy']) { const us = g.state.units.filter(u => u.side === side && u.hp > 0 && !u.sign); most = Math.max(most, us.length);
      for (const u of us) { looks++; if (us.some(o => o !== u && Math.abs(o.lane - u.lane) * ROW < 14 && Math.abs(where(o) - where(u)) < BODY[u.kind] * INSIDE)) inside++; } }
  }
  if (g.state.phase === 'won') won++;
}
console.log(`battle ${battle + 1}: fighters drawn mostly inside a friend ${(100 * inside / looks).toFixed(0)}% of ${looks} looks, most on one side ${most}, won ${won} of ${FIGHTS}`);
