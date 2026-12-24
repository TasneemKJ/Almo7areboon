import { encounterForAge, type WaveIntent } from '../game/encounters.ts';
import { chapterPresentation } from './chapter-presentation.ts';
import { isArabic, tr } from './i18n.ts';

export interface ChapterScouting {
 readonly openingSeconds:number;
 readonly openingCounts:readonly [number,number,number];
 readonly opening:string;
 readonly threatSeconds:number;
 readonly threatIntent:WaveIntent;
 readonly threat:string;
 readonly counter:string;
}
const countsText=(counts:readonly number[])=>isArabic()
 ? counts.flatMap((count,kind)=>count?[`${['قتال قريب','رماية','ثقيل'][kind]}: ${count}`]:[]).join('، ')
 : counts.flatMap((count,kind)=>count?[`${count} ${['melee','ranged','heavy'][kind]}`]:[]).join(', ');

/** Scouting reads the opponent schedule, never the player's army age. */
export function chapterScouting(chapter:number):ChapterScouting {
 const encounter=encounterForAge(chapter),opening=encounter.waves[0];
 const threat=encounter.waves.find(wave=>wave.intent!=='rush')??opening;
 const counts=(members:typeof opening.members):readonly [number,number,number]=>Object.freeze([
  members.filter(member=>member.kind===0).length,
  members.filter(member=>member.kind===1).length,
  members.filter(member=>member.kind===2).length,
 ]);
 const openingCounts=counts(opening.members);
 return Object.freeze({openingSeconds:opening.time,openingCounts,
  opening:tr(`First wave: ${countsText(openingCounts)} in ${opening.time}s.`,`الموجة الأولى بعد ${opening.time} ث: ${countsText(openingCounts)}.`),
  threatSeconds:threat.time,threatIntent:threat.intent,
  threat:tr(`${threat.intent==='bulwark'?'Heavy pressure':'Ranged pressure'} at ${threat.time}s: ${countsText(counts(threat.members))}.`,`${threat.intent==='bulwark'?'ضغطٌ ثقيل':'ضغط الرماة'} عند ${threat.time} ث: ${countsText(counts(threat.members))}.`),
  counter:threat.intent==='bulwark'?tr('Ranged troops pierce heavy enemies. Keep a front line ahead of them.','الرماة يخترقون الأعداء الثقال. أبقِ أمامهم صفّاً أوّل.'):tr('Melee guards resist ranged attacks. Keep your ranged troops behind them.','حرّاس القتال القريب يصمدون أمام الرماية. أبقِ رماتك خلفهم.'),
 });
}

export function chapterScoutingHtml(chapter:number):string {
 const view=chapterScouting(chapter);
 return `<details class="chapter-scouting"><summary>${tr(`Scouting ${chapterPresentation(chapter).title}`,`استطلاع ${chapterPresentation(chapter).title}`)}</summary><p>${view.opening}</p><p>${view.threat}</p><p>${view.counter}</p><small>${tr('Times are battle seconds. Each wave can arrive in a staggered group.','الأوقات بثواني المعركة. قد تصل كلّ موجة على دفعات.')}</small></details>`;
}

/** Optional, repeatable help: no forced tutorial or persistent completion flag. */
export function battleTeachingHtml():string {
 return `<details class="chapter-scouting battle-teaching"><summary>${tr('How a battle works','كيف تجري المعركة')}</summary><p>${tr('Tap Battle to begin. Food grows during battle. Spend it on warriors; they move and fight automatically. Destroy the enemy base to win.','انقر على «المعركة» لتبدأ. تزداد المؤونة أثناء المعركة، فأنفقها على المحاربين، وهم يسيرون ويقاتلون وحدهم. دمّر بوّابة العدوّ لتنتصر.')}</p><p>${tr('Melee guards resist ranged attacks. Ranged troops pierce heavy enemies. Heavy troops can sweep two enemies at once. Unlock extra roles with coins, then protect your ranged troops with a front line.','حرّاس القتال القريب يصمدون أمام الرماية، والرماة يخترقون الأعداء الثقال، والثقال يكتسحون عدوّين معاً. افتح أنواعاً أخرى من الجنود بالنقود، ثم احمِ رماتك بصفٍّ أوّل.')}</p><p>${tr('Each skill works once per battle. Freeze starts immediately, even before enemies arrive: save it for a gathering group. Meteor hits living enemies in a group; Food Drop helps you deploy reinforcements.','كلّ مهارة تعمل مرّةً واحدة في المعركة. التجميد يبدأ فوراً، حتى قبل وصول الأعداء، فاحفظه لجمعٍ يتكتّل. النيزك يصيب الأعداء الأحياء المتجمّعين، وإمداد المؤونة يعينك على إرسال المدد.')}</p><p>${tr('Pause to think. Your coins stay after a defeat, so upgrade, change your formation and try again. Extra seals are optional challenges. Clear the chapter to continue.','توقّف لتفكّر. نقودك تبقى بعد الهزيمة، فطوّر وغيّر تشكيلتك وحاول من جديد. الأختام الإضافية تحدّياتٌ اختيارية. انتصر في الفصل لتتابع.')}</p></details>`;
}
