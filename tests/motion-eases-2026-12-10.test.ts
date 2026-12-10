// 2026-12-10 Antigravity animation audit: dialogs popped in one frame.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const nav = readFileSync(new URL('../src/app/navigation.ts', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/ui/simple-entry.css', import.meta.url), 'utf8');
const still = readFileSync(new URL('../src/ui/continuation.css', import.meta.url), 'utf8');
test('a newly opened dialog settles in, a re-render does not replay it, reduced motion stops it', () => {
  assert.match(nav, /layer\.classList\?\.toggle\('arriving',!replacing\)/);
  assert.match(css, /#modal-layer\.arriving>\.dialog:not\(\.film-dialog\)\{animation:dialog-arrive/);
  assert.match(still, /\[data-motion=reduced\] \*[^{]*\{ animation:none!important/);
});
