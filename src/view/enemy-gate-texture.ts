import type Phaser from 'phaser';

/** Phaser.CANVAS. That renderer (every iPhone) ignores setTint, so the enemy's red is painted into a copy once. */
const CANVAS_RENDERER=1;
function redCopy(scene:Phaser.Scene,key:string,colour:string):string {
  if(scene.renderer?.type!==CANVAS_RENDERER)return key;
  const red=`${key}-red`;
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
export const enemyGateTexture=(scene:Phaser.Scene,key:string)=>redCopy(scene,key,'#df9f88');
export const enemyTroopTexture=(scene:Phaser.Scene,key:string)=>redCopy(scene,key,'#ebad9e');
