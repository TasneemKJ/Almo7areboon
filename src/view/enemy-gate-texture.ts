import type Phaser from 'phaser';

/** Phaser.CANVAS. That renderer (every iPhone) ignores setTint, so the enemy's red is painted into a copy once. */
const CANVAS_RENDERER=1;
export function enemyGateTexture(scene:Phaser.Scene,key:string):string {
  if(scene.renderer?.type!==CANVAS_RENDERER)return key;
  const red=`${key}-red`;
  if(scene.textures.exists(red))return red;
  const source=scene.textures.get(key).getSourceImage() as HTMLImageElement;
  const copy=scene.textures.createCanvas(red,source.width,source.height);
  if(!copy)return key;
  const c=copy.context;
  c.drawImage(source,0,0);
  c.globalCompositeOperation='multiply';c.fillStyle='#df9f88';c.fillRect(0,0,source.width,source.height);
  c.globalCompositeOperation='destination-in';c.drawImage(source,0,0);
  copy.refresh();
  return red;
}
