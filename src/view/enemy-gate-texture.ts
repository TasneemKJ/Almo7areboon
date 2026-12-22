import type Phaser from 'phaser';

/** Phaser.CANVAS. That renderer (every iPhone) ignores setTint, so the enemy's red is painted into a copy once. */
const CANVAS_RENDERER=1;
export type Tone='red'|'hit'|'ice';
const TONES:Record<Tone,string>={red:'#ebad9e',hit:'#fff4d6',ice:'#91e5f0'};
function paintedCopy(scene:Phaser.Scene,key:string,suffix:Tone|'dark',colour:string):string {
  if(scene.renderer?.type!==CANVAS_RENDERER)return key;
  const red=`${key}-${suffix}`;
  if(scene.textures.exists(red))return red;
  const sheet=scene.textures.get(key),source=sheet.getSourceImage() as HTMLImageElement;
  const copy=scene.textures.createCanvas(red,source.width,source.height);
  if(!copy)return key;
  const c=copy.context;
  c.drawImage(source,0,0);
  c.globalCompositeOperation='multiply';c.fillStyle=colour;c.fillRect(0,0,source.width,source.height);
  c.globalCompositeOperation='destination-in';c.drawImage(source,0,0);
  for(const name of sheet.getFrameNames()){const f=sheet.get(name);copy.add(name,0,f.cutX,f.cutY,f.cutWidth,f.cutHeight);}
  copy.refresh();
  return red;
}
/** The gate's red of docs/OBJECTS.md §2, and the troops' red of side-identity.ts. */
export const enemyGateTexture=(scene:Phaser.Scene,key:string)=>paintedCopy(scene,key,'red','#df9f88');
/** A fallen gate with its lamps out (docs/LIGHTS.md §4), from either side's gate; WebGL tints the plain picture instead. */
export const DARK_GATE=0x566280;
export const darkGateTexture=(scene:Phaser.Scene,key:string)=>paintedCopy(scene,key,'dark','#566280');
export const enemyTroopTexture=(scene:Phaser.Scene,key:string)=>paintedCopy(scene,key,'red','#ebad9e');
/** The canvas stand-in for a troop's tints: the white blow, the frozen blue, the enemy red, or none. */
export function toneTroop(body:Phaser.GameObjects.Image,tone:Tone|null):void {
  if(body.scene.renderer?.type!==CANVAS_RENDERER)return;
  const plain=body.texture.key.replace(/-(red|hit|ice)$/,'');
  const key=tone?paintedCopy(body.scene,plain,tone,TONES[tone]):plain;
  if(key!==body.texture.key)body.setTexture(key,body.frame.name);
}
/** An enemy drawn from the shared (player) sheet rests in red; chapters with their own enemy sheet need nothing. */
export const restTone=(textureKey:string,side:string):Tone|null=>side==='enemy'&&/-player(-|$)/.test(textureKey)?'red':null;
