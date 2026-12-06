// Blind critics (2026-12-06, twice): the banner said "Advance 8s" but nothing said what it does.
// While an order is on, its status label names the effect in plain numbers (in both languages).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { orderStatus } from '../src/ui/battle-orders.ts';

const withOrder=(order:'advance'|'hold')=>{const g=new Game();g.dispatch({type:'start'});g.state.orders!.charge=60;g.dispatch({type:'order',order});return g;};
test('an active Advance names its damage gain',()=>{
 const l=orderStatus(withOrder('advance').state).label;assert.match(l,/20%|٢٠|20/);
});
test('an active Hold names the damage it removes',()=>{
 const l=orderStatus(withOrder('hold').state).label;assert.match(l,/25%|٢٥|25/);
});
