import type {Game} from '../game/simulation.ts';
import type {Profile,UnitKind} from '../game/types.ts';
import {ERAS,baseUpgradeCost,dailyReward,foodRate,foodUpgradeCost,unlockCost} from '../game/data.ts';
import {CAPTAINS,preparationAvailable,routeDefinition} from '../game/chronicle.ts';
import {legacyEffects} from '../game/prestige.ts';
import {duskAvailable} from '../game/dusk-raid.ts';
import {campGateImage,campLampIllustration,journalIllustration,storehouseIllustration} from '../view/camp-illustrations.ts';
import {litCounsel,nearStep,type CampCounsel} from '../game/counsel.ts';
import {unitPortrait} from '../view/unit-illustrations.ts';
import {chapterLandscape,chapterPresentation,unitPresentationName} from './chapter-presentation.ts';
import {troopSpecialty} from './army-screen.ts';
import {icon} from '../view/icons.ts';
import {n,tr} from './i18n.ts';
import type {CampFocus,CampStation} from './camp-owner.ts';
import {nextGoalLabel} from './next-goal.ts';
import {campSmithyHtml} from './smithy-screen.ts';
import {FREE_AGES,evolutionNeedsFullJourney} from './app-bridge.ts';
const number=(n:number)=>Math.floor(n).toLocaleString('en-US');
const escape=(text:string)=>text.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
const heading=(title:string,notice:string)=>`<h2 id="dialog-title">${title}</h2><p id="camp-focus-save-status" class="camp-saving-note" role="status" aria-live="polite" ${notice?'':'hidden'}>${escape(notice)}</p>`;
const back=()=>`<button class="big-button secondary" data-command="camp-back">${tr('Back','رجوع')}</button>`;
const wallet=(p:Readonly<Profile>)=>`<p class="camp-wallet">${tr('Your coins','نقودك')}: <strong dir="ltr">${number(p.coins)}</strong></p>`;
const coins=(value:number)=>tr(`${number(value)} coins`,`${n(number(value))} من النقود`);
const missing=(cost:number,p:Readonly<Profile>)=>Math.max(0,cost-p.coins);
const shortfall=(cost:number,p:Readonly<Profile>)=>missing(cost,p)>0?`<span class="camp-shortfall">${tr(`Needs ${number(missing(cost,p))} more ${missing(cost,p)===1?'coin':'coins'}.`,`ينقصك ${n(number(missing(cost,p)))} من النقود.`)}</span>`:'';
/**
 * The company as a line of troops standing in the camp (the company is the menu): each troop is a native button with its own
 * contact shadow, feet on one ground line. A troop not yet owned stands back in shade. `forward` is the troop whose sign is open.
 */
