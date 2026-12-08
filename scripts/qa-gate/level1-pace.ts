// Battle 1 at a chosen tap pace (LO-HI seconds between guard taps; ADV=1 casts Advance whenever charged), 60 seeds.
// Run: LO=2 HI=3 [ADV=1] node --experimental-strip-types scripts/qa-gate/level1-pace.ts
import { ORDER_COST } from '../../src/game/battle-orders.ts';
import { Game } from '../../src/game/simulation.ts';
function seeded(s: number) { let seed = s >>> 0 || 1; return () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const [lo, hi] = [Number(process.env.LO), Number(process.env.HI)];
const res: any[] = [];
for (let seed = 1; seed <= 60; seed++) {
  const rnd = seeded(seed); Math.random = seeded(1000 + seed);
  const g = new Game(); g.dispatch({ type: 'start' }); let next = 0.5;
  while (g.state.phase === 'running' && g.state.time < 300) {
    if (process.env.ADV && g.state.orders && g.state.orders.charge >= ORDER_COST && !g.state.orders.active) g.dispatch({ type: 'order', order: 'advance' } as any);
    if (g.state.time >= next) { if (g.deploymentStatus(0).allowed) g.dispatch({ type: 'spawn', kind: 0 }); next = g.state.time + lo + rnd() * (hi - lo); }
    g.step(0.1); g.drainEvents();
  }
  res.push({ o: g.state.phase, t: g.state.time, d: g.state.stats.gateDamageTaken, hp: g.state.playerHp, max: g.state.playerMaxHp });
}
const won = res.filter(r => r.o === 'won');
console.log(JSON.stringify({ pace: `${lo}-${hi}s${process.env.ADV ? '+adv' : ''}`, won: won.length, lost: res.filter(r => r.o === 'lost').length, meanT: +(won.reduce((a, r) => a + r.t, 0) / won.length).toFixed(1), meanGateDmg: +(res.reduce((a, r) => a + r.d, 0) / res.length).toFixed(1), minHpPct: Math.min(...res.map(r => Math.round(100 * r.hp / r.max))) }));
