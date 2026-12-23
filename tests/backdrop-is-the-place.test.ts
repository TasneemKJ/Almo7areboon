import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {placeAge} from '../src/view/visual-assets.ts';
// A buyer reached the Olive Terraces and fought in front of the First Fires' village (2026-12-23): the backdrop followed
// the player's own camp, not the chapter they had marched to. The place is where the battle is.
const read=(f:string)=>readFileSync(new URL(`../src/view/${f}`,import.meta.url),'utf8');
test('the backdrop is the chapter being fought in, whatever the player\'s own camp',()=>{
 assert.equal(placeAge({age:0,enemyAge:1}),1);
 assert.equal(placeAge({age:2,enemyAge:0}),0);
});
test('no view paints the place by the player\'s camp',()=>{
 for(const f of ['battlefield-scene.ts','battlefield-atmosphere.ts'])
  assert.doesNotMatch(read(f),/(landscapeTexture|foregroundTexture|duskAtmosphereFrame|lightingHierarchyFrame|villageFrame|atmosphereFrame|storybookArt)\((host\.)?(game\.profile|p)\.age/,f);
 assert.doesNotMatch(read('battlefield-atmosphere.ts'),/profile\.age/,'lamps, water and sky belong to the place');
});
