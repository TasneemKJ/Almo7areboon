// Level 1 by tap pace: one guard every N seconds; outcome, coins by source, gate left. node --experimental-strip-types scripts/qa-gate/tap-pace.ts
import { Game } from '../../src/game/simulation.ts';
for (const gap of [0.75, 2, 4, 8, 12, 16]) {
  const g = new Game(); g.dispatch({ type: 'start' }); let next = 0.5, kill = 0, other = 0;
  while (g.state.phase === 'running' && g.state.time < 600) {
    if (g.state.time >= next) { if (g.deploymentStatus(0).allowed) g.dispatch({ type: 'spawn', kind: 0 }); next += gap; }
    g.step(0.1);
    for (const e of g.drainEvents() as any[]) if (e.type === 'coin') (e.x === 910 ? (other += e.amount) : (kill += e.amount));
  }
  console.log(JSON.stringify({ tapEvery: gap, phase: g.state.phase, seconds: Math.round(g.state.time), kills: g.state.stats.kills, killCoins: kill, dmgAndWinCoins: other, profileCoins: g.profile.coins, hpLeft: Math.round(g.state.playerHp), hpMax: g.state.playerMaxHp }));
}
