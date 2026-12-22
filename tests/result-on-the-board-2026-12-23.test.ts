// Turn 1, third change: the end of a battle is told on the field's own wooden board, in few words, reason first.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { compactResultsHtml } from '../src/ui/results-screen.ts';
import { gateDark } from '../src/view/base-damage.ts';
import { signLesson } from '../src/ui/first-battle.ts';
const words = (html: string) => html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const lost = (coins = 0) => { const p = defaultProfile(); p.coins = coins; p.lossStreak = 1; const g = new Game(p); g.state.phase = 'lost'; g.state.playerHp = 0; g.state.earned = 12; g.state.stats.deployed = 4;
  g.state.signs = { ...g.state.signs!, lastBlow: { kind: 'draw', at: 20 } } as never; return g; };
test('a fallen gate is named, a retreat is not called one', () => {
  const g = lost(); assert.match(compactResultsHtml(g.profile, g.state), /The gate fell/);
  g.state.playerHp = 40; assert.doesNotMatch(compactResultsHtml(g.profile, g.state), /The gate fell/);
});
test('the reason for the loss survives an offered camp upgrade', () => {
  for (const coins of [0, 60, 200, 5000]) { const g = lost(coins); assert.ok(compactResultsHtml(g.profile, g.state).includes(signLesson('draw')), `${coins} coins`); }
});
test('few words, one main button, no pasted picture over the field', () => {
  const g = lost(), html = compactResultsHtml(g.profile, g.state);
  assert.ok(words(html) <= 32, `loss: ${words(html)} words`);
  assert.equal(html.match(/data-primary="true"/g)?.length, 1); assert.equal(html.match(/big-button/g)?.length, 1);
  assert.doesNotMatch(html, /result-landscape/);
  const w = lost(); w.state.phase = 'won'; w.state.playerHp = 90; w.profile.wins = 1; w.state.earned = 489;
  assert.ok(words(compactResultsHtml(w.profile, w.state)) <= 38, `victory: ${words(compactResultsHtml(w.profile, w.state))} words`);
});
test('the result stands on the board, not on a paper card', () => {
  const css = readFileSync(new URL('../src/ui/simple-entry.css', import.meta.url), 'utf8');
  assert.match(css, /\.modal-layer:has\(\.compact-result\)\{[^}]*place-items:end center/);
  assert.match(css, /\.dialog:has\(>\.compact-result\)\{[^}]*repeating-linear-gradient/);
});
test('a fallen gate goes dark over 0.8 s; a standing one never does', () => {
  assert.equal(gateDark(1, 9, false), 0); assert.equal(gateDark(0, 0, false), 0);
  assert.equal(gateDark(0, .4, false), .5); assert.equal(gateDark(0, 1.3, false), 1); assert.equal(gateDark(0, 0, true), 1);
});
test('iPhone draws on canvas, which ignores tints: the dark gate is a painted copy', () => {
  const src = readFileSync(new URL('../src/view/battlefield-army.ts', import.meta.url), 'utf8');
  assert.match(src, /setTexture\(darkGateTexture\(/); assert.doesNotMatch(src, /base\.setTint/);
});
