import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
// A player read "Choose an enemy" on a sign over the enemies, tapped the sign, and nothing happened: signs ignored taps
// (2026-12-23). A sign that can be seen is part of its button.
const dir=new URL('../src/ui/',import.meta.url);
const css=readdirSync(dir).filter(f=>f.endsWith('.css')).map(f=>readFileSync(new URL(f,dir),'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g,'');
test('every rule that shows a world sign also lets it take the tap',()=>{
 const shown=[...css.matchAll(/([^{}]*world-target-name[^{}]*)\{([^{}]*)\}/g)].filter(m=>/opacity:1(?![\d.])/.test(m[2]));
 assert.ok(shown.length>=3,`found ${shown.length} rules`);
 for(const [,selector,body] of shown)assert.match(body,/pointer-events:auto/,selector.trim());
});
