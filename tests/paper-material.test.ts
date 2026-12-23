import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {tallyHtml,journeyScreenHtml} from '../src/ui/journey-screen.ts';
import {Game} from '../src/game/simulation.ts';
import {defaultProfile} from '../src/game/save.ts';
import {mainSource} from './helpers/main-source.ts';

// Words sit on things from the tale, never on app cards (owner's rule G11, 2026-12-22; docs/UI.md §3; outside judge 2026-12-23).
const css=readFileSync(new URL('../src/ui/paper.css',import.meta.url),'utf8'),art=[...new Set([...css.matchAll(/url\('(\/art[^']+)'\)/g)].map(m=>m[1]))];

test('dialogs and buttons stand on the five painted surfaces, all shipped and small',()=>{
 assert.deepEqual(art.map(p=>p.split('/').pop()!.replace('.webp','')).sort(),['ledger-page','sign-linen','sign-teal','sign-wood','sign-wood-pressed']);
 let bytes=0;for(const p of art){const f=new URL(`../public${p}`,import.meta.url);assert.ok(existsSync(f),p);bytes+=statSync(f).size;}
 assert.ok(bytes<100_000,`${bytes} bytes of surfaces`);
 for(const s of ['.dialog:not(.film-dialog)','.dialog.chronicle-dialog','#app .big-button {','.order-banner button','.entry-settings'])assert.ok(css.includes(s),s);
});

test('the painted layer loads after the older layers, so none of them paints a card over it',()=>{
 const order=[...mainSource().matchAll(/import '\.\/ui\/([\w-]+)\.css'/g)].map(m=>m[1]),at=order.indexOf('paper');
 assert.ok(at>0);assert.deepEqual(order.slice(at+1),['tablet','landscape-rail']);
 // A border shorthand with !important would wipe the painted edge (it did, on "Return to Camp").
 assert.doesNotMatch(css,/camp-advanced-return \{[^}]*border:/);
});

test('the notebook counts in pen strokes and has no progress bar',()=>{
 assert.equal((tallyHtml(18,25,'Sent').match(/data-n="5"/g)??[]).length,3);assert.match(tallyHtml(18,25,'Sent'),/data-n="3"/);
 assert.match(tallyHtml(18,25,'Sent'),/aria-label="Sent: 18 of 25"/);
 assert.doesNotMatch(tallyHtml(130,150,'Sent'),/<b /,'a long count is written, not drawn');
 const g=new Game(defaultProfile()),html=journeyScreenHtml(g.profile,g.state);
 assert.doesNotMatch(html,/progressbar|journey-meter/);
});

test('words on a painted surface can be read before its picture arrives',()=>{
 // Found 2026-12-23: the monthly price of the subscription stood as cream text on cream paper until the cloth loaded.
 assert.equal((css.match(/--under:#/g)??[]).length,4);
 assert.match(css,/#app \.big-button \{[^}]*background:linear-gradient\(var\(--under\)/);
 assert.match(css,/\.secondary-screen \{ background:linear-gradient\(#f6e6cb/);
 assert.doesNotMatch(css,/border-image(-source)?:[^;]*var\(/,'WebKit leaves a border picture named through a variable undrawn');
});
