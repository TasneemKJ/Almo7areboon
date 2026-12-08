import {storybookArt} from './storybook-art.ts';
import {baseTexture,unitTexture} from './visual-assets.ts';
import {drawBase} from './art';
import {enemyGateTexture,enemyTroopTexture} from './enemy-gate-texture.ts';
import type Phaser from 'phaser';
import type {Side,Unit} from '../game/types';
import type {ImageOrFallback} from './battlefield-types.ts';

/** A troop sprite for an era and role: the painted sheet when loaded, else an empty vector canvas. */
export function createTroopSprite(scene:Phaser.Scene,age:number,kind:Unit['kind'],side:Side):ImageOrFallback {
  const key=unitTexture(age,kind,side);
  if(scene.textures.exists(key))return scene.add.image(0,0,storybookArt(age)&&side==='enemy'?enemyTroopTexture(scene,key):key,'0').setOrigin(.5,136/144);
  return scene.add.graphics();
}

/** A base building sprite, mirrored for the enemy of a storybook era; vector art when the texture is missing. */
export function createBaseSprite(scene:Phaser.Scene,age:number,side:Side):ImageOrFallback {
  const key=baseTexture(age,side);
  if(scene.textures.exists(key)){
    const shown=storybookArt(age)&&side==='enemy'?enemyGateTexture(scene,key):key;
    const image=scene.add.image(0,0,shown).setOrigin(.5,140/160);
    const targetW=storybookArt(age)?148:.68*160;
    image.setScale(targetW/image.width).setFlipX(!!storybookArt(age)&&side==='enemy');
    if(storybookArt(age)&&side==='enemy')image.setTint(0xdf9f88);
    return image;
  }
  const graphic=scene.add.graphics();drawBase(graphic,age,side);return graphic;
}
