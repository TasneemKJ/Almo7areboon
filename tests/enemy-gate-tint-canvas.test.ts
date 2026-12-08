// iPhone uses the canvas renderer (renderer-policy.ts), which ignores setTint: the enemy gate looked the same as
// the player's (seen 2026-12-08). On canvas the red of docs/OBJECTS.md §2 is painted into its own texture.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {enemyGateTexture} from '../src/view/enemy-gate-texture.ts';

function scene(type:number){
  const keys=new Set(['gate']),ops:string[]=[];
  const context={set globalCompositeOperation(v:string){ops.push(v);},set fillStyle(v:string){ops.push(v);},drawImage(){},fillRect(){}};
  return {ops,renderer:{type},
    textures:{exists:(k:string)=>keys.has(k),get:()=>({getSourceImage:()=>({width:256,height:256})}),
      createCanvas:(k:string)=>{keys.add(k);return {context,refresh(){}};}}};
}

test('on canvas the enemy gate gets its own red painting, once',()=>{
  const s=scene(1);
  assert.equal(enemyGateTexture(s as never,'gate'),'gate-red');
  assert.equal(enemyGateTexture(s as never,'gate'),'gate-red');
  assert.deepEqual(s.ops,['multiply','#df9f88','destination-in']);
});

test('with WebGL the plain texture is tinted as before',()=>{
  const s=scene(2);assert.equal(enemyGateTexture(s as never,'gate'),'gate');assert.deepEqual(s.ops,[]);
});

test('only the enemy gate takes the red copy',()=>{
  const src=readFileSync(new URL('../src/view/battlefield-sprites.ts',import.meta.url),'utf8');
  assert.match(src,/side==='enemy'\?enemyGateTexture\(scene,key\):key/);
});
