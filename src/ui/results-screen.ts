import { battleClock } from './battle-clock.ts';
import { chronicleResultHtml } from './chronicle-screen.ts';
import { ERAS } from '../game/data.ts';
import { advanceStatus, canRetry, chapterMastery } from '../game/mastery.ts';
import type { BattleState, Profile } from '../game/types.ts';
import { battleStats } from '../game/statistics.ts';
import { chapterPresentation, chapterLandscape, unitPresentationName } from './chapter-presentation.ts';
import { icon } from '../view/icons.ts';
import { compactNumber } from './battle-hud.ts';
import { masteryMarksHtml, masteryAttemptText, masteryAdvice, sealTitles } from './mastery-presentation.ts';
import { villageVoice, villageMoment } from './chapter-scouting.ts';
import { earlierChapter, regroupLearningHtml } from './regroup-learning.ts';
import { nextGoalLabel } from './next-goal.ts';
import { localDay } from '../game/data.ts';
import { n, tr } from './i18n.ts';

/** The timeline reset explained in one paragraph, in the current language. */
export function timelineResetText():string {
 return tr('Preview the next timeline before you begin. In this harder timeline, your age, coins, upgrades and troop unlocks reset; seals and their rewards start afresh. Cards, gems, quests and lifetime records stay. Review the reset, actual gem credit and one lasting legacy before confirming.',
  'اطّلع على خطّ الزمن التالي قبل أن تبدأ. في خطّ الزمن الأصعب هذا يُمحى عصرك ونقودك وتطويراتك والجنود المفتوحون، وتبدأ الأختام ومكافآتها من جديد. وتبقى البطاقات والجواهر والمهمّات وسجلّات رحلتك. راجع ما يُمحى، وهديّة الجواهر الفعلية، وإرثًا واحدًا باقيًا قبل أن تؤكّد.');
}
const amount=(value:number)=>Math.floor(value).toLocaleString('en-US');

/** The result's Journey button names the next real reward, so the end of a battle points at a reason to play on. */
function journeyButton(profile:Profile):string {
 const goal=nextGoalLabel(profile,localDay());
 const text=goal.plain?tr('goals and rewards','الأهداف والمكافآت'):goal.text;
 return `<button class="big-button secondary" data-command="journey" aria-label="${goal.label}">${tr('Your journey','رحلتك')} · ${text}</button>`;
}

/** Names the troop role that dealt the most damage; empty when nothing was recorded or the battle was won. */
export function defeatRecapHtml(age:number,state:BattleState):string {
 const ledger=battleStats(state.stats).damageByKind;
 if(state.phase!=='lost'||!ledger)return '';
 const total=ledger[0]+ledger[1]+ledger[2];
 if(total<1)return '';
 const top=([0,1,2] as const).reduce((best,kind)=>ledger[kind]>ledger[best]?kind:best,0 as 0|1|2);
 const share=Math.round(ledger[top]/total*100);
 return `<p class="defeat-recap">${tr(`Most damage came from your ${unitPresentationName(age,top)}: ${share}% of what your army dealt.`,`أكثر الضرر جاء من ${unitPresentationName(age,top)}: ${n(`${share}%`)} ممّا أصاب به جيشك العدوّ.`)}</p>`;
}

