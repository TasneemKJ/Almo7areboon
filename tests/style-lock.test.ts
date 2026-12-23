import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {storybookArt} from '../src/view/storybook-art.ts';
import {troopPose} from '../src/view/visual-theme.ts';

// The style the owner chose (2026-12-23; docs/STYLE.md §4). art/palette.json is written by scripts/style-lock.py, never by hand.
const root=new URL('../',import.meta.url),lock=JSON.parse(readFileSync(new URL('art/palette.json',root),'utf8'));
const strips=Array.from({length:6},(_,age)=>storybookArt(age)!).flatMap(a=>a.roles.map(r=>`public${a.folder}/${r}-strip.webp`));

test('every shipped troop is the painting that was measured, and sits in the one style',()=>{
 assert.deepEqual(Object.keys(lock.troops).sort(),[...strips].sort());
 for(const file of strips){
  const t=lock.troops[file];
  assert.equal(createHash('sha256').update(readFileSync(new URL(file,root))).digest('hex'),t.sha256,`${file} was swapped or repainted: run python3 scripts/style-lock.py and look at it`);
  for(const [k,[lo,hi]]of Object.entries(lock.band) as [string,[number,number]][])assert.ok(t[k]>=lo&&t[k]<=hi,`${file} ${k} ${t[k]} is outside ${lo} to ${hi}: another hand`);
 }
 assert.deepEqual(lock.band,{ink:[52,82],grain:[10.5,15],shine:[0,3],colour:[35,62]},'the band is the chosen paintings; never widen it to let one in');
});

test('a walk is stride, feet pass, other stride, feet pass, highest as the feet pass',()=>{
 for(const kind of [0,1,2]){
  const fps=[4.8,4.4,4][kind],at=(n:number)=>troopPose((n+.5)/fps,true,false,false,undefined,kind);
  assert.deepEqual([0,1,2,3,4].map(n=>at(n).frame),[1,2,3,2,1]);
  const top=(n:number)=>troopPose((n+.001)/fps,true,false,false,undefined,kind).lift;
  assert.ok(top(1)>top(0)&&top(3)>top(2));
 }
});
