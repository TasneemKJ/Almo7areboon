import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Owner 2026-12-06: no em dash in any player text. 2026-12-10 a blind play saw «لعب مؤقّت — لن يُحفظ تقدّمك»
// under the battle: the studio checker skipped .ts files, so this game's strings were never scanned.
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx|js|html|json|css)$/.test(n) ? [p] : [];
  });
}

test('no em dash in any non-comment source line', () => {
  const hits = files('src').flatMap((f) => readFileSync(f, 'utf8').split('\n')
    .map((l, i) => ({ f, i: i + 1, l }))
    // the tab title is quoted in the locked docs/WORLD.md (A5: owner only); it never shows inside the iOS app
    .filter(({ l }) => !l.includes('function documentTitle()'))
    .filter(({ l }) => l.replace(/\s\/\/\s.*$/, '').includes('—') && !/^\s*(\/\/|\*|\/\*|<!--)/.test(l)));
  assert.deepEqual(hits.map(({ f, i }) => `${f}:${i}`), []);
});
