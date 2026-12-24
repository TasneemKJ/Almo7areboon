import { companyFilmHtml, mountCompanyFilm } from '../ui/company-film.ts';







import { questRecords } from '../ui/quest-records.ts';
import { litCounsel } from '../game/counsel.ts';
import { storyFollowUp } from '../ui/story-flow.ts';
import { DIRECT_ORDER_MAX_TRAVEL, duskLampX, fieldTapIntent, fieldTapLane, fieldTapOrder } from '../ui/battlefield-orders.ts';
import { canIssueOrder } from '../game/battle-orders.ts';
import { DUSK_LAMPS } from '../game/dusk-raid.ts';
import { bannerDragIntent, bannerDragOffset, bannerOrderFromDrag } from '../ui/banner-gesture.ts';
import { journeyScreenHtml } from '../ui/journey-screen.ts';
import { chronicleScreenHtml, chronicleActionFromData } from '../ui/chronicle-screen.ts';
import { advanceStatus } from '../game/mastery.ts';
import { isLegacyChoice } from '../game/prestige.ts';
import { localDay } from '../game/data.ts';
import { MAX_SAVE_CHARS, SAVE_KEY, BACKUP_KEY } from '../game/save.ts';
import { startOverProfile } from '../game/reset.ts';
import { importBackup, restoreBackupWithSave } from '../game/backup.ts';
import type { Skill, UnitKind } from '../game/types.ts';
import { chapterPresentation } from '../ui/chapter-presentation.ts';
import { unlockAudio, suspendAudio, updateAudioMix } from '../view/audio.ts';
import { troopShortMessage, troopUnlockMessage, unlockAsks } from '../ui/army-screen.ts';
import { cardPackPreview, summonedCardsHtml, type CardQuantity } from '../ui/cards-screen.ts';
import { expeditionChoiceHtml } from '../ui/results-screen.ts';
import { claimableWeek, syncWeekly, weekId } from '../game/weekly.ts';
import { earlierChapter } from '../ui/regroup-learning.ts';
import { waveInspectionHtml } from '../ui/wave-inspection.ts';
import { battleSelectionHtml, evolutionDialogHtml } from '../ui/progression-screen.ts';
import { battleRoadHtml } from '../ui/road-screen.ts';
import { modalFocusables, nextFocusIndex, isEditingTarget } from '../ui/accessibility.ts';
import { saveAtmosphere, normalizeAudioMix, saveAudioMix } from '../ui/audio-preferences.ts';
import { n, saveLanguage, tr } from '../ui/i18n.ts';
import { textIfChanged } from '../ui/dom-state.ts';
import { STORE_COMMANDS } from './store-flow.ts';
import { journeyHeld } from '../ui/app-bridge.ts';
import { pressFeedback } from '../ui/press-feedback.ts';
import { openMoreGame } from '../ui/more-games-screen.ts';
import type { Runtime } from './runtime.ts';
import type { ShellApi } from './shell.ts';

/** State owned by the listeners module. Siblings see only the slice it exposes through its ports. */
export interface InputState {
  battlefieldPointer: {id:number;x:number;y:number}|null;
  importRequest: number;
  modalPointerSequence: boolean;
}

/** What the listeners module needs: its slice of state, DOM handles and sibling operations. */
export interface ListenersDeps {
  dom: Pick<Runtime, '$' | 'blockModalTap' | 'clearTimer' | 'fieldControls' | 'lifetime' | 'money' | 'motionQuery' | 'root' | 'activeElement' | 'hidden' | 'now' | 'pageEvents' | 'reload' | 'setTimer' | 'viewEvents'>;
  ports: Pick<ShellApi, 'acquireSession' | 'action' | 'beginBattle' | 'gateBattle' | 'gateEvolution' | 'handleStoreCommand' | 'adoptRestoredGame' | 'claimQuestRecord' | 'clearPrestigeContext' | 'closeModal' | 'continueWithProvision' | 'dismissModal' | 'enterCamp' | 'enterWorld' | 'exportSave' | 'guardAction' | 'handleCampInput' | 'leaveBattle' | 'navState' | 'openPrestige' | 'persist' | 'playable' | 'playIntro' | 'watchIntro' | 'preferenceNotice' | 'questState' | 'rebuildArmy' | 'refreshPrestige' | 'refreshQuestRecord' | 'renderScreen' | 'returnToCamp' | 'returnToChapters' | 'syncCamp' | 'showCampFocus' | 'sessionState' | 'showFieldPause' | 'showHome' | 'showLeaveBattle' | 'showModal' | 'showQuests' | 'showResult' | 'showResultDetails' | 'showSaveRecovery' | 'showMoreGames' | 'showSettings' | 'showStoryFollowUp' | 'suspendSession' | 'switchTab' | 'syncMarks' | 'syncMotion' | 'syncPause' | 'syncWeek' | 'toast' | 'update'>;
}

/** After a loss the button says fight again, so it does; after a victory or a dusk raid it goes back to the ready camp. */
function fightAgain(ports:Pick<ShellApi,'action'|'beginBattle'|'closeModal'|'navState'|'playable'|'sessionState'|'switchTab'>):void {
  const again=ports.sessionState.game.state.phase==='lost'&&!ports.sessionState.game.state.dusk;
  if(!ports.action({type:'retry'})||!ports.playable()||ports.navState.modal==='session')return;
  ports.navState.evolutionFromResult=false;ports.closeModal(false);ports.sessionState.manualPaused=false;
  if(again)ports.beginBattle();else ports.switchTab('battle');
}

