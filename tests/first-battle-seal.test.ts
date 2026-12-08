// The first battle's timed seal asks for one order (2026-12-08, TODO). At the old 75 s target every way of tapping
// guards earned it, so the first battle asked for nothing. Measured by the level-1 rules sim over 20 seeds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { playLevel1 } from '../scripts/qa-gate/level1-sim.ts';
import { FIRST_BATTLE_SEAL_SECONDS } from '../src/game/mastery.ts';
const sealRate = (strategy: 'guard' | 'guard+advance') => {
  let earned = 0;
  for (let seed = 1; seed <= 20; seed++) { const r = playLevel1(strategy, seed); if (r.outcome === 'won' && r.seconds <= FIRST_BATTLE_SEAL_SECONDS + 1e-9) earned++; }
  return earned / 20;
};
test('guard taps alone win the first battle but rarely earn its timed seal', () => {
  for (let seed = 1; seed <= 5; seed++) assert.equal(playLevel1('guard', seed).outcome, 'won', 'the first battle stays winnable by guard taps');
  assert.ok(sealRate('guard') <= 0.2, `guard-only seal rate ${sealRate('guard')}`);
});
test('one Advance order earns the first battle\'s timed seal', () => {
  // An optional mastery goal: most order users at a calm 1 tap/s earn it (fast taps with Advance win in 37-38.4 s).
  const advance = sealRate('guard+advance'), guard = sealRate('guard');
  assert.ok(advance >= 0.6 && advance - guard >= 0.5, `guard+advance seal rate ${advance}, guard ${guard}`);
});
test('a late first win with no order is told on the result screen to call Advance; an on-time win is not', async () => {
  const { Game } = await import('../src/game/simulation.ts');
  const { resultsHtml } = await import('../src/ui/results-screen.ts');
  const late = new Game(); late.dispatch({ type: 'start' } as any);
  for (let t = 0; t < 300 && late.state.phase === 'running'; t++) { late.dispatch({ type: 'spawn', kind: 0 } as any); for (let i = 0; i < 10; i++) late.step(0.1); }
  assert.equal(late.state.phase, 'won');
  assert.ok(late.state.time > FIRST_BATTLE_SEAL_SECONDS);
  assert.match(resultsHtml(late.profile, late.state), /Call Advance/);
  const prompt = new Game(); prompt.dispatch({ type: 'start' } as any);
  for (let t = 0; t < 300 && prompt.state.phase === 'running'; t++) { prompt.dispatch({ type: 'spawn', kind: 0 } as any); prompt.dispatch({ type: 'order', order: 'advance' } as any); for (let i = 0; i < 10; i++) prompt.step(0.1); }
  assert.equal(prompt.state.phase, 'won');
  assert.doesNotMatch(resultsHtml(prompt.profile, prompt.state), /Call Advance/);
});
