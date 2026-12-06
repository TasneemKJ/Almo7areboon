// Owner rule L5 (2026-12-06 /better): never narrate what the player just watched. Blind run 2026-12-06: the win card
// retold the battle ("went out one after another, the dust never reached the gate"). It now says only what the screen cannot.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync('src/ui/first-battle.ts', 'utf8');
test('the first-battle win card does not retell the fight', () => {
  assert.doesNotMatch(src, /went out one after another/, 'English win line retells the battle');
  assert.doesNotMatch(src, /dust never reached/, 'English win line retells the battle');
  assert.doesNotMatch(src, /خرج حرّاس الدرب واحداً بعد واحد/, 'Arabic win line retells the battle');
  assert.doesNotMatch(src, /فلم يبلغ الغبارُ/, 'Arabic win line retells the battle');
});
