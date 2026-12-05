import type {Profile} from '../game/types.ts';
import type {AudioMix} from './audio-preferences.ts';
import {lang,n,tr} from './i18n.ts';
import {almoApp} from './app-bridge.ts';
import {moreGamesRowHtml} from './more-games-screen.ts';

declare const __GAME_VERSION__: string | undefined;
/** The release version (package.json, injected by Vite); '0.0.0' in node tests. */
export const GAME_VERSION = typeof __GAME_VERSION__ === 'string' ? __GAME_VERSION__ : '0.0.0';

/** Seven independent preference fields; navigation/destruction are separate actions. */
/** `store.inApp`: the iPhone app sells Full Journey and the Lamplighter; their cards open from here. Off the app nothing is sold. */
/** `shelf`: the quiet More from Tas row, never while a battle is live (the field pause also opens Preferences). */
export function preferencesHtml(p:Profile,atmosphere:boolean,mix:AudioMix,canWrite:boolean,notice:string,store:{inApp:boolean}=almoApp,shelf=false):string {
 const check=(id:string,label:string,checked:boolean,description='')=>`<label class="preference-check" for="preference-${id}"><input id="preference-${id}" data-preference="${id}" type="checkbox" ${checked?'checked':''}${description?` aria-describedby="${id}-description"`:''}><span>${label}</span></label>`;
 const range=(id:string,label:string,value:number)=>`<div class="audio-volume"><div class="audio-volume-label"><label for="${id}-volume">${label}</label><output id="${id}-volume-value" for="${id}-volume">${n(`${value}%`)}</output></div><input id="${id}-volume" type="range" min="0" max="100" step="5" value="${value}" aria-valuetext="${value}%"></div>`;
 return `<h2 id="dialog-title">${tr('Preferences','الإعدادات')}</h2>
 <div class="preferences-fields"><label class="preference-select preference-language" for="preference-language"><span class="preference-language-name"><span lang="en" dir="ltr">Language</span> · <span lang="ar" dir="rtl">اللغة</span></span><select id="preference-language" data-preference="language"><option value="en" lang="en" ${lang()==='en'?'selected':''}>English</option><option value="ar" lang="ar" ${lang()==='ar'?'selected':''}>العربية</option></select></label>
 <div class="preference-pair">${check('sound',tr('Sound','الصوت'),p.sound,'master')}${check('atmosphere',tr('Atmosphere','الأجواء'),atmosphere,'ambient')}</div>
 <p id="sound-description" class="preference-note">${tr('Sound is the master switch.','الصوت هو المفتاح الرئيسي.')}</p><p id="atmosphere-description" class="preference-note">${tr('Atmosphere adds music and environmental sound; it pauses in menus.','الأجواء تضيف الموسيقى وأصوات المكان، وتتوقّف في القوائم.')}</p>
 ${range('effects',tr('Effects volume','مستوى المؤثّرات'),mix.effects)}${range('atmosphere',tr('Atmosphere volume','مستوى الأجواء'),mix.atmosphere)}
 <div class="preference-pair"><label class="preference-select" for="preference-speed">${tr('Battle speed','سرعة المعركة')}<select id="preference-speed" data-preference="speed"><option value="1" ${p.speed===1?'selected':''}>${n('1×')}</option><option value="2" ${p.speed===2?'selected':''}>${n('2×')}</option></select></label>
 <label class="preference-select" for="preference-motion">${tr('Motion','الحركة')}<select id="preference-motion" data-preference="motion"><option value="system" ${p.motion==='system'?'selected':''}>${tr('System','حسب الجهاز')}</option><option value="reduced" ${p.motion==='reduced'?'selected':''}>${tr('Reduced','مخفّفة')}</option></select></label></div>
 ${check('marks',tr('Troop shapes','أشكال الجند'),p.marks===true,'roles')}<p id="marks-description" class="preference-note">${tr('Circle: melee · triangle: ranged · square: heavy.','الدائرة: قتال قريب · المثلث: رماية · المربّع: ثقيل.')}</p></div>
 <p class="preference-note">${tr('Tap a troop on the board to recruit; choose Advance or Hold when momentum is full; tap your camp to gather or release. Select an enemy for tactical powers.','انقر على جنديٍّ في اللوح لتجنّده، واختر تقدّم أو اثبُت حين يكتمل الزخم، وانقر على مخيّمك لتجمع السريّة أو تطلقها. اختر عدوّاً لتستعمل القدرات التكتيكية.')} ${store.inApp?'':tr('<kbd>Tab</kbd> then <kbd>Enter</kbd> selects objects; <kbd>1–3</kbd> recruits; <kbd>Q/W/E</kbd> uses Freeze, Meteor or Food when available. <kbd>Esc</kbd> closes a dialog or clears selection.','<kbd dir="ltr">Tab</kbd> ثم <kbd dir="ltr">Enter</kbd> يختار العناصر، و<kbd dir="ltr">1–3</kbd> للتجنيد، و<kbd dir="ltr">Q/W/E</kbd> للتجميد والنيزك والمؤونة حين تتاح. <kbd dir="ltr">Esc</kbd> يغلق النافذة أو يلغي الاختيار.')}</p>
 <p id="preference-status" class="save-note" role="status">${notice}</p>
 ${store.inApp?`<div class="preferences-store"><button class="big-button secondary" data-command="full-journey">${tr('Chapters 4–6',`الفصول ${n('4–6')}`)}</button><button class="big-button secondary" data-command="lamplighter">${tr('The Lamplighter','مُشعِل القناديل')}</button></div>`:''}
 <div class="preferences-actions"><button class="big-button secondary" data-command="watch-intro">${tr('Watch intro','شاهد المقدّمة')}</button><button class="big-button secondary" data-command="watch-film">${tr('Watch film','شاهد الفيلم')}</button><button class="big-button secondary" data-command="save-recovery">${tr('Save &amp; recovery','الحفظ والاستعادة')}</button><button class="big-button secondary" data-command="reset" ${canWrite?'':'disabled'}>${tr('Start over…','ابدأ من جديد…')}</button><button class="big-button green" data-command="close">${tr('Done','تمّ')}</button></div>
 ${shelf?moreGamesRowHtml():''}
 ${store.inApp?`<div class="preferences-rate"><button class="big-button secondary" data-command="rate-game">${tr('Rate the game','قيّم اللعبة')}</button></div><p class="full-journey-legal"><button class="link-button" data-command="open-support">${tr('Support','الدعم')}</button> · <button class="link-button" data-command="open-privacy">${tr('Privacy','الخصوصية')}</button></p>`:''}
 <p class="preferences-about">${tr('Almo7areboon','المحاربون')} ${n(GAME_VERSION)} · ${tr('A game by Tas Games','لعبة من Tas Games')}</p>`;
}
export function saveRecoveryHtml(canWrite:boolean,notice:string):string {
 return `<h2 id="dialog-title">${tr('Save &amp; recovery','الحفظ والاستعادة')}</h2><p id="recovery-status" class="save-note" role="status">${notice}</p><p>${tr('Game progress stays on this device. Export a copy you control; importing replaces the current progress only after confirmation.','يبقى تقدّمك على هذا الجهاز. صدّر نسخة تحتفظ بها، والاستيراد لا يستبدل تقدّمك الحالي إلا بعد التأكيد.')}</p><div class="recovery-actions"><button class="big-button blue" data-command="export">${tr('Export','تصدير')}</button><button class="big-button secondary" data-command="import" ${canWrite?'':'disabled'}>${tr('Import','استيراد')}</button><button class="big-button secondary" data-command="close">${tr('Back','رجوع')}</button></div><input id="import-save" type="file" accept=".json,application/json" hidden>`;
}
