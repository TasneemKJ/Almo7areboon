// The camp names the one scarce choice: moving camp and its price (PENDING 2026-12-09, economy measured).
// A critic ended battle 2 with 5.8k coins and never saw the move; the camp goal pointed at the daily reward.
import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultProfile} from '../src/game/save.ts';
import {ERAS} from '../src/game/data.ts';
import {campGoalText} from '../src/ui/camp-screen.ts';
import {chapterPresentation} from '../src/ui/chapter-presentation.ts';
import {evolutionNeedsFullJourney} from '../src/ui/app-bridge.ts';
const at=(coins:number,furthest=1,age=0)=>{const p=defaultProfile();Object.assign(p,{age,enemyAge:Math.max(age,1),furthestBattle:furthest,coins,dailyDay:0,foodLevel:5,baseLevel:2});return p;};
const DAY=20000;
// Since 2026-12-24 the steps that win the next battle come before the move (tests/the-goal-is-near-2026-12-24.test.ts): here they are done.
test('after the first win the camp goal is the move, its price and the purse, ahead of the daily reward',()=>{
 const short=campGoalText(at(400),DAY),title=chapterPresentation(1).title,cost=ERAS[0].evolveCost.toLocaleString('en-US');
 assert.match(short,new RegExp(`move camp to ${title}`,'i'));assert.ok(short.includes(cost),'names the price');assert.ok(short.includes('400'),'names the purse');
 assert.doesNotMatch(short,/Daily reward/);
 assert.match(campGoalText(at(4000),DAY),/in hand/,'an affordable move says so');
});
test('no move goal before the first win, past the free chapters, or with the camp ahead of the enemy',()=>{
 assert.match(campGoalText(at(400,0),DAY),/Daily reward/);
 const late=campGoalText(at(99999,3,2),DAY);
 assert.equal(/move camp/i.test(late),!evolutionNeedsFullJourney(2),'a chapter behind the purchase is never the goal: the goal never sells');
 assert.doesNotMatch(campGoalText(at(400),DAY),/<bdi/,'the camp escapes the goal: plain digits only');
 const ahead=at(5000);ahead.age=1;ahead.enemyAge=0;assert.doesNotMatch(campGoalText(ahead,DAY),/move camp/i);
});
