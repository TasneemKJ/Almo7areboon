// Blind round 2026-12-08 (3 of 3 critics): "Hold and Advance have no visible effect". Hold now plants the line;
// Advance only moved troops 15% faster, which no eye reads. Under Advance a marching player troop now leans into
// the run (eased in and out, no pop) and kicks dust three times as often; nothing changes off the order or for the enemy.
import test from 'node:test';
import assert from 'node:assert/strict';
import {orderSurge} from '../src/view/order-surge.ts';

test('a marching player troop surges under Advance',()=>{
 const s=orderSurge('advance','player',true,false);
 assert.ok(s.lean>=6,'leans into the run by at least 6 degrees');
 assert.ok(s.dustEvery<=.1,'dust at least every .1 s');
});
test('no surge without Advance, for the enemy, at rest, or with reduced motion',()=>{
 const calm={lean:0,dustEvery:.28};
 for(const s of [orderSurge(null,'player',true,false),orderSurge('hold','player',true,false),
  orderSurge('advance','enemy',true,false),orderSurge('advance','player',false,false)])assert.deepEqual(s,calm);
 assert.equal(orderSurge('advance','player',true,true).lean,0,'reduced motion keeps the body upright');
});
