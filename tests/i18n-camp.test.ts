import test from 'node:test';
import assert from 'node:assert/strict';
import { setLang } from '../src/game/locale.ts';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { CARD_DEFS, cardDescription, cardName } from '../src/game/cards.ts';
import { importBackup } from '../src/game/backup.ts';
import { campFocusHtml, campRootHtml } from '../src/ui/camp-screen.ts';
import { TROOP_SPECIALTIES, createArmyUpdater, troopControlLabel, troopUnlockMessage } from '../src/ui/army-screen.ts';
import { cardPackPreview, cardsScreenHtml, summonedCardsHtml } from '../src/ui/cards-screen.ts';
import { appShellHtml } from '../src/ui/app-shell.ts';
import { fieldControlsHtml } from '../src/ui/field-controls.ts';
import { entryCopy, entryScreenHtml } from '../src/ui/entry-screen.ts';
import { chapterPresentation, unitPresentationName } from '../src/ui/chapter-presentation.ts';
import { companyFilmHtml } from '../src/ui/company-film.ts';
import { introHtml } from '../src/ui/intro-screen.ts';
import { saveSessionDialogHtml, temporarySessionNoticeText } from '../src/ui/save-session-screen.ts';
import type { DeploymentStatus, UnitKind } from '../src/game/types.ts';

/** Visible text plus the screen-reader attributes, with tags removed and entities decoded. */
function readable(html: string): string {
  const attributes = [...html.matchAll(/\s(?:aria-label|title|alt)="([^"]*)"/g)].map(match => match[1]);
  const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  return [text, ...attributes].join(' ').replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, ' ');
}
/** The language pickers are deliberately bilingual: "English" / "العربية" and a two-language label. */
const withoutPickers = (html: string) => html
  .replace(/<label class="film-language"[\s\S]*?<\/label>/, '')
  .replace(/<label class="intro-language"[\s\S]*?<\/label>/, '');
const latin = (html: string) => readable(withoutPickers(html)).match(/[A-Za-z]{3,}/g) ?? [];
const assertArabic = (name: string, html: string) => assert.deepEqual(latin(html), [], `${name} shows no English words in Arabic`);

const OLD_IDS = ['turtle-shell', 'camp-fire', 'dino-ribs', 'bandages', 'canned-food', 'furnace', 'crop-seeds', 'ancient-emblem', 'combat-dummy', 'target', 'grind-stone', 'battle-horn', 'war-banner', 'vial-of-poison', 'anvil', 'weights', 'red-rose', 'gun-powder', 'sabre-cat-skull', 'trojan-horse', 'fountain-of-life', 'kevlar-thread', 'stem-c5', 'pestle-and-mortar', 'uav-3-0', 'cave-painting', 'obelisk', 'military-radio', 't-rex-head', 'robot-head'];

test('every card keeps the save id it has always had', () => {
  assert.deepEqual(CARD_DEFS.map(card => card.id), OLD_IDS);
});

test('the card collection is original, with a name in each language', () => {
  const borrowed = /turtle|dino|t-rex|uav|robot|kevlar|stem-c5|trojan|sabre|military|canned|camp fire|combat dummy/i;
  for (const card of CARD_DEFS) {
    assert.doesNotMatch(card.name, borrowed, card.id);
    assert.match(card.nameAr, /^[؀-ۿ\s]+$/, `${card.id} has an Arabic name`);
  }
  assert.equal(new Set(CARD_DEFS.map(card => card.name)).size, CARD_DEFS.length);
  assert.equal(new Set(CARD_DEFS.map(card => card.nameAr)).size, CARD_DEFS.length);
  assert.equal(cardName(CARD_DEFS[0]), 'Olive Wood Shield');
  assert.equal(cardDescription(CARD_DEFS[28]), 'Multiplies unit damage and food production.');
  setLang('ar');
  try {
    assert.equal(cardName(CARD_DEFS[0]), 'درع خشب الزيتون');
    assert.equal(cardName(CARD_DEFS[29]), 'ختم التاجر');
    assert.equal(cardDescription(CARD_DEFS[28]), 'يرفع ضرر الجنود وإنتاج المؤونة.');
  } finally { setLang('en'); }
});

