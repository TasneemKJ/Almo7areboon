import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Game} from '../src/game/simulation.ts';
import {setLang} from '../src/game/locale.ts';
import * as cues from '../src/ui/skill-cues.ts';
// Blind runs 2026-12-08 11:32, 14:1x and 16:34: the supplies choice showed only its name («إمداد المؤونة»), so three
// critics could not tell what it gives; the "+10" lived only in a badge the field button never drew.
const choice=(cues as Record<string,unknown>).foodChoiceText as ((c:{badge:string,label:string})=>string)|undefined;
test('the field supplies choice says what it gives, and says so when it gives nothing more',()=>{
 assert.equal(typeof choice,'function','foodChoiceText exists');
 const game=new Game();assert.equal(game.dispatch({type:'start'}),true);
 const ready=choice!(cues.skillCue(game.profile,game.state,'food',true));assert.match(ready,/\+10/);
 game.state.food=99;assert.match(choice!(cues.skillCue(game.profile,game.state,'food',false)),/FULL|ممتلئ/);
 game.state.food=0;assert.equal(game.dispatch({type:'skill',skill:'food'}),true);
 assert.match(choice!(cues.skillCue(game.profile,game.state,'food',false)),/✓/);
});
test('in Arabic the gain keeps its sign in front of the number',()=>{
 setLang('ar');try{const game=new Game();assert.equal(game.dispatch({type:'start'}),true);
 assert.match(choice!(cues.skillCue(game.profile,game.state,'food',true)),/\u2066\+10\u2069/);}finally{setLang('en');}
});
test('the field controller draws that text on the button',()=>{
 assert.match(readFileSync('src/ui/field-controller.ts','utf8'),/foodChoiceText\(/);
});