/** Defeat counsel: back to ready Camp with the lit place already open. It retries like Retry and spends nothing. */
function openCounsel(ports:Pick<ShellApi,'action'|'closeModal'|'navState'|'playable'|'sessionState'|'switchTab'|'syncCamp'|'showCampFocus'>,target:string,root:ParentNode|null):void {
  const recruit=/^company-([12])$/.exec(target);
  if(ports.navState.modal!=='result'||ports.sessionState.game.state.phase!=='lost'||!(recruit||target==='storehouse'||target==='gate'))return;
  if(!ports.action({type:'retry'})||!ports.playable()||(ports.navState.modal as string|null)==='session')return;
  ports.navState.evolutionFromResult=false;ports.closeModal(false);ports.sessionState.manualPaused=false;ports.switchTab('battle');ports.syncCamp();
  // The free chapters light the place in the camp scene itself, with its act hung on it (camp-screen.ts counselActLabel).
  if(litCounsel(ports.sessionState.game.profile)){root?.querySelector<HTMLElement>('#camp-view [data-primary="true"]')?.focus({preventScroll:true});return;}
  ports.showCampFocus(recruit?{recruit:Number(recruit[1]) as UnitKind}:target as 'storehouse'|'gate');
}

/**
 * A field tap's order: the banner is carried to that side when the simulation admits it. When momentum is short the
 * banner leans that way and its plate names what is missing (the same plate a drag shows), then settles: an answer, not
 * an order.
 */
function fieldBanner({dom:{$,lifetime,setTimer,clearTimer},ports}:Pick<ListenersDeps,'dom'|'ports'>):(order:'advance'|'hold')=>void {
  const banner=$('field-banner');let timer=0;
  lifetime.add(()=>clearTimer(timer));
  return order=>{
    // A tap never issues an order (2026-11-15 device pass: with food out and momentum full, field taps fired an
    // Advance nobody dragged). The banner leans toward the tap and its plate says what the drag would do.
    unlockAudio(ports.sessionState.game.profile.sound);
    if(banner.classList.contains('dragging'))return;
    const ready=canIssueOrder(ports.sessionState.game.state,order);
    clearTimer(timer);banner.classList.remove('wanting');void banner.offsetWidth;
    banner.dataset.intent=order;banner.dataset.wait=ready?'false':'true';banner.classList.add('wanting');
    timer=setTimer(()=>{banner.classList.remove('wanting');if(!banner.classList.contains('dragging')){banner.dataset.intent='none';banner.dataset.wait='false';}},1400);
  };
}

/** The company banner: drag forward to Advance, back to Hold. The simulation still admits and applies the order. */
function listenBanner({dom:{$,lifetime},ports}:ListenersDeps):void {
  const banner=$('field-banner'),carry=banner.querySelector<HTMLElement>('.banner-carry')!;
  let drag:{id:number;x:number;y:number}|null=null;
  const allowed=()=>ports.navState.entryEntered&&!ports.navState.modal&&ports.navState.activeTab==='battle'&&ports.sessionState.game.state.phase==='running'&&!ports.sessionState.game.state.paused&&ports.playable();
  const settle=()=>{drag=null;banner.classList.remove('dragging');carry.style.removeProperty('--drag');banner.dataset.intent='none';banner.dataset.wait='false';};
  lifetime.listen<PointerEvent>(banner,'pointerdown',e=>{
    banner.classList.remove('hinting');
    if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0)||!allowed())return;
    e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY};banner.classList.add('dragging');
    try{banner.setPointerCapture(e.pointerId);}catch{/* capture is a convenience */}
  });
  lifetime.listen<PointerEvent>(banner,'pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    carry.style.setProperty('--drag',`${bannerDragOffset(dx)}px`);
    const intent=bannerDragIntent(dx,dy,banner.dataset.ready==='true');banner.dataset.wait=String(intent==='wait');banner.dataset.intent=intent==='wait'?bannerOrderFromDrag(dx,dy)!:intent??'none';
  });
  lifetime.listen<PointerEvent>(banner,'pointercancel',settle);
  lifetime.listen<PointerEvent>(banner,'pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;settle();
    const order=bannerOrderFromDrag(dx,dy);
    if(order&&allowed()){
      unlockAudio(ports.sessionState.game.profile.sound);pressFeedback({sound:ports.sessionState.game.profile.sound,kind:'press'});
      if(ports.action({type:'order',order}))return;
    }
    // A tap, a short drag, or a carry without momentum: the banner shows both directions once.
    banner.classList.remove('hinting');void banner.offsetWidth;banner.classList.add('hinting');
  });
  lifetime.listen<AnimationEvent>(banner,'animationend',e=>{if(e.animationName==='banner-hint')banner.classList.remove('hinting');});
  // Reduced motion has no animationend: the hint then stays until the next touch anywhere on the field.
  lifetime.listen<PointerEvent>($('world'),'pointerdown',e=>{if(!(e.target instanceof Node)||!banner.contains(e.target))banner.classList.remove('hinting');});
}

