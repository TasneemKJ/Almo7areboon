import { ERAS, foodUpgradeCost, baseUpgradeCost, unlockCost } from '../game/data.ts';
import { availableSummonOdds, cardPackCost } from '../game/cards.ts';
import { advanceStatus } from '../game/mastery.ts';
import type { Profile, BattleState } from '../game/types.ts';
import { n, tr } from './i18n.ts';

const number=(value:number)=>value.toLocaleString('en-US');
/** A starting point for voluntary replay, never a prediction of victory. */
export function earlierChapter(profile:Readonly<Profile>):number|null {
 const chapter=Math.min(profile.age,profile.enemyAge-1,profile.furthestBattle);
 return Number.isInteger(chapter)&&chapter>=0?chapter:null;
}
/** Reviewable preparation choices; displaying help never dispatches a purchase. */
export function regroupLearningHtml(profile:Readonly<Profile>,state:Readonly<BattleState>):string {
 if(state.phase!=='lost')return '';
 let funded=tr('Try one change at a time. Your coins already earned are kept.','غيّر شيئاً واحداً في كلّ مرّة. النقود التي كسبتها تبقى معك.');
 if(profile.age<5&&profile.age<=profile.enemyAge&&profile.coins>=ERAS[profile.age].evolveCost)
  funded=tr(`Evolution is affordable: ${number(ERAS[profile.age].evolveCost)} coins. It resets coins, age upgrades and troop unlocks; review Evolution before confirming.`,`الارتقاء في متناولك: ${n(number(ERAS[profile.age].evolveCost))} من النقود. يُعيد النقود وتطويرات العصر وفتح الجنود إلى البداية؛ راجع «الارتقاء» قبل التأكيد.`);
 else if(!profile.unlocked[1]&&profile.coins>=unlockCost(1,profile))
  funded=tr(`Unlock ranged troops for ${number(unlockCost(1,profile))} coins, then protect them with a melee front line.`,`افتح الرماة مقابل ${n(number(unlockCost(1,profile)))} من النقود، ثم احمِهم بخطّ أمامي للقتال القريب.`);
 else if(!profile.unlocked[2]&&profile.coins>=unlockCost(2,profile))
  funded=tr(`Unlock heavy troops for ${number(unlockCost(2,profile))} coins. Their sweep can hit a second nearby enemy.`,`افتح الجنود الثقال مقابل ${n(number(unlockCost(2,profile)))} من النقود. ضربتهم الكاسحة قد تصيب عدوّاً ثانياً قريباً.`);
 else if(profile.foodLevel<100&&profile.coins>=foodUpgradeCost(profile))
  funded=tr(`Food production can be upgraded for ${number(foodUpgradeCost(profile))} coins. Faster food lets you deploy more often.`,`يمكنك تطوير إنتاج المؤونة مقابل ${n(number(foodUpgradeCost(profile)))} من النقود. المؤونة الأسرع تعني جنوداً أكثر في الميدان.`);
 else if(profile.baseLevel<100&&profile.coins>=baseUpgradeCost(profile))
  funded=tr(`Base health can be upgraded for ${number(baseUpgradeCost(profile))} coins. A stronger gate gives your army more time.`,`يمكنك تطوير صمود الحصن مقابل ${n(number(baseUpgradeCost(profile)))} من النقود. البوّابة الأمتن تمنح جيشك وقتاً أطول.`);
 else if(profile.gems>=cardPackCost(1)&&availableSummonOdds(profile.summonCount,profile.cards).some(weight=>weight>0))
  funded=tr(`You have enough for a single summon costing ${number(cardPackCost(1))} gems; review its odds and your collection in Cards before spending.`,`معك ما يكفي لاستدعاء واحد بـ${n(number(cardPackCost(1)))} من الجواهر؛ راجع احتمالاته ومجموعتك في «البطاقات» قبل أن تنفق.`);
 const replay=earlierChapter(profile)!==null
  ?`<p>${tr('Earlier unlocked chapters can fund preparation. Your own army and upgrades stay when you choose an opponent. Choose an earlier chapter below to review opponents, or use the chapter selector after returning to preparation.','الفصول السابقة المفتوحة تموّل استعدادك. جيشك وتطويراتك تبقى معك حين تختار خصماً. اختر فصلاً سابقاً أدناه لتراجع الخصوم، أو استعمل قائمة الفصول بعد العودة إلى الاستعداد.')}</p>`:'';
 const returnLabel=advanceStatus(profile,state).reason==='complete'?tr('Return to chapters','العودة إلى الفصول'):tr('Prepare next attempt','استعدّ للمحاولة التالية');
 return `<details class="chapter-scouting regroup-teaching"><summary>${tr('Prepare the next attempt','استعدّ للمحاولة التالية')}</summary><p>${funded}</p>${replay}<p>${tr('Cards use gems and stay through evolution and new timelines. Summons are random; review costs, odds and your collection in Cards. Extra seals and quests can also earn gems.','البطاقات تُشترى بالجواهر وتبقى معك عبر الارتقاء والخطوط الزمنية الجديدة. الاستدعاء عشوائي؛ راجع الأثمان والاحتمالات ومجموعتك في «البطاقات». الأختام الإضافية والمهمّات تمنحك جواهر أيضاً.')}</p><p>${tr(`Choose ${returnLabel} below to return to preparation. It buys nothing and waits for you to start the battle.`,`اختر «${returnLabel}» أدناه لتعود إلى الاستعداد. لا يشتري شيئاً، وينتظرك حتى تبدأ المعركة.`)}</p></details>`;
}
