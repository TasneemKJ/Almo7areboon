import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';

// 2026-12-09 fight design pass: a critic-like player (troops in turn, Advance/Hold, skills) won every chapter 2-6
// fight with the gate untouched (studio/play/2026-12-09-camp-critic3.md: "never felt near losing"). Chargers
// (src/game/first-push.ts CHARGES) make the gate pay for Advance. Prepared one era behind the chapter, as critics play.
function fight(enemyAge: number, seed: number): { won: boolean; minGate: number } {
  let r = seed * 9301; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const p = defaultProfile(); p.age = enemyAge - 1; p.enemyAge = enemyAge; p.furthestBattle = enemyAge; p.unlocked = [true, true, true]; p.foodLevel = 5; p.baseLevel = 1;
  const g = new Game(p); g.dispatch({ type: 'start' }); let minGate = 1, cycle = 0;
  while (g.state.time < 200 && g.state.phase === 'running') {
    if (rnd() < 0.09 && g.dispatch({ type: 'spawn', kind: ([0, 1, 2] as const)[cycle % 3] })) cycle++;
    if (Math.round(g.state.time * 10) % 5 === 0) {
      const near = g.state.units.some(u => u.side === 'enemy' && u.hp > 0 && u.x < 260);
      g.dispatch({ type: 'order', order: near ? 'hold' : 'advance' });
      for (const skill of ['meteor', 'freeze', 'food'] as const) g.dispatch({ type: 'skill', skill });
    }
    minGate = Math.min(minGate, g.state.playerHp / g.state.playerMaxHp); g.step(0.1); g.drainEvents();
  }
  return { won: g.state.phase === 'won', minGate };
}

test('chapters 2-6: a critic-like player wins, and the gate pays for it in at least one of three fights', () => {
  for (let age = 1; age <= 5; age++) {
    const runs = [1, 2, 3].map(seed => fight(age, seed));
    assert.ok(runs.every(r => r.won), `chapter ${age + 1}: ${JSON.stringify(runs)}`);
    assert.ok(runs.some(r => r.minGate < 0.95), `chapter ${age + 1} is an untouched win every time: ${JSON.stringify(runs)}`);
  }
});
