// The camp is the menu (studio/play/briefs/engineer-camp-is-the-menu.md, 2026-12-23): the company is a line of troops standing in the
// painted camp, each a native button with its own contact shadow; the road is a valley of places, each a native button, with a
// planted sign for the chosen one. No list of battle cards, no company card grid, no card for a troop.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {defaultProfile} from '../src/game/save.ts';
import {Game} from '../src/game/simulation.ts';
import {campRootHtml, campFocusHtml} from '../src/ui/camp-screen.ts';
import {mainSource} from './helpers/main-source.ts';

const roadPath = new URL('../src/ui/road-screen.ts', import.meta.url);
const road = existsSync(roadPath) ? await import('../src/ui/road-screen.ts') : null;
const buttons = (html: string) => [...html.matchAll(/<button\b[^>]*>/g)].map(m => m[0]);
const cssPath = new URL('../src/ui/camp-menu.css', import.meta.url);
const camp = existsSync(cssPath) ? readFileSync(cssPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '') : '';
const gameAt = (age: number, furthest = age, coins = 0) => {
 const p = defaultProfile();
 Object.assign(p, {age, enemyAge: age, furthestBattle: furthest, coins, unlocked: [true, false, false]});
 return new Game(p);
};

test('the company is a line of troops on one ground line in the camp, each a button with its own shadow, no card grid', () => {
 const game = gameAt(0);
 const html: string = campRootHtml(game.profile);
 const troops = buttons(html).filter(b => b.includes('data-camp-recruit'));
 assert.equal(troops.length, 3, 'three troop buttons stand in the camp');
 assert.match(html, /<div class="camp-line"/, 'one line, not a grid of cards');
 assert.equal((html.match(/camp-troop-shadow/g) ?? []).length, 3, 'each troop has a contact shadow');
 assert.doesNotMatch(html, /camp-company-figures|class="camp-recruit"|battle-option|era-row/, 'no card grid, no list');
 assert.match(troops[1], /camp-troop[^"]*\bvisiting\b/, 'a troop not owned stands back in shade');
 assert.doesNotMatch(troops[0], /\bvisiting\b/, 'an owned troop stands in the line');
 for (const troop of troops) assert.match(troop, /aria-label="[^"]+"/, 'every troop is named for VoiceOver');
});

test('a troop tap opens its sign: the line with that troop forward, and one button, hire, with its price', () => {
 const game = gameAt(0, 0, 1000);
 const html: string = campFocusHtml(game, {recruit: 1});
 assert.match(html, /camp-troop-forward[^"]*"[^>]*data-camp-recruit="1"|data-camp-recruit="1"[^>]*class="[^"]*camp-troop-forward/, 'the tapped troop is forward');
 assert.match(html, /class="camp-sign[ "]/, 'the sign is planted on the wood');
 const hire = buttons(html).filter(b => b.includes('data-camp-action="unlock"'));
 assert.equal(hire.length, 1, 'one hire button');
 assert.match(html, /Unlock .* · 150 coins|150 coins/);
 const owned = campFocusHtml(gameAt(0, 0, 1000), {recruit: 0});
 assert.doesNotMatch(owned, /data-camp-action="unlock"/, 'an owned troop has no buy button');
});

test('the road is a valley of places: a native button per battle, done lit, next glowing, later in mist', () => {
 assert.ok(road, 'src/ui/road-screen.ts must exist');
 const game = gameAt(1, 2, 0);
 const html: string = road!.battleRoadHtml(game.profile, game.state);
 const places = buttons(html).filter(b => b.includes('data-road-pick'));
 assert.equal(places.length, 6, 'one place per battle');
 assert.equal((html.match(/class="road-place[^"]*road-done/g) ?? []).length, 2, 'done ones are lit');
 assert.equal((html.match(/class="road-place[^"]*road-next/g) ?? []).length, 1, 'the next one glows');
 assert.equal((html.match(/class="road-place[^"]*road-mist/g) ?? []).length, 3, 'later ones are in mist');
 for (const mist of places.filter(b => b.includes('road-mist'))) assert.match(mist, /disabled/, 'a place in mist cannot be tapped');
 assert.doesNotMatch(html, /battle-option|battle-options|<li\b|<ul\b|era-row/, 'no list of battle cards');
});

