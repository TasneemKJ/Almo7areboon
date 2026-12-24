// Three blind players of 2026-12-24, both rounds: the same stall is «المخزن» in Camp and «المؤن» in battle. One name for one thing (L5, one word for the gate since 2026-12-09).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(path.join(d, f.name)) : f.name.endsWith('.ts') ? [path.join(d, f.name)] : []);
test('the stall that holds the food has one name, in battle as in camp', () => {
  const src = walk('src').map(f => readFileSync(f, 'utf8')).join('\n');
  for (const old of ["'المؤن'", 'على المؤن', 'اختر المؤن،', 'افحص المؤن', "'Supplies'", 'Inspect supplies', 'Tap Supplies for', 'Select supplies']) assert.ok(!src.includes(old), old);
});
