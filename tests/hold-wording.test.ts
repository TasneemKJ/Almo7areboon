// Hold stands the line since 2026-12-08 (hold-stands.test.ts); its player text must say so, not only the damage cut (G7).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('the Hold descriptions say the troops stand', () => {
  const orders = readFileSync(new URL('../src/ui/battle-orders.ts', import.meta.url), 'utf8');
  const field = readFileSync(new URL('../src/ui/field-controller.ts', import.meta.url), 'utf8');
  assert.match(orders, /tr\('Hold · the line stands[^']*','اثبُت · الصفّ ثابت/);
  assert.match(orders, /tr\('Hold: troops stand[^']*','اثبُت: يقف الجند/);
  assert.match(field, /tr\('Hold: troops stand[^']*','اثبُت: يقف الجند/);
});
