import { battleClock as clock } from './battle-clock.ts';
import { ERAS, unlockCost } from '../game/data.ts';
import { chapterMastery, masteryObjectiveProgress, type ChapterMasteryView } from '../game/mastery.ts';
import { battleStats } from '../game/statistics.ts';
import type { BattleState, Profile } from '../game/types.ts';
import { n, tr } from './i18n.ts';

const number=(value:number)=>Math.floor(value).toLocaleString('en-US');

/** The three seal names of a chapter, in order (clear, gate unbroken, the chapter's own seal). */
export function sealTitles(view:Pick<ChapterMasteryView,'thirdTitle'>):string[] {
 return [tr('Clear','النصر'),tr('Gate Unbroken','بوّابة لم تُكسَر'),view.thirdTitle];
}

/** Ledger display only: opening a chapter never earns or claims a seal. */
export function masteryMarksHtml(profile:Profile,chapter:number):string {
 const view=chapterMastery(profile,chapter);
 const titles=sealTitles(view);
 return `<span class="mastery-marks">${titles.map((title,index)=>{
  const earned=!!(view.record.earnedMask&(1<<index));
  return `<span class="mastery-mark ${['olive','gate','chapter-seal'][index]} ${earned?'earned':'unearned'}" role="img" aria-label="${title}: ${earned?tr('earned','نلتَه'):tr('not earned','لم تنله بعد')}"><span aria-hidden="true">${earned?'✓':'◇'}</span><span class="mastery-mark-title">${title}</span></span>`;
 }).join('')}</span><span class="mastery-requirement">${view.thirdRequirement}</span><span class="mastery-remaining">${tr(`${number(view.remainingCoins)} coins · ${number(view.remainingGems)} gems remaining`,`المتبقّي: ${n(number(view.remainingCoins))} من النقود · ${n(number(view.remainingGems))} من الجواهر`)}</span>`;
}

/** `repeatRequirement` is false where the seal ledger above already states the requirement (result screen). */
export function masteryAttemptText(profile:Profile,state:BattleState,repeatRequirement=true):string {
 const view=chapterMastery(profile,profile.enemyAge);
 if(state.phase==='won'&&profile.pendingVictory?.settlement==='legacy')return `${tr('Seals are available on future attempts.','الأختام متاحة في المحاولات القادمة.')} ${view.thirdRequirement}`;
 const objective=masteryObjectiveProgress(profile.enemyAge,{...state,stats:battleStats(state.stats)});
 const v=objective.value;
 let measure='';
 switch(profile.enemyAge){
  case 0:measure=tr(`${clock(v)} · target at most ${clock(objective.target)}`,`${clock(v)} · الهدف ${clock(objective.target)} على الأكثر`);break;
  case 1:measure=tr(`${v} of 3 roles deployed`,`أرسلتَ ${v} من 3 أنواع`);break;
  case 2:measure=tr(`${v} skills used · at most 1`,`المهارات المستعملة: ${v} · واحدة على الأكثر`);break;
  case 3:measure=tr(`${v} frozen together · target 3 enemies`,`المجمَّدون معًا: ${v} · الهدف 3 أعداء`);break;
  case 4:measure=tr(`${v} meteor defeats · target 3 enemies`,`هزمهم النيزك: ${v} · الهدف 3 أعداء`);break;
  case 5:measure=tr(`${v} deployments · at most 18`,`مرّات الإرسال: ${v} · 18 على الأكثر`);break;
 }
 return `${repeatRequirement?`${view.thirdRequirement} `:''}${tr('Attempt','المحاولة')}: ${measure}.`;
}

/** One supported next-attempt fact, in the specified evidence priority. */
export function masteryAdvice(profile:Profile,state:BattleState):string {
 const stats=battleStats(state.stats),units=ERAS[profile.age].units;
 if(stats.deployed===0)return tr('Deploy warriors once food is ready; this attempt had no successful deployments.','أرسل محاربيك حين تجهز المؤونة؛ لم يخرج أحد إلى الميدان في هذه المحاولة.');
 if(profile.unlocked.some((available,kind)=>available&&state.food>=units[kind].cost))return tr('Spend the unused food on reinforcements before your gate falls.','أنفق المؤونة الباقية على المدد قبل أن تسقط بوّابتك.');
 if(stats.gateDamageTaken>0&&stats.deployedByKind[1]>0&&stats.deployedByKind[0]===0&&stats.deployedByKind[2]===0)return tr('Give ranged troops a melee or heavy front line; your gate took damage with only ranged deployments.','اجعل أمام الرماة صفًّا أماميًّا من القتال القريب أو الثقيل؛ أُصيبت بوّابتك ولم ترسل إلا رماة.');
 const enemies=state.units.filter(unit=>unit.side==='enemy'&&unit.hp>0);
 if(enemies.length>=3&&!state.skillsUsed.includes('freeze'))return tr('Try Freeze when an enemy group gathers; it was unused this attempt.','جرّب التجميد حين يتجمّع الأعداء؛ لم تستعمله في هذه المحاولة.');
 if(enemies.length>=3&&!state.skillsUsed.includes('meteor'))return tr('Try Meteor against a gathered enemy group; it was unused this attempt.','جرّب النيزك على جمعٍ من الأعداء؛ لم تستعمله في هذه المحاولة.');
 if(!profile.unlocked[1]&&profile.coins>=unlockCost(1,profile))return tr('Unlock your ranged troop to support your front line, then retry.','افتح جنديّ الرماية ليسند صفّك الأمامي، ثم أعد المحاولة.');
 if(!profile.unlocked[2]&&profile.coins>=unlockCost(2,profile))return tr('Unlock your heavy troop to hold the front line, then retry.','افتح الجنديّ الثقيل ليثبّت الصفّ الأمامي، ثم أعد المحاولة.');
 const view=chapterMastery(profile,profile.enemyAge);
 if(!(view.record.earnedMask&4))return masteryAttemptText(profile,state);
 if(!(view.record.earnedMask&2))return tr(`Protect the gate for Gate Unbroken. Gate damage this attempt: ${number(stats.gateDamageTaken)}.`,`احمِ البوّابة لتنال ختم «بوّابة لم تُكسَر». ما أصاب البوّابة في هذه المحاولة: ${number(stats.gateDamageTaken)}.`);
 return tr('Try a mixed formation and keep a front line ahead of ranged troops.','جرّب تشكيلة متنوّعة، وأبقِ صفًّا أماميًّا قبل الرماة.');
}
