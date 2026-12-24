import Phaser from 'phaser';
import {gateLanternPlan,paintGateLanterns} from './gate-lanterns.ts';
import {orderPresentationFrame} from './order-presentation.ts';
import {ChronicleView} from './chronicle-view.ts';
import {storybookArt} from './storybook-art.ts';
import {cacheStorybookDepth,type StorybookDepthTriangle} from './storybook-depth.ts';
import {reducedMotion,projectileForHit,traitCueForHit} from './combat-feedback.ts';
import {arenaLayout,foregroundPlacement,landscapePlacement,visualEra} from './visual-theme.ts';
import {ensureVillageLight,villageOrderHudChanged,type VillageViewport} from './village-life.ts';
import {type VillageMoodSnapshot} from './village-mood.ts';
import {createVillageMuster,rememberVillageMuster,villageMusterFrame} from './village-muster.ts';
import {lanePresentation,projectileLift} from './lane-perspective.ts';
import {foregroundTexture,landscapeTexture,PROP_ASSETS,propTexture,visualAssets,placeAge} from './visual-assets.ts';
import {waveArrivalForPort,type WaveArrivalFrame} from './wave-arrival.ts';
import {battlefieldMemoryIntentForHit,type BattlefieldMemoryInput} from './battlefield-memory.ts';
import {compactNumber} from '../game/format.ts';
import {createHudMeasure} from './battlefield-hud.ts';
import {createBattlefieldMarks} from './battlefield-marks.ts';
import {createBattlefieldEffects} from './battlefield-effects.ts';
import {createBattlefieldArmy} from './battlefield-army.ts';
import {tr} from '../game/locale.ts';
import {createBattlefieldAtmosphere} from './battlefield-atmosphere.ts';
import {paintBaseDamage,paintFallen,paintHealthBars,paintOrders,PILE_X,STONE_BLOCKS,type FallenStone} from './battlefield-overlays.ts';
import {tint,xAt} from './battlefield-types.ts';
import {SIGN_THROWER} from './battlefield-troop-paint.ts';
import type {BattleState,GameEvent,GamePort,Side,Phase} from '../game/types';

export interface SceneHost {
 element:HTMLElement;
 game:GamePort;
 onFrame:(force?:boolean)=>void;
 onEvents:(events:GameEvent[])=>void;
 options:{isVisible?:()=>boolean;lamplighter?:()=>boolean;villageMood?:()=>Readonly<VillageMoodSnapshot>;onPresentation?:(dt:number,events:readonly GameEvent[])=>void};
 isDisposed():boolean;
 motionQuery:MediaQueryList;
 loading:HTMLElement;
 pixelRatio:number;
}

