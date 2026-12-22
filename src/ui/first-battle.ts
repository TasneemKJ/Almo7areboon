import {blowTold,type Sign} from '../game/first-push.ts';
import type {Game} from '../game/simulation.ts';
import type {BattleState,Profile} from '../game/types.ts';
import {tr} from './i18n.ts';

/**
 * DESIGN.md #79 «سطرٌ واحد»: the first battle of a new company opens with the storyteller's one line (intro-screen.ts
 * FIELD_TALE) and then teaches through the world, not the guide line: the food sack glows when a soldier can be paid
 * for, a ripple shows where a tap sends him, dust on the road and a horn from the far hill say a stronger wave is near,
 * and the gate's stones crack as it is hurt (base-damage.ts). The guide's lessons come after, in the storyteller's
 * voice, in the result's chronicle. A short line returns only for a player who has sent nothing for 8 s.
 */
export const IDLE_LINE_SECONDS=1.5;
/** How long a player may stand still before the ripple shows where a tap would send a soldier. */
export const RIPPLE_IDLE_SECONDS=1.0;
/** The dust rises this long before a stronger wave reaches the road. */
export const DUST_LEAD_SECONDS=4;

/** The first battle: chapter 1 of the first timeline for a company that has never won (its result included). */
export function isFirstBattle(p:Readonly<Profile>,s:Readonly<BattleState>):boolean {
 return p.enemyAge===0&&p.timeline===1&&!s.dusk&&(s.phase==='won'?p.wins===1:p.wins===0);
}

/** The guide in the first battle: silent, except one short line after 8 s with nothing sent and a soldier affordable,
 * and, once a sign's blow has landed, the order that answers it. */
export const signLesson=(sign:Sign):string=>sign==='run'
 ?tr('The rider struck your gate. Hold stops him at your line.','ضرب الفارس بوّابتك. «اثبُت» يوقفه عند صفّك.')
 :tr('Stones from the thrower struck your gate. Advance drives him off his own.','أصابت حجارة الرامي بوّابتك. «تقدّم» يُنزله عن بوّابته.');
export function quietGuidance(game:Game,idleSeconds:number):string {
 const s=game.state,threshold=s.stats.deployed>0?8:IDLE_LINE_SECONDS;
 const blow=blowTold(s);if(s.phase==='running'&&!s.paused&&blow)return signLesson(blow);
 if(s.phase!=='running'||s.paused||!(idleSeconds>=threshold)||!game.deploymentStatus(0).allowed)return '';
 return tr('Tap a troop card below to send a soldier.','اختر بطاقة مقاتل في الأسفل لترسل جندياً.');
}

export interface WorldTeaching {foodReady:boolean;ripple:boolean;dust:boolean;/** The wave the horn announces, once. */horn:number|null}
/** What the world shows now. `idleSeconds`: battle seconds since the last soldier went out (or since the start). */
export function worldTeaching(game:Game,idleSeconds:number):WorldTeaching {
 const s=game.state,running=s.phase==='running'&&!s.paused,foodReady=running&&game.deploymentStatus(0).allowed;
 const first=isFirstBattle(game.profile,s);
 const ripple=first&&foodReady&&(s.stats.deployed<3||idleSeconds>=IDLE_LINE_SECONDS)&&idleSeconds>=RIPPLE_IDLE_SECONDS;
 const preview=running?game.waveStatus().preview:null;
 const stronger=!!preview&&preview.counts[0]+preview.counts[1]+preview.counts[2]>=2&&preview.nextIn<=DUST_LEAD_SECONDS;
 return {foodReady,ripple,dust:stronger,horn:stronger?preview!.number:null};
}

/** The storyteller's chronicle of the first battle: two or three lines naming the troops and the village, never the
 * player (no gendered address in Arabic). They carry what the guide used to say during the battle. */
export function firstBattleTale(p:Readonly<Profile>,s:Readonly<BattleState>):string[] {
 if(!isFirstBattle(p,s)||(s.phase!=='won'&&s.phase!=='lost'))return [];
 const won=s.phase==='won',sent=s.stats.deployed;
 const lines=[won
  ?(sent>=6?tr('The village will sleep behind its gate tonight.','ستنام القرية الليلة خلف بوّابتها.')
   :tr('Only a few Pathkeepers went out. The village still remembers it.','لم يخرج من حرّاس الدرب إلا قليل، وما زالت القرية تذكر ذلك.'))
  :tr('The village will have a gate again by morning; it has done this before.','ستقوم للقرية بوّابةٌ أخرى قبل الصباح، فقد فعلت ذلك من قبل.')];
 const lessons:string[]=[];
 if(!won||sent<6)lessons.push(tr('Each time provisions glow in the sack, one more Pathkeeper can go out.','كلّما توهّجت المؤونة في الكيس، أمكن أن يخرج حارسٌ آخر.'));
 if(!((s.stats.ordersCast??0)>0))lessons.push(tr('When the banner fills, Advance urges the company forward and Hold braces the gate.','حين يكتمل زخم الراية، يدفع «تقدّم» السريّة إلى الأمام، ويثبّت «اثبُت» البوّابة.'));
 if(!s.skillsUsed.includes('food'))lessons.push(tr('The supplies by the gate hold one handful of provisions for each battle.','عند البوّابة مؤن فيها حفنة زادٍ لكلّ معركة.'));
 if(!s.skillsUsed.includes('freeze'))lessons.push(tr('When the horn sounds and the road crowds, the frost holds the rivals for a few breaths.','حين يدوّي البوق ويزدحم الطريق، يوقف الصقيع الخصوم بضعة أنفاس.'));
 lessons.push(tr('When the dust rose on the road, the Pathkeepers who walked together held the longest.','حين ارتفع الغبار على الطريق، كان أطولَ الحرّاس صموداً من ساروا معاً.'));
 return [...lines,...lessons.slice(0,2)];
}
