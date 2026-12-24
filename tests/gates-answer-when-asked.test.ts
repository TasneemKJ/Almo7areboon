import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gateAsked} from '../src/ui/field-gate-label.ts';
import {signWaitingLine} from '../src/ui/first-battle.ts';
// A buyer read "tap your gate, or theirs", tapped theirs, and nothing happened: the tray's rule hid both gate buttons, the
// wait ran out and the stone took the gate (2026-12-23). What the field asks for must be there to press.
const read=(f:string)=>readFileSync(new URL(`../src/ui/${f}`,import.meta.url),'utf8');
const state=(signs:object|undefined)=>({phase:'running',signs}) as never;
test('the gates are asked for exactly while the field waits for an order',()=>{
 assert.equal(gateAsked(state({now:'draw',held:1})),true);
 assert.equal(gateAsked(state({now:'draw',held:1,answered:true})),false);
 assert.equal(gateAsked(state({now:'draw'})),false);
 assert.equal(gateAsked(state(undefined)),false);
 assert.match(signWaitingLine('draw'),/waits until you give an order below/); // two of three players waited and did not know time stood still (2026-12-24)
});
test('the tray hides the gate buttons only when they are not asked for',()=>{
 assert.match(read('field-tray.css'),/\.gate-hit:not\(\.asked\)\{display:none!important\}/);
 assert.doesNotMatch(read('field-tray.css'),/\.gate-hit\{display:none!important\}/);
 assert.match(read('field-controller.ts'),/classList\.toggle\('asked',asked\)/);
});
test('Gather steps aside while your own gate is asked for: one tap, one meaning',()=>{
 assert.match(read('field-controller.ts'),/standard\.hidden=[^;]*\|\|asked/);
});
test('an asked gate is pressed anywhere on its drawing, door and wall alike',async()=>{
 const {askedGateBox}=await import('../src/ui/field-gate-label.ts');
 const scale=390/450,ground=537,box=(hold:boolean)=>askedGateBox(hold,scale,ground,390),own=box(true),rival=box(false);
 const inside=(b:{x:number;y:number;width:number;height:number},x:number,y:number)=>x>=b.x&&x<=b.x+b.width&&y>=b.y&&y<=b.y+b.height;
 for(const [x,y] of [[20,450],[61,445],[80,470],[110,480]])assert.ok(inside(own,x,y),`own ${x},${y}`);
 for(const [x,y] of [[285,470],[332,445],[335,462],[380,480]])assert.ok(inside(rival,x,y),`rival ${x},${y}`);
 assert.ok(own.x+own.width<rival.x,'the two gates never share a tap');
});
