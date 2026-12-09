// The field pill says «بوّابتك» (your gate) while the guide, the danger line and the upgrade said «حصنك» / «الحصن» (base);
// the scene draws a village gate. One word for the player's gate across HUD, guide and upgrades (2026-12-09, A2).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const files = (d: string): string[] => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? files(p) : /\.ts$/.test(f) && !/\.test\./.test(f) ? [p] : [];
});
const src = files('src').map((f) => [f, readFileSync(f, 'utf8')] as const);

describe('one word for the gate', () => {
  it('no player string calls the gate a fort (حصن)', () => {
    assert.deepEqual(src.filter(([, s]) => /حصن/.test(s)).map(([f]) => f), []);
  });
  it('English says gate, not base, in the battle lines', () => {
    const all = src.map(([, s]) => s).join('\n');
    for (const old of ['Destroy the enemy base.', 'Your base is in danger.', "'Base Health'", 'Your base: ', 'Enemy base: ']) assert.ok(!all.includes(old), old);
    assert.ok(all.includes('دمّر بوّابة العدوّ.'));
    assert.ok(all.includes('بوّابتك في خطر.'));
  });
});
