import Phaser from 'phaser';
import {drawTroop} from './art';
import {teamHalo} from './cinematic-grade.ts';
import {unitFocusMarks} from './silhouette-focus.ts';
import {TROOP_FRAME} from './unit-illustrations.ts';
import {troopPose} from './visual-theme.ts';
import {characterGesture} from './character-gesture.ts';
import {hitReaction} from './combat-choreography.ts';
import {orderSurge} from './order-surge.ts';
import {activeBattleOrder} from '../game/battle-orders.ts';
import {PAIR,SIGNS} from '../game/first-push.ts';
import {paintFrost} from './frost-release.ts';
import {sideRing,sideTint} from './side-identity.ts';
import {restTone,toneTroop} from './enemy-gate-texture.ts';
import {battleAftermathPose} from './battle-aftermath.ts';
import {lanePresentation,rankStagger,troopScale} from './lane-perspective.ts';
import {ERAS} from '../game/data.ts';
import type {ArmyHost,ArmyLayers} from './battlefield-army.ts';
import type {createBattlefieldEffects} from './battlefield-effects.ts';
import type {BattleState,Profile,Side,Unit} from '../game/types';
import {stillReaction,xAt,type ImageOrFallback,type TroopView} from './battlefield-types.ts';

type G=Phaser.GameObjects.Graphics;
/** Where a sign's thrower stands on the enemy gate, and the stone in his raised hand (art px). */
/** From battle 2 on the rider of a sign stands this much nearer to us, on the empty edge of the road, clear of the crowd. */
export const RIDER_FORWARD=24;
export const SIGN_THROWER={x:372,lift:64,tip:-9,tipUp:34};

/** Everything a troop sprite needs to be posed for one frame. */
export interface TroopFrame {
 unit:Unit;state:BattleState;reduce:boolean;x:number;y:number;frozen:boolean;scale:number;direction:number;facingDirection:number;
 arrival?:{sx:number;sy:number;lift:number;forward:number};
 pose:ReturnType<typeof troopPose>;gesture:ReturnType<typeof characterGesture>;
 verdict:ReturnType<typeof battleAftermathPose>|null;recoil:{x:number;y:number;angle:number};
 perspective:ReturnType<typeof lanePresentation>;
}

/** Ground shadow, focus marks and team halo under a troop. */
export function paintTroopGround(g:G,h:G,f:TroopFrame):void {
 const {unit,x,y,frozen,perspective}=f;
 if(frozen)paintFrost(h,x,y,f.state.freezeUntil,f.state.time,f.reduce);
 for(const mark of unitFocusMarks(unit.side,unit.lane,unit.kind,unit.hitFlash,frozen)){g.fillStyle(mark.color,mark.alpha*.45);g.fillEllipse(x+mark.x,y+mark.y,mark.width,mark.height);}
 g.fillStyle(0x243c42,perspective.shadowAlpha);g.fillEllipse(x+2,y+2.5,perspective.shadowWidth*1.08,perspective.shadowHeight*1.05);
 g.fillStyle(0x1b120a,Math.min(.42,perspective.shadowAlpha*2.0));g.fillEllipse(x+1.5,y+2.2,perspective.shadowWidth*.92,perspective.shadowHeight*.82);
 const halo=teamHalo(unit.side,unit.kind,perspective.scale,unit.hitFlash,frozen);
 h.fillStyle(halo.color,halo.alpha*.24);h.fillEllipse(x+halo.x,y+halo.y,halo.rx*1.5,halo.ry*1.4,12);
 g.fillStyle(0x120b06,Math.min(.52,perspective.shadowAlpha*2.4));g.fillEllipse(x+1,y+2,perspective.shadowWidth*.66,perspective.shadowHeight*.44);
 const ring=sideRing(unit.side,perspective.scale*(unit.kind===2?1.25:1),frozen);g.lineStyle(ring.width,ring.color,ring.alpha);g.strokeEllipse(x,y+2,ring.rx*2,ring.ry*2);
}

