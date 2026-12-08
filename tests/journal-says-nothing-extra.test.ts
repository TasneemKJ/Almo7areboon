// L5, owner 2026-12-08: no over-explaining. The journal's buttons already say where they go.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('the camp journal does not explain its own menu', () => {
  const src = readFileSync(new URL('../src/ui/camp-screen.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /spends and claims nothing|لا يصرف شيئاً/);
});
