// Two blind critics (2026-12-08) lost battle 2 with "the gate fell 180 to 0 unseen": the top pill read "Gate 264/264",
// the ENEMY gate, unnamed, so a player watching it saw a full gate while their own fell on a small bar at the edge.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fieldGoalSummary,fieldGateState} from '../src/ui/field-controls.ts';
import {setLang} from '../src/game/locale.ts';

test('the pill names your gate and the enemy gate apart', () => {
  setLang('en');
  const out = fieldGoalSummary(940, 49, 180, 264, 264);
  assert.match(out, /Your gate 49\/180/);
  assert.match(out, /Enemy 264\/264/);
  setLang('ar');
  try {
    const ar = fieldGoalSummary(940, 49, 180, 264, 264);
    assert.ok(ar.includes('بوّابتك ⁦49/180⁩'), ar);
    assert.ok(ar.includes('العدوّ ⁦264/264⁩'), ar);
  } finally { setLang('en'); }
});

test('the pill warms as your gate falls: low at half, danger at the 30% line', () => {
  assert.equal(fieldGateState(180, 180), 'whole');
  assert.equal(fieldGateState(91, 180), 'whole');
  assert.equal(fieldGateState(90, 180), 'low');
  assert.equal(fieldGateState(54, 180), 'danger');
  assert.equal(fieldGateState(0, 0), 'whole');
  const css = readFileSync('src/ui/world-play.css', 'utf8');
  assert.match(css, /\.field-goal-pill\[data-gate="low"\]/);
  assert.match(css, /\.field-goal-pill\[data-gate="danger"\]/);
  const ctl = readFileSync('src/ui/field-controller.ts', 'utf8');
  assert.match(ctl, /fieldGoalSummary\(p\.coins,s\.playerHp,s\.playerMaxHp,s\.enemyHp,s\.enemyMaxHp\)/);
  assert.match(ctl, /dataset\.gate\s*=\s*fieldGateState\(s\.playerHp,s\.playerMaxHp\)/);
});
