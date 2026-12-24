import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { createFieldController } from '../src/ui/field-controller.ts';
import { defeatRecapHtml, resultsHtml } from '../src/ui/results-screen.ts';

// 2026-12-24, attack "gates-and-loss": "100% of what your army dealt" with one kind of fighter, "0 added to your coins",
// and a pause button that stayed on a finished battle.
class Node {
 ownerDocument={activeElement:null};dataset:Record<string,string>={};hidden=false;disabled=false;title='';innerHTML='';textContent='';clientWidth=390;clientHeight=600;
 attributes=new Map<string,string>();children=new Map<string,Node>();classList={toggle(){},remove(){},add(){},contains:()=>false};style={setProperty(){}} as any;
 getAttribute(key:string){return this.attributes.get(key)??null;} setAttribute(key:string,value:string){this.attributes.set(key,value);} removeAttribute(key:string){this.attributes.delete(key);}
 querySelector(selector:string){if(!this.children.has(selector))this.children.set(selector,new Node());return this.children.get(selector)!;}
 querySelectorAll(){return [];} contains(){return false;} focus(){}
}

test('a finished battle shows no pause button, a running one does', () => {
 const root=new Node(),controller=createFieldController(root as any),g=new Game();
 const pause=root.querySelector('[data-command="field-pause"]');
 g.dispatch({type:'start'});controller.update(g);assert.equal(pause.hidden,false,'running');
 for(const phase of ['lost','won'] as const){g.state.phase=phase;controller.update(g);assert.equal(pause.hidden,true,phase);}
 g.state.phase='running';controller.update(g);assert.equal(pause.hidden,false,'the next battle has it again');
});

test('"most damage came from" is said only when there was more than one kind to compare', () => {
 const g=new Game(defaultProfile());g.state.phase='lost';
 g.state.stats.damageByKind=[30,0,0];assert.equal(defeatRecapHtml(0,g.state),'','one kind: 100% tells nothing');
 g.state.stats.damageByKind=[30,10,0];assert.match(defeatRecapHtml(0,g.state),/75%/);
});

test('a battle that earned nothing does not say the coins were added', () => {
 const g=new Game(defaultProfile());g.state.phase='lost';g.state.earned=0;
 assert.doesNotMatch(resultsHtml(g.profile,g.state),/Already added to your coins/);
 g.state.earned=12;assert.match(resultsHtml(g.profile,g.state),/Already added to your coins/);
});

test('the second seal is named for what it asks, not for a translated idiom', () => {
  const source = readFileSync(new URL('../src/game/mastery.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /كلّ الأيدي/); assert.match(source, /tr\('Every Hand', 'الأنواع الثلاثة'\)/);
});
