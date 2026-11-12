import test from 'node:test';
import assert from 'node:assert/strict';
import { setLang } from '../src/game/locale.ts';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { QUESTS, localDay, questTitle, unitRoleLabel } from '../src/game/data.ts';
import { chapterMastery } from '../src/game/mastery.ts';
import { prestigePreview } from '../src/game/prestige.ts';
import type { BattleState, Profile } from '../src/game/types.ts';
import { compactResultsHtml, defeatRecapHtml, expeditionChoiceHtml, resultsHtml, timelineResetText } from '../src/ui/results-screen.ts';
import { battleSelectionHtml, evolutionDialogHtml } from '../src/ui/progression-screen.ts';
import { evolutionScreenHtml } from '../src/ui/evolution-screen.ts';
import { masteryAdvice, masteryAttemptText, masteryMarksHtml } from '../src/ui/mastery-presentation.ts';
import { legacyPreparationHtml, prestigeDialogHtml } from '../src/ui/prestige-presentation.ts';
import { journeyScreenHtml } from '../src/ui/journey-screen.ts';
import { questRecordLabel, questRecords, questRecordsHtml } from '../src/ui/quest-records.ts';
import { nextGoalLabel } from '../src/ui/next-goal.ts';
import { awayPhrase, welcomeBackLine } from '../src/ui/welcome-back.ts';
import { chapterPresentation, unitPresentationName } from '../src/ui/chapter-presentation.ts';
import { battleTeachingHtml, chapterScoutingHtml, villageVoice } from '../src/ui/chapter-scouting.ts';
import { regroupLearningHtml } from '../src/ui/regroup-learning.ts';
import { chronicleResultHtml } from '../src/ui/chronicle-screen.ts';

/**
 * Text these screens embed from modules other files own (chapter names, village voices, scouting, the chronicle).
 * Removed by calling those modules in the same language, so this test checks only the strings in these files and
 * stays true before and after those modules are translated.
 */
function foreign(): string[] {
  const out: string[] = [];
  for (let age = 0; age < 6; age++) {
    const c = chapterPresentation(age);
    out.push(c.title, c.title.toUpperCase(), c.period, c.subtitle, chapterScoutingHtml(age));
    for (const kind of [0, 1, 2] as const) out.push(unitPresentationName(age, kind));
  }
  out.push(battleTeachingHtml());
  return out.filter(Boolean).sort((a, b) => b.length - a.length);
}
function withoutForeign(html: string, extra: string[] = []): string {
  let out = html.replace(/<blockquote class="village-voice"[\s\S]*?<\/blockquote>/g, '');
  for (const piece of [...extra, ...foreign()].filter(Boolean).sort((a, b) => b.length - a.length)) out = out.split(piece).join(' ');
  return out;
}
const LATIN = /[A-Za-z]{3,}/;
function assertArabic(html: string, where: string, extra: string[] = []): void {
  const clean = withoutForeign(html, extra);
  const text = clean.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, LATIN, `${where}: visible text ${text.match(new RegExp(`.{0,40}${LATIN.source}.{0,40}`))?.[0]}`);
  for (const [, , value] of clean.matchAll(/\s(aria-label|title|alt)="([^"]*)"/g)) assert.doesNotMatch(value, LATIN, `${where}: attribute "${value}"`);
  assert.match(text, /[؀-ۿ]/, `${where}: has Arabic`);
}
function inArabic(body: () => void): void {
  setLang('ar');
  try { body(); } finally { setLang('en'); }
}
function battle(profile: Profile, phase: BattleState['phase']): Game {
  const g = new Game(profile); g.state.phase = phase; return g;
}
const ownForeign = (p: Profile, s: BattleState) => [chronicleResultHtml(p, s), regroupLearningHtml(p, s), villageVoice(p.enemyAge, s.phase, s.stats)];

