import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (rel: string) => readFileSync(new URL(rel, root), 'utf8');
const has = (rel: string) => existsSync(new URL(rel, root));

const NAMES = ['STYLE', 'CHARACTERS', 'OBJECTS', 'WORLD', 'STORY', 'ANIMATION', 'ATMOSPHERE', 'MOTION', 'LIGHTS', 'SHADOWS', 'UI', 'SOUND', 'LANGUAGE', 'PIPELINE'];
const BIBLES = NAMES.map((n) => `docs/${n}.md`).filter(has);
const ALL_LOCKED = [...BIBLES, 'docs/RECIPES.md'];
const TAG = /<!--\s*check:\s*(\S+)\s*::\s*([\s\S]*?)\s*-->/g;

for (const doc of ALL_LOCKED) {
  test(`${doc}: every checked fact is still in the code`, () => {
    const md = read(doc), bad: string[] = [];
    for (const [, file, snippet] of md.matchAll(TAG)) {
      if (!has(file)) { bad.push(`${file} (missing file)`); continue; }
      if (!read(file).includes(snippet)) bad.push(`${file} :: ${snippet.slice(0, 90)}`);
    }
    assert.deepEqual(bad, [], `${doc} states facts the code no longer has:\n` + bad.join('\n'));
  });
}

test('all 14 bibles and RECIPES.md exist', () => {
  assert.equal(BIBLES.length, 14, 'missing: ' + NAMES.filter((n) => !has(`docs/${n}.md`)).join(', '));
  assert.ok(has('docs/RECIPES.md'));
});

test('every bible carries gated recipes (numbered steps + Gate)', () => {
  const bad: string[] = [];
  for (const doc of BIBLES) {
    const md = read(doc), part = md.split(/^## Recipes\s*$/m)[1];
    if (!part) { bad.push(`${doc}: no "## Recipes" section`); continue; }
    const recipes = part.split(/^### Recipe:/m).slice(1).map((r) => r.split(/^## /m)[0]);
    if (recipes.length < 2) bad.push(`${doc}: ${recipes.length} recipe(s), need >= 2`);
    recipes.forEach((r, i) => {
      if (!/(?:^|\n)1\.\s+/.test(r)) bad.push(`${doc} recipe ${i + 1}: missing numbered steps`);
      if (!r.includes('Gate:')) bad.push(`${doc} recipe ${i + 1}: missing Gate:`);
    });
  }
  assert.deepEqual(bad, [], bad.join('\n'));
});

test('every bible and RECIPES.md is locked with a version line and changelog', () => {
  const bad: string[] = [];
  for (const doc of ALL_LOCKED) {
    const md = read(doc);
    if (!/^Locked:\s*v\d+(\.\d+)?\s*·\s*\d{4}-\d{2}-\d{2}\s*·\s*changes need the owner/m.test(md)) {
      bad.push(`${doc}: missing Locked line`);
    }
    if (!/^## Changelog\s*$/m.test(md)) bad.push(`${doc}: missing ## Changelog section`);
  }
  assert.deepEqual(bad, [], bad.join('\n'));
});

test('docs/RECIPES.md indexes every recipe in the bibles', () => {
  const full = read('docs/RECIPES.md');
  const idx = (full.split(/^## By job\s*$/m)[1] || '').split(/^## Whole jobs/m)[0] || '';
  const have = [...idx.matchAll(/\[([^\]]+)\]\((\w+)\.md\)/g)].map((m) => `${m[2]} :: ${m[1]}`);
  const want: string[] = [];
  for (const doc of BIBLES) {
    for (const m of read(doc).matchAll(/^### Recipe:\s*(.+)$/gm)) {
      want.push(`${doc.slice(5, -3)} :: ${m[1].trim()}`);
    }
  }
  const missing = want.filter((w) => !have.includes(w));
  const stale = have.filter((h) => !want.includes(h));
  assert.deepEqual(missing, [], 'recipes missing from RECIPES.md:\n' + missing.join('\n'));
  assert.deepEqual(stale, [], 'RECIPES.md links missing recipes:\n' + stale.join('\n'));
});
