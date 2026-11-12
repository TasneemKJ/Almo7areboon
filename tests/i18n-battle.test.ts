import test from 'node:test';
import assert from 'node:assert/strict';
import { setLang } from '../src/game/locale.ts';
import { Game } from '../src/game/simulation.ts';
import type { Unit } from '../src/game/types.ts';
import type { WaveStatus } from '../src/game/encounters.ts';
import { battleGuidance, defeatAdvice, guidanceMarks, waveAccessibleLabel, waveLabel } from '../src/ui/battle-hud.ts';
import { skillCue } from '../src/ui/skill-cues.ts';
import { orderStatus, updateOrderBanner } from '../src/ui/battle-orders.ts';
import { gateChoiceLabel } from '../src/ui/field-gate-label.ts';
import { fieldControlsHtml, fieldFoodReadout } from '../src/ui/field-controls.ts';
import { fieldAnnouncement } from '../src/ui/field-announcement.ts';
import { fieldGuidance } from '../src/ui/field-guidance.ts';
import { physicalSkillCue } from '../src/ui/field-skill-guidance.ts';
import { regroupLearningHtml } from '../src/ui/regroup-learning.ts';

/** Visible text and accessible names of a fragment: tag text plus aria-label/title values, keyboard keys removed. */
function readable(html: string): string {
  const names = [...html.matchAll(/(?:aria-label|title|alt)="([^"]*)"/g)].map(match => match[1]);
  const text = html.replace(/<kbd[^>]*>[^<]*<\/kbd>/g, ' ').replace(/<[^>]+>/g, ' ');
  return [text, ...names].join(' ');
}
function assertArabic(value: string, where: string): void {
  assert.doesNotMatch(readable(value), /[A-Za-z]{3,}/, `${where} has an English word: ${value}`);
  assert.match(value, /[؀-ۿ]/, `${where} carries Arabic`);
}
const enemy = (id: number): Unit => ({ id, side: 'enemy', hp: 10, kind: 0, lane: 1, x: 600 } as Unit);
const running = () => {
  const game = new Game();
  Object.assign(game.state, { phase: 'running', paused: false, food: 10, time: 30 });
  game.state.stats.deployed = 3;
  return game;
};

test('battle guidance, its field adaptation and the spoken cue read in Arabic', t => {
  setLang('ar'); t.after(() => setLang('en'));
  const game = running(), s = game.state, p = game.profile;
  const lines: string[] = [];
  s.units = [enemy(1), enemy(2), enemy(3)];
  lines.push(battleGuidance(p, s), physicalSkillCue(battleGuidance(p, s)));
  assert.equal(physicalSkillCue(battleGuidance(p, s)), 'اختر عدوّاً، ثم «التجميد» لتوقف المجموعة.');
  s.skillsUsed.push('freeze'); s.stats.skillsCast = 1;
  assert.equal(physicalSkillCue(battleGuidance(p, s)), 'اختر عدوّاً، ثم «النيزك» لتضرب المجموعة.');
  s.units = []; s.skillsUsed = []; s.stats.skillsCast = 0; s.food = 0;
  const drop = battleGuidance(p, s);
  assert.ok(drop.startsWith(guidanceMarks.dropAdds()));
  const physical = physicalSkillCue(drop);
  assert.match(physical, /^المس «الإمدادات»/);
  assert.doesNotMatch(fieldAnnouncement(physical), /\d+ ث/, 'the spoken cue drops the countdown');
  lines.push(drop, physical, fieldAnnouncement(physical));
  s.playerHp = s.playerMaxHp * .2;
  const danger = battleGuidance(p, s);
  assert.ok(danger.startsWith(guidanceMarks.danger()));
  assert.equal(physicalSkillCue(danger), danger);
  lines.push(danger);
  s.playerHp = s.playerMaxHp;
  for (const phase of ['won', 'lost'] as const) { s.phase = phase; if (phase === 'won') lines.push(battleGuidance(p, s)); }
  s.phase = 'running'; s.paused = true; lines.push(battleGuidance(p, s)); s.paused = false;
  s.stats.deployed = 0; s.food = 99; lines.push(battleGuidance(p, s), fieldGuidance(game));
  p.wins = 0; s.stats.deployed = 1; s.food = 99; s.units = [enemy(1), { ...enemy(9), side: 'player' } as Unit];
  const piling = battleGuidance(p, s);
  assert.ok(piling.startsWith(guidanceMarks.piling()));
  assert.doesNotMatch(fieldAnnouncement(piling), /\(\d+\)/);
  lines.push(piling, fieldAnnouncement(piling));
  p.wins = 0; s.phase = 'ready'; lines.push(battleGuidance(p, s));
  lines.push(defeatAdvice(p));
  for (const line of lines) assertArabic(line, 'guidance');
});