/** Poses a troop sprite (image or vector fallback) from its frame; aftermath poses override the live pose. */
export function poseTroop(body:ImageOrFallback,f:TroopFrame):void {
 const {unit,state,reduce,x,y,frozen,scale,direction,facingDirection,pose,gesture,verdict,recoil,perspective}=f;
 const arrival=f.arrival??{sx:1,sy:1,lift:0,forward:0};
 if(body instanceof Phaser.GameObjects.Image){
  const density=TROOP_FRAME.height/body.height;
  if(verdict){
   body.setFrame(String(verdict.frame));body.setAngle(verdict.angle*facingDirection+recoil.angle);body.setScale(scale*density*verdict.sx,scale*density*verdict.sy).setFlipX(facingDirection<0);
   body.setPosition(x+recoil.x+verdict.forward*facingDirection,y-verdict.lift+recoil.y);
  }else{
   if(!state.paused)body.setFrame(String(pose.frame));
   body.setAngle(pose.angle*direction+gesture.angle*direction+recoil.angle);body.setScale(scale*density*gesture.sx*arrival.sx,scale*density*gesture.sy*arrival.sy).setFlipX(direction<0);
   body.setPosition(x+recoil.x+(gesture.forward+arrival.forward)*direction,y-(state.paused?0:pose.lift)-gesture.lift-arrival.lift+recoil.y);
  }
  if(unit.hitFlash>.105)body.setTint(0xfff4d6);else if(unit.hitFlash>0)body.setTint(0xfff1cc);else if(frozen)body.setTint(0x91e5f0);else if(unit.storyShadow)body.setTint((state.chronicle?.revealUntil??0)>state.time?0xd4e3bc:0xb8b8d1);else if(sideTint(unit.side)!==null)body.setTint(sideTint(unit.side)!);else body.clearTint();
  toneTroop(body,unit.hitFlash>.105?'hit':frozen?'ice':restTone(body.texture.key,unit.side));
 }else{
  body.setPosition(verdict?x+recoil.x+verdict.forward*facingDirection:x+recoil.x+(gesture.forward+arrival.forward)*direction,verdict?y-verdict.lift+recoil.y:y-gesture.lift-arrival.lift+recoil.y).setScale(facingDirection*perspective.scale*(verdict?verdict.sx:gesture.sx*arrival.sx),perspective.scale*(verdict?verdict.sy:gesture.sy*arrival.sy)).setAngle(verdict?verdict.angle*facingDirection+recoil.angle:pose.angle*direction+gesture.angle*direction+recoil.angle);
  drawTroop(body,unit.age,unit.kind,unit.side,verdict?verdict.frame/7:reduce||frozen?0:state.time,verdict?verdict.mode==='triumph':unit.attacking,unit.hitFlash>0);
 }
}

/** The two waiting warriors shown before a battle starts. */
export function paintIdleActors(g:G,idle:readonly ImageOrFallback[],state:BattleState,profile:Profile,groundY:number,clock=0,reduced=false):void {
for(let i=0;i<idle.length;i++){
 const actor=idle[i],side=i===0?'player':'enemy',x=i===0?119:331,y=groundY+15;
 actor.setVisible(state.phase==='ready');
 if(state.phase!=='ready')continue;
 g.fillStyle(0x243e40,.2);g.fillEllipse(x,y+2,25,7);
 actor.setPosition(x,y).setDepth(y+.5);
 const breath=reduced?0:.5+.5*Math.sin(clock*2.2+i*1.6);
 if(actor instanceof Phaser.GameObjects.Image){const s=.47*TROOP_FRAME.height/actor.height;actor.setScale(s*(1-.008*breath),s*(1+.018*breath)).setFlipX(i===1);if(i===1)actor.setTint(sideTint('enemy')!);}
 else {actor.setScale(i===0?1:-1,1);drawTroop(actor,i===0?profile.age:profile.enemyAge,0,side,0,false);}
}
}

/** What one frame of troop updating needs from the army renderer. */
export interface TroopViewContext {
 host:ArmyHost;layers:ArmyLayers;effects:ReturnType<typeof createBattlefieldEffects>;units:Map<number,TroopView>;
 sprite:(age:number,kind:Unit['kind'],side:Side)=>ImageOrFallback;g:G;h:G;
 aftermath:{phase:'won'|'lost';at:number}|null;aftermathElapsed:number;
 aftermathCounts:{triumph:number;withdraw:number;roles:number[];maxForward:number;maxLift:number;maxAngle:number};
 dt?:number;
}

