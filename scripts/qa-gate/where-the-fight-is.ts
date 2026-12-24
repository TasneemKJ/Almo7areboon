// Where on the road is the fight, and what does a player see change? Rules only. (2026-12-24, studio/design/2026-12-24-ground-won-and-lost.md)
// Hands: 'spam' sends the cheapest affordable; 'mix' answers signs (hold at a rider, advance otherwise) and sends what it can; both tap every 1 to 2.4 s.
// Run: node --experimental-strip-types scripts/qa-gate/where-the-fight-is.ts [battle=1] [seeds=60]
import { Game } from '../../src/game/simulation.ts';
import { defaultProfile } from '../../src/game/save.ts';
import type { UnitKind } from '../../src/game/types.ts';
const battle = Number(process.argv[2] ?? 1), SEEDS = Number(process.argv[3] ?? 60);
const seeded = (s: number) => { let seed = s >>> 0 || 1; return () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mid = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? NaN;
for (const hand of ['spam', 'mix'] as const) {
  const wins: number[] = [], length: number[] = [], still: number[] = [], firstHit: number[] = [], swings: number[] = [], thirds = [0, 0, 0], mine: number[] = [], theirs: number[] = [];
  for (let s = 1; s <= SEEDS; s++) {
    const rnd = seeded(s); Math.random = seeded(1000 + s);
    const p = defaultProfile(); Object.assign(p, { played: battle > 0, wins: battle, furthestBattle: battle, enemyAge: battle, coins: 0 }); if (battle > 0) p.unlocked[1] = true;
    const g = new Game(p); g.dispatch({ type: 'start' }); let next = 1, front = 140, lastMove = 0, quiet = 0, hit = NaN, swing = 0, dir = 0, ref = 140, gate = g.state.enemyHp;
    for (let t = 0; g.state.phase === 'running' && t < 240; t += .1) {
      if (t >= next) {
        next += 1 + rnd() * 1.4;
        const sign = g.state.signs?.now; let done = false;
        if (hand === 'mix' && sign && !g.state.signs?.answered) done = g.dispatch({ type: 'order', order: sign === 'draw' ? 'advance' : 'hold' } as never);
        if (hand === 'mix' && !done && g.state.time > 20 && !g.state.skillsUsed.includes('food')) done = g.dispatch({ type: 'skill', skill: 'food' });
        if (!done) for (const kind of (hand === 'mix' && rnd() < .45 ? [1, 0] : [0, 1]) as UnitKind[]) if (p.unlocked[kind] && g.dispatch({ type: 'spawn', kind })) break;
      }
      g.step(.1); g.drainEvents();
      const us = g.state.units.filter(u => u.side === 'player' && u.hp > 0).map(u => u.x), them = g.state.units.filter(u => u.side === 'enemy' && u.hp > 0).map(u => u.x);
      front = us.length ? Math.max(...us) : them.length ? Math.min(...them) : front; thirds[front < 363 ? 0 : front < 637 ? 1 : 2] += .1;
      if (g.state.enemyHp < gate && Number.isNaN(hit)) hit = g.state.time;
      if (Math.abs(front - ref) > 90) { const d = Math.sign(front - ref); if (d !== dir) { swing++; dir = d; } ref = front; lastMove = t; }
      quiet = Math.max(quiet, t - lastMove);
    }
    wins.push(g.state.phase === 'won' ? 1 : 0); length.push(g.state.time); still.push(quiet); firstHit.push(Number.isNaN(hit) ? 999 : hit); swings.push(swing); mine.push(g.state.playerHp / g.state.playerMaxHp); theirs.push(g.state.enemyHp / g.state.enemyMaxHp);
  }
  const all = thirds.reduce((a, b) => a + b, 0);
  console.log(`battle ${battle + 1} ${hand.padEnd(4)} won ${(100 * wins.reduce((a, b) => a + b, 0) / SEEDS).toFixed(0)}%  lasts ${mid(length).toFixed(0)} s  their gate first hurt at ${mid(firstHit).toFixed(0)} s  front near mine/middle/theirs ${thirds.map(x => (100 * x / all).toFixed(0)).join('/')}%  turns ${mid(swings)}  longest without the front moving ${mid(still).toFixed(0)} s  gates left mine ${mid(mine).toFixed(2)} theirs ${mid(theirs).toFixed(2)}`);
}