export function troopLineHtml(p:Readonly<Profile>,forward?:UnitKind):string {
 return `<div class="camp-line" role="group" aria-label="${tr('Your company','سريّتك')}">${([0,1,2] as UnitKind[]).map(kind=>{
  const joined=p.unlocked[kind],name=unitPresentationName(p.age,kind);
  return `<button class="camp-troop camp-troop-${kind}${joined?'':' visiting'}${forward===kind?' camp-troop-forward':''}" data-camp-recruit="${kind}" aria-label="${tr(`Inspect ${name}, ${joined?'in your company':'waiting to join'}`,`تفقّد ${name}، ${joined?'من سريّتك':'ينتظر الانضمام'}`)}"><img src="${unitPortrait(p.age,kind)}" alt=""/><i class="camp-troop-shadow" aria-hidden="true"></i></button>`;
 }).join('')}</div>`;
}
/** The company's place in the camp: the troop line, and the ledger (the old company page: skills, The Road, Storybook) on the post. */
function companyCell(p:Readonly<Profile>,lit:CampStation|null):string {
 const ledger=`<button class="camp-ledger" data-camp-station="company" aria-label="${tr('Company ledger. Skills, The Road and Storybook decisions.','سجلّ السريّة. المهارات، والطريق، وقرارات كتاب الحكايات.')}"><img src="/art/storybook/camp/journal.webp" alt="" width="512" height="468"/></button>`;
 return `<div class="camp-place camp-place-company${lit==='company'?' camp-place-counsel':''}">${lit==='company'?campLampIllustration():''}<span class="camp-place-art">${troopLineHtml(p)}</span><span class="camp-place-name">${tr('Your company','سريّتك')}</span>${ledger}</div>`;
}
/** Pure reading only. No transient Camp presentation is part of a saved profile. */
/** Moving camp is the goal: after a win, the next chapter free, the camp not ahead of the enemy. */
export function campMoveLive(p:Readonly<Profile>):boolean {
 return p.furthestBattle>=1&&p.age<ERAS.length-1&&p.age<=p.enemyAge&&!p.chronicle?.expedition&&!evolutionNeedsFullJourney(p.age);
}
/** The Company's road button carries the goal's verb while the move is the goal (tests/company-button-names-the-move-2026-12-09.test.ts). */
export function campRoadLabel(p:Readonly<Profile>):string {
 return campMoveLive(p)?tr('Move camp · The Road','انقل المخيّم · الطريق'):tr('The Road','الطريق');
}
/** The next journal goal as read-only heading text: Camp keeps Battle/Home as its only root controls. */
export function campGoalText(p:Readonly<Profile>,day:number):string {
 // The one scarce choice comes first once a battle is won: moving camp, its price and the purse (economy measured
 // 2026-12-09: coins pile up because the move was two taps deep and never named). Never a chapter behind the purchase.
 if(campMoveLive(p)){
  // Before the next battle is within reach the goal is the step that wins it, counted (2026-12-24: "2,500 coins is a wall, not a want"); the move comes after, or when it is in hand.
  const near=nearStep(p);if(near&&p.coins<ERAS[p.age].evolveCost)return near.station==='storehouse'
   ?tr(`Next goal: the storehouse, ${near.now} of ${near.need} improvements`,`الهدف التالي: تحسين المخزن، ${number(near.now)} من ${number(near.need)}`)
   :tr(`Next goal: your gate, ${near.now} of ${near.need} improvements`,`الهدف التالي: تحسين بوّابة الديار، ${number(near.now)} من ${number(near.need)}`);
  const cost=ERAS[p.age].evolveCost,title=chapterPresentation(p.age+1).title,price=number(cost),purse=number(p.coins);
  return p.coins>=cost
   ?tr(`Next goal: move camp to ${title} for ${price} coins, in hand · see your Company`,`الهدف التالي: انقل المخيّم إلى «${title}» بـ${price} من النقود، وهي معك · انظر سريّتك`)
   :tr(`Next goal: move camp to ${title} for ${price} coins, you have ${purse} · see your Company`,`الهدف التالي: انقل المخيّم إلى «${title}» بـ${price} من النقود، ومعك ${purse} · انظر سريّتك`);
 }
 const goal=nextGoalLabel(p,day);
 // The fallback goal has the same text and label (both «Your journey»), in either language.
 return goal.text===goal.label?'':tr(`Next goal: ${goal.text} · see the Journal`,`الهدف التالي: ${goal.text} · انظر الدفتر`);
}
/**
 * The lit place's own act, hung on the place in the world (2026-11-14 audit: a new player lost chapter 2 thirteen times
 * without finding Camp's dialogs). One tap spends exactly as the place's dialog would, through Game.dispatch; the lamp
 * then moves on or goes out. It is the scene's one primary action while it is lit, and Battle is when nothing is.
 */