test('the road sign shows the chosen battle, its reward and one go button', () => {
 assert.ok(road, 'src/ui/road-screen.ts must exist');
 const game = gameAt(1, 2, 0);
 const html: string = road!.battleRoadHtml(game.profile, game.state, 2);
 const go = buttons(html).filter(b => b.includes('data-battle="2"'));
 assert.equal(go.length, 1, 'one go button, the store gate and select-battle stay in the existing path');
 assert.match(html, /class="road-sign[ "]/);
 assert.match(html, /Coins ×/);
 assert.equal(buttons(html).filter(b => b.includes('data-battle=')).length, 1);
});

test('the places, the sign and the troops are native controls of at least 44px and the new sheet loads with the painted layer', () => {
 assert.match(camp, /\.road-place\s*\{[^}]*min-width:44px/);
 assert.match(camp, /\.road-place\s*\{[^}]*min-height:44px/);
 assert.match(camp, /\.camp-troop\s*\{[^}]*min-width:44px/);
 assert.match(camp, /\.camp-troop\s*\{[^}]*min-height:44px/);
 assert.doesNotMatch(camp, /grayscale|filter:\s*grayscale/, 'an unowned troop is shaded, never greyed');
 const order = [...mainSource().matchAll(/import '\.\/ui\/([\w-]+)\.css'/g)].map(m => m[1]);
 assert.ok(order.includes('camp-menu'), 'camp-menu.css is imported in main.ts');
 assert.ok(order.indexOf('camp-menu') > order.indexOf('camp'), 'it comes after camp.css');
});

test('the company ledger and the journal stay reachable from the camp, as before', () => {
 const html: string = campRootHtml(gameAt(0).profile);
 assert.match(html, /data-camp-station="company"/, 'the ledger keeps the old company page: Road, Storybook decisions, skills');
 assert.match(html, /data-camp-station="journal"/, 'the road is opened from the journal place');
 assert.match(html, /data-command="camp-battle"/);
 assert.match(html, /data-command="camp-home"/);
});

test('the road fills the screen, and its battles stand on a strip of ground that the sign never covers', () => {
 const html: string = road!.battleRoadHtml(gameAt(1, 2, 0).profile, gameAt(1, 2, 0).state);
 const map = html.slice(html.indexOf('<div class="road-map">'), html.indexOf('<aside class="road-sign"'));
 assert.equal((map.match(/data-road-pick/g) ?? []).length, 6, 'all six battles are on the strip');
 assert.match(camp, /\.dialog:has\(>\.road-valley\):not\(\.film-dialog\)\{position:absolute;inset:0;/, 'not a page inside the screen');
 assert.match(camp, /\.road-map\{position:absolute;z-index:1;top:35%;bottom:46%/);
 for (const query of ['(orientation:portrait) and (max-height:620px)', '(orientation:landscape) and (max-height:540px)', '(min-width:700px) and (min-height:700px)'])
  assert.ok(camp.split('@media').some(rule => rule.startsWith(query) && rule.includes('.road-map{')), `the strip is set for ${query}`);
});

// Blind player, 2026-12-23: a soldier's sign had no close mark and no Back, and nothing outside it answered: the session was stuck.
test('every camp window has a way back', () => {
 const game = gameAt(0, 1, 1000);
 for (const focus of ['company', 'journal', 'gate', 'storehouse', {recruit: 0}, {recruit: 1}, {recruit: 2}] as const) {
  const html: string = campFocusHtml(game, focus as never);
  assert.equal(buttons(html).filter(b => b.includes('data-command="camp-back"')).length, 1, `${JSON.stringify(focus)} has one way back`);
 }
});

test('a soldier opened from the camp closes back to the camp, not into the company window', () => {
 const nav = readFileSync(new URL('../src/app/navigation.ts', import.meta.url), 'utf8');
 assert.match(nav, /showCampFocus\(\{recruit:Number\(button\.dataset\.campRecruit\) as UnitKind,fromCamp:true\}\)/);
 assert.match(nav, /!navState\.campOwner\.focus\.fromCamp\)\{showCampFocus\('company'\)/);
});
