import Phaser from 'phaser';


import {groundEffectDepth} from './ground-effects.ts';







import {createBaseSprite,createTroopSprite} from './battlefield-sprites.ts';
import {paintWaveSignal} from './battlefield-wave-signal.ts';
import {paintFieldCamp} from './battlefield-camp.ts';
import {paintDuskLamps} from './gate-lanterns.ts';
import {gateDark} from './base-damage.ts';
import {DARK_GATE,darkGateTexture} from './enemy-gate-texture.ts';
import {duskSight} from '../game/dusk-raid.ts';
import { paintIdleActors, updateTroopViews } from './battlefield-troop-paint.ts';
import {SIDE_COLOURS} from './side-identity.ts';
import type {ChronicleView} from './chronicle-view.ts';
import type {WaveArrivalFrame} from './wave-arrival.ts';
import type {GamePort,Unit,Side} from '../game/types';
import type {createBattlefieldEffects} from './battlefield-effects.ts';
import { type ImageOrFallback, type Layout, type TroopView } from './battlefield-types.ts';

export interface ArmyHost {
 scene:Phaser.Scene;
 game:GamePort;
 element:HTMLElement;
 pixelRatio:number;
 canvas():HTMLCanvasElement;
 layout():Layout;
 yAt(lane:number):number;
 reduce():boolean;
 clock():number;
 aftermath():{phase:'won'|'lost';at:number}|null;
 clearAftermath():void;
 waveArrival():WaveArrivalFrame|null;
}
export interface ArmyLayers {
 shadows:Phaser.GameObjects.Graphics;halos:Phaser.GameObjects.Graphics;armyLayer:Phaser.GameObjects.Container;
 arrivalSignal:Phaser.GameObjects.Graphics;baseDamage:Phaser.GameObjects.Graphics;groundFx:Phaser.GameObjects.Graphics[];
 campProps:Phaser.GameObjects.Graphics;chronicleView:ChronicleView;
}

