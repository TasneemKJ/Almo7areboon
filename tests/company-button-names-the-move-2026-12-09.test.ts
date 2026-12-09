// Blind critic 1, staged camp-after-battle1 (studio/play/2026-12-09-camp-critic1.md): the camp goal said «move camp ...
// see your Company», the critic opened the Company with 5,000+ coins and "could not tell how to act on it". The way
// through was a green button named only «The Road». While the move is the goal, that button carries the goal's verb.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaultProfile} from '../src/game/save.ts';
import {campRoadLabel} from '../src/ui/camp-screen.ts';
const at=(coins:number,furthest=1,age=0)=>{const p=defaultProfile();Object.assign(p,{age,enemyAge:Math.max(age,1),furthestBattle:furthest,coins,dailyDay:0});return p;};
test('while the move is the camp goal, the Company road button says move camp',()=>{
 assert.match(campRoadLabel(at(4000)),/Move camp/);
 assert.doesNotMatch(campRoadLabel(at(4000,0)),/Move camp/,'not before the first win');
 const ahead=at(5000);ahead.age=1;ahead.enemyAge=0;assert.doesNotMatch(campRoadLabel(ahead),/Move camp/);
});
test('the Company focus uses that label, and the Arabic carries the same verb as the goal',()=>{
 const src=readFileSync(new URL('../src/ui/camp-screen.ts',import.meta.url),'utf8');
 assert.match(src,/data-command="camp-evolution">\$\{campRoadLabel\(p\)\}/);
 assert.match(src,/'انقل المخيّم · الطريق'/);
});
