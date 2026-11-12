import { CAPTAINS, type MissionObjective } from '../game/chronicle.ts';
import { ERAS, foodRate, foodUpgradeCost, unlockCost } from '../game/data.ts';
import { compactNumber } from '../game/format.ts';
import { cardPackCost } from '../game/cards.ts';
import type { WavePreview, WaveStatus } from '../game/encounters.ts';
import type { BattleState, DeploymentStatus, Profile } from '../game/types.ts';
import { chapterMastery } from '../game/mastery.ts';
import { masteryAdvice } from './mastery-presentation.ts';
import { chapterScouting } from './chapter-scouting.ts';
import { isArabic, plural, tr } from './i18n.ts';

export { compactNumber };

/**
 * The openings of guidance lines that the physical field cue recognizes and adapts. Shared so the battle hint and
 * the field cue agree in either language.
 */
export const guidanceMarks = {
  danger: () => tr('Your base is in danger.', 'حصنك في خطر.'),
  piling: () => tr('Food is piling up', 'المؤونة تتكدّس'),
  dropAdds: () => tr('Food Drop adds', 'إمداد المؤونة يضيف'),
  tapFreeze: () => tr('Tap Freeze', 'المس «التجميد»'),
  tapMeteor: () => tr('Tap Meteor', 'المس «النيزك»'),
  trySkill: () => tr('Try a skill:', 'جرّب مهارة:'),
  rangedCover: () => tr('Ranged troops need cover.', 'الرماة يحتاجون إلى غطاء.'),
  rangedAffordable: () => tr('Ranged troops are affordable.', 'الرماة في متناولك.'),
};

/** What most improves the next attempt, judged from what the player can afford right now. */
export function defeatAdvice(profile: Profile): string {
  if (!profile.unlocked[1] && profile.coins >= unlockCost(1, profile)) return tr('Unlock your ranged troop so it can strike from behind your front line, then retry.', 'افتح جنديّ الرماية ليضرب من خلف خطّك الأمامي، ثم أعد المحاولة.');
  if (!profile.unlocked[2] && profile.coins >= unlockCost(2, profile)) return tr('Unlock your heavy troop to hold the front line, then retry.', 'افتح الجنديّ الثقيل ليثبت في الخطّ الأمامي، ثم أعد المحاولة.');
  if (profile.foodLevel < 100 && profile.coins >= foodUpgradeCost(profile)) return tr('Upgrade food production to deploy faster, then retry.', 'طوّر إنتاج المؤونة لترسل جنودك أسرع، ثم أعد المحاولة.');
  if (profile.gems >= cardPackCost(1)) return tr(`You have ${profile.gems.toLocaleString('en-US')} gems: summon a card in Cards for a permanent boost, then retry.`, `معك من الجواهر ${profile.gems.toLocaleString('en-US')}: استدعِ بطاقة من «البطاقات» لقوّة دائمة، ثم أعد المحاولة.`);
  return tr('Deploy earlier and mix melee with ranged troops. Winning any battle pays gems for cards.', 'أرسل جنودك أبكر، واخلط القتال القريب بالرماية. كلّ نصر يمنحك جواهر للبطاقات.');
}

/** A new player banks food instead of spending it. True in the first three wins, mid-battle, after the first
 *  deployment, with food for eight of the cheapest warriors unspent and fewer than three of them fighting
 *  while an enemy is alive. */
export function foodIsPiling(profile: Profile, state: BattleState): boolean {
  if (profile.wins >= 3 || state.phase !== 'running' || state.paused || state.stats.deployed === 0) return false;
  const cost = ERAS[profile.age].units[0].cost;
  const living = (side: string) => state.units.filter(unit => unit.side === side && unit.hp > 0).length;
  return state.food >= cost * 8 && living('enemy') > 0 && living('player') < 3;
}