/** Troop and base sprites, the idle pair, the field camp and the wave signal: creates, poses and sorts them each frame. */
export function createBattlefieldArmy(host:ArmyHost,layers:ArmyLayers,effects:ReturnType<typeof createBattlefieldEffects>){
 const units=new Map<number,TroopView>();
 let idle:ImageOrFallback[]=[],campActors:ImageOrFallback[]=[];
 let playerBase!:ImageOrFallback,enemyBase!:ImageOrFallback;
 const sprite=(age:number,kind:Unit['kind'],side:Side):ImageOrFallback=>createTroopSprite(host.scene,age,kind,side);
 const createBase=(age:number,side:Side):ImageOrFallback=>createBaseSprite(host.scene,age,side);
 const dark:(Phaser.GameObjects.Image|undefined)[]=[];
 /** Lays the dark copy of a fallen gate exactly over it; made only when a gate first falls. */
 const showDark=(base:ImageOrFallback,i:0|1,alpha:number):void=>{
  if(alpha<=0||!(base instanceof Phaser.GameObjects.Image)){dark[i]?.setVisible(false);return;}
  const image=dark[i]??=host.scene.add.image(0,0,base.texture.key);if(!image.parentContainer)layers.armyLayer.add(image);
  image.setTexture(darkGateTexture(host.scene,base.texture.key)).setOrigin(base.originX,base.originY).setScale(base.scaleX,base.scaleY).setFlipX(base.flipX).setPosition(base.x,base.y).setDepth(base.depth+.05).setTint(DARK_GATE).setAlpha(alpha).setVisible(true);
 };
 function draw(dt=1/60):void {
   const g=layers.shadows,h=layers.halos;g.clear();h.clear();
   const {groundY}=host.layout();
   if(host.game.state.phase==='ready'||host.game.state.phase==='running')host.clearAftermath();const aftermath=host.aftermath();
   let aftermathElapsed=aftermath?Math.max(0,host.clock()-aftermath.at):0;aftermathElapsed=Math.min(1.3,aftermathElapsed);
   const aftermathCounts={triumph:0,withdraw:0,roles:[0,0,0],maxForward:0,maxLift:0,maxAngle:0};
   // The only buildings on the road are the two gates the fighters strike: they are painted behind every row, so that nobody strikes from behind a painting.
   const breathe=host.reduce()?1:.9+.1*Math.sin(host.clock()*2.2);
   g.fillStyle(0x120b06,.32);
   g.fillEllipse(70,groundY+15,134,21);
   g.fillEllipse(380,groundY+15,134,21);
   g.lineStyle(1.4,SIDE_COLOURS.player,.38);g.strokeEllipse(70,groundY+15,134,21);
   g.lineStyle(1.4,SIDE_COLOURS.enemy,.42);g.strokeEllipse(380,groundY+15,134,21);
   const {playerHp,enemyHp}=host.game.state;
   if(playerHp>0){h.fillStyle(0xffd18a,.07*breathe);h.fillCircle(70,groundY-2,28);}
   if(enemyHp>0){h.fillStyle(0xff8a5b,.07*breathe);h.fillCircle(380,groundY-2,28);}
   playerBase.setPosition(70,groundY+15).setDepth(groundY-3);
   enemyBase.setPosition(380,groundY+15).setDepth(groundY-3);
   showDark(playerBase,0,gateDark(playerHp,aftermathElapsed,host.reduce()));showDark(enemyBase,1,gateDark(enemyHp,aftermathElapsed,host.reduce()));
   paintWaveSignal(host,layers.arrivalSignal,groundY,effects);
   layers.baseDamage.setDepth(groundY-2.9);
   for(let lane=0;lane<3;lane++)layers.groundFx[lane].clear().setDepth(groundEffectDepth(groundY,lane,host.layout().laneGap));
   updateTroopViews({host,layers,effects,units,sprite,g,h,aftermath,aftermathElapsed,aftermathCounts,dt});
   // The dusk raid: raiders show only inside lamplight (game/dusk-raid.ts); outside a raid every view is whole.
   for(const view of units.values())view.body.setAlpha(view.side==='enemy'?duskSight(host.game.state,view.x/.45):1);
   if(host.game.state.dusk)paintDuskLamps(g,h,host.game.state.dusk.lamps,groundY,host.clock(),host.reduce(),host.game.state.phase==='ready');
   if(navigator.webdriver)host.canvas().dataset.sign=host.game.state.phase==='running'?host.game.state.signs?.now??'':'';
   if(navigator.webdriver)host.canvas().dataset.battlefieldEnemyViews=String([...units.values()].filter(view=>view.side==='enemy').length);
   paintIdleActors(g,idle,host.game.state,host.game.profile,groundY,host.clock(),host.reduce());
   layers.chronicleView.update(host.game.profile,host.game.state,groundY,host.layout().laneGap,host.reduce());
   paintFieldCamp(host,layers,campActors);
   layers.armyLayer.sort('depth');
 }
 return {
  units,
  draw,
  /** Rebuilds the bases, the idle pair and the camp recruits for the current ages. */
  syncActors(p:{age:number;enemyAge:number}):void {
   playerBase?.destroy();enemyBase?.destroy();
   playerBase=createBase(p.age,'player');enemyBase=createBase(p.enemyAge,'enemy');
   layers.armyLayer.add([playerBase,enemyBase]);
   for(const actor of idle)actor.destroy();idle=[];
   for(const side of ['player','enemy'] as const){const actor=sprite(side==='player'?p.age:p.enemyAge,0,side);layers.armyLayer.add(actor);idle.push(actor);}
   for(const actor of campActors)actor.destroy();campActors=[];
   for(const kind of [0,1,2] as const){const actor=sprite(p.age,kind,'player');layers.armyLayer.add(actor);campActors.push(actor);}
  },
  /** A replacement battle: drop every troop sprite. */
  clearUnits():void {for(const view of units.values())view.body.destroy();units.clear();},
  /** Scene shutdown: forget sprites without destroying them (Phaser owns them). */
  forget():void {units.clear();dark.length=0;idle=[];campActors=[];},
 };
}
