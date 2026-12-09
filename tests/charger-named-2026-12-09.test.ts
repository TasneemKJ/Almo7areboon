import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { battleGuidance } from '../src/ui/battle-hud.ts';
import { masteryAdvice } from '../src/ui/mastery-presentation.ts';

// 2026-12-09 blind critic 1 on the chargers build (studio/play/2026-12-09-charger-critic1.md): Fairness 4, battle 2 lost
// twice to "the enemy chipping my gate from an off-screen or unclear source", "a defeat I could not explain".
// The danger line (gate at 30%) outranked the charger line, and the defeat advice never named the strikes.
function chapter2(): Game {
  const p = defaultProfile(); p.enemyAge = 1; p.furthestBattle = 1; p.wins = 6;
  const g = new Game(p); g.dispatch({ type: 'start' }); return g;
}

test('a charger on the field is named even when the gate is in danger', () => {
  const g = chapter2(); g.dispatch({ type: 'spawn', kind: 0 });
  while (g.state.phase === 'running' && g.state.time < 60 && !g.state.units.some(u => u.charger && u.hp > 0)) { g.step(0.1); g.drainEvents(); }
  assert.ok(g.state.units.some(u => u.charger && u.hp > 0), 'chapter 2 sends a charger');
  g.state.playerHp = Math.round(g.state.playerMaxHp * 0.25);
  assert.match(battleGuidance(g.profile, g.state, g.waveStatus().preview), /Hold/);
});

test('a lost battle says how many times a charger struck the gate', () => {
  const g = chapter2(); g.state.stats.chargerStrikes = 2; g.state.phase = 'lost';
  assert.match(masteryAdvice(g.profile, g.state), /struck the gate 2 times.*Hold/);
  g.state.stats.chargerStrikes = 0;
  assert.doesNotMatch(masteryAdvice(g.profile, g.state), /struck the gate/);
});

test('a charger that reaches the gate counts as a strike', () => {
  const g = chapter2();
  while (g.state.phase === 'running' && g.state.time < 60 && !(g.state.stats.chargerStrikes ?? 0)) { g.step(0.1); g.drainEvents(); }
  assert.equal(g.state.stats.chargerStrikes, 1);
});
