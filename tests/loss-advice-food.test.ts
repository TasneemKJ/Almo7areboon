// 2026-12-08: battle 2 is decided by food production. Measured (scripts/qa-gate/battle2.ts, 5 seeds): guard taps with
// Freeze, Meteor or the food skill all lose; Advance with no upgrade loses; three food upgrades plus Advance win in
// 44-46 s; after a first loss its 940 coins buy six food upgrades and guard taps alone win. The loss screen named Freeze,
// Meteor or the ranged unlock instead. A lost battle with an affordable food upgrade now names the food upgrade first.
import test from 'node:test';
import assert from 'node:assert/strict';

test('a lost second battle names the food upgrade, and following it wins the retry', async () => {
  const { Game } = await import('../src/game/simulation.ts');
  const { masteryAdvice } = await import('../src/ui/mastery-presentation.ts');
  const { answerDue } = await import('../src/game/first-push.ts');
  let r = 7; Math.random = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const g = new Game();
  const fight = () => { let next = 0.5; g.dispatch({ type: 'start' } as any);
    while (g.state.phase === 'running' && g.state.time < 300) { if (g.state.time >= next) { if (g.deploymentStatus(0).allowed) g.dispatch({ type: 'spawn', kind: 0 } as any); next += 0.7; } if (!g.state.lateCharges && answerDue(g.state)) g.dispatch({ type: 'order', order: answerDue(g.state)! } as any); g.step(0.1); g.drainEvents(); } };
  fight(); assert.equal(g.state.phase, 'won');
  g.dispatch({ type: 'next' } as any); fight();
  assert.equal(g.state.phase, 'lost');
  const advice = masteryAdvice(g.profile, g.state);
  assert.match(advice, /food production/i, advice);
  g.dispatch({ type: 'retry' } as any);
  g.state.paused = true; let ups = 0; while (g.dispatch({ type: 'upgrade', stat: 'food' } as any)) ups++; g.state.paused = false;
  assert.ok(ups >= 3, `upgrades bought ${ups}`);
  fight(); assert.equal(g.state.phase, 'won', 'the advised upgrade wins the retry with the same taps');
});