/** Creates, poses and retires one view per unit, accumulating aftermath evidence on the way. */
export function updateTroopViews(c:TroopViewContext):void {
 const {host,layers,effects,units,sprite,g,h,aftermath,aftermathElapsed,aftermathCounts}=c;
 const ids=new Set<number>();
 for(const unit of host.game.state.units){
  ids.add(unit.id);let view=units.get(unit.id);
  const s0=host.game.state,alive=s0.time+(s0.signs?.waited??0),signs=unit.sign?s0.signs:undefined,up=unit.sign==='draw',readying=!!signs&&(up||s0.time<signs.until);
  // The thrower of a sign stands on his gate (first-push.ts); the rider waits before it.
  const x=up?SIGN_THROWER.x:xAt(unit.x),y=up?host.layout().groundY-SIGN_THROWER.lift:host.yAt(unit.lane)+rankStagger(unit.id)+(unit.sign==='run'&&s0.stones?RIDER_FORWARD:0),frozen=unit.side==='enemy'&&host.game.state.freezeUntil>host.game.state.time;
  if(!view){const body=sprite(unit.age,unit.kind,unit.side);layers.armyLayer.add(body);view={body,x,renderX:x,moveUntil:0,y,lane:unit.lane,side:unit.side,dustAt:0};units.set(unit.id,view);}
  const stepped=Math.abs(view.x-x)>.001;
  if(stepped&&!unit.attacking)view.moveUntil=host.game.state.time+.09;
  const moving=!unit.attacking&&(stepped||(view.moveUntil??0)>host.game.state.time);
  const stepDt=c.dt??1/60,smooth=host.reduce()||host.game.state.paused||stepDt<=0?1:1-Math.exp(-stepDt*24);
  const rx=view.renderX===undefined||Math.abs(x-view.renderX)>12?x:view.renderX+(x-view.renderX)*smooth;
  view.renderX=rx;
  const perspective=lanePresentation(unit.lane,unit.kind),scale=troopScale(unit.kind,unit.lane)*(unit.storyBoss?1.35:1);
  const direction=unit.side==='player'?1:-1;
  const interval=ERAS[unit.age]?.units[unit.kind]?.interval??1;
  const waits=!!signs&&signs.behind?.id===unit.id,wind=signs?Math.max(0,Math.min(1,1-((waits?signs.behind!.until:signs.until)-s0.time)/(waits?PAIR.draw:up?SIGNS.draw:SIGNS.ready))):0;
  const attackProgress=readying?(up?.62+.2*wind:.62+.38*wind):unit.attacking?1-Math.max(0,Math.min(1,unit.attackTimer/Math.max(.1,interval))):undefined;
  const pose=troopPose(alive+unit.id*.17,moving,unit.attacking||readying,host.reduce()||frozen,attackProgress,unit.kind);
  const gesture=characterGesture(unit.kind,alive+unit.id*.17,moving,unit.attacking,host.reduce()||frozen);
  const verdict=aftermath?.phase===host.game.state.phase?battleAftermathPose({phase:aftermath.phase,side:unit.side,kind:unit.kind,elapsed:aftermathElapsed,reduced:host.reduce()}):null;
  const facingDirection=verdict?.facing==='home'?-direction:direction;
  if(verdict){aftermathCounts[verdict.mode]++;aftermathCounts.roles[unit.kind]++;aftermathCounts.maxForward=Math.max(aftermathCounts.maxForward,verdict.forward);aftermathCounts.maxLift=Math.max(aftermathCounts.maxLift,verdict.lift);aftermathCounts.maxAngle=Math.max(aftermathCounts.maxAngle,Math.abs(verdict.angle));}
  const recoil=verdict?stillReaction:hitReaction(unit.hitFlash,unit.side,unit.kind,host.reduce()||frozen);
  const surge=orderSurge(activeBattleOrder(host.game.state,host.game.state.time),unit.side,moving&&!frozen,host.reduce());
  view.lean=(view.lean??0)+(surge.lean-(view.lean??0))*(1-Math.exp(-stepDt*8));
  // Getting ready: both raise the arm (strip frame 4); the rider's beast sinks and paws the ground, slow then quicker.
  const stamp=readying&&!up&&!host.reduce()&&!frozen?Math.abs(Math.sin((3+4*wind)*alive)):0;
  const leaned=readying&&!up?{...gesture,angle:2+4*wind,sy:gesture.sy*(.95-.04*stamp),forward:-3*wind-1.5*stamp}:{...gesture,angle:gesture.angle+view.lean};
  const frame:TroopFrame={arrival:effects.arrivalFor(unit.id),unit,state:host.game.state,reduce:host.reduce(),x:rx,y,frozen,scale,direction,facingDirection,pose,gesture:leaned,verdict,recoil,perspective};
  if(!up)paintTroopGround(g,h,frame);
  poseTroop(view.body,frame);
  if(up){view.body.setDepth(host.yAt(1)+14);}
  if(readying&&!up&&stamp>.96&&host.clock()-view.dustAt>.22){effects.emit(x+6,y+2,3,0xdfd4b1,true,.5,unit.lane);view.dustAt=host.clock();}
  // Troops win a same-baseline tie against the building and its damage marks.
  if(!up)view.body.setDepth(y+.5);
  if(moving&&!host.game.state.paused&&!frozen&&host.clock()-view.dustAt>surge.dustEvery){effects.emit(x,y+2,1,0xdfd4b1,true,.45,unit.lane);view.dustAt=host.clock();}
  view.x=x;view.y=y;view.lane=unit.lane;
 }
 if(navigator.webdriver&&aftermath?.phase===host.game.state.phase)host.canvas().dataset.battleAftermath=JSON.stringify({phase:aftermath.phase,elapsed:aftermathElapsed,triumph:aftermathCounts.triumph,withdraw:aftermathCounts.withdraw,roles:aftermathCounts.roles,maxForward:aftermathCounts.maxForward,maxLift:aftermathCounts.maxLift,maxAngle:aftermathCounts.maxAngle,reduced:host.reduce()});
 else delete host.canvas().dataset.battleAftermath;
 for(const [id,view]of units)if(!ids.has(id)){
  if(host.reduce())view.body.destroy();
  else {if(view.body instanceof Phaser.GameObjects.Image){view.body.clearTint();toneTroop(view.body,restTone(view.body.texture.key,view.side));}effects.fallen.add(view.body,view.side);}
  units.delete(id);
 }
}
