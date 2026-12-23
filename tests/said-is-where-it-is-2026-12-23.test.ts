// 2026-12-23, three blind players of three: "choose an enemy, then Freeze" was said while no Freeze button existed; a loss
// with coins in hand offered no second try; the camp's goal could not be tapped. What a line names is there to press.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { groupSkill } from '../src/ui/battle-hud.ts';
import { physicalFieldCue } from '../src/ui/field-skill-guidance.ts';
import { compactResultsHtml } from '../src/ui/results-screen.ts';
import { campRootHtml } from '../src/ui/camp-screen.ts';
import type { Profile } from '../src/game/types.ts';
const field = (wins: number, time: number, used: string[] = []) => {
  const g = new Game({ ...defaultProfile(), wins, enemyAge: 1, furthestBattle: 1 } as Profile); g.dispatch({ type: 'start' });
  g.state.time = time; g.state.stats.deployed = 3; g.state.food = 6; g.state.skillsUsed = used as never; g.state.stats.skillsCast = used.length;
  g.state.units = [1, 2, 3].map((id) => ({ id, side: 'enemy', hp: 10, x: 700 + id * 20, lane: 0, kind: 0 })) as never; return g;
};
test('the line and the sign over the group follow one rule and name the same skill', () => {
  for (const wins of [0, 1, 2, 4]) assert.equal(groupSkill(field(wins, 10).profile, field(wins, 10).state), 'freeze', `wins ${wins}`);
  assert.equal(groupSkill(field(5, 10).profile, field(5, 10).state), null);
  const later = field(2, 25, ['freeze']); assert.equal(groupSkill(later.profile, later.state), 'meteor');
  const cue = physicalFieldCue(field(2, 10).profile, field(2, 10).state, null, { allowed: true } as never);
  assert.match(cue, /Freeze/); assert.doesNotMatch(cue, /Select|then/);
});
test('the sign itself is the skill: one tap, no second button to find', () => {
  const src = readFileSync(new URL('../src/ui/field-controller.ts', import.meta.url), 'utf8');
  assert.match(readFileSync(new URL('../src/app/listeners.ts', import.meta.url), 'utf8'), /fieldContext&&!button\.dataset\.skill/, 'the tap reaches the skill, not the old chooser');
  assert.match(src, /groupSkill\(game\.profile,s\)/); assert.match(src, /enemy\.dataset\.skill=skill/); assert.match(src, /delete enemy\.dataset\.skill/);
});
test('a loss always offers the fight again, whatever the main button is', () => {
  for (const coins of [0, 5000]) {
    const g = field(2, 60); g.profile.coins = coins; g.profile.age = 0; g.state.phase = 'lost'; g.state.playerHp = 0;
    assert.match(compactResultsHtml(g.profile, g.state), /data-command="retry"/, `${coins} coins`);
  }
});
test('the camp goal opens the place it names', () => {
  const p: Profile = { ...defaultProfile(), wins: 2, furthestBattle: 2, enemyAge: 1, coins: 9000 };
  assert.match(campRootHtml(p, 20000), /<button class="camp-goal" data-camp-station="company">/);
});
