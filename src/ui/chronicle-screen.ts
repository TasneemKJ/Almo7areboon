import { ROUTES, CAPTAINS, TALES, DISCOVERIES, createChronicle, routeAvailable, routeBit, routeDefinition, captainAvailable, taleAvailable, timelineVariant, commanderFor, veteranName, type ChronicleAction, type RouteId, type CaptainId, type TaleId, type Preparation, type DiscoveryId, type MissionObjective, type ChronicleProgress } from '../game/chronicle.ts';
import type {Profile,BattleState} from '../game/types.ts';
import { isArabic, n, plural, tr } from './i18n.ts';
/** Storybook page names (not the chapter titles), picked in the current language when shown. */
const chapterPages=[{en:'The first hearth',ar:'الموقد الأول'},{en:'Olive terraces',ar:'مدرّجات الزيتون'},{en:'The harbour',ar:'الميناء'},{en:'Lantern street',ar:'شارع الفوانيس'},{en:'The hillside',ar:'سفح التلّة'},{en:'Quiet courtyards',ar:'الساحات الهادئة'}];
const pageName=(index:number)=>{const page=chapterPages[index]!;return tr(page.en,page.ar);};
const objectiveLabel:Record<MissionObjective,{en:string;ar:string}>={siege:{en:'SIEGE',ar:'حصار'},escort:{en:'ESCORT',ar:'مرافقة'},hold:{en:'HOLD',ar:'صمود'},rescue:{en:'RESCUE',ar:'إنقاذ'},light:{en:'LIGHT',ar:'نور'},boss:{en:'BOSS',ar:'المواجهة الكبرى'}};
/** A number in shown text: isolated for Arabic, unchanged in English. */
const num=(value:string|number)=>isArabic()?n(value):String(value);
const landscapes=['/art/storybook/village.webp',...['olive','harbor','lantern','hillside','courtyards'].map(folder=>`/art/storybook/${folder}/village.webp`)];
const escape=(text:string)=>text.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
const checked=(selected:boolean)=>`aria-pressed="${selected}"${selected?' class="chosen"':''}`;
const number=(value:string|undefined)=>value!==undefined&&/^[0-5]$/.test(value)?Number(value):null;
/** DOM input is untrusted even though these controls are authored by us. */
export function chronicleActionFromData(data:Record<string,string|undefined>):ChronicleAction|null {
  if(data.storyRoute&&ROUTES.some(r=>r.id===data.storyRoute)){const battle=number(data.storyBattle);return battle===null?null:{type:'chronicle-route',route:data.storyRoute as RouteId,battle};}
  if(data.storyCaptain&&CAPTAINS.some(c=>c.id===data.storyCaptain))return {type:'chronicle-captain',captain:data.storyCaptain as CaptainId};
  if(data.storyTale&&TALES.some(t=>t.id===data.storyTale))return {type:'chronicle-tale',tale:data.storyTale as TaleId};
  if(data.storyPreparation&&['none','bread','repair'].includes(data.storyPreparation))return {type:'chronicle-preparation',preparation:data.storyPreparation as Preparation};
  if(data.storyDiscovery&&DISCOVERIES.some(d=>d.id===data.storyDiscovery))return {type:'chronicle-discover',discovery:data.storyDiscovery as DiscoveryId};
  if(data.storyProvision==='supplies'||data.storyProvision==='shelter')return {type:'chronicle-provision',provision:data.storyProvision};
  if(data.command==='story-expedition'){const battle=number(data.storyBattle);return battle===null?null:{type:'chronicle-expedition',battle};}
  if(data.command==='story-continue')return {type:'chronicle-continue'};
  if(data.command==='story-abandon')return {type:'chronicle-abandon'};
  if(data.command==='story-rally')return {type:'rally'};
  return null;
}
function routeMapHtml(p:Profile,c:ChronicleProgress,chapter:number,busy:boolean):string {
  return ROUTES.map((route,index)=>{
    const available=!busy&&routeAvailable(c,route.id,chapter,p.furthestBattle)&&!c.expedition,done=(c.clears[chapter]&routeBit(route.id))!==0;
    const label=`${route.name}. ${route.rule}${done?tr(' Already completed.',' أنجزته من قبل.'):''}${available?'':tr(' Finish another route to reveal this path.',' أنهِ درباً آخر ليظهر هذا الدرب.')}`;
    const tag=done?tr('A TOLD TALE','حكاية رُويت'):tr(objectiveLabel[route.objective].en,objectiveLabel[route.objective].ar);
    return `<button class="story-route route-${index}${c.chapter===chapter&&c.route===route.id?' selected':''}" data-story-route="${route.id}" data-story-battle="${chapter}" ${available?'':'disabled'} aria-label="${escape(label)}"><small>${tag}</small><strong>${escape(route.name)}</strong><span>${escape(route.rule)}</span></button>`;
  }).join('');
}
function settlementHtml(c:ChronicleProgress,busy:boolean):string {
  const houses=[
    {bit:1,name:tr('The oven','الفرن'),copy:tr('Bread adds three starting food.','الخبز يزيدك ثلاثاً من المؤونة في البداية.'),locked:tr('Tell one new tale.','ارْوِ حكاية جديدة واحدة.'),preparation:'bread'},
    {bit:2,name:tr('The courtyard','الساحة'),copy:tr('Neighbours return; Younes joins the company.','يعود الجيران، وينضمّ يونس إلى السريّة.'),locked:tr('Tell three different tales.','ارْوِ ثلاث حكايات مختلفة.'),preparation:''},
    {bit:4,name:tr('The workshop','الورشة'),copy:tr('Repairs add 15% starting gate health.',`الترميم يزيد صمود البوّابة في البداية ${n('15%')}.`),locked:tr('Tell six different tales.','ارْوِ ستّ حكايات مختلفة.'),preparation:'repair'},
  ];
  return houses.map(h=>`<div class="story-house ${(c.restoration&h.bit)?'restored':'sleeping'}"><span class="house-roof" aria-hidden="true"></span><span class="house-window" aria-hidden="true"></span><strong>${h.name}</strong><small>${(c.restoration&h.bit)?h.copy:h.locked}</small>${h.preparation&&(c.restoration&h.bit)?`<button data-story-preparation="${h.preparation}" ${checked(c.preparation===h.preparation)} ${busy?'disabled':''}>${c.preparation===h.preparation?tr('Prepared','جاهز'):tr('Prepare','جهّز')}</button>`:''}</div>`).join('');
}
function companyHtml(c:ChronicleProgress,busy:boolean):string {
  const taleLock=(id:TaleId)=>id==='olive-thread'?tr('Find all three hidden folktale fragments.','اعثر على قطع الحكاية الثلاث المخبّأة.'):id==='borrowed-bell'?tr('Tell three different tales.','ارْوِ ثلاث حكايات مختلفة.'):tr('Restore the oven with your first victory.','أعِد الدفء إلى الفرن بأوّل نصر.');
  // Role 0 is Rima, role 1 Nabil: Arabic verbs follow each veteran.
  const survived=(wins:number,she:boolean)=>{const lived=she?'نجت':'نجا';return tr(`${wins} survived ${wins===1?'victory':'victories'}`,wins===0?(she?'لم تشهد نصراً بعد':'لم يشهد نصراً بعد'):plural(wins,['',''],[`${lived} من نصرٍ واحد`,`${lived} من نصرين`,`${lived} من ${n(wins)} انتصارات`,`${lived} من ${n(wins)} نصراً`]));};
  const veteran=(wins:number,role:number)=>`<p><strong>${escape(veteranName(role,wins))}</strong><span>${survived(wins,role===0)} · ${wins>=3?tr('a patched company insignia','شارة سريّة مرقّعة'):tr('still finding their courage',role===0?'ما زالت تبحث عن شجاعتها':'ما زال يبحث عن شجاعته')}</span></p>`;
  const captains=CAPTAINS.map(captain=>`<button data-story-captain="${captain.id}" ${checked(c.captain===captain.id)} ${busy||!captainAvailable(c,captain.id)?'disabled':''}><strong>${escape(captain.name)}</strong><span>${escape(captain.description)}</span>${captainAvailable(c,captain.id)?'':`<small>${tr('Rescue a scout or restore the courtyard.','أنقذ كشّافاً أو أعِد الحياة إلى الساحة.')}</small>`}</button>`).join('');
  const tales=TALES.map(tale=>`<button data-story-tale="${tale.id}" ${checked(c.tale===tale.id)} ${busy||!taleAvailable(c,tale.id)?'disabled':''}><strong>${escape(tale.name)}</strong><span>${escape(tale.description)}</span>${taleAvailable(c,tale.id)?'':`<small>${taleLock(tale.id)}</small>`}</button>`).join('');
  return `<details class="story-company"><summary>${tr('Your company · one captain, one featured tale','سريّتك · قائدٌ واحد وحكايةٌ مختارة واحدة')}</summary><h3>${tr('Who keeps watch?','من يتولّى الحراسة؟')}</h3><div class="story-choices">${captains}</div><h3>${tr('A tale to carry','حكايةٌ تحملها معك')}</h3><p>${tr('Collected cards keep all their bonuses. Only one featured tale changes your tactics.','البطاقات في المجموعة تحتفظ بكلّ مزاياها. حكايةٌ مختارة واحدة فقط تغيّر خطّتك.')}</p><div class="story-choices">${tales}</div><div class="story-veterans">${c.veterans.map((wins,role)=>veteran(wins,role)).join('')}</div></details>`;
}
function expeditionHtml(c:ChronicleProgress,chapter:number,busy:boolean):string {
  const run=c.expedition;
  const status=run?`<p>${tr(`Encounter ${run.stage+1}/3 · ${run.reserve} food in reserve.`,`المواجهة ${n(`${run.stage+1}/3`)} · المؤونة المدّخرة: ${n(run.reserve)}.`)}</p><button data-command="story-abandon" ${busy?'disabled':''}>${tr('Leave this expedition · keep permanent progress','اترك هذا المسير · يبقى تقدّمك الدائم')}</button>`
    :`<button data-command="story-expedition" data-story-battle="${chapter}" ${busy||!c.restoration?'disabled':''}>${c.restoration?tr('Take the long way home','خُذ الطريق الطويل إلى البيت'):tr('First, tell one tale','ارْوِ حكايةً أولاً')}</button>`;
  return `<details class="story-expedition"><summary>${tr('The long way home · three encounters','الطريق الطويل إلى البيت · ثلاث مواجهات')}</summary><p>${tr('Escort the cart, hold the courtyard, then face the Bell Keeper. Up to twelve leftover food carries between encounters. Progress is saved between battles; an unfinished battle restarts without removing earned coins.','رافِق العربة، واثبُت في الساحة، ثم واجه حارس الجرس. ما يبقى من المؤونة، حتى اثنتي عشرة، تحمله معك بين المواجهات. يُحفظ تقدّمك بين المعارك، والمعركة التي لم تكتمل تبدأ من جديد ولا تخسر النقود التي كسبتها.')}</p>${status}</details>`;
}
export function chronicleScreenHtml(p:Profile,s:BattleState,page=p.enemyAge):string {
  const c=p.chronicle??createChronicle(p.timeline,p.enemyAge),chapter=Number.isInteger(page)&&page>=0&&page<=p.furthestBattle?page:p.enemyAge,variant=timelineVariant(p.timeline),persona=commanderFor(c,chapter),busy=s.phase==='running';
  const consequence=c.choices[chapter]==='cart'?tr('The rescued cart leaves two extra provisions at the start of this chapter’s battles.','العربة التي أنقذتها تترك لك مؤونتين إضافيتين في بداية معارك هذا الفصل.')
    :c.choices[chapter]==='scout'?tr('The rescued scout gives one extra second of warning before the Bell Keeper rings.','الكشّاف الذي أنقذته يُنذرك بثانيةٍ إضافية قبل أن يرنّ حارس الجرس.')
    :tr('Your first cart or scout rescue changes the help you receive in this chapter.','أوّل عربة أو كشّاف تنقذه يغيّر العون الذي تلقاه في هذا الفصل.');
  return `<div class="chronicle-book"><header class="story-heading"><span class="eyebrow">${tr('A COMPANY OF NEIGHBOURS','سريّةٌ من الجيران')}</span><h2 id="dialog-title">${tr('The unwritten road','الدرب الذي لم يُكتب')}</h2><p>${escape(variant.name)} · ${escape(variant.description)}</p></header>
    <div class="story-chapters" aria-label="${tr('Storybook chapters','فصول كتاب الحكايات')}">${chapterPages.map((_,i)=>`<button data-story-page="${i}" aria-label="${escape(pageName(i))}" aria-pressed="${chapter===i}" ${i>p.furthestBattle?'disabled':''}>${num(i+1)}</button>`).join('')}</div>
    <section class="story-map" aria-label="${escape(tr(`Routes through ${pageName(chapter)}`,`دروب ${pageName(chapter)}`))}"><div class="story-illustration" style="--story-landscape:url('${landscapes[chapter]}')"><span class="story-chapter-name">${escape(pageName(chapter))}</span><span class="story-map-lantern" aria-hidden="true"></span></div><div class="story-roads">${routeMapHtml(p,c,chapter,busy)}</div></section>
    <p class="story-opponent"><strong>${escape(persona.name)}</strong> — ${escape(persona.description)}</p>
    <p class="story-consequence">${consequence}</p>
    ${companyHtml(c,busy)}
    <section class="story-home" aria-label="${tr('Your returning neighbours','جيرانك العائدون')}"><h3>${tr('The lights come home','الأنوار تعود إلى البيوت')}</h3><div class="story-houses">${settlementHtml(c,busy)}</div>${c.preparation!=='none'?`<button class="story-link" data-story-preparation="none" ${busy?'disabled':''}>${c.preparation==='bread'?tr('Travel without bread','سافر بلا خبز'):tr('Travel without repairs','سافر بلا ترميم')}</button>`:''}<p>${tr('No timers or upkeep. One preparation applies to each new battle.','لا مؤقّتات ولا صيانة. تحضيرٌ واحد يسري على كلّ معركة جديدة.')}</p></section>
    ${expeditionHtml(c,chapter,busy)}
    ${c.discoveries?`<details class="story-fragments"><summary>${tr('Pages found in the margins','صفحاتٌ وُجدت في الهوامش')}</summary>${DISCOVERIES.filter(d=>(c.discoveries&d.bit)!==0).map(d=>`<h3>${escape(d.name)}</h3><p>${escape(d.text)}</p>`).join('')}</details>`:''}
    <button class="big-button green" data-command="close">${tr('Return to the company','عُد إلى السريّة')}</button></div>`;
}
function runResultHtml(run:NonNullable<ChronicleProgress['expedition']>,won:boolean):string {
  const help=run.stage<2?`<p>${tr('Choose help for the next encounter.','اختر العون للمواجهة القادمة.')}</p><div class="story-provisions"><button data-story-provision="supplies" ${checked(run.provision==='supplies')}>${tr('Two extra food','مؤونتان إضافيتان')}</button><button data-story-provision="shelter" ${checked(run.provision==='shelter')}>${tr('Reinforce the gate','دعّم البوّابة')}</button></div>`:'';
  const onward=won?`${help}<button class="big-button green" data-command="story-continue">${run.stage===2?tr('Bring the company home','أعِد السريّة إلى البيت'):tr('Continue the expedition','تابِع المسير')}</button>`:'';
  return `<div class="story-run-result"><strong>${tr(`Encounter ${run.stage+1} of 3 · ${run.reserve} food carried`,`المواجهة ${n(run.stage+1)} من ${n(3)} · المؤونة المحمولة: ${n(run.reserve)}`)}</strong>${onward}<button class="story-link" data-command="story-abandon">${tr('Leave the expedition · keep earned progress','اترك المسير · يبقى ما كسبته')}</button></div>`;
}
export function chronicleResultHtml(p:Profile,s:BattleState):string {
  const c=p.chronicle;if(!c?.enabled)return '';
  const won=s.phase==='won',name=routeDefinition(c.route).name;
  const discoveries=won&&(c.clears[p.enemyAge]??0)!==0?`<details class="story-discoveries"><summary>${tr('Look around the quiet battlefield','تأمّل الميدان الهادئ')}</summary><p>${tr('Three details wait in the illustration. Nothing essential is hidden here.','ثلاثة تفاصيل تنتظرك في الرسم. لا شيء ضروريّ مخبّأ هنا.')}</p><div class="story-discovery-scene">${DISCOVERIES.map(d=>`<button data-story-discovery="${d.id}" ${(c.discoveries&d.bit)?'disabled':''}>${escape(d.name)}${(c.discoveries&d.bit)?tr(' · found',' · وُجدت'):''}</button>`).join('')}</div>${DISCOVERIES.filter(d=>(c.discoveries&d.bit)!==0).map(d=>`<p><strong>${escape(d.name)}.</strong> ${escape(d.text)}</p>`).join('')}</details>`:'';
  const choice=c.choices[p.enemyAge]==='none'?'':`<p>${c.choices[p.enemyAge]==='cart'?tr('Your rescued cart supplies future encounters in this chapter.','عربتك المُنقَذة تمدّ مواجهاتك القادمة في هذا الفصل.'):tr('Your rescued scout watches the Bell Keeper’s preparations.','كشّافك المُنقَذ يراقب تحضيرات حارس الجرس.')}</p>`;
  return `<section class="story-result"><h3>${escape(name)}</h3><p>${won?tr('Another light returns to the courtyard.','نورٌ آخر يعود إلى الساحة.'):tr('The company will try another road. Your permanent progress stays.','ستجرّب السريّة درباً آخر. تقدّمك الدائم باقٍ.')}</p>${choice}${discoveries}${c.expedition?runResultHtml(c.expedition,won):''}<button class="big-button secondary" data-command="chronicle">${tr('Open the storybook','افتح كتاب الحكايات')}</button></section>`;
}
