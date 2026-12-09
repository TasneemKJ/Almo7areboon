// Blind critic 2 (studio/play/2026-12-09-camp-critic2.md, shots 309-314): Settings is taller than a phone, its only
// way out was «رجوع» at the very bottom, and the critic found no close after taps outside and drags: a soft-lock.
// Settings now carries the sticky top close every other long dialog has.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('Settings gets the sticky top close',()=>{
 const src=readFileSync(new URL('../src/app/navigation.ts',import.meta.url),'utf8');
 const list=src.match(/const dismissMarkup=\[([^\]]+)\]\.includes\(id\)/)?.[1];
 assert.ok(list,'the no-top-close list is found');
 assert.ok(!/'settings'/.test(list),'settings is not in the list of dialogs without a top close');
});
test('Settings has one Close, not a second one at the bottom',()=>{
 const src=readFileSync(new URL('../src/ui/preferences-screen.ts',import.meta.url),'utf8');
 const settings=src.slice(0,src.indexOf("tr('Save &amp; recovery'"));
 assert.doesNotMatch(settings,/data-command="close"/);
});
