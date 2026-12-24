// studio/design/2026-12-24-few-and-each-counts.md, tried as a rule over the real battles: at most CAP of ours on the road, each worth WORTH of today's; with the road full, bread goes to a
// fighter who is tapped and heals him. Counts the heap (scripts/qa-gate/heap.ts), the seconds between two things to do, and who wins. Rules only, 2026-12-24.
// Run: node --experimental-strip-types scripts/qa-gate/few-trial.ts [battle=0] [fights=20] [cap=4, 0 = today] [worth=2] [feeding=1] [formation: points each row stands before the one behind it=0]
import { Game } from '../../src/game/simulation.ts';
import { defaultProfile } from '../../src/game/save.ts';
import { setPlaces } from '../../src/game/unit-movement.ts';
import { answerDue } from '../../src/game/first-push.ts';
const [battle, FIGHTS, CAP, WORTH, FEED, STAGGER] = [0, 20, 4, 2, 1, 0].map((d, i) => Number(process.argv[2 + i] ?? d));
if (STAGGER) setPlaces({ row: STAGGER / .45, same: 70, next: 34 });
const BODY = [30, 30, 46], ROW = 12, mid = (x: number[]) => [...x].sort((a, b) => a - b)[x.length >> 1] ?? NaN;
type Hand = 'feeds the weakest' | 'feeds nobody' | 'ignores the signs';
for (const hand of (CAP ? ['feeds the weakest', 'feeds nobody', 'ignores the signs'] : ['feeds nobody', 'ignores the signs']) as Hand[]) {
  let looks = 0, inside = 0, won = 0; const waits: number[] = [], length: number[] = [], most: number[] = [], fed: number[] = [];
  for (let s = 1; s <= FIGHTS; s++) {
    let q = s; const r = () => { q = (q * 48271) % 2147483647; return q / 2147483647; };
    const p = defaultProfile(); Object.assign(p, { played: battle > 0, wins: battle, furthestBattle: battle, enemyAge: battle }); if (battle) { p.unlocked[1] = true; p.foodLevel = 2; }
    const g = new Game(p); g.dispatch({ type: 'start' }); let next = 1, last = 0, top = 0, meals = 0; const met = new Set<number>();
    for (let t = 0; g.state.phase === 'running' && t < 150; t += .1) {
      const ours = g.state.units.filter(u => u.side === 'player' && u.hp > 0); top = Math.max(top, ours.length);
      if (CAP) for (const u of ours) if (!met.has(u.id)) { met.add(u.id); u.hp *= WORTH; u.maxHp *= WORTH; }
      if (t >= next) {
        next += .8 + r(); const due = answerDue(g.state); let acted = !!due && hand !== 'ignores the signs' && g.dispatch({ type: 'order', order: due });
        if (!acted && (!CAP || ours.length < CAP)) acted = g.dispatch({ type: 'spawn', kind: battle && !ours.some(u => u.kind === 1) ? 1 : 0 });
        if (!acted && CAP && FEED && hand !== 'feeds nobody' && g.state.food >= 3) { const weak = ours.filter(u => u.hp < u.maxHp * .6).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (weak) { weak.hp = Math.min(weak.maxHp, weak.hp + weak.maxHp * .5); g.state.food -= 3; meals++; acted = true; } }
        if (acted) { waits.push(t - last); last = t; }
      }
      const was = new Map(g.state.units.filter(u => u.side === 'enemy').map(u => [u.id, u.hp])); g.step(.1);
      if (CAP) for (const u of g.state.units) if (u.side === 'enemy' && was.has(u.id) && u.hp < was.get(u.id)!) u.hp -= (was.get(u.id)! - u.hp) * (WORTH - 1);   // a blow of ours lands WORTH times as hard
      for (const u of ours) if (u.hp > 0 && !u.sign) { looks++; if (ours.some(o => o !== u && o.hp > 0 && Math.abs(o.lane - u.lane) * ROW < 14 && Math.abs((o.x - u.x) * .45 + (o.lane - u.lane) * STAGGER) < BODY[u.kind] * .5)) inside++; }
    }
    if (g.state.phase === 'won') won++; length.push(g.state.time); most.push(top); fed.push(meals);
  }
  console.log(`battle ${battle + 1} ${CAP ? `cap ${CAP} worth ${WORTH}` : 'today        '} ${hand.padEnd(18)} heap ${(100 * inside / looks).toFixed(0).padStart(2)}%  most out ${mid(most)}  won ${(100 * won / FIGHTS).toFixed(0)}%  ${mid(length).toFixed(0)} s  something to do every ${(waits.reduce((a, b) => a + b, 0) / waits.length).toFixed(1)} s, longest wait ${Math.max(...waits).toFixed(0)} s  fed ${mid(fed)} times`);
}
