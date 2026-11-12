import { encounterForAge, type WaveIntent } from '../game/encounters.ts';
import type { Phase, BattleStats } from '../game/types.ts';
import { battleStats } from '../game/statistics.ts';
import { chapterPresentation } from './chapter-presentation.ts';
import { plural, tr } from './i18n.ts';

export interface ChapterScouting {
 readonly openingSeconds:number;
 readonly openingCounts:readonly [number,number,number];
 readonly opening:string;
 readonly threatSeconds:number;
 readonly threatIntent:WaveIntent;
 readonly threat:string;
 readonly counter:string;
}
/** Plain text (no markup): the opening line is also shown by the battle HUD as text. */
const countsText=(counts:readonly number[])=>counts.flatMap((count,kind)=>count?[`${count} ${tr(['melee','ranged','heavy'][kind]!,['قتال قريب','رماية','ثقيل'][kind]!)}`]:[]).join(tr(', ','، '));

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
  opening:tr(`First wave: ${countsText(openingCounts)} in ${opening.time}s.`,`الموجة الأولى: ${countsText(openingCounts)} بعد ${opening.time} ${plural(opening.time,['second','seconds'],['ثانية','ثانيتين','ثوانٍ','ثانية'])}.`),
  threatSeconds:threat.time,threatIntent:threat.intent,
  threat:tr(`${threat.intent==='bulwark'?'Heavy pressure':'Ranged pressure'} at ${threat.time}s: ${countsText(counts(threat.members))}.`,`${threat.intent==='bulwark'?'ضغطٌ ثقيل':'ضغط الرماة'} عند الثانية ${threat.time}: ${countsText(counts(threat.members))}.`),
  counter:threat.intent==='bulwark'?tr('Ranged troops pierce heavy enemies. Keep a front line ahead of them.','الرماة يخترقون الأعداء الثقال. أبقِ خطّاً أمامياً قدّامهم.'):tr('Melee guards resist ranged attacks. Keep your ranged troops behind them.','حرّاس القتال القريب يصمدون أمام الرماية. أبقِ رماتك خلفهم.'),
 });
}

export function chapterScoutingHtml(chapter:number):string {
 const view=chapterScouting(chapter);
 return `<details class="chapter-scouting"><summary>${tr('Scouting','استطلاع:')} ${chapterPresentation(chapter).title}</summary><p>${view.opening}</p><p>${view.threat}</p><p>${view.counter}</p><small>${tr('Times are battle seconds. Each wave can arrive in a staggered group.','الأوقات بثواني المعركة. قد تصل كلّ موجة تباعاً.')}</small></details>`;
}

/** Optional, repeatable help: no forced tutorial or persistent completion flag. */
export function battleTeachingHtml():string {
 return `<details class="chapter-scouting battle-teaching"><summary>${tr('How a battle works','كيف تجري المعركة')}</summary><p>${tr('Tap Battle to begin. Food grows during battle. Spend it on warriors; they move and fight automatically. Destroy the enemy base to win.','المس «المعركة» لتبدأ. تزيد المؤونة أثناء المعركة، فأنفقها على المحاربين، وهم يمشون ويقاتلون وحدهم. دمّر حصن العدوّ لتنتصر.')}</p><p>${tr('Melee guards resist ranged attacks. Ranged troops pierce heavy enemies. Heavy troops can sweep two enemies at once. Unlock extra roles with coins, then protect your ranged troops with a front line.','حرّاس القتال القريب يصمدون أمام الرماية، والرماة يخترقون الأعداء الثقال، والجنديّ الثقيل قد يكتسح عدوّين معاً. افتح أدواراً جديدة بالنقود، ثم احمِ رماتك بخطّ أمامي.')}</p><p>${tr('Each skill works once per battle. Freeze starts immediately, even before enemies arrive: save it for a gathering group. Meteor hits living enemies in a group; Food Drop helps you deploy reinforcements.','كلّ مهارة تعمل مرّة واحدة في المعركة. التجميد يبدأ فوراً، حتى قبل وصول الأعداء، فادّخره لحشدٍ يتجمّع. النيزك يضرب الأعداء الأحياء المتجمّعين، وإمداد المؤونة يعينك على إرسال المدد.')}</p><p>${tr('Pause to think. Your coins stay after a defeat, so upgrade, change your formation and try again. Extra seals are optional challenges. Clear the chapter to continue.','أوقف اللعب مؤقّتاً لتفكّر. نقودك تبقى بعد الهزيمة، فطوّر وغيّر تشكيلك وحاول من جديد. الأختام الإضافية تحدّيات لمن شاء. أنهِ الفصل لتكمل.')}</p></details>`;
}

