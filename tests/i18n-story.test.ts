import test from 'node:test';
import assert from 'node:assert/strict';
import { setLang } from '../src/game/locale.ts';
import { CAPTAINS, DISCOVERIES, ROUTES, TALES, commanderFor, createChronicle, routeDefinition, timelineVariant, veteranName, type ChronicleProgress, type RouteId } from '../src/game/chronicle.ts';
import { chronicleGuidance, createChronicleBattle } from '../src/game/chronicle-combat.ts';
import { chronicleResultHtml, chronicleScreenHtml } from '../src/ui/chronicle-screen.ts';
import { battleTeachingHtml, chapterScouting, chapterScoutingHtml, villageVoice } from '../src/ui/chapter-scouting.ts';
import { waveInspectionHtml } from '../src/ui/wave-inspection.ts';
import { waveAccessibleLabel } from '../src/ui/battle-hud.ts';
import { chapterPresentation } from '../src/ui/chapter-presentation.ts';
import { battleStats } from '../src/game/statistics.ts';
import type { BattleState, Profile, Unit } from '../src/game/types.ts';
import type { WaveStatus } from '../src/game/encounters.ts';

/** Shown text of an HTML fragment: tag text plus the player-facing attributes, without <kbd> keys. */
function shown(html: string): string {
  const attributes = [...html.matchAll(/\b(?:aria-label|title|alt)="([^"]*)"/g)].map(match => match[1]);
  return [html.replace(/<kbd[^>]*>[^<]*<\/kbd>/g, ' ').replace(/<[^>]+>/g, ' '), ...attributes].join(' ');
}
/** Strings produced by files converted elsewhere are removed in their current language, so this test checks only this area. */
const outside = (text: string, others: readonly string[]) => others.filter(Boolean).reduce((rest, other) => rest.split(other).join(' '), text);
function assertArabic(text: string, label: string): void {
  const latin = text.match(/[A-Za-z]{3,}/g);
  assert.equal(latin, null, `${label} still has English: ${latin?.join(', ')} in ${text.slice(0, 400)}`);
  assert.match(text, /[؀-ۿ]/, `${label} has Arabic text`);
}
function inArabic(body: () => void): void {
  setLang('ar');
  try { body(); } finally { setLang('en'); }
}
const profile = (chronicle: ChronicleProgress, enemyAge = 0, furthestBattle = 5, timeline = 1) => ({ timeline, enemyAge, furthestBattle, age: 0, chronicle } as Profile);
const state = (phase: BattleState['phase'] = 'ready') => ({ phase, stats: { deployedByKind: [0, 0, 0] } } as BattleState);
const everything = (): ChronicleProgress => ({ ...createChronicle(), restoration: 7, discoveries: 7, clears: Array(6).fill(127), choices: ['cart', 'scout', 'none', 'cart', 'scout', 'none'], veterans: [4, 1], preparation: 'bread' });

test('the storybook screen and its results read entirely in Arabic', () => inArabic(() => {
  const fresh = createChronicle();
  const run = (stage: 0 | 1 | 2): ChronicleProgress => ({ ...everything(), preparation: 'repair', expedition: { stage, chapter: 0, reserve: 5, provision: 'shelter' } });
  const stories = [fresh, everything(), { ...everything(), veterans: [0, 2] as [number, number] }, run(0), run(1), run(2)];
  for (const [index, story] of stories.entries()) {
    for (const timeline of [1, 2, 3, 4]) for (const page of [0, 1, 2, 3, 4, 5]) for (const phase of ['ready', 'running'] as const)
      assertArabic(shown(chronicleScreenHtml(profile(story, 0, 5, timeline), state(phase), page)), `storybook ${index} timeline ${timeline} page ${page} ${phase}`);
    for (const phase of ['won', 'lost'] as const) for (const enemyAge of [0, 1, 2])
      assertArabic(shown(chronicleResultHtml(profile(story, enemyAge), state(phase))), `result ${index} ${phase} chapter ${enemyAge}`);
  }
  for (const route of ROUTES) assertArabic(shown(chronicleResultHtml(profile({ ...everything(), route: route.id }), state('won'))), `result ${route.id}`);
}));

