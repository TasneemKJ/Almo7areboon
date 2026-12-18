import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { dropBlades, fieldBlades, noteFall } from '../src/game/smithy.ts';
import { setLang } from '../src/game/locale.ts';
import { resultsHtml } from '../src/ui/results-screen.ts';
import { physicalSkillCue } from '../src/ui/field-skill-guidance.ts';
import { GUIDE } from '../src/ui/battle-hud.ts';
import { firstBattleTale } from '../src/ui/first-battle.ts';
import { campLayout } from '../src/view/world-camp.ts';

test('style and UI sheets fix dusk transition, ambient breathing, lock affordability and session notice', () => {
  const style = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('../src/ui/simple-entry.css', import.meta.url), 'utf8');
  const camp = readFileSync(new URL('../src/ui/camp.css', import.meta.url), 'utf8');
  const cont = readFileSync(new URL('../src/ui/continuation.css', import.meta.url), 'utf8');
  const board = readFileSync(new URL('../src/ui/field-board.css', import.meta.url), 'utf8');
  const play = readFileSync(new URL('../src/ui/world-play.css', import.meta.url), 'utf8');
  const tablet = readFileSync(new URL('../src/ui/tablet.css', import.meta.url), 'utf8');

  assert.doesNotMatch(style, /\.world\s*\{[^}]*#83b7a4/);
  assert.match(style, /\.world\s*\{[^}]*#0f2326/);
  assert.match(entry, /@keyframes entry-light-breathe/);
  assert.match(entry, /\[data-motion=reduced\] \.entry-screen \*/);
  assert.match(entry, /\.result-back::before\{[^}]*background:var\(--paper\)/);
  assert.match(camp, /@keyframes camp-counsel-pulse/);
  assert.match(cont, /\.session-notice\s*\{[^}]*#12292d/);
  assert.match(board, /\.unit-card\.locked\.affordable img\{opacity:1;filter:none\}/);
  assert.match(play, /#field-enemy\[data-teach-skill="true"\] \.world-target-name/);
  assert.match(tablet, /\.order-banner\{[^}]*128px 128px/);
});

test('advancing or switching chapters clears leftover blades while retrying the same chapter keeps them', () => {
  const p = defaultProfile();
  Object.assign(p, { furthestBattle: 2, enemyAge: 0, age: 1, unlocked: [true, true, false] });
  const g = new Game(p);
  g.dispatch({ type: 'start' });
  noteFall(g.state, { side: 'player', x: 350, lane: 1, kind: 0 });
  g.state.phase = 'lost';
  dropBlades(g.profile, g.state);
  assert.equal(fieldBlades(g.profile).length, 1);

  assert.equal(g.dispatch({ type: 'retry' }), true);
  assert.equal(fieldBlades(g.profile).length, 1);

  assert.equal(g.dispatch({ type: 'select-battle', battle: 2 }), true);
  assert.equal(fieldBlades(g.profile).length, 0);

  g.dispatch({ type: 'start' });
  noteFall(g.state, { side: 'player', x: 400, lane: 1, kind: 0 });
  g.state.enemyHp = 0;
  g.step(1 / 60);
  assert.equal(g.state.phase, 'won');
  dropBlades(g.profile, g.state);
  assert.equal(fieldBlades(g.profile).length, 1);
  assert.equal(g.dispatch({ type: 'next' }), true);
  assert.equal(fieldBlades(g.profile).length, 0);
});

test('defeat details summary differs from the retry button in both languages', () => {
  for (const l of ['en', 'ar'] as const) {
    setLang(l);
    try {
      const g = new Game();
      g.dispatch({ type: 'start' });
      g.dispatch({ type: 'retreat' });
      const html = resultsHtml(g.profile, g.state);
      const summary = html.match(/<summary>(.*?)<\/summary>/)?.[1] ?? '';
      const button = html.match(/data-command="retry"[^>]*>(.*?)<\/button>/)?.[1] ?? '';
      assert.ok(summary.length > 0 && button.length > 0);
      assert.notEqual(summary, button);
    } finally {
      setLang('en');
    }
  }
});

test('first battle chronicle and tactical cues match live controls and Arabic copy rules', () => {
  for (const l of ['en', 'ar'] as const) {
    setLang(l);
    try {
      const g = new Game();
      g.dispatch({ type: 'start' });
      g.state.enemyHp = 0;
      g.step(1 / 60);
      const lines = firstBattleTale(g.profile, g.state);
      assert.ok(lines.every(line => !/!|—|لمس|حُملت إلى الأمام|bread|الخبز/.test(line)));

      const afford = physicalSkillCue(GUIDE.affordable());
      assert.doesNotMatch(afford, /after this battle|بعد هذه المعركة/);
      assert.match(afford, l === 'ar' ? /بطاقتهم المضيئة/ : /glowing card/);
    } finally {
      setLang('en');
    }
  }
});

test('portrait iPad places camp supplies and banner proportionally across the wider arena', () => {
  const ipad = campLayout(1024, 1366);
  const phone = campLayout(393, 852);
  assert.ok(ipad.supplies.x > 700, `expected supplies near right gate on iPad, got ${ipad.supplies.x}`);
  assert.ok(Math.abs(ipad.banner.footX - 512) < 10, `expected centered banner on iPad, got ${ipad.banner.footX}`);
  assert.ok(phone.supplies.x > 300 && phone.supplies.x < 393);

  const controller = readFileSync(new URL('../src/ui/field-controller.ts', import.meta.url), 'utf8');
  assert.match(controller, /arena\.groundY\+28\)\*arena\.scale-height/);
  assert.match(controller, /enemy\.dataset\.teachSkill=String\(enemyTeach\)/);
  assert.match(controller, /ys=group\.map/);

  const nav = readFileSync(new URL('../src/app/navigation.ts', import.meta.url), 'utf8');
  assert.match(nav, /#toast'\)\?\.classList\?\.remove\('visible'\)/);
});