test('results, compact results and the expedition choice speak Arabic in every branch', () => inArabic(() => {
  for (const chapter of [0, 2, 5]) for (const phase of ['won', 'lost'] as const) for (const settled of [false, true]) {
    const p = defaultProfile(); p.enemyAge = chapter; p.furthestBattle = 5; p.age = Math.min(chapter, 4); p.coins = 50;
    if (phase === 'won' && settled) p.pendingVictory = { settlement: 'mastery-v1', eligibleMask: 7, newMask: 7, masteryCoins: 300, masteryGems: 50, timeline: 1, battle: chapter, earned: 900, seconds: 60, playerHp: 100 };
    const g = battle(p, phase); g.state.earned = 900; g.state.stats.damageByKind = [10, 40, 5]; g.state.stats.deployed = 3;
    assertArabic(resultsHtml(g.profile, g.state), `results ${chapter} ${phase} ${settled}`, ownForeign(g.profile, g.state));
    assertArabic(compactResultsHtml(g.profile, g.state), `compact ${chapter} ${phase}`);
  }
  const lost = battle(defaultProfile(), 'lost'); lost.state.stats.damageByKind = [5, 1, 1];
  assertArabic(defeatRecapHtml(0, lost.state), 'defeat recap');
  const terminal = defaultProfile(); terminal.enemyAge = 5; terminal.timeline = 1000; terminal.mastery.timeline = 1000; terminal.mastery.chapters[5].earnedMask = 7;
  const t = battle(terminal, 'won'); assertArabic(resultsHtml(t.profile, t.state), 'terminal', ownForeign(t.profile, t.state)); assertArabic(compactResultsHtml(t.profile, t.state), 'terminal compact');
  for (const stage of [0, 2] as const) {
    const p = defaultProfile(); p.chronicle!.expedition = { stage, chapter: 0, reserve: 4, provision: 'supplies' };
    const g = battle(p, 'won');
    assertArabic(resultsHtml(g.profile, g.state), `expedition ${stage}`, ownForeign(g.profile, g.state));
    assertArabic(compactResultsHtml(g.profile, g.state), `expedition compact ${stage}`);
  }
  assertArabic(expeditionChoiceHtml(), 'expedition choice');
  assertArabic(timelineResetText(), 'timeline reset');
}));

test('battle selection, evolution and legacy speak Arabic', () => inArabic(() => {
  for (const recovery of [false, true]) {
    const p = defaultProfile(); p.furthestBattle = 5; p.enemyAge = recovery ? 3 : 5; p.age = 2; p.mastery.chapters[5].earnedMask = 1;
    const g = battle(p, 'ready');
    assertArabic(battleSelectionHtml(g.profile, g.state, recovery), `selection ${recovery}`);
    g.state.phase = 'running'; assertArabic(battleSelectionHtml(g.profile, g.state), 'selection running');
  }
  const g = battle(defaultProfile(), 'ready'); g.profile.coins = 10;
  assertArabic(evolutionDialogHtml(g.profile, g.state)!, 'evolution dialog');
  for (const coins of [0, 2499, 2498, 2400]) { g.profile.coins = coins; assertArabic(evolutionScreenHtml(g.profile, g.state), `evolution ${coins}`); }
  for (const rank of [0, 1, 2, 3] as const) for (const timeline of [1, 1000]) {
    const p = defaultProfile(); p.legacy = { rank, selected: 'stillness' }; p.timeline = timeline; p.mastery.timeline = timeline; p.age = 5; p.enemyAge = 5; p.furthestBattle = 5;
    const e = battle(p, 'ready');
    assertArabic(evolutionScreenHtml(e.profile, e.state), `final age rank ${rank} timeline ${timeline}`);
    assertArabic(legacyPreparationHtml(e.profile, e.state), `legacy ${rank} ${timeline}`);
  }
  for (const seals of [0, 12, 18]) {
    const p = defaultProfile(); p.enemyAge = 5; p.furthestBattle = 5; p.pendingVictory = { settlement: 'legacy', timeline: 1, battle: 5, earned: 0, seconds: 40, playerHp: 100 };
    for (let i = 0; i < seals; i++) p.mastery.chapters[Math.floor(i / 3)].earnedMask |= 1 << (i % 3);
    const w = new Game(p); const preview = prestigePreview(w.profile, w.state, 'watch');
    assert.ok(preview); assertArabic(prestigeDialogHtml(w.profile, preview), `prestige ${seals}`);
    w.profile.timeline = 1000; assertArabic(prestigeDialogHtml(w.profile, preview), 'prestige limit');
  }
}));