/** A single contextual instruction, not an onboarding panel over the battlefield. */
export function battleGuidance(profile: Profile, state: BattleState, preview?: WavePreview | null, melee?: Readonly<DeploymentStatus>): string {
  const g = guidanceMarks;
  if (state.phase === 'ready') return profile.wins===0?tr('Tap Battle, then spend food on warriors. They fight automatically.','المس «المعركة»، ثم أنفق المؤونة على المحاربين. يقاتلون وحدهم.'):`${chapterScouting(profile.enemyAge).opening} ${tr('Tap Battle to begin.','المس «المعركة» لتبدأ.')}`;
  if (state.phase === 'won') return tr('Victory! Continue to the next battle when you are ready.', 'نصر! تابع إلى المعركة التالية حين تكون جاهزاً.');
  if (state.phase === 'lost') return `${tr('Your coins are safe.','نقودك في أمان.')} ${masteryAdvice(profile,state)}`;
  if (state.paused) return tr('Battle paused. Resume to deploy your army.', 'المعركة متوقّفة. تابع لترسل جيشك.');
  if (state.playerHp / state.playerMaxHp <= 0.3) return `${g.danger()} ${tr('Deploy reinforcements or use a skill.','أرسل مدداً أو استعمل مهارة.')}`;
  if (state.stats.deployed === 0 && state.food >= ERAS[profile.age].units[0].cost) return tr('Deploy a melee warrior. Save some food for the next wave.', 'أرسل محارباً للقتال القريب، وادّخر بعض المؤونة للموجة التالية.');
  const captain=profile.chronicle?.enabled&&profile.chronicle.captain!=='none'?CAPTAINS.find(c=>c.id===profile.chronicle!.captain):undefined;
  // A first-timer who banks food loses the battle with it unspent, so this outranks the skill cues below.
  if (foodIsPiling(profile, state)) return `${g.piling()} (${Math.floor(state.food)}). ${tr('Tap the waiting defender again to send more warriors.','المس المدافع المنتظر مرّة أخرى لترسل محاربين أكثر.')}`;
  // First-Freeze cue: teach the skill at the moment it pays off, while three or more enemies gather.
  if (profile.wins < 5 && state.stats.skillsCast === 0 && !state.skillsUsed.includes('freeze') && state.units.filter(unit => unit.side === 'enemy' && unit.hp > 0).length >= 3) return tr(`Enemies are gathering. ${g.tapFreeze()} to hold them while your army strikes.`, `الأعداء يتجمّعون. ${g.tapFreeze()} لتوقفهم بينما يضرب جيشك.`);
  // First-Meteor cue: once Freeze has been tried, point at the skill that damages every living enemy at once.
  if (profile.wins < 5 && state.skillsUsed.includes('freeze') && !state.skillsUsed.includes('meteor') && state.time >= 20 && state.units.filter(unit => unit.side === 'enemy' && unit.hp > 0).length >= 3) return tr(`Enemies are bunched up. ${g.tapMeteor()} to hit every one of them at once.`, `الأعداء متراصّون. ${g.tapMeteor()} لتصيبهم جميعاً دفعة واحدة.`);
  const wait = Math.ceil((ERAS[profile.age].units[0].cost - state.food) / foodRate(profile));
  if (wait > 0) return profile.wins<3&&!captain&&!state.skillsUsed.includes('food')
    ? tr(`${g.dropAdds()} 10 now, once per battle; or wait ${wait}s.`, `${g.dropAdds()} 10 الآن، مرّة في كلّ معركة؛ أو انتظر ${wait} ث.`)
    : tr(`More food in ${wait}s. Your warriors fight automatically.`, `مؤونة أكثر بعد ${wait} ث. محاربوك يقاتلون وحدهم.`);
  if(profile.wins<3&&melee?.allowed){
    const army=state.units.filter(unit=>unit.side==='player'&&unit.hp>0);
    if(army.some(unit=>unit.kind===1)&&!army.some(unit=>unit.kind===0||unit.kind===2))return `${g.rangedCover()} ${tr('Add a melee guard.','أضف حارساً للقتال القريب.')}`;
  }
  if (profile.wins < 3 && state.stats.skillsCast === 0 && state.time >= 25 && (!preview || preview.nextIn > 8)) {
    const enemies = state.units.some(unit => unit.side === 'enemy' && unit.hp > 0);
    const skills = [
      ...(enemies && !state.skillsUsed.includes('freeze') ? [tr('Freeze','التجميد')] : []),
      ...(enemies && !state.skillsUsed.includes('meteor') ? [tr('Meteor','النيزك')] : []),
      ...((captain || state.food < 99) && !state.skillsUsed.includes('food') ? [captain?.skill??tr('Food Drop','إمداد المؤونة')] : []),
    ];
    if (skills.length) return `${g.trySkill()} ${skills.join(tr(' or ',' أو '))}. ${tr('Each works once per battle.','كلّ واحدة تعمل مرّة في المعركة.')}`;
  }
  if (preview) {
    if (preview.intent === 'volley') return tr('Ranged enemies are coming. Melee guards take less damage from them.', 'رماة العدوّ قادمون. حرّاس القتال القريب يتلقّون منهم ضرراً أقلّ.');
    if (preview.intent === 'rush' && profile.unlocked[2]) return tr('A rush is coming. A heavy warrior can hit two enemies.', 'هجمة سريعة قادمة. المحارب الثقيل يصيب عدوّين معاً.');
    if (preview.intent === 'bulwark' && profile.unlocked[1]) return tr('A heavy enemy is coming. Ranged troops deal extra damage to it.', 'عدوّ ثقيل قادم. الرماة يُلحقون به ضرراً إضافياً.');
    return tr('A stronger wave is coming. Save food and send melee warriors together.', 'موجة أقوى قادمة. ادّخر المؤونة وأرسل محاربي القتال القريب معاً.');
  }
  if (!profile.unlocked[1] && profile.coins >= unlockCost(1, profile)) return `${g.rangedAffordable()} ${tr('Unlock them behind your front line.','افتحهم خلف خطّك الأمامي.')}`;
  if (state.food >= 90) return tr('Food storage is nearly full. Deploy a stronger army now.', 'مخزن المؤونة يكاد يمتلئ. أرسل جيشاً أقوى الآن.');
  const objective=chapterMastery(profile,profile.enemyAge);
  if(!(objective.record.earnedMask&4))return objective.thirdRequirement;
  return profile.unlocked[1] ? tr('Protect ranged troops with a front line of melee warriors.', 'احمِ الرماة بخطّ أمامي من محاربي القتال القريب.') : tr('Save food and deploy together to overwhelm the enemy.', 'ادّخر المؤونة وأرسل جنودك معاً لتغلب العدوّ.');
}

