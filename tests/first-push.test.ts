// 2026-12-08 (IDEAL, Challenge flat at 3/2/3): battle 1 had no stake; repeating one guard tap won it untouched.
// A charger now runs past the guards and strikes the gate once; only a timed Hold stops it at the line.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/simulation.ts';
import { defaultProfile } from '../src/game/save.ts';
import { chargerHoldDue, answerDue, CHARGER, CHARGES, chargeTimes } from '../src/game/first-push.ts';

function battle(hold: boolean, enemyAge = 0) {
  const p = defaultProfile(); p.enemyAge = enemyAge; if (enemyAge) { p.age = 5; p.unlocked = [true, true, true]; p.furthestBattle = 5; }
  const g = new Game(p); assert.equal(g.dispatch({ type: 'start' }), true);
  let seen = false, held = false, struck = 0;
  for (let i = 0; i < 60 * 300 && g.state.phase === 'running'; i++) {
    if (i % 45 === 0) g.dispatch({ type: 'spawn', kind: 0 });
    if (hold && answerDue(g.state)) held = g.dispatch({ type: 'order', order: answerDue(g.state)! }) || held;
    seen ||= g.state.units.some(u => u.charger);
    g.step(1 / 60);
    for (const e of g.drainEvents()) if (e.type === 'charger' && e.outcome === 'struck') struck += e.amount ?? 0;
  }
  return { g, seen, held, struck };
}

test('battle 1 sends signs that guards alone cannot stop: ignoring them loses the gate, never in one blow', () => {
  const { g, seen, struck } = battle(false);
  assert.ok(seen, 'a charger takes the field');
  assert.equal(g.state.stats.chargerStrikes, 2);
  assert.equal(struck, g.state.playerMaxHp);
  assert.equal(g.state.playerHp, 0);
  assert.equal(g.state.phase, 'lost');
});

test('the right order for each sign keeps the gate whole', () => {
  const { g, held, struck } = battle(true);
  assert.ok(held, 'the cue fires while an order can be cast');
  assert.equal(struck, 0);
  assert.equal(g.state.stats.gateDamageTaken, 0);
  assert.equal(g.state.phase, 'won');
});

test('chapter 1 replays have no charger; later chapters charge on the CHARGES table (2026-12-09 fight design pass)', () => {
  assert.deepEqual(chargeTimes({ enemyAge: 0, timeline: 1 }), [CHARGER.at]);
  assert.deepEqual(chargeTimes({ enemyAge: 0, timeline: 2 }), []);
  for (let age = 1; age < 6; age++) assert.deepEqual(chargeTimes({ enemyAge: age, timeline: 1 }), CHARGES[age]);
  assert.ok(CHARGES[1].length >= 1 && CHARGES[2].length >= 1 && CHARGES[3].length >= 2, 'battle 2 meets a charger; later chapters meet more than one');
  assert.equal(battle(false, 1).seen, true);
});

test('the Hold cue never fires once the charger is past the line (a Hold then meets no one and wastes the charge)', () => {
  const p = defaultProfile(); p.enemyAge = 1; p.furthestBattle = 1; p.age = 1; p.unlocked = [true, true, true]; const g = new Game(p); g.dispatch({ type: 'start' });
  g.dispatch({ type: 'spawn', kind: 0 });
  while (!g.state.units.some(u => u.charger) && g.state.phase === 'running' && g.state.time < 60) { g.dispatch({ type: 'spawn', kind: 0 }); g.step(1 / 60); }
  const charger = g.state.units.find(u => u.charger)!, guard = g.state.units.filter(u => u.side === 'player' && u.hp > 0).sort((a, b) => b.x - a.x)[0];
  g.state.orders!.charge = 100;
  charger.x = guard.x + 100; assert.equal(chargerHoldDue(g.state), true, 'ahead of the line: due');
  charger.x = guard.x - 60; assert.equal(chargerHoldDue(g.state), false, 'past the line: not due');
});
