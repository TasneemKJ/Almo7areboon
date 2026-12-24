// Three of three blind players of 24 December: "Goals: only a coin price to move camp", "2,500 coins is a wall, not a want". Under it stood the counsel that wins battle 2, for 50 coins.
// The rules say what wins it (scripts/qa-gate/chapter2-sim.ts): five levels of bread, two of gate. The goal line says that step and counts it, until it is done.
import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultProfile } from '../src/game/save.ts';
import { setLang } from '../src/game/locale.ts';
import { campGoalText } from '../src/ui/camp-screen.ts';
const after = (o: object) => Object.assign(defaultProfile(), { played: true, wins: 1, furthestBattle: 1, enemyAge: 1, coins: 490 }, o);
const plain = (s: string) => s.replace(/[\u2066\u2069]|<[^>]+>/g, '');
test('after the first win the goal is the storehouse, step by step, never 2,500 coins', () => {
  setLang('ar'); try {
    const first = plain(campGoalText(after({}), 20000)); assert.match(first, /المخزن/); assert.match(first, /0 من 5/); assert.doesNotMatch(first, /2,500/);
    assert.match(plain(campGoalText(after({ foodLevel: 3, coins: 0 }), 20000)), /3 من 5/, 'it stays with an empty purse');
    assert.match(plain(campGoalText(after({ foodLevel: 5 }), 20000)), /بوّابة الديار.*0 من 2/);
  } finally { setLang('en'); }
  assert.match(plain(campGoalText(after({}), 20000)), /storehouse.*0 of 5/i);
});
test('when the near steps are done, or the move is in hand, the move is the goal', () => {
  assert.match(plain(campGoalText(after({ foodLevel: 5, baseLevel: 2 }), 20000)), /2,500/); assert.match(plain(campGoalText(after({ coins: 3000 }), 20000)), /2,500.*in hand/);
});
