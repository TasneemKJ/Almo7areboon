import { dailyReward, MAX_DAILY_DAY, QUESTS, questTitle } from '../game/data.ts';
import { weekId, weeklyStatus } from '../game/weekly.ts';
import type { Action, Profile } from '../game/types.ts';
import { n, tr } from './i18n.ts';

export interface QuestRecord {
 key:string;title:string;kind:'daily'|'weekly'|'milestone';progress:number;target:number;
 reward:number;ready:boolean;claimed:boolean;explanation:string;day:number;blocked?:boolean;status?:'Date ahead'|'Date unavailable';
}
const number=(value:number)=>value.toLocaleString('en-US');
/** Arabic count phrases for "N more …": one and two are words; 3-10 take the plural; 11-99 the accusative singular; hundreds the bare singular. */
function arabicMore(count:number,forms:[one:string,two:string,few:string,many:string,hundreds:string]):string{
 const tail=count%100;
 if(count===1)return forms[0];
 if(count===2)return forms[1];
 return `${number(count)} ${tail>=3&&tail<=10?forms[2]:tail<=2?forms[4]:forms[3]}`;
}
const statusText=(status:NonNullable<QuestRecord['status']>)=>status==='Date ahead'?tr('Date ahead','التاريخ متقدّم'):tr('Date unavailable','التاريخ غير متاح');
const escape=(value:string)=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** A read-only catalogue. All rewards and admission facts come from the canonical game. */
export function questRecords(profile:Readonly<Profile>,day:number):QuestRecord[]{
 const daily=dailyReward(profile,day),week=weekId(day),weekly=weeklyStatus(profile,week),validDay=Number.isInteger(day)&&day>=0&&day<=MAX_DAILY_DAY;
 const dailyAhead=validDay&&profile.dailyDay>day,weeklyAhead=validDay&&!!profile.weekly&&profile.weekly.week>week;
 const records:QuestRecord[]=[
  {key:'daily',title:tr('Daily reward','مكافأة اليوم'),kind:'daily',progress:daily.available||dailyAhead||!validDay?0:1,target:1,reward:daily.gems,ready:daily.available,claimed:!daily.available&&!dailyAhead&&validDay,day,blocked:dailyAhead,status:dailyAhead?'Date ahead':undefined,
   explanation:dailyAhead?tr('The saved reward date is ahead of the device date. This reward is unavailable until that date is reached.','تاريخ المكافأة المحفوظ أبعد من تاريخ الجهاز. لن تتاح هذه المكافأة حتى يحين ذلك التاريخ.'):daily.available?tr(`Day ${daily.streak} reward is ready.${daily.graced?' A grace day preserves your streak.':''}`,`مكافأة اليوم ${daily.streak} جاهزة.${daily.graced?' يوم سماح حفظ أيامك المتتالية.':''}`):tr('Already claimed for this day. The next daily reward opens after local midnight.','استلمتَ مكافأة هذا اليوم. تُفتح المكافأة التالية بعد منتصف الليل.')},
  {key:'weekly',title:tr('Earn 3 new seals','اكسب 3 أختام جديدة'),kind:'weekly',progress:weekly.progress,target:weekly.target,reward:weekly.gems,ready:weekly.ready,claimed:weekly.claimed,day,blocked:weeklyAhead,status:weeklyAhead?'Date ahead':undefined,
   explanation:weeklyAhead?tr('The saved reward date is ahead of the device date. This weekly goal is unavailable until that week is reached.','تاريخ المكافأة المحفوظ أبعد من تاريخ الجهاز. لن يتاح هدف هذا الأسبوع حتى يحين ذلك الأسبوع.'):weekly.claimed?tr('Already claimed this week. A new goal opens on Monday.','استلمتَ مكافأة هذا الأسبوع. يُفتح هدف جديد يوم الاثنين.'):weekly.ready?tr('Three new mastery seals earned this week. Your reward is ready.','نلتَ ثلاثة أختام إتقان جديدة هذا الأسبوع. مكافأتك جاهزة.'):tr(`Earn ${weekly.target-weekly.progress} more mastery ${weekly.target-weekly.progress===1?'seal':'seals'} in battle this week. A new goal opens on Monday.`,`اكسب ${arabicMore(weekly.target-weekly.progress,['ختمَ إتقان واحدًا','ختمَي إتقان','أختام إتقان','ختمَ إتقان','ختم إتقان'])} في المعارك هذا الأسبوع. يُفتح هدف جديد يوم الاثنين.`)},
  ...QUESTS.map(q=>{const progress=Math.min(profile[q.stat],q.target),claimed=profile.claimed.includes(q.id),ready=!claimed&&progress>=q.target,remaining=q.target-progress;
   const activity=q.stat==='kills'?`${number(remaining)} more ${remaining===1?'enemy':'enemies'}`:q.stat==='wins'?`${number(remaining)} more ${remaining===1?'battle':'battles'}`:`${number(remaining)} more ${remaining===1?'warrior':'warriors'}`;
   const arabic=q.stat==='kills'?`اهزم ${arabicMore(remaining,['عدوًّا واحدًا','عدوَّين','أعداء','عدوًّا','عدوّ'])} بعد`:q.stat==='wins'?`انتصر في ${arabicMore(remaining,['معركة واحدة','معركتين','معارك','معركة','معركة'])} بعد`:`أرسل ${arabicMore(remaining,['محاربًا واحدًا','محاربَين','محاربين','محاربًا','محارب'])} بعد`;
   return {key:q.id,title:questTitle(q),kind:'milestone' as const,progress,target:q.target,reward:q.reward,ready,claimed,day,
    explanation:claimed?tr('Already claimed. This milestone reward is earned once.','استلمتها من قبل. مكافأة هذا المَعلَم تُنال مرّة واحدة.'):ready?tr('Milestone complete. Your reward is ready.','اكتمل المَعلَم. مكافأتك جاهزة.'):tr(`${q.stat==='kills'?'Defeat':q.stat==='wins'?'Win':'Deploy'} ${activity} to claim this reward.`,`${arabic} لتستلم هذه المكافأة.`)};})
 ];
 return validDay?records:records.map(record=>({...record,ready:false,blocked:true,status:'Date unavailable',explanation:tr('The device date is unavailable. Check its date before claiming.','تاريخ الجهاز غير متاح. تحقّق منه قبل الاستلام.')}));
}
export function selectedQuestRecord(records:QuestRecord[],selected?:string|null):QuestRecord{
 return records.find(r=>r.key===selected)??records.find(r=>r.ready)??records.filter(r=>!r.claimed&&!r.blocked).sort((a,b)=>b.progress/b.target-a.progress/a.target)[0]??records[0];
}
export function questRecordAction(record:QuestRecord,day:number):Action|null{
 if(!record.ready||record.claimed)return null;
 if(record.kind==='daily')return Number.isInteger(day)&&record.day===day?{type:'daily',day}:null;
 if(record.kind==='weekly'){
  const week=weekId(record.day);
  return Number.isInteger(week)&&week>=0&&week===weekId(day)?{type:'weekly',week}:null;
 }
 return {type:'claim',id:record.key};
}
export function questRecordLabel(record:QuestRecord):string{
 return `${record.kind==='weekly'?tr('Weekly · ','أسبوعيّ · '):''}${record.title} · ${record.status?statusText(record.status):record.claimed?tr('Claimed','استُلمت'):record.ready?tr('Ready','جاهزة'):`${number(record.progress)}/${number(record.target)}`}`;
}
export function questRecordDetailHtml(record:QuestRecord,version:number):string{
 return `<article class="quest-record" aria-labelledby="quest-record-title">
 <p class="quest-record-kind">${record.kind==='milestone'?tr('Company milestone','مَعلَم السريّة'):record.kind==='weekly'?tr('This week','هذا الأسبوع'):tr('Daily reward','مكافأة اليوم')}</p>
 <h3 id="quest-record-title">${escape(record.title)}</h3>
 <p class="quest-record-count">${tr(number(record.progress),n(number(record.progress)))} <span>/ ${tr(number(record.target),n(number(record.target)))}${record.kind==='daily'?tr(' claimed',' مستلَمة'):record.kind==='weekly'?tr(' seals',' أختام'):''}</span></p>
 <div class="quest-record-meter" role="progressbar" aria-label="${escape(tr(`${record.title} progress`,`تقدّم «${record.title}»`))}" aria-valuemin="0" aria-valuemax="${record.target}" aria-valuenow="${record.progress}"><i style="transform:scaleX(${record.progress/record.target})"></i></div>
 <p id="quest-eligibility">${escape(record.explanation)}</p>
 <p class="quest-record-reward">${tr('Reward','المكافأة')} <strong>${tr(`${number(record.reward)} gems`,`${n(number(record.reward))} جوهرة`)}</strong></p>
 <button class="big-button blue" data-command="quest-claim" data-quest-key="${record.key}" data-quest-day="${record.day}" data-quest-version="${version}" aria-describedby="quest-eligibility" ${record.ready?'':'disabled'}>${tr('Claim','استلم')}</button>
 </article>`;
}
export function questRecordsHtml(records:QuestRecord[],selected:QuestRecord,version:number,notice=''):string{
 return `<div class="quest-records"><span class="eyebrow">${tr('THE COMPANY JOURNAL','دفتر السريّة')}</span><h2 id="dialog-title">${tr('Quests','المهمّات')}</h2>
 <label for="quest-goal">${tr('Goal','الهدف')}</label><select id="quest-goal" data-quest-select data-initial-focus aria-describedby="quest-selector-note">${records.map(r=>`<option value="${r.key}" ${r.key===selected.key?'selected':''}>${escape(questRecordLabel(r))}</option>`).join('')}</select>
 <p id="quest-selector-note" class="quest-record-note">${tr('Daily, weekly and company milestones.','مهمّات اليوم والأسبوع ومعالم السريّة.')}</p>
 <div id="quest-record-detail">${questRecordDetailHtml(selected,version)}</div>
 <p id="quest-save-status" class="quest-record-save" role="status" ${notice?'':'hidden'}>${escape(notice)}</p>
 <button class="big-button secondary" data-command="close">${tr('Back','رجوع')}</button></div>`;
}

export type QuestClaimCheck='ignore'|'refresh'|'claim';
/** Decides whether a rendered Claim press still matches the open dialog: a stale version is ignored, a stale day refreshes. */
export function questClaimCheck(data:{questKey?:string;questVersion?:string;questDay?:string},open:{key:string|null;version:number;day:number}):QuestClaimCheck {
  if(data.questKey!==open.key||Number(data.questVersion)!==open.version)return 'ignore';
  const day=Number(data.questDay);
  return Number.isInteger(day)&&day===open.day?'claim':'refresh';
}
