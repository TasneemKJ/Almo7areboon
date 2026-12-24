import {fieldGuidance,fieldAnnouncement} from './field-guidance.ts';
import {fieldCoverTarget} from './field-cover.ts';
import {foodIsPiling,groupSkill} from './battle-hud.ts';
import {releaseFieldContext,hideFieldTarget} from './field-focus.ts';
import type {Game} from '../game/simulation.ts';
import type {Skill,UnitKind} from '../game/types.ts';
import {ERAS} from '../game/data.ts';
import {campLayout,campRecruits,type CampTarget} from '../view/world-camp.ts';
import {arenaLayout} from '../view/visual-theme.ts';
import {troopControlLabel} from './army-screen.ts';
import {orderStatus} from './battle-orders.ts';
import {skillCue,foodChoiceText} from './skill-cues.ts';
import {textIfChanged} from './dom-state.ts';
import {fieldFoodReadout,fieldGoalSummary,fieldGateState} from './field-controls.ts';
import {askedGateBox,gateAsked,gateChoiceLabel,gateLabelLift} from './field-gate-label.ts';
import {storybookArt} from '../view/storybook-art.ts';
import {secondsShort} from './battle-hud.ts';
import {tr} from './i18n.ts';
import {LAMP_REACH,duskSight} from '../game/dusk-raid.ts';
import {worldTeaching} from './first-battle.ts';
import {playHornAudio} from '../view/audio.ts';
import {lang} from '../game/locale.ts';
import {syncFieldBlades} from './field-blades.ts';

const placeBox=(node:HTMLElement,rect:CampTarget|{x:number;y:number;width:number;height:number})=>{
  const value=`left:${rect.x}px;top:${rect.y}px;width:${rect.width}px;height:${rect.height}px`;
  if(node.getAttribute('style')!==value)node.setAttribute('style',value);
};

/** Physical recruit buttons: position, explanation of availability, cost and teaching ring. */
function syncRecruits(recruits:readonly HTMLButtonElement[],plan:ReturnType<typeof campLayout>,available:readonly number[],game:Game,running:boolean):void {
 const place=placeBox,p=game.profile,s=game.state;
 for(const node of recruits){
  const kind=Number(node.dataset.fieldRecruit) as UnitKind,status=game.deploymentStatus(kind);
  node.hidden=!running||!available.includes(kind);place(node,plan.recruits[kind]);
  // An unavailable physical recruit remains focusable so waiting/capacity has an explanation.
  node.disabled=false;node.setAttribute('aria-disabled',String(!status.allowed));
  node.setAttribute('aria-label',troopControlLabel(p,kind,status));node.title=troopControlLabel(p,kind,status);
  const cost=node.querySelector<HTMLElement>('.recruit-cost')!;
  const wait=status.reason==='food'?` · ${secondsShort(Math.ceil(status.waitSeconds))}`:['blocked','capacity'].includes(status.reason)?tr(' · wait',' · انتظر'):'';
  textIfChanged(cost,`${ERAS[p.age].units[kind].cost}${tr(' food',' مؤونة')}${wait}`);
  node.classList.toggle('recruit-ready',status.allowed);
  node.classList.toggle('teach',kind===0&&status.allowed&&((p.wins===0&&running&&!s.paused&&s.stats.deployed===0)||foodIsPiling(p,s)));
 }
}

/** The Hold and Advance gate buttons at their bases. */
/** Freeze and Meteor act on every enemy, so before a pick the box spans the whole visible group: any enemy tapped
 * is a hit (blind critics 2026-12-08 tapped one without the ring and got nothing). Kept between the two gate boxes,
 * so a Hold tap on the gate at the charger moment reaches the gate. */
