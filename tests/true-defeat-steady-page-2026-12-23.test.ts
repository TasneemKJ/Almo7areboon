// Turn 1, 2026-12-23. Three blind players of three were told «bread was short» while they held supplies (14; 12 to 19; 76). Player 8 paid for a
// second gate upgrade by tapping where Back had been: a line appeared above the buttons and pushed them down by one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { setLang } from '../src/game/locale.ts';
import { ERAS } from '../src/game/data.ts';
import { compactResultsHtml } from '../src/ui/results-screen.ts';
import { campFocusHtml } from '../src/ui/camp-screen.ts';
const lost = (food: number, playerHp = 0) => { const p = defaultProfile(); Object.assign(p, { enemyAge: 1, furthestBattle: 1, coins: 560, played: true }); const g = new Game(p); g.state.phase = 'lost'; g.state.playerHp = playerHp; g.state.food = food; return compactResultsHtml(g.profile, g.state); };
const enough = ERAS[0].units[0].cost * 4;
test('a gate lost with food for four soldiers in hand is not blamed on bread', () => {
  try { for (const lang of ['en', 'ar'] as const) { setLang(lang);
    const html = lost(76.4); assert.doesNotMatch(html, /Courage was not short|نقصك الخبز/); assert.doesNotMatch(html, /data-counsel="storehouse"/);
    assert.match(html, /76/); assert.match(html, /data-counsel="gate"/);
    assert.doesNotMatch(lost(enough), /Courage was not short|نقصك الخبز/);
    assert.match(lost(enough - 1), /Courage was not short|نقصك الخبز/); } } finally { setLang('en'); }
});
test('the gate and storehouse pages keep the same lines before and after a purchase', () => {
  const lines = (html: string) => (html.slice(0, html.indexOf('data-camp-action')).match(/<p\b/g) || []).length;
  for (const station of ['gate', 'storehouse'] as const) { const counts = new Set<number>();
    for (const coins of [0, 56, 114, 154, 5000]) for (const foodLevel of [0, 5]) { const p = defaultProfile(); Object.assign(p, { coins, foodLevel, furthestBattle: 1, enemyAge: 1, played: true }); const g = new Game(p); counts.add(lines(campFocusHtml(g, station))); if (g.dispatch({ type: 'upgrade', stat: station === 'gate' ? 'base' : 'food' })) counts.add(lines(campFocusHtml(g, station))); }
    assert.equal(counts.size, 1, `${station}: ${[...counts]}`); }
});
