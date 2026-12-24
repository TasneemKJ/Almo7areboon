// A buyer, 2026-12-24: nine taps on the archer in the night raid. The card said "tap again to unlock for 150 coins" and the second tap did nothing: a raid refuses every unlock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { unlockAsks } from '../src/ui/army-screen.ts';
import { setLang } from '../src/game/locale.ts';
import { defaultProfile } from '../src/game/save.ts';
const game = (state: object, coins = 900) => ({ profile: Object.assign(defaultProfile(), { coins }), state: { phase: 'running', time: 3, ...state } }) as never;
test('in a raid a locked card says where to unlock, and promises nothing', () => {
  for (const [lang, want] of [['en', /in Camp, not during the raid/], ['ar', /من المخيّم/]] as const) {
    setLang(lang);
    try {
      for (const phase of ['ready', 'running']) { const g = game({ phase, dusk: { settled: false } }), line = unlockAsks(g, 1); assert.match(line, want); assert.doesNotMatch(line, /again|مرة أخرى/); assert.equal(unlockAsks(g, 1), line, 'the second tap says the same'); }
      assert.match(unlockAsks(game({ dusk: { settled: false } }, 0), 1), want, 'with an empty purse too');
    } finally { setLang('en'); }
  }
});
test('out of a raid the two taps are as before', () => {
  const g = game({}); assert.match(unlockAsks(g, 1), /Tap again to unlock/); assert.equal(unlockAsks(g, 1), '');
});