/** The Phaser scene: lays out the layers, then each frame steps the game and hands the frame to the collaborators. */
class Battlefield extends Phaser.Scene {
  private readonly ctx:SceneHost;
  private world!:Phaser.GameObjects.Container;
  private chronicleView!:ChronicleView;
  private sky!:Phaser.GameObjects.Image;
  private ambience!:Phaser.GameObjects.Graphics;
  private baseDamage!:Phaser.GameObjects.Graphics;
  private armyLayer!:Phaser.GameObjects.Container;
  private arrivalSignal!:Phaser.GameObjects.Graphics;
  private foreground!:Phaser.GameObjects.Image;
  private groundFx:Phaser.GameObjects.Graphics[]=[];
  private shadows!:Phaser.GameObjects.Graphics;
  private fx!:Phaser.GameObjects.Graphics;
  private bars!:Phaser.GameObjects.Graphics;
  private stageLight!:Phaser.GameObjects.Container;
  private villageViewport!:VillageViewport;
  private storybookDepth:readonly StorybookDepthTriangle[]=[];
  private villageHudPhase:Phase|null=null;
  private villageHudPaused:boolean|null=null;
  private villageMuster=createVillageMuster();
  private readonly hud:ReturnType<typeof createHudMeasure>;
  private readonly marks:ReturnType<typeof createBattlefieldMarks>;
  private effects!:ReturnType<typeof createBattlefieldEffects>;
  // Review diagnostics (tests/fixtures/layering.ts) read the live cues; the collaborator owns them.
  get attackCues(){return this.effects?.cueSnapshot().attackCues;}
  get impactCues(){return this.effects?.cueSnapshot().impactCues;}
  get bolts(){return this.effects?.cueSnapshot().bolts;}
  private army!:ReturnType<typeof createBattlefieldArmy>;
  private atmosphere!:ReturnType<typeof createBattlefieldAtmosphere>;
  private halos!:Phaser.GameObjects.Graphics;
  private lanternBody!:Phaser.GameObjects.Graphics;
  private lanternGlow!:Phaser.GameObjects.Graphics;
  private lanternSprites:Phaser.GameObjects.Image[]=[];
  private lanternsLit=false;
  private glow!:Phaser.GameObjects.Graphics;
  private mist!:Phaser.GameObjects.Container;
  private clouds!:Phaser.GameObjects.Container;
  private stars!:Phaser.GameObjects.Container;
  private streak!:Phaser.GameObjects.Graphics;
  private baseText:Phaser.GameObjects.Text[]=[];
  private campProps!:Phaser.GameObjects.Graphics;
  private layout=arenaLayout(450,430);
  private ages='';
  private lastState:BattleState|null=null;
  private aftermath:{phase:'won'|'lost';at:number}|null=null;
  private readonly fallen:FallenStone[]=[];
  private clock=0;
  private reduce=false;
  private failed=false;
  private orderFrame:ReturnType<typeof orderPresentationFrame>=null;
  private musterFrame:ReturnType<typeof villageMusterFrame>=null;
  private waveArrival:WaveArrivalFrame|null=null;
  constructor(ctx:SceneHost){
   super('battlefield');
   this.ctx=ctx;
   const {element,game}=ctx;
   this.hud=createHudMeasure(element,()=>this.game.canvas,()=>this.layout);
   this.marks=createBattlefieldMarks({ambience:()=>this.ambience,fx:()=>this.fx,canvas:()=>this.game.canvas,layout:()=>this.layout,yAt:lane=>this.yAt(lane),reduce:()=>this.reduce,paused:()=>game.state.paused,measureHud:()=>this.hud.regions(),scene:()=>this,world:()=>this.world});
  }
  preload():void {
   for(const asset of visualAssets()){
    if(asset.format==='image')this.load.image(asset.key,asset.url);
    else this.load.svg(asset.key,asset.url);
   }
   for(const [name,url] of PROP_ASSETS)this.load.image(propTexture(name),url);
   this.load.on('loaderror',()=>{this.failed=true;});
  }
  create():void {
   const host=this.ctx,{game,element,options}=host;
   if(host.isDisposed())return;
   this.layout=arenaLayout(this.scale.width,this.scale.height);
   for(const asset of visualAssets())if(asset.frames&&this.textures.exists(asset.key)){
    const texture=this.textures.get(asset.key);
    const frameWidth=asset.width/asset.frames;
    for(let frame=0;frame<asset.frames;frame++)texture.add(String(frame),0,frame*frameWidth,0,frameWidth,asset.height);
   }
   this.world=this.add.container();
   this.sky=this.add.image(0,0,this.textures.exists(landscapeTexture(placeAge(game.profile)))?landscapeTexture(placeAge(game.profile)):'__WHITE').setOrigin(0);
   this.world.add(this.sky);
   this.stars=this.add.container();this.world.add(this.stars);
   this.streak=this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);this.world.add(this.streak);
   this.clouds=this.add.container();this.world.add(this.clouds);
   this.ambience=this.add.graphics();this.world.add(this.ambience);
   this.stageLight=this.add.container();this.world.add(this.stageLight);
   if(storybookArt(placeAge(game.profile)))this.initVillageLights();
   this.shadows=this.add.graphics();this.world.add(this.shadows);
   this.halos=this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);this.world.add(this.halos);
   // The Lamplighter's lanterns (app subscription): behind the gate and the army, never in front of a troop.
   this.lanternGlow=this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);this.world.add(this.lanternGlow);
   this.lanternBody=this.add.graphics();this.world.add(this.lanternBody);
   this.armyLayer=this.add.container();this.world.add(this.armyLayer);
   this.arrivalSignal=this.add.graphics();this.armyLayer.add(this.arrivalSignal);
   this.campProps=this.add.graphics();this.armyLayer.add(this.campProps);
   this.chronicleView=new ChronicleView(this,this.armyLayer);
   this.baseDamage=this.add.graphics();this.armyLayer.add(this.baseDamage);
   // Fixed pools share the actor sort; no masks or per-particle game objects.
   for(let lane=0;lane<3;lane++){const g=this.add.graphics();this.armyLayer.add(g);this.groundFx.push(g);}
   this.foreground=this.add.image(0,0,this.textures.exists(foregroundTexture(placeAge(game.profile)))?foregroundTexture(placeAge(game.profile)):'__WHITE').setOrigin(0);
   if(this.foreground.texture.key==='__WHITE')this.foreground.setVisible(false);
   this.world.add(this.foreground);
   this.mist=this.add.container();this.world.add(this.mist);
   this.fx=this.add.graphics();this.world.add(this.fx);
   this.glow=this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);this.world.add(this.glow);
   this.bars=this.add.graphics();this.world.add(this.bars);
   for(let i=0;i<2;i++){
    const text=this.add.text(0,0,'',{fontFamily:'"Almo Arabic", Georgia, "Times New Roman", serif',fontSize:'9.5px',fontStyle:'bold',color:'#fff6dc',stroke:'#13232e',strokeThickness:2.2,padding:{x:4,y:2},resolution:Math.min(3,Math.max(2,globalThis.devicePixelRatio||2))}).setOrigin(.5);
    this.baseText.push(text);this.world.add(text);
   }
   this.effects=createBattlefieldEffects({scene:this,game,world:()=>this.world,canvas:()=>this.game.canvas,layout:()=>this.layout,reduce:()=>this.reduce,clock:()=>this.clock},{fx:this.fx,glow:this.glow,groundFx:this.groundFx},this.marks);
   this.army=createBattlefieldArmy({scene:this,game,element,get pixelRatio(){return host.pixelRatio;},canvas:()=>this.game.canvas,layout:()=>this.layout,yAt:lane=>this.yAt(lane),reduce:()=>this.reduce,clock:()=>this.clock,aftermath:()=>this.aftermath,clearAftermath:()=>{this.aftermath=null;},waveArrival:()=>this.waveArrival},{shadows:this.shadows,halos:this.halos,armyLayer:this.armyLayer,arrivalSignal:this.arrivalSignal,baseDamage:this.baseDamage,groundFx:this.groundFx,campProps:this.campProps,chronicleView:this.chronicleView},this.effects);
   this.atmosphere=createBattlefieldAtmosphere({scene:this,game,canvas:()=>this.game.canvas,layout:()=>this.layout,clock:()=>this.clock,reduce:()=>this.reduce,aftermath:()=>this.aftermath,waveArrival:()=>this.waveArrival,orderFrame:()=>this.orderFrame,musterFrame:()=>this.musterFrame,villageViewport:()=>this.villageViewport,storybookDepth:()=>this.storybookDepth,villageMood:options.villageMood},{ambience:this.ambience,streak:this.streak,stars:this.stars,clouds:this.clouds,mist:this.mist,stageLight:this.stageLight});
   this.scale.on('resize',this.resize,this);
   this.events.once('shutdown',()=>{delete this.game.canvas.dataset.waveArrival;delete this.game.canvas.dataset.battleAftermath;delete this.game.canvas.dataset.villageVerdict;delete this.game.canvas.dataset.villageWatchfire;delete this.game.canvas.dataset.villageOrderAnswer;delete this.game.canvas.dataset.villageMusterAnswer;delete this.game.canvas.dataset.battlefieldMemory;delete this.game.canvas.dataset.spoilsHomecoming;delete this.game.canvas.dataset.spoilsReward;delete this.game.canvas.dataset.battlefieldReviewFrameReady;this.aftermath=null;this.orderFrame=null;this.musterFrame=null;this.waveArrival=null;this.villageMuster=createVillageMuster();this.scale.off('resize',this.resize,this);this.effects.reset();this.army.forget();this.chronicleView.destroy();});
   this.resize();this.syncEra();host.loading.remove();
   if(this.failed)element.dispatchEvent(new CustomEvent('visual-fallback',{bubbles:true}));
  }
  private resize():void {
   if(!this.world)return;
   this.layout=arenaLayout(this.scale.width,this.scale.height);
   this.world.setScale(this.layout.scale); // one scale: heads, circles and bodies never stretch
   this.placeLandscape();
   this.placeForeground();
   this.cacheVillageViewport();
   this.effects.reset();
  }
  private cacheVillageViewport():void {
   const host=this.ctx,{game}=host;
   const viewport=this.hud.viewport(placeAge(game.profile));
   this.villageViewport=viewport;
   this.storybookDepth=cacheStorybookDepth(placeAge(game.profile),viewport);
   this.villageHudPaused=game.state.paused;
   this.marks.setHudBounds(this.hud.regions());
  }
  private initVillageLights():void {
   const key=ensureVillageLight(this.textures);
   // Six scene-lifetime quads: four authored lamps plus two saved restoration witnesses.
   while(this.stageLight.length<6)this.stageLight.add(this.add.image(0,0,key).setBlendMode(Phaser.BlendModes.ADD).setVisible(false));
   for(let i=0;i<6;i++)(this.stageLight.getAt(i) as Phaser.GameObjects.Image).setTexture(key);
  }
  private placeLandscape():void {
   if(!this.sky)return;
   if(this.sky.texture.key==='__WHITE'){
    this.sky.setPosition(0,0).setScale(450/Math.max(1,this.sky.width),this.layout.height/Math.max(1,this.sky.height));
    return;
   }
   const placement=landscapePlacement(450,this.layout.height,this.layout.groundY);
   this.sky.setPosition(placement.x,placement.y).setScale(placement.scale);
  }
  private placeForeground():void {
   if(!this.foreground||!this.foreground.visible)return;
   const placement=foregroundPlacement(450,this.layout.height,this.layout.groundY);
   this.foreground.setPosition(placement.x,placement.y).setDisplaySize(placement.width,placement.height);
  }
  private yAt(lane:number):number{return this.layout.groundY+lane*this.layout.laneGap;}
  private syncEra():void {
   const host=this.ctx,{game,element}=host;
   const p=game.profile,key=`${p.age}:${p.enemyAge}`;
   if(this.ages===key)return;this.ages=key;
   const backdrop=landscapeTexture(placeAge(p)),foreground=foregroundTexture(placeAge(p));
   if(this.textures.exists(backdrop))this.sky.setTexture(backdrop).clearTint();else this.sky.setTexture('__WHITE').setTint(tint(visualEra(placeAge(p)).ground));
   if(this.textures.exists(foreground))this.foreground.setTexture(foreground).setVisible(true).clearTint();else this.foreground.setVisible(false);
   this.placeLandscape();this.placeForeground();
   if(storybookArt(placeAge(p)))this.initVillageLights();
   this.cacheVillageViewport();
   this.army.syncActors(p);
   const shell=element.closest<HTMLElement>('.game-shell');
   if(shell){shell.dataset.era=String(p.age);shell.style.setProperty('--era-accent',visualEra(p.age).accent);}
  }
  private event(e:GameEvent):void {
   const host=this.ctx,{game}=host;
   this.villageMuster=rememberVillageMuster(this.villageMuster,e,game.state.time);
   const x=xAt(e.x??500),y=this.yAt(e.lane??1);
   if(e.type==='order'){
    this.effects.ring(106,this.layout.groundY-14,e.order==='advance'?0xf0ce87:0xa9dfdc,28);
    this.effects.emit(106,this.layout.groundY-18,10,e.order==='advance'?0xf6dca8:0xa9dfdc,false,.45);
    this.effects.floatText(106,this.layout.groundY-58,e.order==='advance'?tr('ADVANCE','تقدّموا'):tr('HOLD THE LINE','اثبُتوا'),e.order==='advance'?'#f0ce87':'#a9dfdc',false);return;
   }
   if(e.type==='charger'){
    // Battle 1's charger (game/first-push.ts): its run, the Hold that stops it, the blow on the gate.
    // A sign names the threat, never its answer; the thrower's words sit over the enemy gate.
    const thrower=e.sign==='draw',stones=!!game.state.stones; // from battle 2 the body is the sign: no word over it
    if(stones&&e.outcome!=='struck'){if(e.outcome==='stopped'&&!thrower){this.effects.ring(x,y-10,0xa9dfdc,26);this.effects.emit(x,y-12,12,0xa9dfdc,true,.5,e.lane??1);}return;}
    if(e.outcome==='charging'){this.effects.floatText(xAt(Math.min(e.x??500,690)),thrower?this.layout.groundY-174:y-66,thrower?tr('A THROWER ON THE GATE','رامٍ فوق البوّابة'):e.sign?tr('A RIDER GETS READY','فارسٌ يتأهّب'):tr('HE RUNS FOR YOUR GATE','يندفع نحو بوّابتك'),'#f0b98a',false);if(thrower)return;this.effects.ring(x,y-10,0xf0b98a,22);return;}
    if(e.outcome==='stopped'&&thrower){this.effects.floatText(330,this.layout.groundY-118,tr('HE CLIMBS DOWN','نزل الرامي'),'#f0ce87',false);return;}
    if(e.outcome==='stopped'){this.effects.floatText(x,y-50,tr('STOPPED AT THE LINE','توقّف عند الصفّ'),'#a9dfdc',false);this.effects.ring(x,y-10,0xa9dfdc,26);this.effects.emit(x,y-12,12,0xa9dfdc,true,.5,e.lane??1);return;}
    if(thrower&&!this.reduce)for(let i=0;i<3;i++)this.effects.pushBolt({from:{x:SIGN_THROWER.x-SIGN_THROWER.tip,y:this.layout.groundY-SIGN_THROWER.lift-SIGN_THROWER.tipUp},to:{x:58+i*13,y:this.layout.groundY-18-i*7},life:.42+i*.09,max:.42+i*.09,arc:64+i*8,age:0,kind:1,side:'enemy',heavy:i===0,damage:i===0?e.amount??0:0,targetBase:true,targetAge:game.profile.age});
    else this.effects.baseImpact(x,this.layout.groundY-22,e.amount??0,true,'player',game.profile.age);
    this.effects.floatText(x+62,this.layout.groundY-122,tr('THE GATE SHAKES','اهتزّت البوّابة'),'#f0b98a',false);if(!this.reduce)this.effects.cameraKick(90,.002,2);return;
   }
   if(e.type==='stone'){const left=e.amount??0,block=STONE_BLOCKS[Math.max(0,Math.min(STONE_BLOCKS.length-1,left))];this.effects.baseImpact(PILE_X+block.x,this.layout.groundY-block.y,0,true,'enemy',game.profile.enemyAge);this.effects.addTrauma(.35);this.fallen.push({x:PILE_X+block.x,y:this.layout.groundY+8-block.y,v:-150,w:block.w,h:block.h,spin:0,life:1.1});return;}
   if(e.type==='win'||e.type==='lose')this.aftermath={phase:e.type==='win'?'won':'lost',at:this.clock};
   if(e.type==='win'||e.type==='lose')this.effects.addTrauma(.85);
   if(e.storyCue){
    const words:Partial<Record<NonNullable<GameEvent['storyCue']>,string>>={'bell-warning':tr('THE BELL WAKES','الجرس يستيقظ'),'bell-stilled':tr('STILLED','سكت الجرس'),shatter:tr('SHATTER','تحطّم'),captain:game.profile.chronicle?.captain==='gatekeeper'?tr('STAND TOGETHER','كتفاً إلى كتف'):tr('BORROWED DAWN','فجرٌ مستعار'),rally:tr('TOGETHER','معاً'),rescued:tr('COME HOME','عُد إلى البيت')};
    if(words[e.storyCue])this.effects.floatText(x,y-50,words[e.storyCue]!,'#e5d4ad',e.storyCue==='captain');
    this.effects.ring(x,y-10,e.storyCue==='shatter'?0xacc9c5:0xd5bd89,18);
    if((e.amount??0)<=0)return;
   }
   this.effects.recordProvision(e);
   if(e.type==='spawn')this.effects.recordArrival(e,game.state.units);
   if(e.type==='spawn'){const door=e.side==='player'&&e.lane===0;const sx=door?96:x,sy=door?this.yAt(1):y,sl=door?1:(e.lane??1);this.effects.emit(sx,sy,5,0xdfd4b1,true,.4,sl);this.effects.ring(sx,sy,e.side==='player'?0xf6dca8:0xc9e2b3,14);if(e.side==='player')this.effects.flare(sx,sy-4,16,0x6fd6ff,.3);}
   if(e.type==='hit'){
    if(e.source?.kind===2&&e.target==='unit'&&(e.amount??0)>0&&!this.reduce)this.effects.hitStop.trigger();
    const trait=traitCueForHit(e);
    if(trait){this.effects.pushImpactCue({x:xAt(trait.x),y:this.yAt(trait.lane)-22,lane:trait.lane,trait:trait.trait,age:e.source?.age??0,kind:e.source?.kind??0,side:e.source?.side??'player',life:.28,max:.28});}
    if(e.source&&e.trait!=='sweep'){this.effects.pushAttackCue({x:xAt(e.source.x),y:this.yAt(e.source.lane),lane:e.source.lane,age:e.source.age,kind:e.source.kind,side:e.source.side,life:.18,max:.18});}
    const shot=projectileForHit(e),intent=battlefieldMemoryIntentForHit(e),targetBase=e.target==='base',targetSide:Side=e.side==='player'?'enemy':'player';
    const targetAge=targetSide==='player'?game.profile.age:game.profile.enemyAge;
    if(shot&&!this.reduce){
     const u=shot.source,heavy=u.kind===2,direction=u.side==='player'?1:-1;
     const perspective=lanePresentation(u.lane,u.kind);
     this.effects.pushBolt({from:{x:xAt(u.x)+direction*(heavy?27:22)*perspective.scale,y:this.yAt(u.lane)-projectileLift(u.kind,u.lane)},to:{x:xAt(shot.targetX),y:shot.base?this.layout.groundY-22:this.yAt(shot.targetLane)-22},life:.2,max:.2,arc:u.age<3?13*perspective.scale:0,age:u.age,kind:u.kind,side:u.side,heavy,damage:e.amount??0,memory:intent??undefined,targetBase:shot.base,targetSide,targetAge});
     
    }else if(targetBase)this.effects.baseImpact(x,this.layout.groundY-22,e.amount??0,e.source?.kind===2,targetSide,targetAge);
    else{this.effects.impact(x,y-22,e.amount??0,e.source?.age??0,e.source?.kind??0,e.source?.side??'player');if(intent)this.marks.remember(intent);}
   }
   if(navigator.webdriver&&e.type==='death'){const c=this.game.canvas.dataset;c.lastDeath=JSON.stringify({kind:e.kind,side:e.side,n:Number(JSON.parse(c.lastDeath??'{}').n??0)+1});}
   if(e.type==='death'&&e.kind===2){
    // A heavy falling is the loudest thing on the field: wider dust, a second ring and a short low shake (none when reduced).
    this.effects.emit(x,y-10,18,e.side==='player'?0x82cce8:0xe6b388,true,.7,e.lane??1);this.effects.emit(x,y-16,8,0xf4e6c2,false,.45,e.lane??1);
    this.effects.flare(x,y-14,34,e.side==='player'?0x5ccfff:0xff8a50,.38);this.effects.ring(x,y-6,e.side==='player'?0x82cce8:0xf0c08a,30);
    this.effects.cameraKick(70,.0016,2);this.effects.hitStop.triggerJuice(.04,this.reduce);this.effects.addTrauma(.15);
    return;
   }
   if(e.type==='death'){this.effects.emit(x,y-12,9,e.side==='player'?0x82cce8:0xe6b388,true,.52,e.lane??1);this.effects.flare(x,y-14,18,e.side==='player'?0x5ccfff:0xff8a50,.3);this.effects.ring(x,y-8,e.side==='player'?0x82cce8:0xe6b388,15);}
   if(e.type==='coin'&&e.amount){this.marks.recordCoin(e,this.effects.floatText(x,y-51,`+${compactNumber(e.amount)}`,'#ffdf7f'));}
   if(e.type==='win'&&game.state.chronicle&&['escort','hold','rescue'].includes(game.state.chronicle.objective)){this.effects.floatText(225,this.layout.groundY-70,tr('THE COMPANY RETURNS','السريّة تعود'),'#e5d4ad',true);this.effects.ring(110,this.layout.groundY-12,0xd5bd89,24);return;}
   if(e.type==='win'){this.effects.emit(408,this.layout.groundY-27,40,0xffd373,false,1.25);this.effects.flare(411,this.layout.groundY-30,120,0xffd27a,1.1);this.effects.ring(408,this.layout.groundY-27,0xffe49c,65);if(!this.reduce){this.effects.cameraKick(100,.0015,4);this.cameras.main.flash(260,255,226,170);}}
   if(e.type==='lose')this.effects.emit(39,this.layout.groundY-10,20,0xb6a484,true,.8);
   if(e.type==='evolve')this.effects.ring(225,this.layout.groundY,0xd2f9d8,200);
   if(e.type==='skill'){
    if(e.skill==='food'){this.effects.floatText(225,this.layout.groundY-85,`+${Number((e.amount??10).toFixed(1))}${tr(' FOOD',' مؤونة')}`,'#fff0ae',true);this.effects.ring(119,this.layout.groundY,0xc6ef9f,55);this.effects.flare(119,this.layout.groundY-12,36,0xffe49c,.45);}
    if(e.skill==='freeze'){
     this.effects.floatText(225,this.layout.groundY-90,tr('FROZEN','تجمّدوا'),'#d6fcff',true);
     this.effects.ring(225,this.layout.groundY-24,0xb8f4ff,95);
     if(!this.reduce)this.cameras.main.flash(220,170,240,255);
     for(const view of this.army.units.values())if(view.side==='enemy'){this.effects.ring(view.x,view.y-18,0xa4efff,35);this.effects.emit(view.x,view.y-25,12,0xd8fbff,false,.8);this.effects.flare(view.x,view.y-20,34,0x9ff4ff,.6);}
    }
    if(e.skill==='meteor'){
     const targets=[...this.army.units.values()].filter(v=>v.side==='enemy').slice(0,6);
     const meteorDamage=e.amount??Math.round(36*1.65**game.profile.age);
     if(this.reduce){this.effects.floatText(225,this.layout.groundY-85,tr('METEOR','النيزك'),'#ffd6a5',true);for(const v of targets){this.effects.meteorLanding(v.x,v.y-15);this.marks.remember({kind:'meteor',x:v.x,lane:v.lane,side:'player'});}return;}
     for(const v of targets.length?targets:[{x:310,y:this.layout.groundY,lane:1}]){const memory:BattlefieldMemoryInput={kind:'meteor',x:v.x,lane:v.lane,side:'player'};this.effects.pushBolt({from:{x:v.x-70,y:v.y-150},to:{x:v.x,y:v.y-15},life:.4,max:.4,arc:0,age:0,kind:2,side:'player',heavy:true,damage:targets.length?meteorDamage:0,meteor:true,memory:targets.length?memory:undefined},false);}
     this.effects.cameraKick(180,.0025,3);this.cameras.main.flash(180,255,190,120);
    }
   }
  }
  update(_time:number,delta:number):void {
   const host=this.ctx,{game,options,onEvents,onFrame,element}=host;
   if(host.isDisposed()||!this.world)return;
   const dt=Math.min(.05,Math.max(0,delta/1000));
   const reduced=reducedMotion(game.profile.motion,host.motionQuery.matches);
   // A transient impact never owns a replacement, paused, hidden or reduced-motion frame.
   if(this.lastState!==game.state||game.state.phase!=='running'||game.state.paused||(options.isVisible&&!options.isVisible())||reduced)this.effects.hitStop.cancel();
   // Hit-stop: a heavy blow freezes the whole scene for about 50 ms (at most twice a second); never with reduced motion.
   if(this.effects.hitStop.frozen(dt))return;
   game.step(dt);
   const events=game.drainEvents();options.onPresentation?.(dt,events);if(events.length)onEvents(events);
   if(this.lastState!==game.state){this.lastState=game.state;this.aftermath=null;delete this.game.canvas.dataset.battleAftermath;delete this.game.canvas.dataset.villageVerdict;delete this.game.canvas.dataset.villageWatchfire;delete this.game.canvas.dataset.villageOrderAnswer;delete this.game.canvas.dataset.villageMusterAnswer;this.villageMuster=createVillageMuster();this.musterFrame=null;this.marks.restartOrder();this.effects.reset();this.army.clearUnits();}
   if(reduced&&!this.reduce)this.effects.reset('motion');this.reduce=reduced;
   this.syncEra();for(const event of events)this.event(event);
   // A hidden field (Home, the opening tale, other tabs) draws nothing: queued off-screen frames stalled the first visible one.
   const sys=this.sys as Phaser.Scenes.Systems|undefined,visible=!options.isVisible||options.isVisible();if(sys?.settings&&sys.settings.visible!==visible)sys.setVisible(visible);
   if(options.isVisible&&!options.isVisible()){onFrame();return;}
   if(!game.state.paused&&!this.reduce)this.clock+=dt;
   this.orderFrame=orderPresentationFrame(game.state,this.layout.groundY,this.reduce,this.layout.laneGap);
   this.musterFrame=villageMusterFrame(this.villageMuster,game.state.time,this.reduce);
   this.waveArrival=waveArrivalForPort(game,this.reduce);
   const phaseHudChanged=this.villageHudPhase!==game.state.phase,orderHudChanged=villageOrderHudChanged(this.villageHudPaused,game.state.paused,!!this.orderFrame?.answer,!!this.waveArrival,!!this.musterFrame);
   if(phaseHudChanged||orderHudChanged){const world=element.closest<HTMLElement>('.world');if(world?.dataset.phase!==game.state.phase||orderHudChanged)onFrame(true);this.villageHudPhase=game.state.phase;this.cacheVillageViewport();}
   if(options.lamplighter?.()===true){
    const plan=gateLanternPlan(this.layout.groundY,game.state.time,this.reduce),tex=propTexture('lantern');
    if(this.textures.exists(tex)){
     this.lanternBody.clear();this.lanternGlow.clear();
     for(let i=0;i<plan.length;i++){
      const l=plan[i];
      for(const [radius,alpha] of [[34,.10],[22,.16],[12,.24]] as const){this.lanternGlow.fillStyle(0xffd18a,alpha*l.glow);this.lanternGlow.fillCircle(l.x,l.y,radius*l.scale);}
      let img=this.lanternSprites[i];
      if(!img){img=this.add.image(0,0,tex).setOrigin(.5,.2);this.world.addAt(img,this.world.getIndex(this.lanternBody)+1);this.lanternSprites[i]=img;}
      const sway=this.reduce?0:Math.sin(game.state.time*1.6+i*1.9)*2.5;
      img.setPosition(l.x,l.y-10*l.scale).setScale((28*l.scale)/Math.max(1,img.height)).setAngle(sway).setAlpha(.45+.55*l.lit).setVisible(true);
     }
    }else paintGateLanterns(this.lanternBody,this.lanternGlow,plan);
    this.lanternsLit=true;
   }else if(this.lanternsLit){this.lanternBody.clear();this.lanternGlow.clear();for(const img of this.lanternSprites)img.setVisible(false);this.lanternsLit=false;}
   this.atmosphere.draw();paintBaseDamage(this.baseDamage,game,this.layout,this.clock,this.reduce,side=>this.effects.baseHit(side));this.army.draw(game.state.paused?0:dt);paintOrders(this.shadows,this.orderFrame,()=>this.game.canvas,this.reduce);paintHealthBars(this.bars,this.baseText,game,this.layout,lane=>this.yAt(lane),game.state.paused?0:dt);if(this.fallen?.length)paintFallen(this.bars,this.fallen,this.layout.groundY+20,game.state.paused?0:dt,game.profile.enemyAge,this.reduce);this.effects.step(game.state.paused?0:dt);onFrame();
  }
}

/** Creates the battlefield scene for the given host. */
export function createBattlefieldScene(host:SceneHost):Phaser.Scene {
 return new Battlefield(host);
}
