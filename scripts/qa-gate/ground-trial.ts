// A rule on trial over the real battle: three stones on the road; whoever drives the others past one keeps it, and their next soldiers set out from it.
// What is asked of the player: press on (Advance) or dig in at the stone just won (Hold there takes less harm and brings bread). Rules only, 2026-12-24.
// Trial 2: every hand buys the same (guards, one archer in four); only the orders differ. A stone is kept only while somebody of its side stands within
// GUARD units of it: a held stone costs the soldiers who hold it, so marching on leaves it open.
// Run: node --experimental-strip-types scripts/qa-gate/ground-trial.ts [battle=1] [seeds=60] [bread per stone=.25] [cover=.7] [enemy start stones=0] [guard=0 off]
import { Game } from '../../src/game/simulation.ts';
import { defaultProfile } from '../../src/game/save.ts';
import type { UnitKind } from '../../src/game/types.ts';
const [battle, SEEDS, BREAD, COVER, THEIRS, GUARD] = [1, 60, .25, .7, 0, 0].map((d, i) => Number(process.argv[2 + i] ?? d));
const seeded = (s: number) => { let seed = s >>> 0 || 1; return () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mid = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? NaN;
const STONES = [320, 500, 680];
type Hand = 'nothing' | 'spam' | 'always advance' | 'always hold' | 'reads the ground';
for (const rule of [false, true]) for (const hand of ['nothing', 'spam', 'always advance', 'always hold', 'reads the ground'] as Hand[]) {
  let won = 0; const taken: number[] = [], lost: number[] = [], length: number[] = [], firstWin: number[] = [], gate: number[] = [];
  for (let s = 1; s <= SEEDS; s++) {
    const rnd = seeded(s); Math.random = seeded(1000 + s);
    const p = defaultProfile(); Object.assign(p, { played: battle > 0, wins: battle, furthestBattle: battle, enemyAge: battle, coins: 0 }); if (battle > 0) p.unlocked[1] = true;
    const g = new Game(p); g.dispatch({ type: 'start' }); let next = 1, took = 0, gave = 0, first = NaN; const held = STONES.map((_, i) => (i >= 3 - THEIRS ? -1 : 0)), known = new Set<number>(), hp = new Map<number, number>();
    for (let t = 0; g.state.phase === 'running' && t < 240; t += .1) {
      const live = (side: string) => g.state.units.filter(u => u.side === side && u.hp > 0);
      if (t >= next) {
        next += 1 + rnd() * 1.4; let done = hand === 'nothing';
        const sign = g.state.signs?.now, open = sign && !g.state.signs?.answered, us = live('player').length, them = live('enemy').length;
        const want = hand === 'always advance' ? 'advance' : hand === 'always hold' ? 'hold' : hand === 'reads the ground' ? (sign === 'run' ? 'hold' : sign === 'draw' ? 'advance' : us > them + 1 ? 'advance' : them > us ? 'hold' : null) : null;
        if (!done && want && (open || hand !== 'reads the ground' || rnd() < .6)) done = g.dispatch({ type: 'order', order: want } as never);
        if (!done && hand !== 'nothing' && g.state.time > 20 && !g.state.skillsUsed.includes('food')) done = g.dispatch({ type: 'skill', skill: 'food' });
        if (!done) for (const kind of (rnd() < .25 ? [1, 0] : [0, 1]) as UnitKind[]) if (p.unlocked[kind] && g.dispatch({ type: 'spawn', kind })) break;
      }
      g.step(.1); g.drainEvents(); if (!rule) continue;
      const us = live('player'), them = live('enemy'), holding = g.state.orders?.active === 'hold' && g.state.time < g.state.orders.until;
      for (const u of g.state.units) {
        if (!known.has(u.id)) { known.add(u.id); if (!u.charger) { const mine = STONES.filter((_, i) => held[i] === (u.side === 'player' ? 1 : -1)); if (mine.length) u.x = u.side === 'player' ? Math.max(u.x, Math.max(...mine) - 30) : Math.min(u.x, Math.min(...mine) + 30); } }
        const was = hp.get(u.id); // dug in at a stone of ours: the blow lands softer
        if (was !== undefined && u.hp < was && u.side === 'player' && holding && STONES.some((x, i) => held[i] === 1 && Math.abs(u.x - x) < 60)) u.hp = Math.min(was, u.hp + (was - u.hp) * (1 - COVER));
        hp.set(u.id, u.hp);
      }
      const front = us.length ? Math.max(...us.map(u => u.x)) : -1, foe = them.length ? Math.min(...them.map(u => u.x)) : 1001;
      STONES.forEach((x, i) => { if (held[i] !== 1 && front > x + 20 && foe > x + 20) { held[i] = 1; took++; if (Number.isNaN(first)) first = g.state.time; } else if (held[i] !== -1 && foe < x - 20 && front < x - 20) { if (held[i] === 1) gave++; held[i] = -1; } });
      // A stone nobody stands by goes back to nobody.
      if (GUARD) STONES.forEach((x, i) => { const side = held[i] === 1 ? us : held[i] === -1 ? them : null; if (side && !side.some(u => Math.abs(u.x - x) < GUARD) && !(held[i] === 1 ? them.length === 0 : us.length === 0)) held[i] = 0; });
      g.state.food = Math.min(99, g.state.food + BREAD * held.filter(h => h === 1).length * .1);
    }
    if (g.state.phase === 'won') won++; taken.push(took); lost.push(gave); length.push(g.state.time); firstWin.push(first); gate.push(g.state.enemyHp / g.state.enemyMaxHp);
  }
  console.log(`${rule ? 'ground' : 'today '} battle ${battle + 1} ${hand.padEnd(17)} won ${(100 * won / SEEDS).toFixed(0).padStart(3)}%  ${mid(length).toFixed(0).padStart(3)} s  their gate left ${mid(gate).toFixed(2)}${rule ? `  stones won ${mid(taken)} lost ${mid(lost)}  first at ${mid(firstWin.filter(x => !Number.isNaN(x)))?.toFixed(0)} s` : ''}`);
}
