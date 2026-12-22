import test from 'node:test';
import assert from 'node:assert/strict';
import { askForRatingAfter, createAppBridge, wonClimax } from '../src/ui/app-bridge.ts';

// One app session = one page load: the store's ask goes at most once, however many chapter bosses are won.
test('the store asks for a rating at most once per app session', () => {
  const calls: string[] = [];
  const app = { inApp: true, owned: {} as Record<string, boolean>, requestReview() { calls.push('requestReview'); return true; } };
  assert.equal(askForRatingAfter([{ type: 'win' }], app), true);
  assert.equal(askForRatingAfter([{ type: 'win' }], app), false, 'a second won climax in the same session does not ask again');
  assert.equal(askForRatingAfter([{ type: 'win' }], app), false);
  assert.deepEqual(calls, ['requestReview']);
});

test('a climax the page never judged (wonClimax false) never asks', () => {
  assert.equal(wonClimax({ pendingVictory: { settlement: 'mastery-v1', newMask: 0 } }, { phase: 'won' }), false);
  assert.equal(typeof createAppBridge, 'function');
});

// The ask is made only once the result dialog has closed (never over an open dialog), after a won climax.
test('the lifecycle asks after the result dialog closes, never in the same frame it opens', async () => {
  const { readFileSync } = await import('node:fs');
  const lifecycle = readFileSync(new URL('../src/app/lifecycle.ts', import.meta.url), 'utf8');
  const shown = lifecycle.match(/ports\.showResult\(\);[^\n]*?\}\}?/);
  assert.ok(shown, 'the result dialog opens in lifecycle');
  assert.doesNotMatch(shown[0], /askForRatingAfter/, 'no ask in the frame the result opens');
  assert.match(lifecycle, /sessionState\.ratingDue&&\(s\.phase==='ready'\|\|\(s\.phase==='won'&&sessionState\.resultShown==='won'\)\)&&ports\.navState\.modal===null\)\{sessionState\.ratingDue=false;askForRatingAfter\(\[\{type:'win'\}\]\);\}/);
});

// Time to the first possible ask: a fresh game's first chapter boss, won by a plain melee policy, in simulated combat
// time (docs/chapter-mastery-balance.md measures 39 s for its immediate policy). The ask is due well inside ten minutes.
test('the first chapter boss is a won climax within two minutes of combat from a fresh game', async () => {
  const { Game } = await import('../src/game/simulation.ts');
  const { defaultProfile } = await import('../src/game/save.ts');
  const { answerDue } = await import('../src/game/first-push.ts');
  const game = new Game(defaultProfile());
  game.dispatch({ type: 'start' });
  let steps = 0;
  for (; game.state.phase === 'running' && steps < 6000; steps++) { game.dispatch({ type: 'spawn', kind: 0 }); if (!game.state.lateCharges && answerDue(game.state)) game.dispatch({ type: 'order', order: answerDue(game.state)! }); game.step(0.1); }
  assert.equal(game.state.phase, 'won', 'the first battle is won');
  assert.ok(steps * 0.1 <= 120, `won after ${steps * 0.1} s of combat`);
  assert.equal(wonClimax(game.profile, game.state), true, 'and that first clear is a won climax (the ask may follow)');
});
