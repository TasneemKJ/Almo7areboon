// studio/design/2026-12-24-every-battle-asks.md. Until now battle 2 stopped asking: one order pressed every time it lit won up to 100%, a perfect
// reader 1 to 87%, whatever stood on the field. From battle 2 on every battle speaks in signs, some in pairs, and whatever is stopped takes a stone off.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { answerDue, setSignChapters, SIGN_CHAPTERS } from '../src/game/first-push.ts';
import { STONES, stonesLeft } from '../src/game/stones.ts';

const rng = (s: number) => { let q = s >>> 0 || 1; return () => { q = (q + 0x6d2b79f5) >>> 0; let t = q; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
type Hand = 'hold' | 'advance' | 'none' | 'reads';
/** Battle 2 by a hand that sends guards every 1 to 2.4 s and never finds the free bread (drop: one of three real players ever took it). wrong: how often a reader errs; late: seconds before the first answer. */
function fight(seed: number, hand: Hand, { food = 0, base = 0, wrong = 0, late = 0, drop = false } = {}) {
  const r = rng(seed), p = defaultProfile(); Object.assign(p, { played: true, wins: 1, furthestBattle: 1, enemyAge: 1, coins: 0, foodLevel: food, baseLevel: base });
  const g = new Game(p), stones: number[] = []; g.dispatch({ type: 'start' }); let next = 1, seen = NaN;
  for (let t = 0; g.state.phase === 'running' && t < 240; t += .1) {
    if (t >= next) {
      next += 1 + r() * 1.4; let acted = false; const due = answerDue(g.state);
      const want = hand === 'reads' ? (due && g.state.time - seen >= late ? (r() < wrong ? (due === 'hold' ? 'advance' : 'hold') : due) : null) : hand === 'none' ? null : hand;
      if (want) acted = g.dispatch({ type: 'order', order: want });
      if (!acted && drop && g.state.time > 20 && !g.state.skillsUsed.includes('food')) acted = g.dispatch({ type: 'skill', skill: 'food' });
      if (!acted) g.dispatch({ type: 'spawn', kind: 0 });
    }
    g.step(.1); const up = g.state.units.some(u => u.charger && u.hp > 0); seen = up ? (Number.isNaN(seen) ? g.state.time : seen) : NaN;
    for (const e of g.drainEvents()) if (e.type === 'stone') stones.push(e.amount!);
  }
  return { won: g.state.phase === 'won', stones, g };
}
const share = (n: number, play: (seed: number) => { won: boolean }) => Array.from({ length: n }, (_, i) => play(i + 1).won).filter(Boolean).length / n;
const asking = (run: () => void) => { const was = { ...SIGN_CHAPTERS }; setSignChapters({ last: 1 }); try { run(); } finally { setSignChapters(was); } };

test('battle 2: one order pressed all the time never wins, a person who reads and sometimes errs does', () => asking(() => {
  for (const hand of ['none', 'hold', 'advance'] as const) assert.equal(share(30, s => fight(s, hand)), 0, hand);
  const slow = share(60, s => fight(s, 'reads', { wrong: .25, late: 3.5 })), careful = share(60, s => fight(s, 'reads', { wrong: .1 }));
  assert.ok(slow > .5 && slow < .85, `slow, wrong once in four: ${slow}`); assert.ok(careful > .85, `careful: ${careful}`);
}));
test('coins buy forgiveness, never the fight itself: one gate level lifts the slow hand, and one order still loses', () => asking(() => {
  const before = share(60, s => fight(s, 'reads', { wrong: .25, late: 3.5 })), after = share(60, s => fight(s, 'reads', { wrong: .25, late: 3.5, base: 1 }));
  assert.ok(after > before, `${before} to ${after}`); assert.ok(share(30, s => fight(s, 'hold', { base: 1 })) < .1);
}));
test('who has spent nearly everything on bread and gate still does better by reading (today one order wins 94 to 100% there)', () => asking(() => {
  const bought = { food: 4, base: 2 }, blind = Math.max(...(['none', 'hold', 'advance'] as const).map(hand => share(60, s => fight(s, hand, bought)))), careful = share(60, s => fight(s, 'reads', { wrong: .1, ...bought }));
  assert.ok(careful > .9 && blind < .7 && careful - blind > .25, `blind ${blind}, careful ${careful}`);
}));
test('whatever is stopped takes one stone, and only one', () => asking(() => {
  const { stones, won, g } = fight(3, 'reads'); assert.ok(won); assert.equal(stonesLeft(g.state), 0);
  assert.ok(stones.length >= 4 && stones.length <= STONES, String(stones)); for (let i = 1; i < stones.length; i++) assert.ok(stones[i] < stones[i - 1], String(stones));
}));
test('a pair is answered rider first: the thrower waits up on his gate and asks when the rider is settled', () => asking(() => {
  let pairs = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const p = defaultProfile(); Object.assign(p, { played: true, wins: seed, furthestBattle: 1, enemyAge: 1 }); const g = new Game(p); g.dispatch({ type: 'start' }); let next = 1;
    for (let t = 0; g.state.phase === 'running' && t < 90; t += .1) {
      if (t >= next) { next += 1; const due = answerDue(g.state); if (!due || !g.dispatch({ type: 'order', order: due })) g.dispatch({ type: 'spawn', kind: 0 }); }
      const both = g.state.signs?.behind; g.step(.1);
      if (both) { assert.equal(g.state.units.filter(u => u.sign && u.hp > 0).length + (g.state.signs!.behind ? 0 : 1) >= 1, true); if (!g.state.signs!.behind) { pairs++; assert.equal(g.state.signs!.now, 'draw'); assert.equal(g.state.signs!.answered, false); } }
    }
  }
  assert.ok(pairs >= 5, `pairs met: ${pairs}`);
}));
test('battle 1 is untouched: no stones and no pairs', () => asking(() => {
  const g = new Game(defaultProfile()); g.dispatch({ type: 'start' }); for (let i = 0; i < 300; i++) g.step(.1); assert.equal(g.state.stones, undefined); assert.equal(g.state.signs?.behind, undefined);
}));
