import test from 'node:test';
import assert from 'node:assert/strict';
import { masteryAdvice } from '../src/ui/mastery-presentation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { battleStats } from '../src/game/statistics.ts';
test('a lost cart is advised about the cart, not about a gate that never fell', () => {
  const p = defaultProfile(), state = { phase: 'lost', playerHp: 180, food: 40, units: [], skillsUsed: [], stats: battleStats(), chronicle: { enabled: true, objective: 'escort', cart: { hp: 0 } } } as never;
  assert.match(masteryAdvice(p, state), /cart moves only with friends/); assert.doesNotMatch(masteryAdvice(p, state), /gate/);
});