export function counselActLabel(p:Readonly<Profile>,counsel:CampCounsel):string {
 if(counsel.station==='storehouse')return `${tr('Improve food','حسّن المؤونة')} · ${coins(foodUpgradeCost(p as Profile))}`;
 if(counsel.station==='gate')return `${tr('Strengthen gate','قوِّ البوّابة')} · ${coins(baseUpgradeCost(p as Profile))}`;
 const name=unitPresentationName(p.age,counsel.kind);
 return `${tr(`Invite the ${name}`,`ادعُ ${name}`)} · ${coins(unlockCost(counsel.kind,p))}`;
}
/**
 * The wall lamps (DESIGN.md #51, game/dusk-raid.ts): after the first victory three lanterns hang on the village wall. Lit,
 * they open today's dusk raid; unlit in the app, they open the Lamplighter's card. A world object, never the primary.
 */
export function campDuskHtml(p:Readonly<Profile>,day:number|undefined,store:{lit:boolean;inApp:boolean}):string {
 if(day===undefined||p.wins<1)return '';
 const kept=p.dusk?.kept??0;
 // The keepsake: a dusk banner on the wall for the raids turned back, a knot on its staff for each up to five.
 const banner=kept?`<span class="camp-dusk-banner" data-kept="${Math.min(5,kept)}" aria-hidden="true"><img src="/art/storybook/interface/standard.webp" alt="" width="259" height="258"/>${'<b></b>'.repeat(Math.min(5,kept))}</span>`:'';
 const keptLabel=kept?tr(` The dusk banner: ${kept} ${kept===1?'raid':'raids'} turned back.`,` راية الغسق: الغارات المردودة ${kept}.`).replace(/"/g,'&quot;'):'';
 const lamps=(lit:boolean)=>`<span class="camp-dusk-lamps" aria-hidden="true">${banner}${[0,1,2].map(()=>`<i class="camp-dusk-lamp${lit?' lit':''}">${campLampIllustration()}</i>`).join('')}</span>`;
 if(duskAvailable(p,day,store.lit))return `<button class="camp-dusk camp-dusk-lit" data-command="camp-dusk" aria-label="${tr('Dusk raid. Hang three lamps on the field; raiders show only in their light. It earns nothing; it is a different fight.','غارة الغسق. علّق ثلاثة قناديل في الساحة، فلا يظهر المغيرون إلا في نورها. لا تكسب منها شيئاً، إنّما هي قتالٌ آخر.')}${keptLabel}">${lamps(true)}<span class="camp-dusk-name">${tr('Dusk raid','غارة الغسق')}</span></button>`;
 if(store.inApp&&!store.lit)return `<button class="camp-dusk" data-command="lamplighter" aria-label="${tr('The wall lamps. The Lamplighter lights them each dusk.','قناديل السور. يُشعلها مُشعِل القناديل كلّ غروب.')}${keptLabel}">${lamps(false)}<span class="camp-dusk-name">${tr('The wall lamps','قناديل السور')}</span></button>`;
 // Lamps unlit and nothing to open: the keepsake still hangs on the wall.
 return kept?`<span class="camp-dusk" role="img" aria-label="${keptLabel.trim()}">${lamps(false)}<span class="camp-dusk-name">${tr('The wall lamps','قناديل السور')}</span></span>`:'';
}
/** What Camp knows of the store: the Lamplighter's lamps, whether this is the app, and whether Full Journey is owned. */
export type CampStore={lit:boolean;inApp:boolean;journey?:boolean};
/**
 * The road ahead, said calmly before the free road ends (1.3): in the app without Full Journey, once the company has
 * reached the last free chapter, Camp's one footer line names what Full Journey opens, so the first lock a player meets
 * (the Road's Move camp, the chapter after it) is never a surprise. Text in the scene, not a dialog; nothing to tap.
 */
export function campRoadNote(p:Readonly<Pick<Profile,'timeline'|'age'|'enemyAge'|'furthestBattle'>>,store:CampStore):string {
 if(!store.inApp||store.journey!==false||Math.max(p.age,p.enemyAge,p.furthestBattle)<FREE_AGES-1)return '';
 // A held save whose own army or timeline is paid has no free chapter to replay; its Full Journey card already speaks.
 if(p.timeline>1||p.age>=FREE_AGES)return '';
 const last=chapterPresentation(FREE_AGES-1).title,first=chapterPresentation(FREE_AGES).title;
 return p.furthestBattle<FREE_AGES
  ?tr(`${last} is the last free chapter. The Chapters 4 to 6 purchase opens the three after it, and the harder timeline.`,`${last} آخر الفصول المجّانية. وشراء «الفصول من الرابع إلى السادس» يفتح الفصول الثلاثة التي بعدها، والخطّ الزمني الأصعب.`)
  :tr(`The free chapters stay yours to replay. The Chapters 4 to 6 purchase opens ${first} and the two chapters after it.`,`الفصول المجّانية باقية لك تعيدها متى شئت. وشراء «الفصول من الرابع إلى السادس» يفتح ${first} والفصلين اللذين يليانه.`);
}
export function campRootHtml(p:Readonly<Profile>,day?:number,store:CampStore={lit:false,inApp:false}):string {
 const chapter=chapterPresentation(p.age),destination=chapterPresentation(p.enemyAge),route=p.chronicle?.enabled?routeDefinition(p.chronicle.route).name:'';
 // One obvious next action: while a place is worth a visit, a village lamp hangs over it, the others step back and the
 // journal's goal line waits (progressive reveal; see DESIGN.md "Counsel").
 // Scoped to the free chapters (furthestBattle < 2): later, coins pile up and a lantern that never goes out is noise.
 // A ready daily reward is never hidden: for a free player it is the day 3 and day 7 beat.
 const counsel=litCounsel(p),lit=counsel?.station??null,road=campRoadNote(p,store);
 const goal=day===undefined||(lit&&!dailyReward(p,day).available)?'':campGoalText(p,day);
 const place=(id:CampStation,name:string,art:string,detail:string)=>`<button class="camp-place camp-place-${id}${id===lit?' camp-place-counsel':''}" data-camp-station="${id}" aria-label="${name}. ${id===lit?`${tr('Lit for you now','أُضيء لك الآن')}. `:''}${detail}">${id===lit?campLampIllustration():''}<span class="camp-place-art" aria-hidden="true">${art}</span><span class="camp-place-name">${name}</span></button>`;
 return `<div class="camp-scene"><div class="camp-ground"><img class="camp-landscape" src="${chapterLandscape(p.age)}" alt=""/>${campDuskHtml(p,day,store)}${campSmithyHtml(p)}<header class="camp-heading"><p class="eyebrow">${tr('THE COMPANY AT REST','السريّة في استراحة')}</p><h1>${chapter.title}</h1><p>${tr('Destination','الوجهة')}: ${destination.title}${route?` · ${route}`:''}</p>${goal?`<button class="camp-goal" data-camp-station="${campMoveLive(p)?'company':'journal'}">${escape(goal)}</button>`:''}</header><div class="camp-places"${lit?` data-counsel="${lit}"`:''} aria-label="${tr('Places in Camp','أماكن المخيّم')}">${place('storehouse',tr('Storehouse','المخزن'),storehouseIllustration(p.foodLevel),tr('Improve food or pack bread','حسّن المؤونة أو احزم الخبز'))}${place('gate',tr('Home gate','بوّابة الديار'),`<img src="${campGateImage(p.age)}" alt=""/>`,tr('Strengthen the gate or prepare repairs','قوِّ البوّابة أو جهّز الترميم'))}${companyCell(p,lit)}${place('journal',tr('The road','الطريق'),'<img src="/art/storybook/props/lantern.webp" alt=""/>',tr('Choose the next battle','اختر المعركة التالية'))}${counsel?`<button class="camp-counsel-act camp-counsel-act-${counsel.station}" data-command="camp-counsel-act" data-primary="true">${counselActLabel(p,counsel)}</button>`:''}</div></div></div><footer class="camp-footer">${road?`<p class="camp-road-note">${road}</p>`:`<p>${tr('Battle starts when you choose Battle.','لا تبدأ المعركة إلا حين تختار «المعركة».')}</p>`}<div><button class="big-button green" data-command="camp-battle"${counsel?'':' data-primary="true"'}>${tr('Battle','المعركة')}</button><button class="big-button secondary" data-command="camp-home">${tr('Home','الرئيسية')}</button></div></footer>`;
}
function preparationHtml(p:Readonly<Profile>,focus:'storehouse'|'gate'):string {
 const c=p.chronicle,preparation=focus==='storehouse'?'bread':'repair';
 if(!c||!preparationAvailable(c,preparation))return '';
 const selected=c.preparation===preparation,other=c.preparation!=='none'&&!selected;
 const bread=focus==='storehouse',verb=selected?(bread?tr('Remove bread','أخرِج الخبز'):tr('Remove repairs','ألغِ الترميم')):bread?tr('Pack bread','احزم الخبز'):tr('Prepare repairs','جهّز الترميم');
 const replaces=c.preparation==='bread'?tr('This replaces your bread.','وهذا يحلّ محلّ خبزك.'):tr('This replaces your repairs.','وهذا يحلّ محلّ ترميمك.');
 return `<p class="camp-preparation">${bread?tr('Bread adds 3 starting food.',`الخبز يزيد مؤونة البداية ${n(3)}.`):tr('Repairs add 15% starting gate health.',`الترميم يزيد صمود البوّابة في البداية ${n('15%')}.`)} ${other?replaces:tr('One preparation travels with the company.','تحمل السريّة معها استعداداً واحداً.')} ${tr('No coin cost.','بلا نقود.')}</p><button class="big-button blue" data-command="camp-local-preparation" data-camp-preparation="${selected?'none':preparation}">${verb}</button>`;
}
function upgradeHtml(game:Game,focus:'storehouse'|'gate',notice:string):string {
 const p=game.profile,s=game.state,food=focus==='storehouse',stat=food?'food':'base',status=game.upgradeStatus(stat),title=food?tr('Storehouse','المخزن'):tr('Home gate','بوّابة الديار');
 const current=food?foodRate(p).toFixed(2):number(s.playerMaxHp),next=status.nextValue===null?null:food?status.nextValue.toFixed(2):number(status.nextValue),level=food?p.foodLevel:p.baseLevel;
 const art=food?storehouseIllustration(level):`<img src="${campGateImage(p.age)}" alt=""/>`;
 return `<div class="camp-focus">${heading(title,notice)}<div class="camp-focus-art" data-work-level="${level}" aria-hidden="true">${art}</div><p class="camp-values">${food?tr('Food rate','معدّل المؤونة'):tr('Gate maximum','أقصى صمود البوّابة')}: <strong><bdi dir="ltr">${current}</bdi></strong> ${food?tr('food/sec','مؤونة/ث'):tr('health','صمود')}${next===null?'':`${tr(', after the upgrade\u00a0','، وبعد التحسين\u00a0')}<strong><bdi dir="ltr">${next}</bdi></strong>`}</p>${food||s.playerHp>=s.playerMaxHp?'':`<p>${tr('Strengthening does not mend what the gate has lost.','التقوية لا تُرمّم ما خسرته البوّابة.')}</p>`}${wallet(p)}<p class="camp-status">${(status.cost===null?'':shortfall(status.cost,p))||(litCounsel(p)?.station===focus?`<span class="camp-counsel-note">${tr('Another level here is still worth it.','ما زال تحسين آخر هنا مفيداً.')}</span>`:'')}</p><div class="camp-focus-actions"><button class="big-button green" data-command="camp-local-${stat}" data-camp-action="${stat}" ${status.allowed?'':'disabled'}>${status.cost===null?tr('Fully improved','اكتمل التحسين'):`${food?tr('Improve food','حسّن المؤونة'):tr('Strengthen gate','قوِّ البوّابة')} · ${coins(status.cost)}`}</button>${preparationHtml(p,focus)}${back()}</div></div>`;
}
function skillsHtml(p:Readonly<Profile>):string {
 const captain=p.chronicle?.enabled&&p.chronicle.captain!=='none'?CAPTAINS.find(c=>c.id===p.chronicle!.captain):undefined;
 const freeze=legacyEffects(p.legacy).freezeSeconds,third={skill:captain?.skill??tr('Food Drop','إمداد المؤونة'),description:captain?.description??tr('Gain up to 10 food, limited by 99-food storage.',`اجمع حتى ${n(10)} من المؤونة، ولا يتّسع المخزن لأكثر من ${n(99)}.`)};
 return `<section class="camp-skill-reading" aria-label="${tr('Battle skills','مهارات المعركة')}"><h3>${tr('In battle, tap an enemy','في المعركة، انقر عدوّاً')}</h3><p>${icon('freeze')}<span>${tr(`Freeze holds them ${freeze} seconds.`,`التجميد يوقفهم ${n(freeze)} ثوانٍ.`)}</span></p><p>${icon('meteor')}<span>${tr('Meteor strikes each of them.','النيزك يصيبهم جميعاً.')}</span></p><h3>${tr('And your supplies, once','ومؤنك، مرّةً واحدة')}</h3><p>${icon('food')}<span><strong>${third.skill}:</strong> ${third.description}</span></p></section>`;
}
export function campFocusHtml(game:Game,focus:CampFocus,notice=''):string {
 if(focus==='storehouse'||focus==='gate')return upgradeHtml(game,focus,notice);
 const p=game.profile;
 if(typeof focus==='object'){
  const kind=focus.recruit,name=unitPresentationName(p.age,kind),cost=unlockCost(kind,p),joined=p.unlocked[kind],specialty=troopSpecialty(kind),foodCost=ERAS[p.age].units[kind].cost;
  // The troop's sign: the line stands with this troop forward (its resting place), and one button, the hire, with its price.
  // Battle deployment is not an action here; closing the sign (the close mark) returns to the camp.
  return `<div class="camp-focus camp-focus-troop"><button class="close-button" data-command="camp-back" aria-label="${tr('Close','إغلاق')}">${icon('close')}</button>${heading(name,notice)}${troopLineHtml(p,kind)}<section class="camp-sign"><p><strong>${ERAS[p.age].units[kind].role} · ${specialty.name}</strong>. ${specialty.effect}</p><p>${joined?tr('Part of your company.','من سريّتك.'):tr('A visitor waiting to join your company.','زائر ينتظر أن ينضمّ إلى سريّتك.')} ${tr(`Deployment in battle costs ${foodCost} food.`,`إرساله في المعركة يكلّف ${n(foodCost)} من المؤونة.`)}</p>${joined?'':`${wallet(p)}<p class="camp-status">${shortfall(cost,p)}</p>`}${joined?'':`<button class="big-button green" data-command="camp-local-unlock" data-camp-action="unlock" ${p.coins<cost?'disabled':''}><span>${tr(`Unlock ${name}`,`افتح ${name}`)} · ${coins(cost)}</span></button>`}</section></div>`;
 }
 if(focus==='company')return `<div class="camp-focus">${heading(tr('Your company','سريّتك'),notice)}${troopLineHtml(p)}${skillsHtml(p)}<div class="camp-focus-actions"><button class="big-button green" data-command="camp-evolution">${campRoadLabel(p)}</button><button class="big-button secondary" data-command="camp-storybook">${tr('Storybook decisions','قرارات كتاب الحكايات')}</button>${back()}</div></div>`;
 return `<div class="camp-focus">${heading(tr('Company journal','دفتر السريّة'),notice)}<div class="camp-focus-art" aria-hidden="true">${journalIllustration()}</div><div class="camp-focus-actions"><button class="big-button green" data-command="camp-chapters">${tr('Choose battle','اختر معركة')}</button><button class="big-button secondary" data-command="camp-journal">${tr('Company journal','دفتر السريّة')}</button>${back()}</div></div>`;
}
