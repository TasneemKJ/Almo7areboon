// Level 2 after a level 1 win, by the game's rules. spend: what the player does with the first coins.
// Run: node --experimental-strip-types studio/level2-trace-2026-12-08.ts
import { campCounsel } from '../src/game/counsel.ts';
import { Game } from '../src/game/simulation.ts';
import type { UnitKind } from '../src/game/types.ts';
function run(seed: number, spend: string, advance: boolean) {
  let s0 = seed; Math.random = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
  const g = new Game();
  const play = (kinds: UnitKind[]) => {
    g.dispatch({ type: 'start' }); let tap = 0.8, n = 0;
    while (g.state.phase === 'running' && g.state.time < 300) {
      const s = g.state;
      if (advance && s.orders && !s.orders.active) g.dispatch({ type: 'order', order: 'advance' });
      if (s.time >= tap) { const k = kinds[n % kinds.length]; if (g.deploymentStatus(k).allowed) { g.dispatch({ type: 'spawn', kind: k }); n++; } tap = s.time + 0.75; }
      g.step(0.1); g.drainEvents();
    }
    return { won: g.state.phase === 'won', t: Math.round(g.state.time) };
  };
  play([0]); g.dispatch({ type: 'next' });
  const kinds: UnitKind[] = [0];
  if (spend === 'thrower' && g.dispatch({ type: 'unlock', kind: 1 })) kinds.push(1);
  if (spend === 'brute' && g.dispatch({ type: 'unlock', kind: 2 })) kinds.push(2);
  if (spend === 'upgrades') for (let i = 0; i < 20; i++) { g.dispatch({ type: 'upgrade', stat: 'food' }); g.dispatch({ type: 'upgrade', stat: 'base' }); }
  const upgrade = () => { for (let i = 0; i < 20; i++) { g.dispatch({ type: 'upgrade', stat: 'food' }); g.dispatch({ type: 'upgrade', stat: 'base' }); } };
  if (spend === 'thrower, then upgrades') { if (g.dispatch({ type: 'unlock', kind: 1 })) kinds.push(1); upgrade(); }
  if (spend === 'follow the camp lantern') for (let i = 0; i < 30; i++) {
    const c = campCounsel(g.profile); if (!c) break;
    if (c.station === 'company') { if (!g.dispatch({ type: 'unlock', kind: c.kind! })) break; kinds.push(c.kind as UnitKind); }
    else if (!g.dispatch({ type: 'upgrade', stat: c.station === 'gate' ? 'base' : 'food' })) break;
    if (seed === 1 && !advance) console.log('  lantern', c.station, c.station === 'company' ? c.kind : '');
  }
  if (spend === 'food once') g.dispatch({ type: 'upgrade', stat: 'food' });
  if (spend === 'food+gate once') { g.dispatch({ type: 'upgrade', stat: 'food' }); g.dispatch({ type: 'upgrade', stat: 'base' }); }
  if (seed === 1 && !advance) console.log('  coins left', spend, Math.round(g.profile.coins));
  return play(kinds);
}
for (const spend of ['follow the camp lantern', 'nothing', 'food once', 'food+gate once', 'upgrades', 'thrower', 'thrower, then upgrades', 'brute']) for (const advance of [false, true]) {
  const r = Array.from({ length: 200 }, (_, i) => run(i + 1, spend, advance));
  const w = r.filter((x) => x.won);
  console.log(spend, advance ? '+advance' : '', 'won%', w.length / 2, 'mean end s', Math.round(r.reduce((a, b) => a + b.t, 0) / r.length));
}
