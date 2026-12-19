// The first battle's timed seal asks for one order (2026-12-08, TODO). At the old 75 s target every way of tapping
// guards earned it, so the first battle asked for nothing. Measured by the level-1 rules sim over 20 seeds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { playLevel1 } from '../scripts/qa-gate/level1-sim.ts';
import { FIRST_BATTLE_SEAL_SECONDS } from '../src/game/mastery.ts';
const sealRate = (strategy: 'guard' | 'guard+hold' | 'hold+advance') => {
  let earned = 0;
  for (let seed = 1; seed <= 20; seed++) { const r = playLevel1(strategy, seed); if (r.outcome === 'won' && r.seconds <= FIRST_BATTLE_SEAL_SECONDS + 1e-9) earned++; }
  return earned / 20;
};
test('guard taps alone lose Battle 1 to the charger; timing Hold wins intact and rarely earns the timed seal', () => {
  for (let seed = 1; seed <= 5; seed++) {
    assert.equal(playLevel1('guard', seed).outcome, 'lost', 'ignoring Hold loses Battle 1');
    assert.equal(playLevel1('guard+hold', seed).outcome, 'won', 'timing Hold wins Battle 1');
  }
  assert.ok(sealRate('guard+hold') <= 0.2, `guard+hold seal rate ${sealRate('guard+hold')}`);
});
test('timing Hold and calling Advance earns the first battle\'s timed seal', () => {
  const advance = sealRate('hold+advance'), holdOnly = sealRate('guard+hold');
  assert.ok(advance >= 0.6 && advance - holdOnly >= 0.5, `hold+advance seal rate ${advance}, guard+hold ${holdOnly}`);
});
test('a late first win with no order is told on the result screen to call Advance; an on-time win is not', async () => {
  const { Game } = await import('../src/game/simulation.ts');
  const { resultsHtml } = await import('../src/ui/results-screen.ts');
  const { chargerHoldDue } = await import('../src/game/first-push.ts');
  const late = new Game(); late.state.phase = 'won'; late.state.time = FIRST_BATTLE_SEAL_SECONDS + 4; late.state.stats.ordersCast = 0;
  assert.match(resultsHtml(late.profile, late.state), /Call Advance/);
  const prompt = new Game(); prompt.dispatch({ type: 'start' } as any);
  for (let t = 0; t < 300 && prompt.state.phase === 'running'; t++) {
    prompt.dispatch({ type: 'spawn', kind: 0 } as any);
    if (chargerHoldDue(prompt.state)) prompt.dispatch({ type: 'order', order: 'hold' } as any);
    else if (prompt.state.chargerReleased && !prompt.state.units.some(u => u.charger && u.hp > 0)) prompt.dispatch({ type: 'order', order: 'advance' } as any);
    for (let i = 0; i < 10; i++) prompt.step(0.1);
  }
  assert.equal(prompt.state.phase, 'won');
  assert.doesNotMatch(resultsHtml(prompt.profile, prompt.state), /Call Advance/);
});