function enemyGroupBox(s:Game['state'],target:Game['state']['units'][number],picked:boolean,arena:ReturnType<typeof arenaLayout>,w:number,h:number){
 const size=48,group=picked?[target]:s.units.filter(u=>u.side==='enemy'&&u.hp>0&&duskSight(s,u.x)>=1);
 const edge=gateEdges(arena.scale,w),xs=group.map(u=>u.x*.45*arena.scale),ys=group.map(u=>(arena.groundY+u.lane*arena.laneGap)*arena.scale);
 let lo=Math.max(edge.holdRight,Math.min(...xs)-size/2),hi=Math.min(edge.advanceLeft,Math.max(...xs)+size/2);
 if(hi-lo<size){const mid=Math.max(edge.holdRight+size/2,Math.min(edge.advanceLeft-size/2,(lo+hi)/2));lo=mid-size/2;hi=mid+size/2;}
 const top=Math.max(0,Math.min(h-size,Math.min(...ys)-size)),bottom=Math.min(h,Math.max(top+size,Math.max(...ys)+8));
 return {x:lo,y:top,width:hi-lo,height:bottom-top};
}
/** Gate tap boxes span x±size/2 around art x 39 (Hold) and 411 (Advance); other world boxes keep out of them. */
const gateHitSize=(scale:number)=>Math.max(44,Math.min(88,72*scale));
const gateEdges=(scale:number,w:number)=>{const size=gateHitSize(scale);return {holdRight:Math.max(0,Math.min(w-size,39*scale-size/2))+size,advanceLeft:Math.max(0,Math.min(w-size,411*scale-size/2))};};
function syncGates(gates:readonly HTMLButtonElement[],arena:ReturnType<typeof arenaLayout>,w:number,orders:ReturnType<typeof orderStatus>,running:boolean,ages:{player:number;enemy:number},asked:boolean):void {
 for(const node of gates){
  const hold=node.dataset.fieldGate==='hold',x=(hold?39:411)*arena.scale;
  const size=gateHitSize(arena.scale);
  // The revealed label rises above the base health bar instead of covering it (see world-play.css).
  const lift=gateLabelLift(arena.scale,!!storybookArt(hold?ages.player:ages.enemy));
  const box=askedGateBox(hold,arena.scale,arena.groundY,w);
  const value=asked?`left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px;--gate-label-lift:0px`:`left:${Math.max(0,Math.min(w-size,x-size/2))}px;top:${Math.max(0,arena.groundY*arena.scale-48*arena.scale)}px;width:${size}px;height:${Math.max(44,Math.min(90,65*arena.scale))}px;--gate-label-lift:${lift}px`;
  if(node.getAttribute('style')!==value)node.setAttribute('style',value);
  node.hidden=!running;node.setAttribute('aria-disabled',String(!orders.canCast));node.setAttribute('aria-pressed',String(orders.active===node.dataset.fieldGate));
  node.setAttribute('aria-label',`${hold?tr('Hold: troops stand and guard your gate','اثبُت: يقف الجند ويحمون بوّابتك'):tr('Advance: stronger strikes and faster movement','تقدّم: ضربات أقوى وحركة أسرع')}. ${tr('Costs 60 momentum, lasts 10 seconds.','يكلّف 60 من الزخم ويدوم 10 ثوانٍ.')} ${orders.label}`);
  node.classList.toggle('order-ready',orders.canCast);node.classList.toggle('asked',asked);
  const label=node.querySelector<HTMLElement>('.world-target-name');
  if(label)textIfChanged(label,gateChoiceLabel(hold?'hold':'advance',orders.canCast,orders.active===node.dataset.fieldGate));
 }
}

/** The mid-screen company banner is retired in favour of the tray order bar. */
function syncBanner(node:HTMLElement,_rect:CampTarget,_s:Game['state'],_running:boolean):void {
 node.hidden=true;
}

/** The dusk raid's dark: a veil with a pool of light at each hung lamp (game/dusk-raid.ts), and its one line while lamps are hung. */
export const DUSK_LINE={en:'Raiders show only inside lamplight.',ar:'لا يظهر المغيرون إلا في ضوء القناديل.'} as const;
/** The held breath after a raid turned back (DUSK_HELD_BREATH_MS): the one line over the quiet field. */
export const DUSK_AFTER_LINE={en:'The lamps held. The raiders are gone.',ar:'صمدت القناديل، ورحل المغيرون.'} as const;
function syncDusk(veil:HTMLElement,tale:HTMLElement,s:Game['state'],arena:ReturnType<typeof arenaLayout>):void {
 const dusk=s.dusk&&(s.phase==='ready'||s.phase==='running')?s.dusk:null;
 veil.hidden=!dusk;
 if(dusk){
  const at=(i:number)=>dusk.lamps[i]===undefined?'-999px':`${(dusk.lamps[i]*.45*arena.scale).toFixed(1)}px`;
  const style=`--l1:${at(0)};--l2:${at(1)};--l3:${at(2)};--gy:${(arena.groundY*arena.scale).toFixed(1)}px;--reach:${(LAMP_REACH*.45*arena.scale).toFixed(1)}px`;
  if(veil.getAttribute('style')!==style)veil.setAttribute('style',style);
 }
 const held=!!s.dusk&&s.phase==='won',telling=held||!!dusk&&(s.phase==='ready'||s.time<5);
 if(telling){const line=(held?DUSK_AFTER_LINE:DUSK_LINE)[lang()];textIfChanged(tale,line);tale.dataset.dusk='true';tale.hidden=false;}
 else if(tale.dataset.dusk){delete tale.dataset.dusk;tale.hidden=true;}
}