test('Camp, army, cards, shell, entry, cinema and save screens speak only Arabic in Arabic', () => {
  setLang('ar');
  try {
    const profile = defaultProfile();
    profile.cards[0] = 3; profile.cards[16] = 1; profile.cards[24] = 1; profile.cards[28] = 1; profile.gems = 1000; profile.coins = 40;
    // The storybook route's name comes from game/chronicle.ts, converted separately; this checks Camp's own words.
    if (profile.chronicle) profile.chronicle.enabled = false;
    const game = new Game(profile);
    assertArabic('Camp', campRootHtml(game.profile));
    for (const focus of ['storehouse', 'gate', 'company', 'journal', { recruit: 1 as UnitKind }, { recruit: 0 as UnitKind }] as const) assertArabic(`Camp ${JSON.stringify(focus)}`, campFocusHtml(game, focus, ''));
    assertArabic('Cards', cardsScreenHtml(game.profile, 10));
    const before = [...game.profile.cards]; game.profile.cards[1] = 1; game.profile.cards[0]++; game.profile.cards[29] = 1;
    assertArabic('Summon results', summonedCardsHtml(before, game.profile));
    assertArabic('Card pack', `${cardPackPreview(game.profile, 50).text} ${cardPackPreview(game.profile, 1).label}`);
    assertArabic('App shell', appShellHtml(game.profile).replace(fieldControlsHtml(), ''));
    assertArabic('Entry', entryScreenHtml(game.profile));
    assert.equal(entryCopy(game.profile, true).action, 'تابع');
    for (let age = 0; age < 6; age++) {
      const chapter = chapterPresentation(age);
      assertArabic(`Chapter ${age}`, `${chapter.title} ${chapter.subtitle} ${chapter.period} ${chapter.units.join(' ')}`);
    }
    assert.equal(chapterPresentation(0).title, 'النيران الأولى');
    assert.equal(unitPresentationName(3, 2), 'المدفع');
    const targets = { units: { innerHTML: '' }, skills: { innerHTML: '' }, stages: { innerHTML: '' } };
    createArmyUpdater(targets, () => '/portrait.svg')(game.profile);
    assertArabic('Army', targets.units.innerHTML + targets.skills.innerHTML + targets.stages.innerHTML);
    for (const reason of ['available', 'food', 'blocked', 'capacity', 'paused', 'ready', 'invalid'] as const) {
      const status = { allowed: false, reason, missingFood: 0, waitSeconds: 3 } as DeploymentStatus;
      for (const kind of [0, 1, 2] as UnitKind[]) assertArabic(`Troop label ${reason} ${kind}`, troopControlLabel(game.profile, kind, status));
      for (const phase of ['ready', 'running', 'won'] as const) assertArabic(`Unlock message ${reason} ${phase}`, troopUnlockMessage(game.profile, phase, 1, status));
    }
    assertArabic('Specialties', TROOP_SPECIALTIES.map(s => `${s.name} ${s.effect}`).join(' '));
    assertArabic('Film', companyFilmHtml());
    assert.match(companyFilmHtml(), /<option value="ar" lang="ar" selected>/, 'the film opens in the game language');
    assertArabic('Opening tale', introHtml(0));
    assert.match(introHtml(0), /<option value="ar" lang="ar" selected>/, 'the tale opens in the game language');
    for (const status of ['blocked', 'conflict', 'unavailable', 'unsupported'] as const) assertArabic(`Session ${status}`, saveSessionDialogHtml(status, true));
    assertArabic('Temporary notice', temporarySessionNoticeText());
    for (const text of ['{}', 'null', 'broken', JSON.stringify({ format: 'other' }), JSON.stringify({ cards: [] }), 'x'.repeat(100001)]) {
      const result = importBackup(text);
      assert.equal(result.ok, false);
      if (!result.ok) assert.deepEqual(result.error.match(/[A-Za-z]{3,}/g) ?? [], [], result.error);
    }
  } finally { setLang('en'); }
});

test('English stays the default and the tale and film still open in English', () => {
  assert.match(introHtml(0), /<option value="en" lang="en" selected>/);
  assert.match(companyFilmHtml(), /<option value="en" lang="en" selected>/);
  assert.doesNotMatch(withoutPickers(campRootHtml(defaultProfile()) + cardsScreenHtml(defaultProfile())), /[؀-ۿ]/);
});
