// Hunter bought first, then level 2 retried: after each fall, spend by the camp lantern. How many falls to a win?
// Run: node --experimental-strip-types studio/level2-recovery-2026-12-08.ts
import { campCounsel } from '../src/game/counsel.ts';
import { Game } from '../src/game/simulation.ts';
import type { UnitKind } from '../src/game/types.ts';
function run(seed: number) {
  let s0 = seed; Math.random = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
  const g = new Game();
  const play = (kinds: UnitKind[]) => {
    g.dispatch({ type: 'start' }); let tap = 0.8, n = 0;
    while (g.state.phase === 'running' && g.state.time < 300) {
      const s = g.state;
      if (false && s.orders && !s.orders.active) g.dispatch({ type: 'order', order: 'advance' });
      if (s.time >= tap) { const k = kinds[n % kinds.length]; if (g.deploymentStatus(k).allowed) { g.dispatch({ type: 'spawn', kind: k }); n++; } tap = s.time + 0.75; }
      g.step(0.1); g.drainEvents();
    }
    return { won: g.state.phase === 'won', t: Math.round(g.state.time) };
  };
  play([0]); g.dispatch({ type: 'next' });
  const kinds: UnitKind[] = [0];
  if (g.dispatch({ type: 'unlock', kind: 1 })) kinds.push(1);
  for (let attempt = 1; attempt <= 8; attempt++) {
    const r = play(kinds);
    if (r.won) return attempt;
    const coins = Math.round(g.profile.coins);
    g.dispatch({ type: 'retry' });
    let bought = 0;
    for (let i = 0; i < 30; i++) {
      const c = campCounsel(g.profile); if (!c || c.station === 'company') break;
      if (!g.dispatch({ type: 'upgrade', stat: c.station === 'gate' ? 'base' : 'food' })) break; bought++;
    }
    if (seed === 1) console.log('  fall', attempt, 'after', r.t, 's, purse', coins, 'bought', bought);
  }
  return 99;
}
const r = Array.from({ length: 200 }, (_, i) => run(i + 1));
const count: Record<number, number> = {}; for (const a of r) count[a] = (count[a] ?? 0) + 1;
console.log('attempt that won (99 = not in 8):', count);
