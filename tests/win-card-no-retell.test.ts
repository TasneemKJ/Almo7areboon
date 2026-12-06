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

// Blind text read 2026-12-07 (studio/blind-text-read-2026-12-07.md): the lessons narrated what was seen ("stayed planted",
// "stayed closed", "stayed in its jar") and scolded what was not done. They now keep only the fact the player needs next.
test('the lessons state the fact, not what the player left undone', () => {
  for (const re of [/stayed planted/, /stayed closed/, /stayed in its jar/, /all battle long/, /could have gone out/, /بقيت الراية مغروسة/, /بقيت المؤن/, /بقي الصقيع/, /طوال المعركة/]) assert.doesNotMatch(src, re, String(re));
});
