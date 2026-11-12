import {waveAccessibleLabel} from './battle-hud.ts';
import type {MissionObjective} from '../game/chronicle.ts';
import type { WaveStatus, WaveIntent } from '../game/encounters.ts';
import {isArabic,n,plural,tr} from './i18n.ts';

const intentName=(intent:WaveIntent)=>intent==='volley'?tr('Volley','وابل السهام'):intent==='bulwark'?tr('Bulwark','الحصن المتقدّم'):tr('Rush','الاندفاع');
/** "2 melee, 1 ranged" in the current language, with numbers isolated for Arabic. */
export function waveCountsText(counts:readonly number[]):string {
  return counts.flatMap((count,kind)=>count?[`${isArabic()?n(count):count} ${tr(['melee','ranged','heavy'][kind]!,['قتال قريب','رماية','ثقيل'][kind]!)}`]:[]).join(tr(', ','، '));
}

/** A paused snapshot of the authoritative schedule, not another encounter or reward system. */
export function waveInspectionHtml(status: Readonly<WaveStatus>,objective?:MissionObjective): string {
  const wave = status.preview;
  const title = wave ? tr(`Next wave: ${wave.intent[0].toUpperCase()}${wave.intent.slice(1)}`,`الموجة القادمة: ${intentName(wave.intent)}`) : tr('The final watch','الحراسة الأخيرة');
  const living = status.enemiesRemaining;
  const current = tr(`${living} living ${living === 1 ? 'enemy' : 'enemies'} on the field.`,living===0?'لا عدوّ حيّاً في الميدان.':`في الميدان ${plural(living,['',''],['عدوّ واحد حيّ','عدوّان حيّان',`${n(living)} أعداء أحياء`,`${n(living)} عدوّاً حيّاً`])}.`);
  const counter = wave?.intent === 'volley' ? tr('Melee guards take less damage from ranged enemies. Keep your ranged troops behind a front line.','حرّاس القتال القريب يتأذّون أقلّ من رماة العدوّ. أبقِ رماتك خلف خطّ أمامي.')
    : wave?.intent === 'bulwark' ? tr('Ranged troops deal extra damage to heavy enemies. Protect them with melee or heavy troops.','الرماة يُصيبون الأعداء الثقال بضرر أكبر. احمِهم بجند القتال القريب أو الثقال.')
    : tr('Send warriors together. Heavy troops can hit a second nearby enemy.','أرسل محاربيك معاً. الجنديّ الثقيل يصيب عدوّاً ثانياً قريباً منه.');
  const waiting = status.pendingEnemies;
  const pending = waiting > 0 ? `<p>${tr(`${waiting} ${waiting === 1 ? 'member is' : 'members are'} still incoming from an earlier wave.`,`ما زال ${plural(waiting,['',''],['واحدٌ','اثنان',`${n(waiting)}`,`${n(waiting)}`])} من موجة سابقة في الطريق.`)}</p>` : '';
  const next = wave ? `<p>${tr(`Wave ${wave.number} of ${wave.total}: ${waveCountsText(wave.counts)}.`,`الموجة ${n(wave.number)} من ${n(wave.total)}: ${waveCountsText(wave.counts)}.`)}</p><p>${tr(`This wave's first arrival is in ${Math.ceil(wave.nextIn)} battle seconds. Members may arrive in a staggered group.`,`يصل أوّل أفراد هذه الموجة بعد ${n(Math.ceil(wave.nextIn))} من ثواني المعركة. قد يصلون تباعاً.`)}</p>${pending}<p>${counter}</p><p>${current}</p>`
    : waiting > 0 ? `<p>${tr(`${waiting} ${waiting === 1 ? 'enemy still incoming' : 'enemies still incoming'} from the final wave.`,`ما زال ${plural(waiting,['',''],['عدوٌّ واحد','عدوّان',`${n(waiting)} أعداء`,`${n(waiting)} عدوّاً`])} من الموجة الأخيرة في الطريق.`)} ${current}</p>`
    : living > 0 ? `<p>${tr('All waves have arrived.','وصلت الموجات كلّها.')} ${current} ${tr('Protect your front line until they are defeated.','احمِ خطّك الأمامي حتى تهزمهم.')}</p>`
    : objective&&objective!=='siege'?`<p>${tr('No living enemies remain.','لم يبقَ عدوٌّ حيّ.')} ${waveAccessibleLabel(status,objective)}</p>`:`<p>${tr('No living enemies remain. Your army can attack the enemy base.','لم يبقَ عدوٌّ حيّ. يستطيع جيشك أن يهاجم حصن العدوّ.')}</p>`;
  return `<span class="eyebrow">${tr('FIELD NOTES','ملاحظات الميدان')}</span><h2 id="dialog-title">${title}</h2>${next}<p>${tr('Viewing these notes pauses battle time. Close to return; any manual pause stays.','قراءة هذه الملاحظات توقف وقت المعركة. أغلقها لتعود، ويبقى أيّ إيقاف مؤقّت اخترته بنفسك.')}</p><button class="big-button secondary" data-command="close">${tr('RETURN TO BATTLE','عُد إلى المعركة')}</button>`;
}
