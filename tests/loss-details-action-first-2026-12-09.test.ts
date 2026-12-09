import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { resultsHtml } from '../src/ui/results-screen.ts';

// Blind critic 3 (2026-12-09) opened the loss screen's Details and never found the next-attempt button: it sat
// under the earnings, seals and statistics, below the fold. The action comes right after the lesson.
test('after a loss, the next-attempt button comes before the earnings and statistics', () => {
  const p = defaultProfile(); p.enemyAge = 1; p.furthestBattle = 1; p.wins = 2;
  const g = new Game(p); g.dispatch({ type: 'start' });
  g.state.playerHp = 1; for (let i = 0; i < 3000 && g.state.phase === 'running'; i++) g.step(0.1);
  assert.equal(g.state.phase, 'lost');
  const html = resultsHtml(g.profile, g.state);
  const retry = html.indexOf('data-command="retry"'), earnings = html.indexOf('class="reward"'), stats = html.indexOf('battle-statistics');
  assert.ok(retry > 0, 'a loss offers the next attempt');
  assert.ok(retry < earnings && retry < stats, `retry at ${retry} must precede earnings ${earnings} and statistics ${stats}`);
});
