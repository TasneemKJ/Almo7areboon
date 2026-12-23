// The first battle's timed seal asks for right answers to its signs at a steady pace (2026-12-23, first-push.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { playLevel1 } from '../scripts/qa-gate/level1-sim.ts';
import { FIRST_BATTLE_SEAL_SECONDS } from '../src/game/mastery.ts';
const sealRate = (strategy: 'guard' | 'guard+hold') => {
  let earned = 0;
  for (let seed = 1; seed <= 20; seed++) { const r = playLevel1(strategy, seed); if (r.outcome === 'won' && r.seconds <= FIRST_BATTLE_SEAL_SECONDS + 1e-9) earned++; }
  return earned / 20;
};
test('guard taps alone lose Battle 1; answering its signs wins it with the gate whole and earns the timed seal', () => {
  for (let seed = 1; seed <= 5; seed++) {
    assert.equal(playLevel1('guard', seed).outcome, 'lost', 'answering no sign loses Battle 1');
    const answered = playLevel1('guard+hold', seed);
    assert.equal(answered.outcome, 'won', 'answering the signs wins Battle 1'); assert.equal(answered.gateDamage, 0);
  }
  assert.ok(sealRate('guard+hold') >= 0.8, `seal rate for right answers ${sealRate('guard+hold')}`);
  assert.equal(sealRate('guard'), 0);
});
test('a late first win with no order is told on the result screen to call Advance; an on-time win is not', async () => {
  const { Game } = await import('../src/game/simulation.ts');
  const { resultsHtml } = await import('../src/ui/results-screen.ts');
  const { answerDue } = await import('../src/game/first-push.ts');
  const late = new Game(); late.state.phase = 'won'; late.state.time = FIRST_BATTLE_SEAL_SECONDS + 4; late.state.stats.ordersCast = 0;
  assert.match(resultsHtml(late.profile, late.state), /Call Advance/);
  const prompt = new Game(); prompt.dispatch({ type: 'start' } as any);
  for (let t = 0; t < 300 && prompt.state.phase === 'running'; t++) {
    prompt.dispatch({ type: 'spawn', kind: 0 } as any);
    if (answerDue(prompt.state)) prompt.dispatch({ type: 'order', order: answerDue(prompt.state)! } as any);
    else if (prompt.state.chargerReleased && !prompt.state.units.some(u => u.charger && u.hp > 0)) prompt.dispatch({ type: 'order', order: 'advance' } as any);
    for (let i = 0; i < 10; i++) prompt.step(0.1);
  }
  assert.equal(prompt.state.phase, 'won');
  assert.doesNotMatch(resultsHtml(prompt.profile, prompt.state), /Call Advance/);
});