test('story tables, commanders, variants and veterans pick Arabic when shown', () => inArabic(() => {
  for (const route of ROUTES) assertArabic(`${route.name} ${route.rule} ${route.reward}`, `route ${route.id}`);
  for (const captain of CAPTAINS) assertArabic(`${captain.name} ${captain.skill} ${captain.description}`, `captain ${captain.id}`);
  for (const tale of TALES) assertArabic(`${tale.name} ${tale.description}`, `tale ${tale.id}`);
  for (const discovery of DISCOVERIES) assertArabic(`${discovery.name} ${discovery.text}`, `discovery ${discovery.id}`);
  for (const timeline of [1, 2, 3, 4]) assertArabic(`${timelineVariant(timeline).name} ${timelineVariant(timeline).description}`, `variant ${timeline}`);
  for (const route of ['road', 'watch', 'scout', 'bell'] as const) for (const chapter of [0, 1, 2]) {
    const commander = commanderFor({ ...createChronicle(), route }, chapter);
    assertArabic(`${commander.name} ${commander.description}`, `commander ${route} ${chapter}`);
  }
  for (const role of [0, 1]) for (const wins of [0, 3]) assertArabic(veteranName(role, wins), `veteran ${role} ${wins}`);
  assert.equal(routeDefinition('road').name, 'الطريق القديم');
  setLang('en');
  assert.equal(routeDefinition('road').name, 'The old road', 'the same table reads English again after the switch');
  assert.equal(CAPTAINS[1].skill, 'Stand together');
}));

const unit = (id: number, side: 'player' | 'enemy', x: number, extra: Partial<Unit> = {}): Unit => ({ id, side, kind: 0, age: 0, x, lane: 1, hp: 100, maxHp: 100, attackTimer: 0, attacking: false, hitFlash: 0, ...extra });
function battle(route: RouteId, timeline = 1) {
  const p = { age: 0, enemyAge: 0, timeline, chronicle: { ...createChronicle(timeline), route } } as Profile;
  const s = { phase: 'running', paused: false, time: 10, food: 6, playerHp: 180, playerMaxHp: 180, enemyHp: 160, enemyMaxHp: 160, freezeUntil: 0, units: [], skillsUsed: [], stats: { deployedByKind: [1, 1, 0], damageTaken: 0, damageDealt: 0 } } as unknown as BattleState;
  s.chronicle = createChronicleBattle(p);
  return { p, s };
}
test('battle guidance for every objective and landmark phase is Arabic', () => inArabic(() => {
  const lines: [string, string][] = [];
  for (const route of ROUTES.map(r => r.id)) {
    const ready = battle(route); ready.s.phase = 'ready'; lines.push([`${route} ready`, chronicleGuidance(ready.p, ready.s)]);
    const plain = battle(route); lines.push([`${route} running`, chronicleGuidance(plain.p, plain.s)]);
  }
  const rescued = battle('scout'); rescued.s.chronicle!.rescued = true; lines.push(['rescued', chronicleGuidance(rescued.p, rescued.s)]);
  const ringing = battle('bell'); ringing.s.chronicle!.boss.windupUntil = 14; lines.push(['bell ringing', chronicleGuidance(ringing.p, ringing.s)]);
  const stilled = battle('bell'); stilled.s.chronicle!.boss.interrupts = 1; lines.push(['bell stilled', chronicleGuidance(stilled.p, stilled.s)]);
  for (const route of ['lantern', 'escort', 'watch'] as const) for (const owner of ['neutral', 'player', 'enemy'] as const)
    for (const near of [[], ['player'], ['enemy'], ['player', 'enemy']] as const) {
      const b = battle(route); b.s.chronicle!.landmark.owner = owner; b.s.chronicle!.landmark.capture = owner === 'player' ? 3 : owner === 'enemy' ? -3 : 1;
      b.s.units = near.map((side, i) => unit(100 + i, side, 500));
      lines.push([`${route} landmark ${owner} ${near.join('+')}`, chronicleGuidance(b.p, b.s)]);
    }
  const shelter = battle('road', 3); shelter.s.units = [unit(1, 'player', 500), unit(2, 'enemy', 500)]; lines.push(['overgrown shelter', chronicleGuidance(shelter.p, shelter.s)]);
  const teach = (deployed: [number, number, number], edit: (s: BattleState, p: Profile) => void = () => {}) => { const b = battle('road'); b.s.stats.deployedByKind = deployed; edit(b.s, b.p); return chronicleGuidance(b.p, b.s); };
  lines.push(['no defender', teach([0, 0, 0])], ['no ranged', teach([1, 0, 0])], ['rally', teach([1, 1, 0], s => { s.chronicle!.rally = true; })]);
  lines.push(['veteran', teach([1, 1, 0], (s, p) => { p.chronicle!.tutorial = 4; s.units = [unit(1, 'player', 200, { storyVeteran: 0 })]; })]);
  lines.push(['push', teach([1, 1, 0], (_, p) => { p.chronicle!.tutorial = 4; })]);
  for (const [label, line] of lines) assertArabic(line, `guidance ${label}`);
  assert.ok(new Set(lines.map(([, line]) => line)).size > 20, 'the cases cover many distinct lines');
}));