export function resultsHtml(profile: Profile, state: BattleState): string {
 const won=state.phase==='won',run=profile.chronicle?.expedition,stats=battleStats(state.stats),advance=advanceStatus(profile,state),view=chapterMastery(profile,profile.enemyAge);
 const terminal=advance.reason==='complete',receipt=won?profile.pendingVictory:null;
 const settled=receipt?.settlement==='mastery-v1'?receipt:null;
 const voiceStats=won&&!settled?undefined:stats;
 const newTitles=settled?sealTitles(view).filter((_,index)=>settled.newMask&(1<<index)):[];
 const terminalCopy=won||(view.record.earnedMask&1)?tr('All 1,000 timelines complete. Return to chapters to revisit your journey.',`اكتملت خطوط الزمن كلّها، وعددها ${n('1,000')}. عُد إلى الفصول لتزور رحلتك من جديد.`):tr('The final timeline is at its limit. Return to chapters to prepare another attempt.','بلغ خطّ الزمن الأخير حدّه. عُد إلى الفصول لتستعدّ لمحاولة أخرى.');
 const nextTitle=advance.target==='battle'?chapterPresentation(advance.nextBattle!).title:'';
 const continuation=advance.allowed&&!profile.chronicle?.expedition?`<button class="big-button green" data-command="next">${advance.target==='timeline'?tr('Next Timeline','خطّ الزمن التالي'):tr(`Continue to ${nextTitle}`,`تقدّم إلى ${nextTitle}`)} ${icon('arrow')}</button>`:'';
 const retry=canRetry(profile,state)&&!terminal?`<button class="big-button ${won?'secondary':'blue'}" data-command="retry">${won?(view.record.earnedMask===7?tr('Replay','العب من جديد'):tr('Try for remaining seals','حاول نيل الأختام الباقية')):tr('Prepare next attempt','استعدّ للمحاولة التالية')} ${icon('arrow')}</button>`:'';
 const canEvolve=!profile.chronicle?.expedition&&won&&profile.age<ERAS.length-1&&profile.age<=profile.enemyAge;
 const evolve=canEvolve?`<button class="big-button secondary" data-command="evolve" ${profile.coins<ERAS[profile.age].evolveCost?'disabled':''}>${tr(`Evolve · ${amount(ERAS[profile.age].evolveCost)} coins`,`ارتقِ · ${n(amount(ERAS[profile.age].evolveCost))} من النقود`)}</button>`:'';
 const encounter=run?tr(`Encounter ${run.stage+1} of 3 complete.`,`انتهت المواجهة ${n(run.stage+1)} من ${n(3)}.`):'';
 const summary=won&&run?`${encounter} ${run.stage<2?tr('Choose provisions below before continuing.','اختر زادك في الأسفل قبل أن تتابع.'):tr('Bring the company home when you are ready.','أعِد السريّة إلى الديار حين تكون جاهزًا.')}`
  :terminal?terminalCopy:won?(advance.target==='timeline'?`${tr('Timeline complete!','اكتمل خطّ الزمن!')} ${timelineResetText()}`:tr(`${nextTitle} is next. Your own army evolves separately.`,`التالي: ${nextTitle}. وارتقاء جيشك أمرٌ منفصل.`)):masteryAdvice(profile,state);
 const stat=(en:string,ar:string,value:string|number)=>`<div><dt>${tr(en,ar)}</dt><dd>${value}</dd></div>`;
 return `<div class="result-landscape" aria-hidden="true"><img alt="" src="${chapterLandscape(won&&!run&&advance.target==='battle'?advance.nextBattle!:profile.enemyAge)}"/></div><div class="result-emblem ${won?'':'defeat'}">${icon(won?'trophy':'shield')}</div><span class="eyebrow">${won?tr('THE BATTLE IS YOURS','المعركة لك'):tr('YOUR COINS ARE SAFE','نقودك في أمان')}</span><h2 id="dialog-title" tabindex="-1" data-initial-focus>${won?tr('VICTORY!','نصر!'):tr('REGROUP','لُمّ الشمل')}</h2><p>${summary}</p>
 <blockquote class="village-voice" data-village-moment="${villageMoment(voiceStats)}">${villageVoice(profile.enemyAge,state.phase,voiceStats)}</blockquote>
 ${defeatRecapHtml(profile.age,state)}${regroupLearningHtml(profile,state)}
 ${state.phase==='lost'&&earlierChapter(profile)!==null?`<button class="big-button secondary" data-command="regroup-chapters">${tr('Choose an earlier chapter','اختر فصلًا سابقًا')}</button>`:''}
 <div class="reward"><span>${tr('TOTAL BATTLE EARNINGS','حصيلة المعركة')}</span><strong aria-label="${tr(`${amount(state.earned)} coins`,`${amount(state.earned)} من النقود`)}">${icon('coin')}<span data-count-to="${state.earned}">${compactNumber(state.earned)}</span></strong><small>${tr('Already added to your coins','أُضيفت إلى نقودك')}${won&&!settled?tr(' · victory bonus: up to 10 gems',` · مكافأة النصر: حتى ${n(10)} جواهر`):''}</small>${settled?`<small>${tr(`Normal combat: ${amount(state.earned-settled.masteryCoins)} coins`,`من القتال: ${n(amount(state.earned-settled.masteryCoins))} من النقود`)}</small><small>${tr(`Mastery credited: ${amount(settled.masteryCoins)} coins · ${amount(settled.masteryGems)} gems`,`من الإتقان: ${n(amount(settled.masteryCoins))} من النقود · ${n(amount(settled.masteryGems))} من الجواهر`)}</small>`:''}</div>
 <div class="result-mastery">${masteryMarksHtml(profile,profile.enemyAge)}${settled?`<p>${tr('New seals','أختام جديدة')}: ${newTitles.length?newTitles.join(tr(', ','، ')):tr('none · previously earned seals stay earned','لا شيء · وما نلتَه من قبل يبقى لك')}.</p>`:''}<p>${masteryAttemptText(profile,state,false)}</p>${settled?`<small>${tr(`Gate damage this attempt: ${amount(stats.gateDamageTaken)}`,`ما أصاب البوّابة في هذه المحاولة: ${n(amount(stats.gateDamageTaken))}`)}</small>`:''}</div>
 <dl class="battle-statistics">${stat('Battle time','وقت المعركة',battleClock(state.time))}${stat('Warriors deployed','المحاربون المُرسَلون',stats.deployed)}${stat('Enemies defeated','الأعداء المهزومون',stats.kills)}${stat('Food spent','المؤونة المُنفَقة',compactNumber(stats.foodSpent))}${stat('Damage dealt','الضرر الذي أصبتَ به',compactNumber(stats.damageDealt))}${stat('Largest army','أكبر جيش',stats.peakArmy)}${stat('Orders issued','الأوامر الصادرة',stats.ordersCast??0)}</dl>
 ${!won&&advance.target==='timeline'?`<p>${timelineResetText()}</p>`:''}${chronicleResultHtml(profile,state)}${continuation}${retry}${evolve}${journeyButton(profile)}${terminal?`<button class="big-button blue" data-command="return-chapters">${tr('Return to chapters','عُد إلى الفصول')}</button>`:''}`;
}