export function installListeners(deps: ListenersDeps): void {
  const { ports, dom } = deps;
  const { $, blockModalTap, fieldControls, lifetime, money, motionQuery, root } = deps.dom;
  const inputState: InputState = {
    battlefieldPointer: null,
    importRequest: 0,
    modalPointerSequence: false,
  };
  const commandHandlers:Record<string,(button:HTMLButtonElement)=>void>={
    'start':()=>{ports.sessionState.manualPaused=false;if(ports.action({type:'start'})){root!.dataset.fieldMode='field';ports.update(true);}},
    'upgrade-food':()=>{ports.action({type:'upgrade',stat:'food'});},
    'upgrade-base':()=>{ports.action({type:'upgrade',stat:'base'});},
    'battles':()=>{ports.showModal('battles',battleSelectionHtml(ports.sessionState.game.profile,ports.sessionState.game.state));},
    'wave-help':()=>{if(ports.sessionState.game.state.phase==='running')ports.showModal('wave-help',waveInspectionHtml(ports.sessionState.game.waveStatus(),ports.sessionState.game.state.chronicle?.enabled?ports.sessionState.game.state.chronicle.objective:undefined));},
    'evolve':()=>{if(ports.gateEvolution())return;const html=evolutionDialogHtml(ports.sessionState.game.profile,ports.sessionState.game.state);if(html){ports.navState.evolutionFromResult=ports.navState.modal==='result'&&(ports.sessionState.game.state.phase==='won'||ports.sessionState.game.state.phase==='lost');ports.showModal('evolve',html);};},
    'confirm-evolve':()=>{
      if(ports.gateEvolution())return;
      const returnToResult=ports.navState.evolutionFromResult,ok=ports.action({type:'evolve'});
      if(!ports.playable()||ports.navState.modal==='session')return;
      if(ok){
        ports.navState.evolutionFromResult=false;
        {const deck=$('unit-cards');deck.dataset.evolveReveal=deck.dataset.evolveReveal==='a'?'b':'a';}
        if(returnToResult)ports.showResult();else{ports.closeModal(false);ports.switchTab('battle');}
        if(!ports.sessionState.savedWarning)ports.toast(tr(`Entering ${chapterPresentation(ports.sessionState.game.profile.age).title}.`,`إلى ${chapterPresentation(ports.sessionState.game.profile.age).title}.`));
      }else{
        const html=evolutionDialogHtml(ports.sessionState.game.profile,ports.sessionState.game.state);
        if(html)ports.showModal('evolve',html);else ports.dismissModal();
      }
    },
    'return-chapters':()=>{ports.returnToChapters();},
    'regroup-chapters':()=>{
      const suggested=earlierChapter(ports.sessionState.game.profile);
      if(ports.navState.modal!=='result'||ports.sessionState.game.state.phase!=='lost'||suggested===null)return;
      if(!ports.action({type:'retry'})||!ports.playable()||(ports.navState.modal as string|null)==='session')return;
      ports.navState.evolutionFromResult=false;ports.sessionState.manualPaused=false;ports.closeModal(false);ports.switchTab('battle');
      ports.showModal('battles',battleSelectionHtml(ports.sessionState.game.profile,ports.sessionState.game.state,true),`choose-battle-${suggested}`);
    },
    'next':()=>{
      const advancement=advanceStatus(ports.sessionState.game.profile,ports.sessionState.game.state);
      if(advancement.allowed&&advancement.target==='timeline'){ports.openPrestige();return;}
      if(advancement.allowed&&advancement.target==='battle'&&advancement.nextBattle!==null&&ports.gateBattle(advancement.nextBattle))return;
      if(ports.action({type:'next'})&&ports.playable()&&ports.navState.modal!=='session'){ports.navState.evolutionFromResult=false;ports.closeModal(false);ports.sessionState.manualPaused=false;ports.switchTab('battle');}
    },
    'result-counsel':(button)=>{openCounsel(ports,button.dataset.counsel??'',root);},
    // After the last free chapter: back to ready Camp (replay, records, daily). Only from a won result.
    'result-camp':()=>{if(ports.navState.modal==='result'&&ports.sessionState.game.state.phase==='won'&&ports.action({type:'retry'})&&ports.playable()&&(ports.navState.modal as string|null)!=='session'){ports.navState.evolutionFromResult=false;ports.closeModal(false);ports.sessionState.manualPaused=false;ports.switchTab('battle');}},
    'retry':()=>{fightAgain(ports);},
    'confirm-prestige':()=>{
      if(ports.navState.modal!=='prestige'||!ports.navState.prestigeOrigin||ports.navState.prestigeExpectedTimeline===null||!isLegacyChoice(ports.navState.prestigeDraft))return;
      const ok=ports.action({type:'prestige',expectedTimeline:ports.navState.prestigeExpectedTimeline,legacy:ports.navState.prestigeDraft});
      // The guarded writer can synchronously replace the narrowed prestige modal.
      if(!ports.playable()||(ports.navState.modal as string|null)==='session')return;
      if(ok){ports.clearPrestigeContext();ports.navState.evolutionFromResult=false;ports.sessionState.manualPaused=false;ports.closeModal(false);ports.switchTab('battle');}
      else ports.refreshPrestige();
    },
    'pause':()=>{if(ports.sessionState.game.state.phase==='running'){ports.sessionState.manualPaused=!ports.sessionState.manualPaused;ports.syncPause();ports.update(true);}},
    'speed':()=>{ports.sessionState.game.dispatch({type:'preference',preference:'speed',value:ports.sessionState.game.profile.speed===1?2:1});ports.persist();ports.update(true);if(ports.navState.modal==='settings'&&ports.playable())ports.showSettings();},
    'settings':()=>{ports.persist();ports.showSettings();},
    'watch-intro':()=>{ports.watchIntro();},
    'watch-film':()=>{if(ports.navState.modal!=='settings'||!ports.guardAction())return;ports.showModal('film',companyFilmHtml(),'close');if((ports.navState.modal as string|null)==='film')mountCompanyFilm($('modal-layer'),ports.sessionState.game.profile.sound,ports.sessionState.audioMix.atmosphere);},
    'quests':()=>{ports.showQuests();},
    'save-recovery':()=>{ports.showSaveRecovery();},
    'import':()=>{if(ports.navState.modal==='save-recovery'&&ports.sessionState.session.status==='active')$('import-save')?.click();},
    'reset':()=>{if(ports.navState.modal!=='settings'||ports.sessionState.session.status!=='active')return;ports.showModal('reset',`<h2 id="dialog-title">${tr('Start over?','تبدأ من جديد؟')}</h2><p>${tr('This deletes your progress on this device: your camp, coins, upgrades, unlocked battles, every card and all gems, quests and records.','هذا يمحو تقدّمك على هذا الجهاز: مخيّمك ونقودك وتطويراتك ومعاركك المفتوحة، وكلّ بطاقة وكلّ جوهرة، والمهمّات والسجلّات.')}</p><p>${tr('Your sound, speed, motion and troop-shape choices stay. Export a save first if you might want this progress back.','اختياراتك للصوت والسرعة والحركة وأشكال الجند تبقى. صدّر نسخة أوّلاً إن كنت قد تريد هذا التقدّم لاحقاً.')}</p><button class="big-button blue" data-command="export">${tr('EXPORT SAVE FIRST','صدّر نسخة أوّلاً')}</button><button class="big-button danger" data-command="confirm-reset">${tr('DELETE PROGRESS AND START OVER','امحُ التقدّم وابدأ من جديد')}</button><button class="big-button secondary" data-command="close">${tr('KEEP MY PROGRESS','أبقِ تقدّمي')}</button>`,'close');},
    'confirm-reset':()=>{
      if(ports.navState.modal!=='reset'||ports.sessionState.session.status!=='active')return;
      const restored=restoreBackupWithSave(ports.sessionState.game,startOverProfile(ports.sessionState.game.profile),profile=>{syncWeekly(profile,weekId(localDay()));return ports.sessionState.session.save(profile).ok;});
      if(!restored.ok){ports.toast(tr('The new game could not be saved. Your current progress was not deleted.','تعذّر حفظ اللعبة الجديدة، ولم يُمحَ تقدّمك الحالي.'));return;}
      ports.adoptRestoredGame(restored.game);ports.toast(tr('Started a new game.','بدأت لعبة جديدة.'));
    },
    'confirm-import':()=>{
      if(ports.navState.modal!=='import'||!ports.navState.pendingImport||ports.sessionState.session.status!=='active')return;const restored=restoreBackupWithSave(ports.sessionState.game,ports.navState.pendingImport,profile=>{syncWeekly(profile,weekId(localDay()));return ports.sessionState.session.save(profile).ok;});
      if(!restored.ok){ports.toast(tr('The save could not be written. Your current game was not replaced.','تعذّرت كتابة الحفظ، ولم تُستبدل لعبتك الحالية.'));return;}
      ports.adoptRestoredGame(restored.game);ports.toast(tr('Save restored.','استُعيد الحفظ.'));
    },
    ...Object.fromEntries(STORE_COMMANDS.map(command=>[command,()=>{ports.handleStoreCommand(command);}])),
    'close':()=>{if(!ports.handleStoreCommand('close'))ports.dismissModal();},
  };
  function routeDataAction(button:HTMLButtonElement,command:string|undefined):boolean {
    if(button.dataset.unit!==undefined){const kind=Number(button.dataset.unit) as UnitKind;if(!ports.sessionState.game.profile.unlocked[kind]){const ask=unlockAsks(ports.sessionState.game,kind);if(ask){ports.toast(ask,5000);return true;}if(ports.action({type:'unlock',kind})&&ports.playable()&&!ports.sessionState.savedWarning)ports.toast(troopUnlockMessage(ports.sessionState.game.profile,ports.sessionState.game.state.phase,kind,ports.sessionState.game.deploymentStatus(kind)),7000);}else if(!ports.action({type:'spawn',kind})){button.classList?.remove('short');void button.offsetWidth;button.classList?.add('short');ports.toast(troopShortMessage(ports.sessionState.game.profile,kind,ports.sessionState.game.deploymentStatus(kind)),2600);}return true;}
    if(button.dataset.skill){if(ports.action({type:'skill',skill:button.dataset.skill as Skill}))fieldControls.clear();return true;}
    if(command==='quest-claim'){ports.claimQuestRecord(button);return true;}
    // More from Tas: the sheet opens over Preferences; a row opens Apple's store sheet (the App Store page on the web).
    if(command==='more-games'){ports.showMoreGames();return true;}
    if(button.dataset.moreGame!==undefined){if(ports.navState.modal==='more-games')openMoreGame(button.dataset.moreGame);return true;}
    if(button.dataset.weekly){
      // A previously rendered claim cannot settle an expired or future local week. Rejection never syncs.
      const week=claimableWeek(button.dataset.weekly,weekId(localDay()));
      if(week===null)return true;
      if(ports.action({type:'weekly',week}))ports.showQuests();return true;
    }
    if(button.dataset.daily){if(ports.action({type:'daily',day:Number(button.dataset.daily)}))ports.showQuests();return true;}
    if(button.dataset.claim){const fromJourney=ports.navState.modal==='journey';if(ports.action({type:'claim',id:button.dataset.claim})){if(fromJourney&&ports.playable()&&ports.navState.modal!=='session')ports.showModal('journey',journeyScreenHtml(ports.sessionState.game.profile,ports.sessionState.game.state));else ports.showQuests();}return true;}
    // A place on the road: a tap plants its sign (the same modal, re-rendered with that battle picked; focus stays on the place).
    if(button.dataset.roadPick!==undefined){const pick=Number(button.dataset.roadPick);if(ports.navState.modal==='battles'&&Number.isInteger(pick)&&pick>=0&&pick<=5)ports.showModal('battles',battleRoadHtml(ports.sessionState.game.profile,ports.sessionState.game.state,pick),`road-pick-${pick}`);return true;}
    if(button.dataset.battle!==undefined){if(ports.gateBattle(Number(button.dataset.battle)))return true;if(ports.action({type:'select-battle',battle:Number(button.dataset.battle)})){ports.closeModal(false);if(ports.playable()&&(ports.navState.modal as string|null)!=='session')ports.beginBattle();}return true;}
    if(button.dataset.pack!==undefined){
      if(ports.navState.activeTab!=='cards'||ports.navState.modal||!button.closest('#secondary-screen')||button.dataset.pack!==String(ports.navState.cardQuantity))return true;
      const before=[...ports.sessionState.game.profile.cards],count=Number(button.dataset.pack) as 1|10|50;
      const accepted=ports.action({type:'summon',count});
      if(!ports.playable()||(ports.navState.modal as string|null)==='session')return true;
      if(accepted)ports.showModal('summon',summonedCardsHtml(before,ports.sessionState.game.profile));
      else ports.toast(tr('This pack is unavailable. Your gems were not spent.','هذه الحزمة غير متاحة، ولم تُصرف جواهرك.'));return true;
    }
    return false;
  }
  function listenPointer():void {
    const plantBanner=fieldBanner(deps);
    lifetime.listen<PointerEvent>($('battlefield'),'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0){inputState.battlefieldPointer=null;return;}
     inputState.battlefieldPointer={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    lifetime.listen<PointerEvent>($('battlefield'),'pointercancel',()=>{inputState.battlefieldPointer=null;});
    lifetime.listen<PointerEvent>($('battlefield'),'pointerup',e=>{
     const start=inputState.battlefieldPointer;inputState.battlefieldPointer=null;
     const live=!!start&&e.isPrimary&&e.pointerId===start.id&&ports.navState.entryEntered&&!ports.navState.modal&&ports.navState.activeTab==='battle'&&ports.sessionState.game.state.phase==='running'&&!ports.sessionState.game.state.paused&&ports.playable();
     const rect=$('battlefield').getBoundingClientRect();
     const s=ports.sessionState.game.state;
     if(root!.dataset.fieldMode==='field'&&s.dusk&&s.phase==='ready'){
      // The dusk raid waits while three lamps are hung; the third starts it (game/dusk-raid.ts).
      if(!start||!e.isPrimary||e.pointerId!==start.id||!ports.navState.entryEntered||ports.navState.modal||!ports.playable()||Math.hypot(e.clientX-start.x,e.clientY-start.y)>DIRECT_ORDER_MAX_TRAVEL)return;
      const world=$('world'),box=world.getBoundingClientRect();
      if(ports.action({type:'dusk-lamp',x:duskLampX(e.clientX-box.left,world.clientWidth,world.clientHeight)})){pressFeedback({sound:ports.sessionState.game.profile.sound,kind:'press'});if(s.dusk.lamps.length>=DUSK_LAMPS){ports.sessionState.manualPaused=false;ports.action({type:'start'});}ports.update(true);}
      return;
     }
     if(root!.dataset.fieldMode==='field'){
      // An open tactical choice closes first; otherwise the tap sends a soldier, or the banner leans and says what is missing.
      if(fieldControls.isOpen()){fieldControls.clear();return;}
      const order=live?fieldTapOrder({startX:start!.x,startY:start!.y,endX:e.clientX,endY:e.clientY},{left:rect.left,top:rect.top,width:rect.width,height:rect.height}):null;
      if(!order)return;
      const g=ports.sessionState.game,kind=([0,1,2] as const).find(k=>g.deploymentStatus(k).allowed);
      if(fieldTapIntent(canIssueOrder(g.state,order),kind)==='troop'&&kind!==undefined){
       const world=$('world'),box=world.getBoundingClientRect();
       unlockAudio(g.profile.sound);
       if(ports.action({type:'spawn',kind,lane:fieldTapLane(e.clientY-box.top,world.clientWidth,world.clientHeight)})){pressFeedback({sound:g.profile.sound,kind:'deploy'});
        // A ripple where the tap sent him (first-battle.ts): the world answers in the spot that was touched.
        const ring=$('field-tap-ripple');ring.hidden=true;void ring.offsetWidth;ring.setAttribute('style',`left:${e.clientX-box.left-30}px;top:${e.clientY-box.top-12}px;width:60px;height:24px`);ring.hidden=false;
        return;}
       return; // a refused soldier is not an order: the tap never falls through to spending momentum
      }
      plantBanner(order);
      return;
     }
     // Outside field mode a tap is not an order either (2026-11-15): orders come from the banner drag or the gate buttons.
    });
    listenBanner(deps);
    lifetime.listen(dom.viewEvents(),'blur',()=>{inputState.battlefieldPointer=null;});
    lifetime.listen<PointerEvent>(root,'pointerup',e=>blockModalTap.recordPointer(e,dom.now()));
  }
  function listenClick():void {
    lifetime.listen<MouseEvent>(root,'click',e=>{
      const button=e.target instanceof Element?e.target.closest<HTMLButtonElement>('button'):null;
      if(!button||button.disabled)return;
      if(blockModalTap.blocks(e,ports.navState.modal,dom.now())){e.preventDefault();return;}
      if(e.detail===1)inputState.modalPointerSequence=ports.navState.modal!==null;
      else if(e.detail>1&&inputState.modalPointerSequence){
        e.preventDefault();
        if(!ports.navState.modal)root!.querySelector<HTMLElement>(`[data-tab="${ports.navState.activeTab}"]`)?.focus();
        return;
      }
      const command=button.dataset.command;
      if(command==='export'){ports.exportSave();return;}
      if(command==='session-continue'){ports.sessionState.retriedSession=true;void ports.acquireSession();return;}
      if(command==='session-temporary'){
        if(ports.sessionState.pagePresent&&ports.sessionState.session.playTemporarily()){
          ports.sessionState.sessionReady=true;ports.sessionState.hasPlayed=true;ports.clearPrestigeContext();ports.syncWeek();ports.closeModal(false);ports.rebuildArmy();ports.syncMotion();ports.switchTab('battle');
        }return;
      }
      // Also protects direct preference mutations and synthetic clicks on isolated controls.
      if(!ports.guardAction())return;
      if(ports.navState.modal&&!button.closest('#modal-layer'))return;
      if(!ports.navState.entryEntered&&!ports.navState.modal&&command!=='enter-world'&&command!=='reload-world'&&command!=='settings'&&command!=='full-journey'&&command!=='home-camp'&&command!=='leave-battle')return;
      const feedbackAllowed=button.getAttribute?.('aria-disabled')!=='true';
      if(ports.handleCampInput(button)){if(feedbackAllowed){unlockAudio(ports.sessionState.game.profile.sound);pressFeedback({sound:ports.sessionState.game.profile.sound,kind:'press'});}return;}
      if(feedbackAllowed){unlockAudio(ports.sessionState.game.profile.sound);pressFeedback({sound:ports.sessionState.game.profile.sound,kind:button.dataset.unit!==undefined?'deploy':'press'});}
      if(command==='reload-world'){if(!ports.navState.entryEntered&&!ports.navState.modal&&$('battlefield').dataset.renderer==='failed')dom.reload();return;}
      if(command==='enter-world'){if(!ports.playIntro())ports.enterWorld();return;}
      if(command==='home'){ports.showHome();return;}
      if(command==='home-camp'){ports.enterCamp();return;}
      if(command==='leave-battle'){ports.showLeaveBattle();return;}
      if(command==='confirm-leave-battle'){ports.leaveBattle();return;}
      if(command==='field-pause'){ports.showFieldPause();return;}
      if(command==='field-resume'){if(ports.navState.modal==='field-pause'){ports.sessionState.manualPaused=false;ports.closeModal();}return;}
      if(command==='field-dismiss'){fieldControls.clear();return;}
      if(command==='blade-carry'){if(ports.action({type:'blade-carry',id:Number(button.dataset.blade)}))button.classList.add('carried');return;}
      if(button.dataset.fieldContext&&!button.dataset.skill){fieldControls.select(button.dataset.fieldContext,ports.sessionState.game);return;}
      if(button.closest('#field-targets'))fieldControls.clear();
      if(command==='result-details'){ports.showResultDetails();return;}
      if(command==='result-back'){if(ports.navState.modal==='result'||ports.navState.modal==='result-expedition')ports.showResult('result-details');return;}
      if(command==='result-expedition'){if(ports.navState.modal==='result'&&ports.sessionState.game.state.phase==='won'&&ports.sessionState.game.profile.chronicle?.expedition&&ports.sessionState.game.profile.chronicle.expedition.stage<2)ports.showModal('result-expedition',expeditionChoiceHtml());return;}
      if(command==='continue-with-provision'){ports.continueWithProvision(button.dataset.provision);return;}
      if(command==='journey'){ports.showModal('journey',journeyScreenHtml(ports.sessionState.game.profile,ports.sessionState.game.state));return;}
      if(command==='journey-result'){if(ports.navState.modal==='journey'&&(ports.sessionState.game.state.phase==='won'||ports.sessionState.game.state.phase==='lost'))ports.showResult();return;}
      if(button.dataset.journeyTab){if(ports.navState.modal==='journey'&&['cards','battle'].includes(button.dataset.journeyTab)){ports.closeModal(false);ports.switchTab(button.dataset.journeyTab);}return;}
      if(button.dataset.order){ports.action({type:'order',order:button.dataset.order as 'advance'|'hold'});return;}
      if(command==='chronicle'){ports.showModal('chronicle',chronicleScreenHtml(ports.sessionState.game.profile,ports.sessionState.game.state));return;}
      if(button.dataset.storyPage!==undefined){
        const page=Number(button.dataset.storyPage);if(Number.isInteger(page)&&page>=0&&page<=ports.sessionState.game.profile.furthestBattle)ports.showModal('chronicle',chronicleScreenHtml(ports.sessionState.game.profile,ports.sessionState.game.state,page));return;
      }
      const storyAction=chronicleActionFromData(button.dataset);
      if(storyAction){
        // A storybook route or expedition chooses its battle too: a paid chapter asks the store first, as the battle list does.
        if('battle' in storyAction&&ports.gateBattle(storyAction.battle))return;
        if(ports.action(storyAction)&&ports.playable()&&ports.navState.modal!=='session')ports.showStoryFollowUp(storyFollowUp(storyAction.type,ports.sessionState.game.state.phase));
        return;
      }
      if(button.dataset.tab){ports.switchTab(button.dataset.tab);return;}
      if(routeDataAction(button,command))return;
      const handler=button.dataset.command;
      if(handler&&Object.hasOwn(commandHandlers,handler))commandHandlers[handler](button);
    });
  }
  function listenForm():void {
    lifetime.listen<Event>(root,'input',e=>{
      const input=e.target;
      if(!(input instanceof HTMLInputElement)||input.type!=='range'||(input.id!=='effects-volume'&&input.id!=='atmosphere-volume')||ports.navState.modal!=='settings'||!$('modal-layer').contains(input))return;
      // A same-document foreign save has no storage notification here. Check the
      // session before changing intent, writing preferences or retargeting buses.
      if(!ports.guardAction()||ports.navState.modal!=='settings'||!$('modal-layer').contains(input))return;
      const family=input.id==='effects-volume'?'effects':'atmosphere';
      ports.sessionState.audioMix=normalizeAudioMix({...ports.sessionState.audioMix,[family]:input.valueAsNumber});
      saveAudioMix(ports.sessionState.audioMix);updateAudioMix(ports.sessionState.audioMix);
      const percentage=`${ports.sessionState.audioMix[family]}%`;
      input.value=String(ports.sessionState.audioMix[family]);input.setAttribute('aria-valuetext',percentage);
      textIfChanged($(`${input.id}-value`),percentage);
    });
    lifetime.listen<Event>(root,'change',async e=>{
      const input=e.target;
      if(input instanceof HTMLSelectElement&&input.dataset.cardQuantity!==undefined){
        if(ports.navState.activeTab!=='cards'||ports.navState.modal||input!==$('card-quantity')||!$('secondary-screen').contains(input)||!ports.guardAction()||ports.navState.modal)return;
        if(!['1','10','50'].includes(input.value))return;
        const count=Number(input.value) as CardQuantity,pack=cardPackPreview(ports.sessionState.game.profile,count),button=$('card-summon') as HTMLButtonElement;
        ports.navState.cardQuantity=count;button.dataset.pack=input.value;button.disabled=pack.disabled;button.setAttribute('aria-label',pack.label);
        textIfChanged($('card-pack-preview'),pack.text);return;
      }
      if(input instanceof HTMLSelectElement&&input.dataset.questSelect!==undefined){
        if(ports.navState.modal!=='quests'||!$('modal-layer').contains(input)||input!==$('quest-goal')||!ports.guardAction()||ports.navState.modal!=='quests')return;
        if(!questRecords(ports.sessionState.game.profile,localDay()).some(record=>record.key===input.value))return;
        ports.questState.questSelection=input.value;ports.refreshQuestRecord();return;
      }
      if(input instanceof HTMLInputElement||input instanceof HTMLSelectElement){
        const preference=input.dataset.preference;
        if(preference){
          if(ports.navState.modal!=='settings'||!input.closest('#modal-layer')||!ports.guardAction()||ports.navState.modal!=='settings')return;
          if(input instanceof HTMLInputElement&&input.type==='checkbox'){
            if(preference==='sound'){ports.sessionState.game.dispatch({type:'preference',preference:'sound',value:input.checked});if(input.checked)unlockAudio(true);else suspendAudio();}
            else if(preference==='atmosphere'){ports.sessionState.atmosphereEnabled=input.checked;saveAtmosphere(ports.sessionState.atmosphereEnabled);ports.syncPause();return;}
            else if(preference==='marks'){ports.sessionState.game.dispatch({type:'preference',preference:'marks',value:input.checked});ports.syncMarks();}
            else return;
          }else if(input instanceof HTMLSelectElement){
            if(preference==='speed'&&(input.value==='1'||input.value==='2'))ports.sessionState.game.dispatch({type:'preference',preference:'speed',value:Number(input.value) as 1|2});
            else if(preference==='motion'&&(input.value==='system'||input.value==='reduced')){ports.sessionState.game.dispatch({type:'preference',preference:'motion',value:input.value});ports.syncMotion();}
            // A new language is saved outside the profile, then the page reloads so every screen is rebuilt in it (one language per screen).
            else if(preference==='language'&&(input.value==='en'||input.value==='ar')){ports.persist();if(saveLanguage(input.value))dom.reload();return;}
            else return;
          }else return;
          ports.persist();ports.syncPause();ports.update(true);if(ports.navState.modal==='settings')textIfChanged($('preference-status'),ports.preferenceNotice());return;
        }
      }
      if(!(input instanceof HTMLInputElement))return;
      if(input.type==='radio'&&isLegacyChoice(input.value)&&input.checked){
        if(input.name==='prestige-legacy'){
          if(ports.navState.modal!=='prestige'||!input.closest('#modal-layer')||!ports.guardAction())return;
          ports.navState.prestigeDraft=input.value;ports.refreshPrestige();return;
        }
        if(input.name==='ready-legacy'){
          if(ports.navState.modal||ports.navState.activeTab!=='evolution'||!input.closest('#secondary-screen')||ports.sessionState.game.state.phase!=='ready'||ports.sessionState.game.profile.legacy.rank===0||!ports.guardAction())return;
          ports.action({type:'select-legacy',legacy:input.value});
          if(ports.playable()&&ports.navState.modal!=='session')ports.renderScreen(true);
          return;
        }
      }
      if(input.id!=='import-save'||ports.navState.modal!=='save-recovery')return;
      const request=++inputState.importRequest;
      if(ports.sessionState.session.status!=='active'||!ports.guardAction())return;
      const file=input.files?.[0],version=ports.navState.modalVersion;if(!file)return;
      if(file.size>MAX_SAVE_CHARS){ports.toast(tr('Choose a save file smaller than 100 KB.','اختر ملفّ حفظ أصغر من 100 كيلوبايت.'));input.value='';return;}
      try{
        const decoded=importBackup(await file.text());
        if(request!==inputState.importRequest||lifetime.disposed||version!==ports.navState.modalVersion||ports.navState.modal!=='save-recovery'||ports.sessionState.session.status!=='active'||!ports.guardAction())return;
        if(!decoded.ok){ports.toast(decoded.error);input.value='';return;}
        ports.navState.pendingImport=decoded.profile;
        ports.showModal('import',`<h2 id="dialog-title">${tr('Replace this save?','تستبدل هذا الحفظ؟')}</h2><p>${tr(`Import timeline ${ports.navState.pendingImport.timeline}, ${chapterPresentation(ports.navState.pendingImport.age).title}, with ${money(ports.navState.pendingImport.coins)} coins.`,`استيراد الخطّ الزمني ${n(ports.navState.pendingImport.timeline)}، ${chapterPresentation(ports.navState.pendingImport.age).title}، ومعه ${n(money(ports.navState.pendingImport.coins))} من النقود.`)}</p>${journeyHeld(ports.navState.pendingImport)?`<p class="save-note">${tr('This save is past the free chapters. It will be kept as it is, but it cannot be played until the Chapters 4 to 6 purchase is yours.','هذا الحفظ تجاوز الفصول المجّانية. سيبقى كما هو، لكن لا يمكن اللعب به قبل أن يصير شراء «الفصول من الرابع إلى السادس» لك.')}</p>`:''}<p>${tr('Your current progress on this device will be replaced. Export it first to keep a separate copy.','سيُستبدل تقدّمك الحالي على هذا الجهاز. صدّره أوّلاً لتحتفظ بنسخة منفصلة.')}</p><button class="big-button blue" data-command="confirm-import">${tr('REPLACE WITH THIS SAVE','استبدل بهذا الحفظ')}</button><button class="big-button secondary" data-command="close">${tr('CANCEL','إلغاء')}</button>`,'close');
      }catch{
        if(request!==inputState.importRequest||lifetime.disposed||version!==ports.navState.modalVersion||ports.navState.modal!=='save-recovery'||ports.sessionState.session.status!=='active'||!ports.guardAction())return;
        input.value='';
        ports.toast(tr('The selected file could not be read. Your current game was not changed.','تعذّرت قراءة الملفّ المختار، ولم تتغيّر لعبتك الحالية.'));
      }
    });
  }
  function listenKeys():void {
    lifetime.listen<KeyboardEvent>(dom.pageEvents(),'keydown',e=>{
      if(ports.navState.modal){
        if(e.key==='Escape'){if(!ports.handleStoreCommand('close'))ports.dismissModal();e.preventDefault();}
        if(e.key==='Tab'){
          // Let the native media shadow tree traverse its own seek/volume/fullscreen controls.
          // The surrounding film controls remain in the canonical modal boundary trap.
          if(ports.navState.modal==='film'&&dom.activeElement()?.tagName==='VIDEO')return;
          const elements=modalFocusables($('modal-layer')),index=nextFocusIndex(elements.indexOf(dom.activeElement() as HTMLElement),elements.length,e.shiftKey);
          e.preventDefault();(index===null?$('modal-layer').querySelector<HTMLElement>('.dialog'):elements[index])?.focus();
        }return;
      }
      if(e.key==='Escape'&&ports.navState.entryEntered){if(ports.navState.campOwner?.kind==='advanced')ports.returnToCamp();else fieldControls.clear();e.preventDefault();return;}
      if(!ports.navState.entryEntered||!ports.guardAction()||ports.navState.campOwner||ports.navState.activeTab!=='battle'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||dom.hidden()||isEditingTarget(e.target instanceof HTMLElement?e.target:null))return;
      if(['1','2','3'].includes(e.key)){e.preventDefault();ports.action({type:'spawn',kind:(Number(e.key)-1) as UnitKind});}
      const skillIndex=['q','w','e'].indexOf(e.key.toLowerCase());
      if(skillIndex>=0){e.preventDefault();ports.action({type:'skill',skill:(['freeze','meteor','food'] as Skill[])[skillIndex]});}
      if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){
        e.preventDefault();if(ports.sessionState.game.state.phase==='ready')ports.action({type:'start'});else if(ports.sessionState.game.state.phase==='running'){ports.sessionState.manualPaused=!ports.sessionState.manualPaused;ports.syncPause();ports.update(true);}
      }
    });
  }
  function listenPage():void {
    lifetime.listen(root,'visual-fallback',()=>ports.toast(tr('Some artwork could not load. The simplified battlefield is active.','تعذّر تحميل بعض الرسوم، فالساحة المبسّطة تعمل الآن.')));
    lifetime.listen<StorageEvent>(dom.viewEvents(),'storage',event=>{
      if(event.key===SAVE_KEY||event.key===BACKUP_KEY||event.key===null)ports.sessionState.session.check();
    });
    lifetime.listen(dom.viewEvents(),'focus',()=>{if(ports.sessionState.pagePresent)ports.sessionState.session.check();ports.syncPause();});
    lifetime.listen(dom.pageEvents(),'visibilitychange',()=>{
      if(dom.hidden()){ports.persist();ports.syncPause();suspendAudio();}
      else{ports.sessionState.session.check();ports.syncPause();if(ports.sessionState.game.profile.sound&&ports.playable())unlockAudio(true);}
    });
    lifetime.listen(dom.viewEvents(),'pagehide',ports.suspendSession);
    lifetime.listen(dom.viewEvents(),'pageshow',()=>{
      ports.sessionState.pagePresent=true;
      if(ports.sessionState.session.status==='temporary'){ports.sessionState.sessionReady=true;ports.syncPause();}
      else if(ports.sessionState.resumeOwnership){ports.sessionState.resumeOwnership=false;void ports.acquireSession();}
    });
    lifetime.listen(motionQuery,'change',ports.syncMotion);
  }
  listenPointer();listenClick();listenForm();listenKeys();listenPage();
}