interface Line {readonly en:string;readonly ar:string}
interface Voice {readonly speaker:Line;readonly won:Line;readonly lost:Line}
/** Speaker and line are kept apart so each language gets its own quotation marks. Picked at render time. */
const voices:readonly Voice[]=[
 {speaker:{en:'The hearth-keeper says: ',ar:'يقول حارس الموقد: '},won:{en:'The soup can wait. You cannot.',ar:'الشوربة تنتظر، أمّا أنت فلا.'},lost:{en:'Same fire tomorrow. Bring a bigger spoon.',ar:'النار نفسها غداً. أحضِر ملعقة أكبر.'}},
 {speaker:{en:'A voice from the press-house: ',ar:'صوتٌ من المعصرة: '},won:{en:'A fine watch. Even the olives approve.',ar:'حراسةٌ حسنة. حتى الزيتون راضٍ.'},lost:{en:'Bent branches still bear fruit. Try again.',ar:'الغصن المائل يحمل الثمر. حاول من جديد.'}},
 {speaker:{en:'The quay-keeper says: ',ar:'يقول حارس الرصيف: '},won:{en:'Not a fish out of place. Mostly.',ar:'ولا سمكة خرجت من مكانها. تقريباً.'},lost:{en:'A rough tide is still a tide. We will find our footing.',ar:'المدّ العاتي يبقى مدّاً. سنثبّت أقدامنا.'}},
 {speaker:{en:'The lantern-maker says: ',ar:'يقول صانع الفوانيس: '},won:{en:'A bright evening. I shall take some credit.',ar:'مساءٌ مضيء، ولي فيه بعض الفضل.'},lost:{en:'One wick at a time. Then another watch.',ar:'فتيلةٌ بعد فتيلة، ثم حراسةٌ أخرى.'}},
 {speaker:{en:'The hill watch says: ',ar:'يقول حارس التلّة: '},won:{en:'Tea first. Heroics after the kettle.',ar:'الشاي أولاً، والبطولات بعد الإبريق.'},lost:{en:'The kettle is patient. So are we.',ar:'الإبريق صبور، ونحن مثله.'}},
 {speaker:{en:'From the courtyard: ',ar:'من الساحة: '},won:{en:'Strange stars. Familiar courage.',ar:'نجومٌ غريبة، وشجاعةٌ نعرفها.'},lost:{en:'The stars can wait. Begin again when you are ready.',ar:'النجوم تنتظر. ابدأ من جديد حين تجهز.'}},
];
export type VillageMoment='ordinary'|'freeze'|'meteor'|'company';
/** Sanitized attempt evidence only; no random chatter or persistent completion. */
export function villageMoment(stats?:Readonly<BattleStats>):VillageMoment {
 const attempt=battleStats(stats);
 if(attempt.maxFreezeTargets>=3)return 'freeze';
 if(attempt.meteorKills>=3)return 'meteor';
 if(attempt.deployedByKind.every(count=>count>=1))return 'company';
 return 'ordinary';
}
const reactions:readonly (readonly [Line,Line,Line])[]=[
 [{en:'Even the soup went quiet for that Freeze. Briefly.',ar:'حتى الشوربة سكتت لذلك التجميد. قليلاً.'},{en:'A Meteor! I said warm the supper, not the sky.',ar:'نيزك! قلت سخّنوا العشاء، لا السماء.'},{en:'Three troop roles. At last, someone brought a plan with the spoons.',ar:'ثلاثة أدوار للجند. أخيراً جاء أحدهم بخطّة مع الملاعق.'}],
 [{en:'That Freeze gave the olives a moment to think. They declined.',ar:'أعطى التجميدُ الزيتونَ لحظةً ليفكّر. فاعتذر.'},{en:'The Meteor startled the olives. A rare achievement.',ar:'أفزع النيزكُ الزيتون. إنجازٌ نادر.'},{en:'A whole company! The olives insist they supervised.',ar:'سريّةٌ كاملة! والزيتون يصرّ أنّه أشرف عليها.'}],
 [{en:'A group held still. Could you try that on the tide?',ar:'حشدٌ تجمّد في مكانه. هلّا جرّبت ذلك على المدّ؟'},{en:'A Meteor at the quay. The fish have opinions.',ar:'نيزكٌ عند الرصيف، وللسمك رأيٌ في ذلك.'},{en:'Three roles on watch. Even the gulls waited their turn.',ar:'ثلاثة أدوار على الحراسة. حتى النوارس انتظرت دورها.'}],
 [{en:'A gathering frozen still. The lanterns kept their warm manners.',ar:'حشدٌ تجمّد في مكانه، والفوانيس ما زالت على دفئها ولطفها.'},{en:'A Meteor! I cannot put that much light in a lantern.',ar:'نيزك! لا أقدر أن أضع كلّ هذا النور في فانوس.'},{en:'Three roles working together. A well-trimmed wick of an army.',ar:'ثلاثة أدوار تعمل معاً. جيشٌ كفتيلةٍ مشذّبة.'}],
 [{en:'That Freeze bought a quiet moment. Tea almost happened.',ar:'اشترى ذلك التجميد لحظةَ هدوء. كاد الشاي يُصبّ.'},{en:'A Meteor! The kettle feels rather ordinary now.',ar:'نيزك! صار الإبريق يبدو عادياً جداً.'},{en:'A proper company. We will need the larger kettle.',ar:'سريّةٌ كما يجب. سنحتاج الإبريق الكبير.'}],
 [{en:'A group paused under strange stars. A familiar clever trick.',ar:'حشدٌ توقّف تحت نجومٍ غريبة. حيلةٌ ذكية نعرفها.'},{en:'A Meteor among strange stars. We noticed that one.',ar:'نيزكٌ بين نجومٍ غريبة. هذا لم يفُتنا.'},{en:'Three roles in the courtyard. Familiar teamwork, strange hats.',ar:'ثلاثة أدوار في الساحة. تعاونٌ مألوف، وقبّعات غريبة.'}],
];
/** Authored fictional dialogue only; no resident simulation or economic effect. */
export function villageVoice(chapter:number,phase:Phase,stats?:Readonly<BattleStats>):string {
 if(phase!=='won'&&phase!=='lost')return '';
 const index=Number.isInteger(chapter)&&chapter>=0&&chapter<voices.length?chapter:0;
 const voice=voices[index],pick=(line:Line)=>tr(line.en,line.ar),moment=villageMoment(stats);
 const line=moment==='ordinary'?voice[phase==='won'?'won':'lost']:reactions[index][moment==='freeze'?0:moment==='meteor'?1:2];
 return `${pick(voice.speaker)}${tr('“','«')}${pick(line)}${tr('”','»')}`;
}