/** Ordinary completion is a short decision. The full receipt stays optional. */
export function compactResultsHtml(profile:Profile,state:BattleState):string {
 const won=state.phase==='won',advance=advanceStatus(profile,state),run=profile.chronicle?.expedition;
 let command='retry',label=tr('Retry','أعد المحاولة'),next=`${tr('Your earned coins stay with you.','النقود التي كسبتها تبقى لك.')}${won?'':` ${masteryAdvice(profile,state)}`}`;
 if(run&&won){command=run.stage<2?'result-expedition':'story-continue';label=run.stage<2?tr('Choose help & continue','اختر العون وتابع'):tr('Bring the company home','أعِد السريّة إلى الديار');next=tr(`Encounter ${run.stage+1} of 3 complete.`,`انتهت المواجهة ${n(run.stage+1)} من ${n(3)}.`);}
 else if(advance.reason==='complete'){command='return-chapters';label=tr('Return to chapters','عُد إلى الفصول');next=tr('Your journey is complete. Your progress stays.','اكتملت رحلتك، ويبقى تقدّمك.');}
 else if(won&&advance.allowed){command='next';label=advance.target==='timeline'?tr('Preview next timeline','اطّلع على خطّ الزمن التالي'):tr('Continue','تقدّم');next=advance.target==='timeline'?tr('Review the next timeline before changing your progress.','راجع خطّ الزمن التالي قبل أن يتغيّر تقدّمك.'):tr(`${chapterPresentation(advance.nextBattle!).title} is next.`,`التالي: ${chapterPresentation(advance.nextBattle!).title}.`);}
 const gems=won&&profile.pendingVictory?.settlement==='mastery-v1'?profile.pendingVictory.masteryGems:0;
 const rewardLabel=tr(`${amount(state.earned)} coins earned${gems?` · ${amount(gems)} mastery gems`:``}`,`كسبتَ ${amount(state.earned)} من النقود${gems?` · ${amount(gems)} من جواهر الإتقان`:''}`);
 const rewardText=tr(`<span data-count-to="${state.earned}" aria-hidden="true">${amount(state.earned)}</span> coins earned${gems?` · ${amount(gems)} mastery gems`:''}`,`كسبتَ <span data-count-to="${state.earned}" aria-hidden="true" dir="ltr">${amount(state.earned)}</span> من النقود${gems?` · ${n(amount(gems))} من جواهر الإتقان`:''}`);
 return `<div class="compact-result" data-outcome="${won?'won':'lost'}"><div class="result-landscape" aria-hidden="true"><img alt="" src="${chapterLandscape(profile.enemyAge)}"/></div><span class="eyebrow">${won?tr('THE BATTLE IS YOURS','المعركة لك'):tr('THE ROAD CONTINUES','الدرب مستمرّ')}</span><h2 id="dialog-title" tabindex="-1" data-initial-focus>${won?tr('Victory','نصر'):tr('Regroup','لُمّ الشمل')}</h2><p class="compact-result-reward" aria-label="${rewardLabel}">${rewardText}</p>${won&&state.earned>0?`<p class="compact-result-settled">${tr('Already added to your total.','أُضيفت إلى رصيدك.')}</p>`:''}<p class="compact-result-next">${next}</p><div class="compact-result-actions"><button class="big-button green" data-command="${command}">${label}</button><button class="big-button secondary" data-command="result-details">${tr('Details','التفاصيل')}</button><button class="big-button secondary" data-command="home">${tr('Home','الرئيسية')}</button></div></div>`;
}

/** Both existing provision choices are explicit; neither is selected by rendering. */
export function expeditionChoiceHtml():string {
 return `<div class="compact-result"><span class="eyebrow">${tr('THE NEXT ENCOUNTER','المواجهة التالية')}</span><h2 id="dialog-title" tabindex="-1" data-initial-focus>${tr('What will help?','ما الذي يعينك؟')}</h2><p>${tr('Choose your provision and continue the expedition.','اختر زادك وتابع الحملة.')}</p><div class="compact-result-actions"><button class="big-button green" data-command="continue-with-provision" data-provision="supplies">${tr('Two extra food & continue','مؤونتان إضافيتان وتابع')}</button><button class="big-button secondary" data-command="continue-with-provision" data-provision="shelter">${tr('Reinforce the gate & continue','قوِّ البوّابة وتابع')}</button><button class="big-button secondary" data-command="result-back">${tr('Back','رجوع')}</button></div></div>`;
}
