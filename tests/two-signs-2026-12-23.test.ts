// 2026-12-23, turn 1 (studio/play/turn-1-2026-12-23.md): 1 of 26 counted first battles was won. One runner took the whole
// gate in one blow and Hold was often locked. Battle 1 now shows signs, one at a time, with opposite answers: Hold stops
// the runner, Advance drives the thrower off his gate. These hands are the real players': bursts, then a look.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { quietGuidance, signLesson, signThreat, signWaitingLine } from '../src/ui/first-battle.ts';
import { blowTold, signShown, signWaiting } from '../src/game/first-push.ts';

const N = 200;
function rng(s: number) { let q = s >>> 0 || 1; return () => { q = (q + 0x6d2b79f5) >>> 0; let t = q; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
type Hand = 'steady' | 'bursts' | 'slow bursts';
type Mind = 'sends only' | 'always hold' | 'always advance' | 'learns' | 'knows';
function play(hand: Hand, mind: Mind, seed: number) {
  const r = rng(seed), p = defaultProfile(); p.lossStreak = seed % 4;
  const g = new Game(p); g.dispatch({ type: 'start' });
  const knows: Record<string, boolean> = { run: mind === 'knows', draw: mind === 'knows' };
  let next = 1, left = 2, sign: ReturnType<typeof signShown> = null, act = 0; const blows: number[] = [], kinds: string[] = [];
  for (let t = 0; g.state.phase === 'running' && t < 200; t += 0.1) {
    if (t >= next) {
      g.dispatch({ type: 'spawn', kind: 0 });
      if (hand === 'steady') next += 0.95 + r() * 0.8; else if (--left > 0) next += 0.8;
      else { left = 2 + Math.floor(r() * (hand === 'bursts' ? 4 : 2)); next += hand === 'bursts' ? 4 + r() * 3 : 6 + r() * 3; }
    }
    const now = signShown(g.state);
    if (now && !sign) { act = t + 1.2 + r() * 1.6; kinds.push(now); }
    sign = now;
    if (now && act && t >= act) {
      const right = now === 'run' ? 'hold' : 'advance', guess = r() < 0.5 ? 'hold' : 'advance';
      const order = mind === 'always hold' ? 'hold' : mind === 'always advance' ? 'advance' : mind === 'sends only' ? null : knows[now] ? right : guess;
      if (order) assert.equal(g.dispatch({ type: 'order', order } as never), true, `an order can always be given to a sign (${now}, ${order}, ${t.toFixed(1)} s)`);
      act = 0;
    }
    g.step(0.1);
    for (const e of g.drainEvents()) if (e.type === 'charger' && e.sign && e.outcome !== 'charging') {
      knows[e.sign] = true; // the field shows how a sign ended, stopped or struck: either way it is learned
      if (e.outcome === 'struck') { blows.push(e.amount ?? 0); if (blows.length === 1) assert.ok(g.state.playerHp > 0, 'the first blow never takes the gate'); }
    }
  }
  return { won: g.state.phase === 'won', seconds: g.state.time, blows, kinds, max: g.state.playerMaxHp };
}
const share = (hand: Hand, mind: Mind) => Array.from({ length: N }, (_, i) => play(hand, mind, i + 1)).filter(x => x.won).length / N;

for (const hand of ['steady', 'bursts', 'slow bursts'] as const) {
  test(`battle 1, ${hand}: learning the signs wins, one button does not`, () => {
    const got = Object.fromEntries((['sends only', 'always hold', 'always advance', 'learns', 'knows'] as const).map(m => [m, Math.round(share(hand, m) * 100)]));
    if (process.env.SHOW) console.log('SHARE', hand, JSON.stringify(got));
    if (process.env.SHOW) for (const m of ['learns', 'knows'] as const) { const w = Array.from({ length: N }, (_, i) => play(hand, m, i + 1)).filter(x => x.won).map(x => x.seconds).sort((a, b) => a - b); console.log(hand, m, 'win seconds', [0, .25, .5, .75, .99].map(q => w[Math.floor(q * w.length)].toFixed(1)).join(' ')); }
    assert.ok(got.knows >= 95, `knows both ${got.knows}%`);
    assert.ok(got.learns >= 70, `learns each sign ${got.learns}%`);
    assert.ok(got['always hold'] <= 50 && got['always advance'] <= 50, `one button ${got['always hold']}% ${got['always advance']}%`);
    assert.ok(got['sends only'] <= 20, `sends only ${got['sends only']}%`);
  });
}

test('both signs come in every try, and the order changes from try to try', () => {
  const seen = [1, 2, 3, 4].map(s => play('bursts', 'knows', s).kinds);
  for (const k of seen) assert.equal(new Set(k.slice(0, 3)).size, 2, `both signs in the first three: ${k}`);
  assert.ok(new Set(seen.map(k => k.join())).size >= 3, 'the order changes');
});

test('one answer to a sign: a second order waits until it is settled', () => {
  const g = new Game(defaultProfile()); g.dispatch({ type: 'start' }); g.dispatch({ type: 'spawn', kind: 0 });
  while (!signShown(g.state) && g.state.time < 20) { g.step(0.1); g.drainEvents(); }
  const s = signShown(g.state); assert.ok(s);
  assert.equal(g.dispatch({ type: 'order', order: s === 'run' ? 'advance' : 'hold' } as never), true);
  assert.equal(g.dispatch({ type: 'order', order: s === 'run' ? 'hold' : 'advance' } as never), false);
});

test('Freeze during a sign never spends the right answer', () => {
  for (const tries of [0, 1]) for (const freezeFirst of [true, false]) {
    const p = defaultProfile(); p.lossStreak = tries; const g = new Game(p); g.dispatch({ type: 'start' });
    for (let i = 0; i < 3; i++) { g.dispatch({ type: 'spawn', kind: 0 }); for (let j = 0; j < 12; j++) g.step(0.1); }
    while (!signShown(g.state) && g.state.time < 20) { g.step(0.1); g.drainEvents(); }
    const order = signShown(g.state) === 'run' ? 'hold' : 'advance';
    const freeze = () => assert.equal(g.dispatch({ type: 'skill', skill: 'freeze' } as never), true, 'freeze is cast');
    if (freezeFirst) freeze();
    assert.equal(g.dispatch({ type: 'order', order } as never), true);
    if (!freezeFirst) freeze();
    const ends: string[] = [];
    while (!ends.length && g.state.time < 40) { g.step(0.1); for (const e of g.drainEvents()) if (e.type === 'charger' && e.outcome !== 'charging') ends.push(e.outcome!); }
    assert.deepEqual(ends, ['stopped'], `${order}, freeze first ${freezeFirst}`);
  }
});

/** The players of the after round: one look every 5 to 25 s, two or three taps, and they do what the text on screen says. */
function slowReader(seed: number, guessFirst: boolean) {
  const r = rng(seed), p = defaultProfile(); p.lossStreak = seed % 4; const g = new Game(p); g.dispatch({ type: 'start' }); const told: Record<string, boolean> = {};
  let look = 3;
  for (let t = 0; g.state.phase === 'running' && t < 900; t += 0.1) {
    const text = blowTold(g.state); if (text) told[text] = true;
    if (t >= look) {
      const seen = signShown(g.state);
      if (text || seen) { const kind = text ?? seen!; const right = kind === 'run' ? 'hold' : 'advance'; g.dispatch({ type: 'order', order: told[kind] || (!guessFirst) ? right : r() < 0.5 ? 'hold' : 'advance' } as never); }
      for (let i = 0; i < 3; i++) g.dispatch({ type: 'spawn', kind: 0 });
      look = t + 5 + r() * 20;
    }
    g.step(0.1); g.drainEvents();
  }
  return g.state.phase;
}
test('a slow reader who does what the screen says can win the first battle', () => {
  const got = Array.from({ length: 200 }, (_, i) => slowReader(i + 1, true)), won = got.filter(x => x === 'won').length / 2;
  if (process.env.SHOW) console.log('slow reader wins', won, '%; unfinished', got.filter(x => x === 'running').length);
  assert.ok(won >= 50, `slow reader ${won}%`);
});
test('no lesson is told beside a sign that asks for the other answer, and a blow brings its own sign back', () => {
  for (const tries of [0, 1, 2, 3]) {
    const p = defaultProfile(); p.lossStreak = tries; const g = new Game(p); g.dispatch({ type: 'start' }); let struck: string | undefined, back: string | undefined;
    while (!back && g.state.time < 60) {
      g.dispatch({ type: 'spawn', kind: 0 }); const now = signShown(g.state); if (now) assert.equal(blowTold(g.state), null, 'a lesson beside a sign');
      if (struck && now) back = now; else if (now) g.dispatch({ type: 'order', order: now === 'run' ? 'advance' : 'hold' } as never);
      g.step(0.1); for (const e of g.drainEvents()) if (e.type === 'charger' && e.outcome === 'struck') struck = e.sign;
    }
    assert.ok(struck); assert.equal(back, struck);
  }
});
test('the field waits at a sign until the first victory, and never after it', () => {
  const at = (wins: number) => { const p = defaultProfile(); p.wins = wins; const g = new Game(p); g.dispatch({ type: 'start' }); while (!signShown(g.state)) { g.step(0.1); g.drainEvents(); } const from = g.state.time; for (let i = 0; i < 50; i++) g.step(0.1); return g.state.time - from; };
  assert.ok(at(0) < 1, 'held'); assert.ok(at(1) > 4.9, 'real time');
});
test('while the field waits it tells the threat, never the order, and the figures keep moving', () => {
  const seen = new Set<string>();
  for (const tries of [0, 1]) {
    const p = defaultProfile(); p.lossStreak = tries; const g = new Game(p); g.dispatch({ type: 'start' });
    while (!signWaiting(g.state)) { g.step(0.1); g.drainEvents(); }
    const kind = signWaiting(g.state)!, line = quietGuidance(g, 0), before = g.state.signs!.waited!; seen.add(kind);
    assert.equal(line, signWaitingLine(kind)); assert.notEqual(line, signLesson(kind)); assert.doesNotMatch(line, /Hold|Advance|اثبُت|تقدّم/);
    g.step(0.1); assert.ok(g.state.signs!.waited! > before, 'the waited clock runs on');
    g.dispatch({ type: 'order', order: 'hold' } as never); assert.equal(signWaiting(g.state), null, 'an order ends the wait');
  }
  assert.equal(seen.size, 2);
});

// Three blind players, 2026-12-23: the field stood still for an order and nothing said it was waiting or how to answer.
test('while the field waits, the line says so and names both ways to answer, without choosing', () => {
 for (const sign of ['run', 'draw'] as const) {
  const line = signWaitingLine(sign);
  assert.match(line, /waits/); assert.match(line, /your gate, or theirs/);
    assert.doesNotMatch(line, /Hold|Advance|اثبُت|تقدّم/);
  assert.ok(line.startsWith(signThreat(sign)), 'the threat comes first');
 }
});
