// iPhone uses the canvas renderer (renderer-policy.ts), which ignores setTint: the enemy gate looked the same as
// the player's (seen 2026-12-08). On canvas the red of docs/OBJECTS.md §2 is painted into its own texture.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {enemyGateTexture,enemyTroopTexture,restTone,toneTroop} from '../src/view/enemy-gate-texture.ts';

function scene(type:number){
  const keys=new Set(['gate']),ops:string[]=[];
  const context={set globalCompositeOperation(v:string){ops.push(v);},set fillStyle(v:string){ops.push(v);},drawImage(){},fillRect(){}};
  return {ops,renderer:{type},
    textures:{exists:(k:string)=>keys.has(k),get:()=>({getSourceImage:()=>({width:256,height:256}),getFrameNames:()=>[]}),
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

test('only an enemy gate that shares the player\'s painting takes the red copy',()=>{
  const src=readFileSync(new URL('../src/view/battlefield-sprites.ts',import.meta.url),'utf8');
  assert.match(src,/mirrored=[^;]*side==='enemy'&&!rivalGate\(age\);[\s\S]*mirrored\?enemyGateTexture\(scene,key\):key/);
});

test('a troop sheet keeps its frames in the red copy, in the troop red',()=>{
  const added:unknown[]=[],ops:string[]=[],keys=new Set(['army']);
  const context={set globalCompositeOperation(v:string){ops.push(v);},set fillStyle(v:string){ops.push(v);},drawImage(){},fillRect(){}};
  const sheet={getSourceImage:()=>({width:768,height:192}),getFrameNames:()=>['0','1'],get:(n:string)=>({cutX:Number(n)*128,cutY:0,cutWidth:128,cutHeight:192})};
  const s={renderer:{type:1},textures:{exists:(k:string)=>keys.has(k),get:()=>sheet,createCanvas:(k:string)=>{keys.add(k);return {context,refresh(){},add:(...a:unknown[])=>added.push(a)};}}};
  assert.equal(enemyTroopTexture(s as never,'army'),'army-red');
  assert.deepEqual(ops,['multiply','#ebad9e','destination-in']);
  assert.deepEqual(added,[['0',0,0,0,128,192],['1',0,128,0,128,192]]);
});

test('on canvas a struck or frozen troop swaps to a painted copy and back',()=>{
  const keys=new Set(['army']),ops:string[]=[];
  const context={set globalCompositeOperation(v:string){ops.push(v);},set fillStyle(v:string){ops.push(v);},drawImage(){},fillRect(){}};
  const s={renderer:{type:1},textures:{exists:(k:string)=>keys.has(k),get:()=>({getSourceImage:()=>({width:768,height:192}),getFrameNames:()=>[]}),createCanvas:(k:string)=>{keys.add(k);return {context,refresh(){},add(){}};}}};
  const body={scene:s,texture:{key:'army'},frame:{name:'3'},setTexture(k:string,f:string){body.texture.key=k;assert.equal(f,'3');}};
  toneTroop(body as never,'hit');assert.equal(body.texture.key,'army-hit');
  assert.deepEqual(ops,['multiply','#fff4d6','destination-in']);
  toneTroop(body as never,'ice');assert.equal(body.texture.key,'army-ice');
  toneTroop(body as never,'red');assert.equal(body.texture.key,'army-red');
  toneTroop(body as never,null);assert.equal(body.texture.key,'army');
});

test('only an enemy on the shared sheet rests in red',()=>{
  assert.equal(restTone('army-0-0-player-red','enemy'),'red');
  assert.equal(restTone('army-9-0-enemy','enemy'),null);
  assert.equal(restTone('army-0-0-player','player'),null);
});
