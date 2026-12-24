// How much of each fighter is hidden by friends drawn in front, and how many blows are drawn at empty air, over whole battles. Replaces heap.ts's "more than half inside" count, which a
// spacing just past half a body passed while every man still hid half the next (2026-12-24). Where the rules stand them.
// The rows of the first fix were tried and reverted the same day: studio/design/2026-12-24-few-and-each-counts.md. Run: node --experimental-strip-types scripts/qa-gate/hidden.ts [battle=0] [fights=12]
import { Game } from '../../src/game/simulation.ts';
import { defaultProfile } from '../../src/game/save.ts';
import { answerDue } from '../../src/game/first-push.ts';
import { troopDef } from '../../src/game/smithy.ts';
import { actorRenderDepth } from '../../src/view/lane-perspective.ts';
import type { Unit } from '../../src/game/types.ts';
const [battle, FIGHTS] = [0, 12].map((d, i) => Number(process.argv[2 + i] ?? d));
const W = [30, 30, 46], SPARE = 15;
let hid = 0, air = 0, looks = 0, blows = 0;
for (let s = 1; s <= FIGHTS; s++) {
  let q = s; const r = () => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  const p = defaultProfile(); Object.assign(p, { played: battle > 0, wins: battle, furthestBattle: battle, enemyAge: battle }); if (battle) p.unlocked[1] = true;
  const g = new Game(p); g.dispatch({ type: 'start' }); let next = 1;
  for (let t = 0; g.state.phase === 'running' && t < 100; t += .1) {
    if (t >= next) { next += .8 + r(); const due = answerDue(g.state); if (!due || !g.dispatch({ type: 'order', order: due })) g.dispatch({ type: 'spawn', kind: battle && r() < .3 ? 1 : 0 }); }
    g.step(.1); const all = g.state.units.filter(u => u.hp > 0 && !u.sign && !u.charger);
    for (const u of all) {
      const x = u.x * .45, w = W[u.kind], mine = actorRenderDepth(0, u.lane, 12, u.id);
      const over = all.filter(o => o !== u && o.side === u.side && actorRenderDepth(0, o.lane, 12, o.id) > mine).map(o => [Math.max(x - w / 2, o.x * .45 - W[o.kind] / 2), Math.min(x + w / 2, o.x * .45 + W[o.kind] / 2)]).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
      let covered = 0, edge = -1e9; for (const [a, b] of over) { covered += Math.max(0, b - Math.max(a, edge)); edge = Math.max(edge, b); } hid += covered / w; looks++;
      if (!u.attacking || u.kind === 1) continue;
      const reach = troopDef(p, u).range, foes = g.state.units.filter(o => o.side !== u.side && o.hp > 0 && !o.charger), far = (o: Unit) => Math.hypot(o.x - u.x, (o.lane - u.lane) * 10), foe = foes.sort((a, b) => far(a) - far(b) || a.id - b.id)[0];
      const gate = (u.side === 'player' ? 910 : 90) * .45, aim = foe && far(foe) <= reach ? foe.x * .45 : gate; blows++; if (Math.abs(aim - x) > reach * .45 + SPARE) air++;
    }
  }
}
console.log(`battle ${battle + 1}: ${(100 * hid / looks).toFixed(0)}% of each fighter hidden by friends in front; ${(100 * air / blows).toFixed(0)}% of blows drawn at empty air`);
