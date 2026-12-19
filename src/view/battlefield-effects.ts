import type Phaser from 'phaser';
import {DeathVisuals} from './death-visuals.ts';
import {createActionEchoes} from './action-echoes.ts';
import {baseDamagePalette,baseDamageStage} from './base-damage.ts';
import {compactNumber} from '../game/format.ts';
import type {GamePort,Side,Unit} from '../game/types';
import type {createBattlefieldMarks} from './battlefield-marks.ts';
import {createCues} from './battlefield-cues.ts';
import {createParticles} from './battlefield-particles.ts';
import type {Layout} from './battlefield-types.ts';

export interface EffectsHost {
 scene:Phaser.Scene;
 game:GamePort;
 world():Phaser.GameObjects.Container;
 canvas():HTMLCanvasElement;
 layout():Layout;
 reduce():boolean;
 clock():number;
 /** Overrides the automation flag that gates review evidence (defaults to navigator.webdriver). */
 webdriver?():boolean;
}

/**
 * Transient combat feedback: sparks, rings, projectiles, flares, floating numbers and the
 * attack and impact cues, plus the hit-stop timer. Owns its pools; the scene feeds it events.
 */
export function createBattlefieldEffects(host:EffectsHost,layers:{fx:Phaser.GameObjects.Graphics;glow:Phaser.GameObjects.Graphics;groundFx:Phaser.GameObjects.Graphics[]},marks:ReturnType<typeof createBattlefieldMarks>){
 const {fx,glow,groundFx}=layers;
 const answers=createActionEchoes({...host,camera:host.scene.cameras.main},layers);
 const particles=createParticles(host,layers);
 const cues=createCues(host,layers);
 const {emit,ring,flare,floatText}=particles;
 let baseHit:Record<Side,number>={player:0,enemy:0};
 let stop=0,cool=0,stops=0,stopId=0;
 const fallen=new DeathVisuals();
 function baseImpact(x:number,y:number,amount:number,heavy:boolean,targetSide:Side,targetAge:number):void {
   baseHit[targetSide]=.18;
   const palette=baseDamagePalette(targetAge),state=host.game.state;
   const hp=targetSide==='player'?state.playerHp:state.enemyHp,maxHp=targetSide==='player'?state.playerMaxHp:state.enemyMaxHp;
   const critical=baseDamageStage(hp,maxHp)==='critical';
   emit(x,y,critical?(heavy?13:9):(heavy?9:6),palette.debris,true,critical?.5:.36);
   emit(x,y-6,heavy?6:3,targetSide==='enemy'?0xffd27a:0x9de6ef,false,.32);
   ring(x,y,targetSide==='player'?0x8fe7f0:0xffbb8b,heavy?29:18);
   flare(x,y,heavy?34:22,targetSide==='player'?0x7fdcff:0xffa060,heavy?.34:.24);
   if(amount>0)floatText(x,y-17,compactNumber(amount),'#fff1c8',false,heavy);
   if(heavy){answers.cameraKick(55,.0012,1);answers.addTrauma(.45);}
  }
 function impact(x:number,y:number,amount:number,age:number,kind:Unit['kind'],side:Side,heavy=kind===2):void {
   cues.pushImpactCue({x,y,age,kind,side,life:heavy?.3:.24,max:heavy?.3:.24});
   emit(x,y+4,heavy?8:4,side==='player'?0xf6dca8:0xff9b71,true,heavy?.38:.24);
   if(!host.reduce()){
    if(heavy){ring(x,y+2,0xffe49c,17);answers.cameraKick(42,.0009,1);answers.addTrauma(.15);}
    else ring(x,y+2,side==='player'?0xf6e6b8:0xffb38a,10);
   }
   flare(x,y,heavy?24:14,side==='player'?0xbfefff:0xffc890,heavy?.26:.18);
   if(amount>0)floatText(x,y-15,compactNumber(amount),'#fff1c8',false,heavy);
  }
 function step(dt:number):void {
   fx.clear();glow.clear();marks.step(dt);cues.drawAttackCues(dt);cues.drawImpactCues(dt);fallen.step(dt,host.reduce());
   baseHit.player=Math.max(0,baseHit.player-dt);baseHit.enemy=Math.max(0,baseHit.enemy-dt);
   particles.stepSparks(dt);particles.stepRings(dt);
   cues.stepBolts(dt,bolt=>{
    if(bolt.meteor)answers.meteorLanding(bolt.to.x,bolt.to.y);
    if(bolt.meteor){answers.cameraKick(95,.0035,1);flare(bolt.to.x,bolt.to.y,42,0xffb86b,.42);}
    if(bolt.targetBase&&bolt.targetSide!==undefined&&bolt.targetAge!==undefined)baseImpact(bolt.to.x,bolt.to.y,bolt.damage,bolt.heavy,bolt.targetSide,bolt.targetAge);
    else impact(bolt.to.x,bolt.to.y,bolt.damage,bolt.age,bolt.kind,bolt.side,bolt.heavy);
    if(bolt.memory)marks.remember(bolt.memory);
   });
   particles.stepFlares(dt);particles.stepFloaters(dt);answers.step(dt);
   marks.rewardEvidence(particles.floaters());
 }
 function reset(reason:'motion'|'scene'='scene'):void {
  stop=0;cool=0;stopId++;answers.reset();delete host.canvas().dataset.battleOrder;baseHit={player:0,enemy:0};
  marks.reset(reason,cues.pendingMemories());
  delete host.canvas().dataset.battlefieldMemoryPending;
  for(const g of groundFx)g.clear();
  cues.clear();fallen.clear();particles.clear();glow.clear();
 }
 return {
  ...answers,fallen,emit,ring,flare,floatText,impact,baseImpact,step,reset,
  /** Seconds left on each base's hit pulse, read by the base-damage painter. */
  baseHit:(side:Side)=>baseHit[side],
  pushImpactCue:cues.pushImpactCue,pushAttackCue:cues.pushAttackCue,pushBolt:cues.pushBolt,
  cueSnapshot:cues.snapshot,
  /** Hit-stop: a heavy blow freezes the scene (40 ms elite kill / 90 ms fort breach), at most once per 0.4 s. */
  hitStop:{
   get count():number {return stops;},
   get remaining():number {return stop;},
   get cooldown():number {return cool;},
   get id():number {return stopId;},
   get timeScale():number {return stop>0?0:1;},
   trigger():boolean {if(cool>0)return false;stop=.05;cool=.5;stops++;stopId++;if(host.webdriver?host.webdriver():navigator.webdriver)host.canvas().dataset.hitStops=String(stops);return true;},
   triggerJuice(duration=.04,reduced=host.reduce()):boolean {if(reduced||cool>0)return false;stop=duration;cool=.4;stops++;stopId++;if(host.webdriver?host.webdriver():navigator.webdriver)host.canvas().dataset.hitStops=String(stops);return true;},
   cancel():void {stop=0;cool=0;stopId++;},
   /** Cools the limiter and reports whether this frame is frozen. */
   frozen(dt:number):boolean {
    if(cool>0)cool=Math.max(0,cool-dt);
    if(stop>0){stop=Math.max(0,stop-dt);return true;}
    return false;
   },
  },
 };
}
