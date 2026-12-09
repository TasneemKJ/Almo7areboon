// Blind critic 2026-12-09 read the storehouse's «1.08 → 0.94» as the upgrade making food worse: in an Arabic line an
// isolated "0.94 → 1.08" is met from the right, new value first. The next value is named in words, never by an arrow.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/ui/camp-screen.ts', import.meta.url), 'utf8');
test('the camp upgrade names the value after the upgrade, with no arrow', () => {
  const line = src.slice(src.indexOf('camp-values'), src.indexOf('</p>', src.indexOf('camp-values')));
  assert.doesNotMatch(line, /→|←/);
  assert.match(line, /وبعد التحسين/);
  assert.match(line, /after the upgrade/);
});