export function baseHealthDisplay(hp: number, maximum: number): { ratio: number; label: string; danger: boolean } {
  const max = Number.isFinite(maximum) && maximum > 0 ? maximum : 1;
  const current = Math.max(0, Math.min(max, Number.isFinite(hp) ? hp : 0));
  const ratio = current / max;
  return { ratio, label: `${compactNumber(current)} / ${compactNumber(max)}`, danger: ratio <= 0.3 };
}


/** Compact visible chip; delayed final members always precede clearance. */
const objectiveOrder=(objective?:MissionObjective)=>{
  const order={escort:['Escort the cart','رافِق العربة'],hold:['Protect the courtyard','احمِ الساحة'],rescue:['Bring the scout home','أعِد الكشّاف إلى بيته'],light:['Hold the lantern, then break the gate','احرس الفانوس، ثم حطّم البوّابة'],boss:['Defeat the keeper, then break the gate','اهزم الحارس، ثم حطّم البوّابة'],siege:['Attack the base','اهجم على الحصن']}[objective??'siege'];
  return tr(order[0],order[1]);
};
const intentName=(intent:string,upper:boolean)=>{
  const ar={rush:'الاندفاع',volley:'الرشقات',bulwark:'المتراس'}[intent]??intent;
  return isArabic()?ar:upper?intent.toUpperCase():intent[0].toUpperCase()+intent.slice(1);
};

export function waveLabel(status: WaveStatus,objective?:MissionObjective): string {
  const p=status.preview;
  if(p){
    const marks=isArabic()?['ق','ر','ثق']:['M','R','H'];
    const counts=p.counts.flatMap((count,index)=>count>0?[`${count}${marks[index]}`]:[]).join(' ');
    return tr(`${intentName(p.intent,true)} ${p.number}/${p.total} · ${counts} · ${Math.ceil(p.nextIn)}s`,`${intentName(p.intent,true)} ${p.number}/${p.total} · ${counts} · ${Math.ceil(p.nextIn)} ث`);
  }
  if(status.pendingEnemies>0)return tr(`FINAL WAVE · ${status.pendingEnemies} INCOMING`,`الموجة الأخيرة · قادمون: ${status.pendingEnemies}`);
  return status.cleared?tr(`WAVES CLEARED · ${objectiveOrder(objective).toUpperCase()}`,`انتهت الموجات · ${objectiveOrder(objective)}`):tr(`${status.enemiesRemaining} ENEMIES REMAIN`,`بقي من الأعداء: ${status.enemiesRemaining}`);
}

/** Updated accessible name, deliberately not a countdown live region. */
export function waveAccessibleLabel(status: WaveStatus,objective?:MissionObjective): string {
  const p=status.preview;
  if(!p)return status.pendingEnemies>0?tr(`Final wave. ${status.pendingEnemies} ${status.pendingEnemies===1?'enemy':'enemies'} incoming.`,`الموجة الأخيرة. أعداء قادمون: ${status.pendingEnemies}.`):status.cleared?tr(`Waves cleared. ${objectiveOrder(objective)}.`,`انتهت الموجات. ${objectiveOrder(objective)}.`):tr(`${status.enemiesRemaining} enemies remain.`,`بقي من الأعداء: ${status.enemiesRemaining}.`);
  const roles=isArabic()?['قتال قريب','رماية','ثقيل']:['melee','ranged','heavy'];
  const counts=p.counts.flatMap((count,index)=>count>0?[isArabic()?`${roles[index]}: ${count}`:`${count} ${roles[index]}`]:[]).join(tr(', ','، '));
  return tr(`${intentName(p.intent,false)} wave ${p.number} of ${p.total}. ${counts}. Arrives in ${Math.ceil(p.nextIn)} seconds.`,`موجة ${intentName(p.intent,false)} ${p.number} من ${p.total}. ${counts}. تصل بعد ${arabicSeconds(Math.ceil(p.nextIn))}.`);
}

/** "ثانية واحدة", "ثانيتين", "5 ثوانٍ", "12 ثانية". */
export function arabicSeconds(count:number):string {
  if(count===1)return 'ثانية واحدة';
  if(count===2)return 'ثانيتين';
  return `${count} ${plural(count,['second','seconds'],['ثانية','ثانيتان','ثوانٍ','ثانية'])}`;
}