test('wave chips, skill cues, orders and gate labels read in Arabic', t => {
  setLang('ar'); t.after(() => setLang('en'));
  const preview = { number: 2, total: 5, intent: 'volley', counts: [2, 1, 0], nextIn: 6.2 } as const;
  const statuses: WaveStatus[] = [
    { spawned: 1, total: 5, nextIn: 6.2, enemiesRemaining: 2, pendingEnemies: 0, cleared: false, preview } as unknown as WaveStatus,
    { spawned: 5, total: 5, nextIn: null, enemiesRemaining: 1, pendingEnemies: 3, cleared: false, preview: null } as unknown as WaveStatus,
    { spawned: 5, total: 5, nextIn: null, enemiesRemaining: 0, pendingEnemies: 0, cleared: true, preview: null } as unknown as WaveStatus,
    { spawned: 5, total: 5, nextIn: null, enemiesRemaining: 4, pendingEnemies: 0, cleared: false, preview: null } as unknown as WaveStatus,
  ];
  for (const status of statuses) for (const objective of [undefined, 'escort', 'light'] as const) {
    assertArabic(waveLabel(status, objective), 'wave chip');
    assertArabic(waveAccessibleLabel(status, objective), 'wave name');
  }
  const game = running(), s = game.state, p = game.profile;
  s.units = [enemy(1), enemy(2), enemy(3)];
  for (const phase of ['ready', 'running', 'won'] as const) {
    s.phase = phase;
    for (const skill of ['freeze', 'meteor', 'food'] as const) {
      const cue = skillCue(p, s, skill, true);
      assertArabic(cue.label, `${skill} cue`);
      assert.doesNotMatch(cue.badge, /[A-Za-z]/);
    }
  }
  s.phase = 'running'; s.skillsUsed = ['freeze', 'meteor', 'food']; s.freezeUntil = s.time + 3; s.food = 99;
  for (const skill of ['freeze', 'meteor', 'food'] as const) assertArabic(skillCue(p, s, skill, false).label, `${skill} used`);
  for (const state of [{ paused: true }, { paused: false, phase: 'ready' }, { phase: 'running', orders: { charge: 20, active: null, until: 0 } }, { orders: { charge: 80, active: null, until: 0 } }, { orders: { charge: 0, active: 'hold', until: s.time + 4 } }]) {
    Object.assign(s, state);
    assertArabic(orderStatus(s).label, 'order status');
  }
  for (const kind of ['hold', 'advance'] as const) for (const ready of [true, false]) for (const active of [true, false]) assertArabic(gateChoiceLabel(kind, ready, active), 'gate label');
  assertArabic(fieldFoodReadout(99).label, 'food readout');
  assertArabic(fieldControlsHtml(), 'field controls');
});

test('the order banner names its orders in Arabic', t => {
  setLang('ar'); t.after(() => setLang('en'));
  const attrs = (): Record<string, string> => ({});
  const buttons = ['hold', 'advance'].map(order => { const a = attrs(); return { dataset: { order }, disabled: false, attributes: a, setAttribute(k: string, v: string) { a[k] = v; } }; });
  const status = { textContent: '' }, fill = { style: { transform: '' } };
  const root = { dataset: {} as Record<string, string>, querySelector: (selector: string) => selector === '.order-status' ? status : fill, querySelectorAll: () => buttons } as unknown as HTMLElement;
  const game = running();
  game.state.orders = { charge: 70, active: null, until: 0 };
  updateOrderBanner(root, game.state);
  assertArabic(status.textContent, 'order banner');
  for (const button of buttons) assertArabic(button.attributes['aria-label'], 'order button');
});

test('the Arabic spoken cue never carries a ticking count', t => {
  setLang('ar'); t.after(() => setLang('en'));
  assert.equal(fieldAnnouncement('عربة الطحين 42% · 30/40 صمود'), 'عربة الطحين');
  assert.equal(fieldAnnouncement('احرس الساحة · بقي 12 ثانية'), 'احرس الساحة');
  assert.equal(fieldAnnouncement('إمداد المؤونة يضيف 10 الآن، مرّة في كلّ معركة؛ أو انتظر 4 ث.'), 'إمداد المؤونة يضيف 10 الآن، مرّة في كلّ معركة؛ أو انتظر المؤونة.');
});

test('the regroup lesson after a defeat reads in Arabic, numbers isolated', t => {
  setLang('ar'); t.after(() => setLang('en'));
  const game = new Game(), p = game.profile, s = game.state;
  s.phase = 'lost';
  for (const coins of [0, 1e9]) {
    p.coins = coins;
    const html = regroupLearningHtml(p, s);
    assertArabic(html, 'regroup lesson');
    if (coins) assert.match(html, /<bdi dir="ltr">/);
  }
});

test('English stays the default and unchanged', () => {
  const game = running(), s = game.state, p = game.profile;
  s.units = [enemy(1), enemy(2), enemy(3)];
  assert.equal(physicalSkillCue(battleGuidance(p, s)), 'Select an enemy, then Freeze to hold the group.');
  assert.equal(gateChoiceLabel('hold', false, false), 'Hold · 60 momentum');
  assert.equal(fieldAnnouncement('Food is piling up (40). Tap the waiting defender again to send more warriors.'), 'Food is piling up. Tap the waiting defender again to send more warriors.');
  assert.doesNotMatch(fieldControlsHtml(), /[؀-ۿ]/);
});
