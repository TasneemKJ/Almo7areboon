// Owner, 2026-12-24: games are cringe free. Three blind players quoted these lines as the ones that made them wince: sayings and jokes that would fit
// any story and tell nothing about the fight just fought (RULES L5). They are cut, not rewritten: the picture and the numbers stay.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chapterInBothLanguages } from '../src/ui/chapter-presentation.ts';
import { firstBattleTale } from '../src/ui/first-battle.ts';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';

const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(path.join(dir, f.name)) : /\.(ts|css)$/.test(f.name) ? [path.join(dir, f.name)] : []);
const source = walk('src').map(f => fs.readFileSync(f, 'utf8')).join('\n');

test('no village joke, no saying about broken swords, no mood line under a chapter', () => {
  for (const line of ['الحساء ينتظر', 'الزيتون راضٍ', 'الشاي أوّلاً', 'السيف المكسور يعرف', 'ستنام القرية', 'واختر لحظة الهجوم', 'عتبةٌ دافئة', 'The soup can wait', 'Heroics after the kettle', 'knows more about war', 'choose the moment to push', 'A silent valley'])
    assert.ok(!source.includes(line), line);
  assert.doesNotMatch(source, /village-voice|villageVoice/);
});
test('a chapter is its name, its time and its three fighters', () => {
  for (let chapter = 0; chapter < 6; chapter++) for (const side of Object.values(chapterInBothLanguages(chapter))) assert.deepEqual(Object.keys(side).sort(), ['period', 'title', 'units']);
});
test('after the first win the storyteller speaks only when there is something to learn', () => {
  const g = new Game(defaultProfile()); g.dispatch({ type: 'start' }); g.state.enemyHp = 0; g.step(1 / 60); g.state.stats.deployed = 8;
  g.state.stats.ordersCast = 0; assert.equal(firstBattleTale(g.profile, g.state).length, 1);
  g.state.stats.ordersCast = 2; assert.deepEqual(firstBattleTale(g.profile, g.state), []);
});
