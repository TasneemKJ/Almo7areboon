// Blind critics on 2026-12-08 (two of two in portrait) read "select an enemy, then Freeze", tapped an enemy and got
// nothing: only one enemy carried the 48 px tap box, so any other enemy in the group was a dead tap. Freeze and Meteor
// act on every enemy, so the box now spans the whole visible group.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/game/simulation.ts';
import {defaultProfile} from '../src/game/save.ts';
import type {Unit} from '../src/game/types.ts';
import {arenaLayout} from '../src/view/visual-theme.ts';
import {fieldHarness} from './helpers/field-dom.ts';

const box=(style:string)=>{const n=(k:string)=>Number(new RegExp(`${k}:(-?[\\d.]+)px`).exec(style)![1]);return {left:n('left'),width:n('width')};};

test('every enemy in the visible group is inside the enemy tap box',()=>{
 const h=fieldHarness(new Game(defaultProfile()));
 h.game.state.units=[{id:1,side:'enemy',kind:0,hp:10,x:520,lane:1},{id:2,side:'enemy',kind:0,hp:10,x:760,lane:1}] as Unit[];
 h.update();
 const scale=arenaLayout(390,844).scale,b=box(h.node('field-enemy').getAttribute('style')!);
 for(const x of [520,760]){const sx=x*.45*scale;assert.ok(b.left<=sx-12&&b.left+b.width>=sx+12,`enemy at ${x} (screen ${sx.toFixed(0)}) inside [${b.left}, ${b.left+b.width}]`);}
});
test('a lone enemy keeps a box at least 48 px wide',()=>{
 const h=fieldHarness(new Game(defaultProfile()));
 h.game.state.units=[{id:3,side:'enemy',kind:0,hp:10,x:600,lane:1}] as Unit[];h.update();
 assert.ok(box(h.node('field-enemy').getAttribute('style')!).width>=48);
});
test('the enemy box never covers either gate box (the Hold tap at the charger moment must reach the gate)',()=>{
 const h=fieldHarness(new Game(defaultProfile()));
 h.game.state.units=[{id:1,side:'enemy',kind:0,hp:10,x:60,lane:1},{id:2,side:'enemy',kind:0,hp:10,x:920,lane:1}] as Unit[];
 h.update();
 const e=box(h.node('field-enemy').getAttribute('style')!);
 for(const g of h.gates){const b=box(g.getAttribute('style')!);assert.ok(e.left>=b.left+b.width||e.left+e.width<=b.left,`enemy [${e.left}, ${e.left+e.width}] overlaps gate ${g.dataset.fieldGate} [${b.left}, ${b.left+b.width}]`);}
});
