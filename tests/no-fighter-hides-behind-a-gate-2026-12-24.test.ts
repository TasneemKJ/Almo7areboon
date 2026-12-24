// Two blind players and a buyer, 2026-12-24: "your gate is in danger" with nobody in sight, the gate losing health to nobody. The gates were painted over the back row:
// 34% of the blows on a gate in battle 1 and 95% in battle 2 came from a fighter behind the painting (scripts/qa-gate/behind-gate.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { minimumActorRenderDepth } from '../src/view/lane-perspective.ts';

test('both gates are painted behind every fighter, whatever their row', () => {
  const src = readFileSync(new URL('../src/view/battlefield-army.ts', import.meta.url), 'utf8');
  const at = (name: string) => Number(src.match(new RegExp(`${name}\\.setPosition\\([^;]*?\\)\\.setDepth\\(groundY([+-][\\d.]+)\\)`))?.[1]);
  for (const gate of ['playerBase', 'enemyBase']) assert.ok(at(gate) < minimumActorRenderDepth(0), `${gate} at groundY${at(gate)}, the back row at groundY${minimumActorRenderDepth(0)}`);
  const cracks = Number(src.match(/layers\.baseDamage\.setDepth\(groundY([+-][\d.]+)\)/)?.[1]);
  assert.ok(cracks > at('playerBase') && cracks < minimumActorRenderDepth(0), 'the cracks sit on the wall, under the fighters');
});
