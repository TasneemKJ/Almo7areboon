// Battle 2 by plan: win battle 1 with guards, then 'next' and fight battle 2 guard-only or with the archer bought.
// node --experimental-strip-types scripts/qa-gate/battle2.ts
import { Game } from '../../src/game/simulation.ts';
import { unlockCost } from '../../src/game/data.ts';
function fight(g: Game, pick: (t: number) => 0 | 1, gap = 1) {
  let next = 0.5; g.dispatch({ type: 'start' } as any);
  while (g.state.phase === 'running' && g.state.time < 300) {
    if (g.state.time >= next) { const k = pick(g.state.time); if (g.deploymentStatus(k).allowed) g.dispatch({ type: 'spawn', kind: k } as any); next += gap; }
    g.step(0.1); g.drainEvents();
  }
  return { phase: g.state.phase, seconds: Math.round(g.state.time), gateDamage: Math.round(g.state.stats.gateDamageTaken), hpMax: g.state.playerMaxHp };
}
for (const plan of ['guards', 'archer-mix', 'food', 'base', 'archer+food', 'archer+base']) {
  for (const seed of [1]) {
    let r = seed; Math.random = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    const g = new Game(); const b1 = fight(g, () => 0);
    const moved = g.dispatch({ type: 'next' } as any); const coins = g.profile.coins;
    let bought = false;
    if (plan.startsWith('archer') && coins >= unlockCost(1, g.profile)) { g.state.paused = true; bought = g.dispatch({ type: 'unlock', kind: 1 } as any); g.state.paused = false; }
    const buy = (stat: string) => { g.state.paused = true; let n = 0; while (g.dispatch({ type: 'upgrade', stat } as any)) n++; g.state.paused = false; return n; };
    const ups = plan.endsWith('food') ? buy('food') : plan.endsWith('base') ? buy('base') : 0;
    const b2 = fight(g, (t) => (bought && (plan === 'archers' || Math.floor(t) % 2) ? 1 : 0));
    console.log(JSON.stringify({ plan, seed, b1: b1.phase, moved, enemyAge: g.profile.enemyAge, coins, bought, ups, b2 }));
  }
}
