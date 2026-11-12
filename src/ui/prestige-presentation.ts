import { currentSealCount, legacyEffects } from '../game/prestige.ts';
import type { BattleState, LegacyChoice, LegacyEffects, LegacyRank, PrestigePreview, Profile } from '../game/types.ts';
import { n, plural, tr } from './i18n.ts';

const names=(choice:LegacyChoice):string=>({hearth:tr('Hearth','الموقد'),watch:tr('Watch','الحراسة'),stillness:tr('Stillness','السكون')})[choice];
const choices:LegacyChoice[]=['hearth','watch','stillness'];
const amount=(value:number)=>value.toLocaleString('en-US',{maximumFractionDigits:2});
/** Arabic "from → to" in right-to-left text: each value isolated, the arrow pointing along the reading direction. */
const change=(from:string|number,to:string|number)=>`${n(from)} ← ${n(to)}`;
/** Seconds in Arabic text: "7 ثوانٍ", "11 ثانية". */
const seconds=(value:number)=>`${n(value)} ${plural(value,['second','seconds'],['ثانية','ثانيتان','ثوانٍ','ثانية'])}`;
const effectsText=(effects:LegacyEffects)=>tr(`Starting food: ${amount(effects.startingFood)} · Gate factor: ×${amount(effects.gateFactor)} · Freeze: ${effects.freezeSeconds} seconds`,`مؤونة البداية: ${n(amount(effects.startingFood))} · قوّة البوّابة: ${n(`×${amount(effects.gateFactor)}`)} · التجميد: ${seconds(effects.freezeSeconds)}`);
function choiceDescription(choice:LegacyChoice,rank:LegacyRank):string {
  const effects=legacyEffects({rank,selected:choice});
  return choice==='hearth'?tr(`Starting food: ${amount(effects.startingFood)}. Form your opening army sooner.`,`مؤونة البداية: ${n(amount(effects.startingFood))}. اجمع جيشك الأوّل أسرع.`)
    :choice==='watch'?tr(`Gate factor: ×${amount(effects.gateFactor)}. Give your gate more time under pressure.`,`قوّة البوّابة: ${n(`×${amount(effects.gateFactor)}`)}. تصمد بوّابتك وقتًا أطول تحت الضغط.`)
    :tr(`Freeze: ${effects.freezeSeconds} seconds. Give your army more time to strike.`,`التجميد: ${seconds(effects.freezeSeconds)}. يجد جيشك وقتًا أطول ليضرب.`);
}
function radios(prefix:'prestige'|'ready',rank:LegacyRank,selected:LegacyChoice):string {
  return `<fieldset class="legacy-choices"><legend>${tr('Choose one legacy','اختر إرثًا واحدًا')}</legend>${choices.map(choice=>`<div class="legacy-choice"><input type="radio" id="${prefix}-${choice}" name="${prefix}-legacy" value="${choice}" aria-describedby="${prefix}-${choice}-description" ${choice===selected?'checked':''}/><label for="${prefix}-${choice}">${names(choice)}</label><p id="${prefix}-${choice}-description">${choiceDescription(choice,rank)}</p></div>`).join('')}</fieldset>`;
}
/** Replaces explanatory values only: native radio nodes and keyboard focus stay stable. */
export function prestigeDetailsHtml(profile:Profile,preview:PrestigePreview):string {
  const seals=tr(`${preview.earnedSeals} / 18 seals${preview.nextRank?` · ${preview.nextRank.remainingSeals} more seals for rank ${preview.nextRank.rank}`:' · Rank 3 complete'}`,
    `الأختام: ${n(`${preview.earnedSeals} / 18`)}${preview.nextRank?` · بقي ${n(preview.nextRank.remainingSeals)} للرتبة ${n(preview.nextRank.rank)}`:` · اكتملت الرتبة ${n(3)}`}`);
  return `<p>${tr(`Timeline ${preview.expectedTimeline} → ${preview.nextTimeline}`,`خطّ الزمن ${change(preview.expectedTimeline,preview.nextTimeline)}`)}</p><p>${tr(`Enemy strength: ×${amount(preview.currentEnemyFactor)} → ×${amount(preview.nextEnemyFactor)}`,`قوّة العدوّ: ${change(`×${amount(preview.currentEnemyFactor)}`,`×${amount(preview.nextEnemyFactor)}`)}`)}</p>
  <div class="legacy-rank"><span aria-hidden="true">${'◆'.repeat(preview.rankAfter)}${'◇'.repeat(3-preview.rankAfter)}</span><strong>${tr(`Rank ${preview.rankBefore} → Rank ${preview.rankAfter}`,`الرتبة ${n(preview.rankBefore)} ← الرتبة ${n(preview.rankAfter)}`)}</strong><p>${seals}</p></div>
  <p>${tr(`Current legacy: ${names(profile.legacy.selected)} · rank ${profile.legacy.rank}`,`الإرث الحالي: ${names(profile.legacy.selected)} · الرتبة ${n(profile.legacy.rank)}`)}<small>${effectsText(legacyEffects(profile.legacy))}</small></p>
  <p>${tr('Next legacy','الإرث القادم')}: ${names(preview.choice)}<small>${effectsText(preview.effects)}</small></p>
  <p class="prestige-credit">${tr(`Timeline credit: ${amount(preview.timelineGemCredit)} gems`,`هديّة خطّ الزمن: ${n(amount(preview.timelineGemCredit))} من الجواهر`)}<small>${tr(`Gems: ${amount(preview.gemsBefore)} → ${amount(preview.gemsAfter)}`,`الجواهر: ${change(amount(preview.gemsBefore),amount(preview.gemsAfter))}`)}</small></p>`;
}
export function prestigeDialogHtml(profile:Profile,preview:PrestigePreview):string {
  if(profile.timeline>=1000)return `<h2 id="dialog-title">${tr('Timeline limit reached','بلغتَ آخر خطّ للزمن')}</h2><p>${tr('This journey has no further timeline reset.','لا خطّ زمن جديد بعد هذا في رحلتك.')}</p>`;
  return `<span class="eyebrow">${tr('ONE LASTING LEGACY','إرثٌ واحد باقٍ')}</span><h2 id="dialog-title" tabindex="-1">${tr('Begin a new timeline?','أتبدأ خطّ زمن جديدًا؟')}</h2>
  <div id="prestige-preview-values" class="prestige-values" aria-live="polite">${prestigeDetailsHtml(profile,preview)}</div>
  ${radios('prestige',preview.rankAfter,preview.choice)}<p class="legacy-note">${tr('One legacy is active at a time. You can change your choice before battle in Evolution.','يعمل إرثٌ واحد في كلّ مرّة. تستطيع تغيير اختيارك قبل المعركة من شاشة الارتقاء.')}</p>
  <details class="prestige-reset" open><summary>${tr('What resets and what stays','ما يُمحى وما يبقى')}</summary><h3>${tr('These reset','هذه تُمحى')}</h3><ul><li>${tr(`Coins: ${amount(profile.coins)} → 0`,`النقود: ${change(amount(profile.coins),0)}`)}</li><li>${tr('Army: first age','الجيش: العصر الأوّل')}</li><li>${tr('Selected chapter: 1','الفصل المختار: الأوّل')}</li><li>${tr('Unlocked chapters: chapter 1 only','الفصول المفتوحة: الفصل الأوّل وحده')}</li><li>${tr(`Food upgrade: level ${profile.foodLevel} → 0`,`تطوير المؤونة: المستوى ${change(profile.foodLevel,0)}`)}</li><li>${tr(`Base upgrade: level ${profile.baseLevel} → 0`,`تطوير الحصن: المستوى ${change(profile.baseLevel,0)}`)}</li><li>${tr('Ranged and heavy troops: locked','جنود الرماية والجنود الثقال: مقفلون')}</li><li>${tr('Six chapter records: seals and both bests cleared','سجلّات الفصول الستّة: تُمحى الأختام وأفضل النتائج')}</li></ul>
  <h3>${tr('These stay','هذه تبقى')}</h3><ul><li>${tr('Cards, copies and card bonuses','البطاقات ونسخها ومزاياها')}</li><li>${tr('Gems and permanent legacy rank','الجواهر ورتبة الإرث الدائمة')}</li><li>${tr('Claimed quests and lifetime totals','المهمّات المستلَمة وحصيلة رحلتك كلّها')}</li><li>${tr('Summon count and seed','عدد مرّات الاستدعاء وبذرته')}</li><li>${tr('Daily claim and streak','مكافأة اليوم والأيام المتتالية')}</li><li>${tr('Sound, speed and motion preferences','إعدادات الصوت والسرعة والحركة')}</li></ul></details>
  <button class="big-button green" data-command="confirm-prestige">${tr(`Begin timeline ${preview.nextTimeline}`,`ابدأ خطّ الزمن ${n(preview.nextTimeline)}`)}</button><button class="big-button secondary" data-command="close">${tr('Keep exploring this timeline','تابع في خطّ الزمن هذا')}</button>`;
}
export function legacyPreparationHtml(profile:Profile,state:BattleState):string {
  const earned=profile.legacy.rank>0,ready=state.phase==='ready'&&earned;
  const note=ready?tr('One legacy is active. You can change your choice before battle.','يعمل إرثٌ واحد. تستطيع تغيير اختيارك قبل المعركة.')
    :earned?tr('Your current legacy stays active. Return to a ready battle to change your choice.','يبقى إرثك الحالي عاملًا. عُد إلى معركة لم تبدأ بعد لتغيّر اختيارك.')
    :profile.timeline>=1000?tr('No further timeline resets at the timeline limit.','لا خطّ زمن جديد بعد آخر خطّ.')
    :tr('Your first legacy is earned when you begin the next timeline.','تنال إرثك الأوّل حين تبدأ خطّ الزمن التالي.');
  return `<section class="legacy-preparation" aria-labelledby="legacy-title"><h3 id="legacy-title">${tr('Lasting legacy','الإرث الباقي')}</h3><div id="legacy-current">${legacyCurrentHtml(profile)}</div>${ready?radios('ready',profile.legacy.rank,profile.legacy.selected):''}<p class="legacy-note">${note}</p>${legacyLearningHtml(profile)}</section>`;
}
/** Optional preparation teaching reads existing progress; it grants no rank or reset. */
export function legacyLearningHtml(profile:Profile):string {
  const next=profile.timeline>=1000?tr('Timeline limit reached: no further reset or rank upgrade through a reset.','بلغتَ آخر خطّ للزمن: لا بداية جديدة بعده، ولا رتبة تُنال بها.')
    :tr('Clear the final chapter, then review and confirm a new timeline. Rank 1 is earned on your first reset; extra seals are optional.',`انتصر في الفصل الأخير، ثم راجع خطّ الزمن الجديد وأكّده. تنال الرتبة ${n(1)} عند أوّل بداية جديدة، والأختام الزائدة اختيارية.`);
  return `<details class="chapter-scouting legacy-learning"><summary>${tr('How legacies grow','كيف ينمو الإرث')}</summary><p>${tr(`This timeline: ${currentSealCount(profile)} / 18 seals. Your earned legacy: Rank ${profile.legacy.rank}.`,`خطّ الزمن هذا: ${n(`${currentSealCount(profile)} / 18`)} من الأختام. إرثك المكتسَب: الرتبة ${n(profile.legacy.rank)}.`)}</p><p>${next}</p><p>${tr('Rank 2 needs 12 seals; Rank 3 needs 18 seals in one timeline, counted when you confirm a reset.',`الرتبة ${n(2)} تحتاج ${n(12)} ختمًا، والرتبة ${n(3)} تحتاج ${n(18)} ختمًا في خطّ زمن واحد، وتُحسب حين تؤكّد البداية الجديدة.`)}</p><p>${tr('Your earned rank never goes down. Seals from different timelines are not added together.','رتبتك المكتسَبة لا تنزل أبدًا، ولا تُجمع أختام خطوط الزمن المختلفة معًا.')}</p><p>${tr('One legacy is active at a time: Hearth adds starting food, Watch strengthens your gate, or Stillness extends Freeze. Earned legacies can be changed before a ready battle in this section.','يعمل إرثٌ واحد في كلّ مرّة: الموقد يزيد مؤونة البداية، والحراسة تقوّي بوّابتك، والسكون يُطيل التجميد. تستطيع تغيير إرثك المكتسَب هنا قبل أن تبدأ المعركة.')}</p><p>${tr("Cards, gems and your earned rank stay. Coins, age upgrades, troop unlocks and this timeline's seals reset; your army returns to the first age.",'تبقى البطاقات والجواهر ورتبتك المكتسَبة، وتُمحى النقود وتطويرات العصر والجنود المفتوحون وأختام خطّ الزمن هذا، ويعود جيشك إلى العصر الأوّل.')}</p></details>`;
}
export function legacyCurrentHtml(profile:Profile):string {
  const line=profile.legacy.rank>0?tr(`Current legacy: ${names(profile.legacy.selected)} · Rank ${profile.legacy.rank}`,`الإرث الحالي: ${names(profile.legacy.selected)} · الرتبة ${n(profile.legacy.rank)}`)
    :profile.timeline>=1000?tr('No earned legacy yet. No further resets at the timeline limit.','لم تنل إرثًا بعد، ولا بداية جديدة بعد آخر خطّ للزمن.')
    :tr('No earned legacy yet. Complete a timeline to carry one forward.','لم تنل إرثًا بعد. أتمّ خطّ زمن لتحمل إرثًا معك.');
  return `<p>${line}<small>${effectsText(legacyEffects(profile.legacy))}</small></p>`;
}