/** The skill the line at the top is asking for, when the group it means is in sight and the skill is ready. */
function taughtSkill(game:Game):'freeze'|'meteor'|null {
 const s=game.state,asks=s.phase==='running'&&!s.paused&&!s.signs?groupSkill(game.profile,s):null;
 return asks&&game.canUseSkill(asks)&&s.units.filter(u=>u.side==='enemy'&&u.hp>0&&duskSight(s,u.x)>=1).length>=3?asks:null;
}
/** While it is asked for, the sign over the group is that skill: one tap casts it (the listener reads data-skill first). */
function syncTaughtSkill(enemy:HTMLButtonElement,skill:'freeze'|'meteor'|null):void {
 if(skill){enemy.dataset.skill=skill;return;}
 if(!enemy.dataset.skill)return;
 delete enemy.dataset.skill;enemy.disabled=false;enemy.setAttribute('aria-label',tr('Select enemy for a tactical skill','اختر عدوّاً لمهارة تكتيكية'));
}
/** Presentation ownership only. Every mutation still goes through main's guarded dispatch. */
export function createFieldController(root:HTMLElement){
 const find=(id:string)=>root.querySelector<HTMLElement>(`#${id}`)!;
 const ripple=find('field-ripple'),dust=find('field-dust'),veil=find('dusk-veil'),tale=find('field-tale'),world=find('world'),context=find('field-context'),cue=find('field-cue'),food=find('field-food'),goal=find('field-goal-pill'),announcement=find('field-announcement'),cover=find('field-cover');
 const recruits=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-field-recruit]'));
 const gates=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-field-gate]'));
 const bladeLayer=find('field-blades'),banner=find('field-banner'),standard=find('field-standard') as HTMLButtonElement,supplies=find('field-supplies') as HTMLButtonElement,enemy=find('field-enemy') as HTMLButtonElement;
 let selected:number|'supplies'|'cover'|null=null,contextKey='',origin:HTMLElement|null=null;
 // The world's teaching (first-battle.ts): battle seconds since the last soldier went out, and the last horn sounded.
 let lastDeployed=-1,lastDeployAt=0,lastHorn:number|null=null;
 const pause=root.querySelector<HTMLElement>('[data-command="field-pause"]')!;
 const place=placeBox;
 const clear=()=>{selected=null;releaseFieldContext(context,origin,pause);enemy.classList.remove('selected');cover.classList.remove('selected');};
 return {
  clear,
  /** Whether a tactical choice (enemy, supplies, cover) is open: a field tap then only closes it. */
  isOpen:()=>selected!==null,
  select(kind:string,game:Game){
   if(game.state.phase!=='running'||game.state.paused)return;
   if(kind==='supplies'){selected='supplies';origin=supplies;}
   else if(kind==='cover'&&!cover.hidden&&game.canUseSkill('meteor')){selected='cover';origin=cover;}
   else if(kind==='enemy'){const id=Number(enemy.dataset.enemyId);if(game.state.units.some(u=>u.id===id&&u.side==='enemy'&&u.hp>0)){selected=id;origin=enemy;}}
   this.update(game);
  },
  update(game:Game){
   const p=game.profile,s=game.state,w=world.clientWidth,h=world.clientHeight;
   if(!w||!h)return;
   const plan=campLayout(w,h),arena=arenaLayout(w,h),available=campRecruits(p),orders=orderStatus(s),running=s.phase==='running',asked=running&&!s.paused&&gateAsked(s);
   pause.hidden=s.phase==='won'||s.phase==='lost'; // a finished battle has nothing to pause
   syncRecruits(recruits,plan,available,game,running);
   syncGates(gates,arena,w,orders,running,{player:p.age,enemy:p.enemyAge},asked);
   place(supplies,plan.supplies);
   // Gather lives on your own camp (the gate shelter on the left), where the gathered company waits.
   {const size=Math.max(64,Math.min(116,108*arena.scale)),height=Math.max(64,Math.min(116,100*arena.scale)),left=Math.max(0,70*arena.scale-size/2),top=Math.max(0,(arena.groundY+28)*arena.scale-height);place(standard,{x:left,y:top,width:size,height});}
   syncBanner(banner,plan.banner,s,running);
   standard.hidden=!running||!s.chronicle?.enabled||s.stats.deployed===0||asked;
   standard.setAttribute('aria-disabled',String(s.paused));standard.setAttribute('aria-pressed',String(s.chronicle?.rally??false));
   const rally=s.chronicle?.rally?tr(`Release ${s.chronicle.gathered.length} gathered troops`,`أطلق الجند المجتمعين (${s.chronicle.gathered.length})`):tr('Gather newly deployed troops at your camp','اجمع الجند الجدد عند مخيّمك');
   standard.setAttribute('aria-label',rally);textIfChanged(standard.querySelector<HTMLElement>('span')!,s.chronicle?.rally?tr(`Release ${s.chronicle.gathered.length}/6`,`أطلق ${s.chronicle.gathered.length}/6`):tr('Gather','اجمع'));
   supplies.hidden=!running||s.stats.deployed===0;supplies.setAttribute('aria-label',skillCue(p,s,'food',game.canUseSkill('food')).label);
   const coverTarget=fieldCoverTarget(game,w,h);hideFieldTarget(cover,!coverTarget,pause);
   if(coverTarget)place(cover,coverTarget);
   const target=typeof selected==='number'?s.units.find(u=>u.id===selected&&u.side==='enemy'&&u.hp>0):s.units.find(u=>u.side==='enemy'&&u.hp>0&&duskSight(s,u.x)>=1);
   enemy.hidden=!running||!target;
   if(target){
    place(enemy,enemyGroupBox(s,target,typeof selected==='number',arena,w,h));enemy.dataset.enemyId=String(target.id);
   }
   if(!running||s.paused||(typeof selected==='number'&&!target)||(selected==='supplies'&&!game.canUseSkill('food'))||(selected==='cover'&&!coverTarget)||(typeof selected==='number'&&!game.canUseSkill('freeze')&&!game.canUseSkill('meteor')))clear();
   const enemySelected=typeof selected==='number',skill=enemySelected?null:taughtSkill(game),enemyTeach=skill!==null;
   enemy.dataset.teachSkill=String(enemyTeach);syncTaughtSkill(enemy,skill);
   textIfChanged(enemy.querySelector<HTMLElement>('.world-target-name')!,enemySelected?tr('Choose Freeze or Meteor','اختر «التجميد» أو «النيزك»'):skill==='freeze'?tr('Freeze','التجميد'):skill==='meteor'?tr('Meteor','النيزك'):tr('Select enemy','اختر عدوّاً'));
   const nextKey=selected===null?'':typeof selected==='string'?selected:'enemy';
   if(nextKey!==contextKey){
    contextKey=nextKey;
    const freeze=`<button data-skill="freeze">${tr('Freeze','التجميد')}</button>`,meteor=`<button data-skill="meteor">${tr('Meteor','النيزك')}</button>`,back=`<button data-command="field-dismiss">${tr('Back','رجوع')}</button>`;
    context.innerHTML=nextKey==='enemy'?freeze+meteor:nextKey==='supplies'?'<button data-skill="food"></button>'+back:nextKey==='cover'?meteor+back:'';
   }
   context.hidden=selected===null;enemy.classList.toggle('selected',typeof selected==='number');
   cover.classList.toggle('selected',selected==='cover');
   context.querySelectorAll<HTMLButtonElement>('[data-skill]').forEach(button=>{const skill=button.dataset.skill as Skill;button.disabled=!game.canUseSkill(skill);const label=skillCue(p,s,skill,!button.disabled).label;button.setAttribute('aria-label',label);if(skill==='food')textIfChanged(button,foodChoiceText(skillCue(p,s,skill,!button.disabled)));});
   syncDusk(veil,tale,s,arena);
   syncFieldBlades(bladeLayer,tale,p,s,arena,w,h);
   if(s.time<lastDeployAt||s.phase==='ready'){lastDeployed=-1;lastHorn=null;}
   if(s.stats.deployed!==lastDeployed){lastDeployed=s.stats.deployed;lastDeployAt=s.time;}
   const idle=s.time-lastDeployAt,teach=worldTeaching(game,idle);
   food.classList.toggle('sack-ready',teach.foodReady);
   ripple.hidden=!teach.ripple;if(teach.ripple)place(ripple,{x:w*.27-45,y:(arena.groundY+arena.laneGap)*arena.scale-17,width:90,height:34});
   dust.hidden=!teach.dust;if(teach.dust)place(dust,{x:Math.min(w-120,411*arena.scale-110),y:arena.groundY*arena.scale+8,width:120,height:20}/* on the road at the gate's foot, never over the gate */);
   if(teach.horn!==null&&teach.horn!==lastHorn){lastHorn=teach.horn;playHornAudio(p.sound&&!document.hidden);}
   const message=fieldGuidance(game,idle);textIfChanged(cue,message);cue.hidden=!message;
   textIfChanged(announcement,fieldAnnouncement(message));
   const readout=fieldFoodReadout(s.food);food.hidden=!running;textIfChanged(food.querySelector<HTMLElement>('span')!,readout.text);
   if(food.getAttribute('aria-label')!==readout.label)food.setAttribute('aria-label',readout.label);food.classList.toggle('full',readout.full);
   goal.hidden=!running||context.hidden===false;
   if(running){
    textIfChanged(goal,fieldGoalSummary(p.coins,s.playerHp,s.playerMaxHp,s.enemyHp,s.enemyMaxHp));
    const gateState=fieldGateState(s.playerHp,s.playerMaxHp);if(goal.dataset.gate!==gateState)goal.dataset.gate = fieldGateState(s.playerHp,s.playerMaxHp);
   }
  },
 };
}
