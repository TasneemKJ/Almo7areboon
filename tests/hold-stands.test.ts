// Blind round 2026-12-08 (3 of 3 critics): "Hold has no visible effect". In the frames the troops kept marching
// under «اثبُت»: the order cut damage only. Hold now plants the line where the front stood when it was given.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/game/simulation.ts';
import {defaultProfile} from '../src/game/save.ts';
import {issueBattleOrder} from '../src/game/battle-orders.ts';
import {advanceUnit} from '../src/game/unit-movement.ts';
import type {Unit} from '../src/game/types.ts';

function battle(){const g=new Game(defaultProfile());if(g.state.phase==='ready')g.dispatch({type:'start'});
 g.state.units=[{id:1,side:'player',kind:0,hp:50,x:400,lane:0},{id:2,side:'player',kind:0,hp:50,x:200,lane:1}] as Unit[];
 g.state.orders!.charge=100;return g;}

test('under Hold the front troop stands and does not step past the line',()=>{
 const g=battle();assert.equal(issueBattleOrder(g.state,'hold'),true);
 const front=g.state.units[0];for(let i=0;i<60;i++)advanceUnit(g.state,front,30,.1);
 assert.equal(front.x,400);
});
test('under Hold a troop behind closes up to the line and stops there',()=>{
 const g=battle();issueBattleOrder(g.state,'hold');
 const back=g.state.units[1];for(let i=0;i<200;i++)advanceUnit(g.state,back,30,.1);
 assert.equal(back.x,400);
});
test('without an order, and after Hold ends, troops march on',()=>{
 const g=battle();const front=g.state.units[0];advanceUnit(g.state,front,30,1);assert.ok(front.x>400);
 const h=battle();issueBattleOrder(h.state,'hold');h.state.time+=10.5;const f=h.state.units[0];advanceUnit(h.state,f,30,1);assert.ok(f.x>400);
});