test('mastery marks, attempts and advice speak Arabic for every chapter', () => inArabic(() => {
  for (let chapter = 0; chapter < 6; chapter++) for (const mask of [0, 3, 7]) {
    const p = defaultProfile(); p.enemyAge = chapter; p.mastery.chapters[chapter].earnedMask = mask;
    const g = battle(p, 'lost');
    assertArabic(masteryMarksHtml(p, chapter), `marks ${chapter}`);
    assertArabic(masteryAttemptText(p, g.state), `attempt ${chapter}`);
    assert.ok(chapterMastery(p, chapter).thirdTitle.length > 0);
  }
  const advice = (setup: (p: Profile, s: BattleState) => void) => { const p = defaultProfile(); const g = battle(p, 'lost'); g.state.stats.deployed = 4; g.state.food = 0; setup(g.profile, g.state); return masteryAdvice(g.profile, g.state); };
  const enemy = (id: number): BattleState['units'][number] => ({ id, side: 'enemy', kind: 0, age: 0, x: 500, lane: 0, hp: 10, maxHp: 10, attackTimer: 0, attacking: false, hitFlash: 0 });
  const cases = [
    advice((_, s) => { s.stats.deployed = 0; }),
    advice((_, s) => { s.food = 99; }),
    advice((_, s) => { s.stats.gateDamageTaken = 5; s.stats.deployedByKind = [0, 3, 0]; }),
    advice((_, s) => { s.units.push(enemy(901), enemy(902), enemy(903)); }),
    advice((_, s) => { s.units.push(enemy(901), enemy(902), enemy(903)); s.skillsUsed.push('freeze'); }),
    advice((p) => { p.coins = 1e6; }),
    advice((p) => { p.coins = 1e6; p.unlocked = [true, true, false]; }),
    advice(() => {}),
    advice((p) => { p.mastery.chapters[0].earnedMask = 5; }),
    advice((p) => { p.mastery.chapters[0].earnedMask = 7; }),
  ];
  cases.forEach((line, index) => assertArabic(line, `advice ${index}`));
}));

test('journey, quests, next goal and welcome back speak Arabic', () => inArabic(() => {
  for (const [wins, claimed] of [[0, []], [3, []], [1e9, QUESTS.map(q => q.id)]] as const) {
    const p = defaultProfile(); p.wins = wins; p.kills = 12; p.claimed = [...claimed];
    for (const phase of ['ready', 'won'] as const) { const g = battle(p, phase); assertArabic(journeyScreenHtml(g.profile, g.state), `journey ${wins} ${phase}`); }
  }
  const day = localDay();
  for (const setup of [(p: Profile) => p, (p: Profile) => { p.dailyDay = day; p.wins = 3; p.kills = 9; p.deployed = 24; return p; }, (p: Profile) => { p.dailyDay = day + 5; p.weekly = { week: 1e5, baseSeals: 0 }; p.claimed = ['first-blood']; return p; }]) {
    const p = setup(defaultProfile()); const records = questRecords(p, day);
    for (const record of records) { assertArabic(questRecordsHtml(records, record, 1, ''), `quest ${record.key}`); assertArabic(questRecordLabel(record), `label ${record.key}`); }
  }
  for (const record of questRecords(defaultProfile(), Number.NaN)) assertArabic(questRecordLabel(record) + record.explanation, 'date unavailable');
  for (const q of QUESTS) assertArabic(questTitle(q), q.id);
  for (const kind of [0, 1, 2] as const) assertArabic(unitRoleLabel(kind), `role ${kind}`);
  const goals = [defaultProfile(), Object.assign(defaultProfile(), { dailyDay: 20000, wins: 3 }), Object.assign(defaultProfile(), { dailyDay: 20000, wins: 2, kills: 9, deployed: 1 }), Object.assign(defaultProfile(), { dailyDay: 20000, wins: 1e9, kills: 1e9, deployed: 1e9, claimed: QUESTS.map(q => q.id) })];
  for (const p of goals) { const goal = nextGoalLabel(p, 20000); assertArabic(goal.text, 'goal text'); assertArabic(goal.label, 'goal label'); }
  assert.equal(nextGoalLabel(goals[3], 20000).plain, true);
  for (const hours of [6, 11, 25, 48, 24 * 5, 24 * 13, 24 * 20, 24 * 100]) {
    assertArabic(awayPhrase(hours * 3_600_000), `away ${hours}`);
    assertArabic(welcomeBackLine(0, hours * 3_600_000, 1)!, `welcome ${hours}`);
  }
}));

test('English stays the default after the Arabic checks', () => {
  assert.equal(nextGoalLabel(defaultProfile(), 20000).text, 'Daily reward · 30 gems');
  assert.match(timelineResetText(), /^Preview the next timeline/);
  assert.equal(questTitle(QUESTS[0]), 'Defeat 10 enemies');
});
