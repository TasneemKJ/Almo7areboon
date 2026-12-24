import {blowTold,signWaiting,type Sign} from '../game/first-push.ts';
import type {Game} from '../game/simulation.ts';
import type {BattleState,Profile} from '../game/types.ts';
import {tr} from './i18n.ts';
import {unitPresentationName} from './chapter-presentation.ts';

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
/** After battle 1 a blow says who struck, never which order answers him: that was learnt, and is asked now. */
export const signBlow=(sign:Sign,chapter:number):string=>{const who=unitPresentationName(chapter,sign==='run'?2:1);return tr(`The ${who.toLowerCase()} struck your gate.`,`ضرب ${who} بوّابتك.`);};
/** Before the blow, while the field waits: what is about to happen, never the order. The player works that out. */
export const signThreat=(sign:Sign):string=>sign==='run'
 ?tr('A rider is about to charge through your line.','فارسٌ يتأهّب ليخترق صفّك.')
 :tr('A thrower stands on his gate, out of your guards\u2019 reach.','رامٍ فوق بوّابته، لا يصل إليه حرّاسك من مكانهم.');
/** While the field waits: the threat, then that it waits. The two orders are lit below; which one is for the player. */
export const signWaitingLine=(sign:Sign):string=>`${signThreat(sign)} ${tr('The field waits for your order.','الساحة تنتظر أمرك.')}`;
export function quietGuidance(game:Game,idleSeconds:number):string {
 const s=game.state,threshold=s.stats.deployed>0?8:IDLE_LINE_SECONDS;
 const waiting=s.phase==='running'&&!s.paused?signWaiting(s):null;if(waiting)return signWaitingLine(waiting);
 const blow=blowTold(s);if(s.phase==='running'&&!s.paused&&blow)return signLesson(blow);
 if(s.phase!=='running'||s.paused||!(idleSeconds>=threshold)||!game.deploymentStatus(0).allowed)return '';
 return tr('Tap a troop card below to send a soldier.','اختر بطاقة مقاتل في الأسفل لترسل جندياً.');
}

/** From battle 2 on, while the battle speaks in signs: the field is read, not the line. Only who struck, or that nobody was sent. */
export function stonesGuidance(game:Game,idleSeconds:number):string {
 const s=game.state,blow=blowTold(s);if(s.phase!=='running'||s.paused)return '';
 if(blow)return signBlow(blow,game.profile.enemyAge);
 return idleSeconds>=(s.stats.deployed?10:IDLE_LINE_SECONDS)&&game.deploymentStatus(0).allowed?tr('Tap a troop card below to send a soldier.','اختر بطاقة مقاتل في الأسفل لترسل جندياً.'):'';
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

/** After the first victory: the banner's lesson, and only when no order was given. A loss says only why (results-screen.ts). */
export function firstBattleTale(p:Readonly<Profile>,s:Readonly<BattleState>):string[] {
 if(!isFirstBattle(p,s)||s.phase!=='won')return [];
 return (s.stats.ordersCast??0)>0?[]:[tr('When the banner fills, an order is ready: Advance or Hold.','حين يكتمل زخم الراية يجهز أمر: «تقدّم» أو «اثبُت».')];
}