test('scouting, battle teaching and village voices are Arabic', () => inArabic(() => {
  for (let chapter = 0; chapter < 6; chapter++) {
    const view = chapterScouting(chapter);
    assertArabic(`${view.opening} ${view.threat} ${view.counter}`, `scouting ${chapter}`);
    assertArabic(outside(shown(chapterScoutingHtml(chapter)), [chapterPresentation(chapter).title]), `scouting html ${chapter}`);
    for (const phase of ['won', 'lost'] as const) for (const moment of ['ordinary', 'freeze', 'meteor', 'company'] as const) {
      const stats = battleStats(); if (moment === 'freeze') stats.maxFreezeTargets = 3; if (moment === 'meteor') stats.meteorKills = 3; if (moment === 'company') stats.deployedByKind = [1, 1, 1];
      const voice = villageVoice(chapter, phase, stats);
      assertArabic(voice, `voice ${chapter} ${phase} ${moment}`); assert.match(voice, /«[^«»]+»$/);
    }
  }
  assertArabic(shown(battleTeachingHtml()), 'battle teaching');
  setLang('en');
  assert.equal(villageVoice(0, 'won'), 'The hearth-keeper says: “The soup can wait. You cannot.”');
}));

test('wave field notes are Arabic for every schedule state', () => inArabic(() => {
  const base = { spawned: 1, total: 5, nextIn: 4, enemiesRemaining: 2, pendingEnemies: 1, cleared: false };
  const statuses: [WaveStatus, Parameters<typeof waveInspectionHtml>[1]][] = [];
  for (const intent of ['rush', 'volley', 'bulwark'] as const) for (const [living, pending] of [[0, 0], [1, 1], [2, 2], [5, 0], [12, 11]])
    statuses.push([{ ...base, enemiesRemaining: living, pendingEnemies: pending, preview: { number: 2, total: 5, intent, counts: [2, 1, 1], nextIn: 3.2 } }, undefined]);
  for (const [living, pending] of [[2, 1], [0, 3], [4, 0], [0, 0]]) statuses.push([{ ...base, enemiesRemaining: living, pendingEnemies: pending, cleared: !living && !pending, preview: null }, undefined]);
  for (const objective of ['escort', 'hold', 'rescue', 'light', 'boss'] as const) statuses.push([{ ...base, enemiesRemaining: 0, pendingEnemies: 0, cleared: true, preview: null }, objective]);
  for (const [status, objective] of statuses) {
    const html = waveInspectionHtml(status, objective);
    assertArabic(outside(shown(html), [objective ? waveAccessibleLabel(status, objective) : '']), `field notes ${JSON.stringify(status)} ${objective ?? ''}`);
  }
}));
