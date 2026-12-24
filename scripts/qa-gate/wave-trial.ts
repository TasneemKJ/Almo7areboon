// The second way of studio/design/2026-12-24-every-battle-asks.md, on trial over the real battle: the enemy sends its waves, its gate is built of as many
// parts, and every wave that is broken knocks one off. Rules only, 2026-12-24. Every hand buys the same (guards, one archer in four); only the orders differ.
// Run: node --experimental-strip-types scripts/qa-gate/wave-trial.ts [battle=1] [fights=60] [share of the gate a broken wave takes, 1 = one part of n] [archer unlocked=1] [signs in every chapter=0] [bread level=0] [gate level=0] [parts=0] [gate lost by a miss=.34 of a gate without upgrades] [how far the line must come to drive a thrower off=500]
// A slow hand first answers 3.5 s after it could see what comes; the others at their next tap, 1 to 2.4 s.
// With parts = n, whatever is stopped, a sign or a whole wave, takes one part of n: one rule for both.
// A first win leaves about 490 coins: the archer (150), three bread levels (222) and two gate levels (98) are one way to spend them: ... 1 60 1 1 0 3 2
// With signs on, a sign answered right knocks the part off (a wave does not), and the hands that read know what to answer.
import { Game } from '../../src/game/simulation.ts';
import { defaultProfile } from '../../src/game/save.ts';
import { answerDue, setSignChapters } from '../../src/game/first-push.ts';
import type { UnitKind } from '../../src/game/types.ts';
const [battle, FIGHTS, SHARE, ARCHER, SIGNS_ON, BREAD, GATE, PARTS, MISS, REACH] = [1, 60, 1, 1, 0, 0, 0, 0, .34, 500].map((d, i) => Number(process.argv[2 + i] ?? d));
if (SIGNS_ON) setSignChapters({ last: 5, share: MISS, reach: REACH });
const seeded = (s: number) => { let seed = s >>> 0 || 1; return () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mid = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? NaN;
type Hand = 'nothing' | 'spam' | 'always advance' | 'always hold' | 'reads the signs' | 'answers wrong' | 'reads 9 of 10' | 'reads 3 of 4' | 'guesses' | 'slow, 3 of 4';
for (const rule of [false, true]) for (const hand of ['nothing', 'spam', 'always advance', 'always hold', 'answers wrong', 'guesses', 'slow, 3 of 4', 'reads 3 of 4', 'reads 9 of 10', 'reads the signs'] as Hand[]) {
  let won = 0; const broken: number[] = [], first: number[] = [], length: number[] = [], theirs: number[] = [], ours: number[] = [], silence: number[] = [];
  for (let s = 1; s <= FIGHTS; s++) {
    const rnd = seeded(s); Math.random = seeded(1000 + s);
    const p = defaultProfile(); Object.assign(p, { played: battle > 0, wins: battle, furthestBattle: battle, enemyAge: battle, coins: 0 }); if (battle > 0 && ARCHER) p.unlocked[1] = true; p.foodLevel = BREAD; p.baseLevel = GATE;
    const g = new Game(p); g.dispatch({ type: 'start' }); const plan = (g as unknown as { schedule: readonly { waveIndex: number }[] }).schedule, waves = Math.max(...plan.map(x => x.waveIndex)) + 1;
    const wave = new Map<number, number>(), done = new Set<number>(), marks: number[] = [0]; let sent = 0, next = 1, seen = NaN;
    for (let t = 0; g.state.phase === 'running' && t < 240; t += .1) {
      if (t >= next) {
        next += 1 + rnd() * 1.4; let acted = hand === 'nothing'; const late = hand.startsWith('slow') && !(g.state.time - seen >= 3.5);
        const due = answerDue(g.state), sure = hand === 'guesses' ? .5 : hand.endsWith('3 of 4') ? .75 : hand === 'reads 9 of 10' ? .9 : 1, right = due && rnd() > sure ? (due === 'hold' ? 'advance' : 'hold') : due, want = hand === 'always advance' ? 'advance' : hand === 'always hold' ? 'hold' : hand.startsWith('reads') || hand.startsWith('slow') || hand === 'guesses' ? right : hand === 'answers wrong' && right ? (right === 'hold' ? 'advance' : 'hold') : null;
        if (!acted && want && !late) acted = g.dispatch({ type: 'order', order: want } as never);
        if (!acted && g.state.time > 20 && !g.state.skillsUsed.includes('food')) acted = g.dispatch({ type: 'skill', skill: 'food' });
        if (!acted) for (const kind of (rnd() < .25 ? [1, 0] : [0, 1]) as UnitKind[]) if (p.unlocked[kind] && g.dispatch({ type: 'spawn', kind })) break;
      }
      g.step(.1); { const up = g.state.units.some(u => u.charger && u.hp > 0); seen = up ? (Number.isNaN(seen) ? g.state.time : seen) : NaN; }
      for (const e of g.drainEvents()) if (SIGNS_ON && rule && e.type === 'charger' && e.outcome === 'stopped') { marks.push(g.state.time); g.state.enemyHp = Math.max(0, g.state.enemyHp - g.state.enemyMaxHp / (PARTS || 4) * SHARE); }
      for (const u of g.state.units) if (u.side === 'enemy' && !u.charger && !wave.has(u.id)) wave.set(u.id, plan[sent]?.waveIndex ?? 99), sent++;
      const alive = new Set(g.state.units.filter(u => u.side === 'enemy' && u.hp > 0 && !u.charger).map(u => wave.get(u.id)));
      for (let w = 0; w < waves; w++) if (!done.has(w) && !alive.has(w) && plan.findLastIndex(x => x.waveIndex === w) < sent) {
        done.add(w); if (!SIGNS_ON || PARTS) marks.push(g.state.time); if (rule && (!SIGNS_ON || PARTS)) g.state.enemyHp = Math.max(0, g.state.enemyHp - g.state.enemyMaxHp / (PARTS || waves) * SHARE);
      }
    }
    if (g.state.phase === 'won') won++; broken.push(done.size); first.push(marks[1] ?? NaN); length.push(g.state.time); theirs.push(g.state.enemyHp / g.state.enemyMaxHp); ours.push(g.state.playerHp / g.state.playerMaxHp);
    marks.push(g.state.time); silence.push(Math.max(...marks.slice(1).map((m, i) => m - marks[i])));
  }
  console.log(`${rule ? 'parts' : 'today'} battle ${battle + 1} ${hand.padEnd(16)} won ${(100 * won / FIGHTS).toFixed(0).padStart(3)}%  ${mid(length).toFixed(0).padStart(3)} s  waves broken ${mid(broken)}  first at ${mid(first).toFixed(0)} s  longest without a mark ${mid(silence).toFixed(0)} s  gates left: theirs ${mid(theirs).toFixed(2)} ours ${mid(ours).toFixed(2)}`);
}
