import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createTraumaShake } from '../src/view/camera-impulses.ts';
import { createBattlefieldEffects } from '../src/view/battlefield-effects.ts';

function makeHost(reduced = false) {
  const dataset: Record<string, string> = {};
  const noop = () => {};
  const g = { clear: noop, fillStyle: noop, fillCircle: noop, lineStyle: noop, strokeEllipse: noop };
  const camera = { shake: noop, setScroll: noop, shakeEffect: { reset: noop } };
  const scene = {
    cameras: { main: camera },
    add: { text: () => ({ setOrigin: () => ({ setShadow: () => ({}) }) }) },
  };
  const game = {
    state: { phase: 'running', paused: false, time: 1, playerHp: 100, playerMaxHp: 100, enemyHp: 100, enemyMaxHp: 100, units: [] },
    profile: { age: 0, enemyAge: 0 },
  };
  return {
    host: {
      scene: scene as never,
      game: game as never,
      world: () => ({ add: noop }) as never,
      canvas: () => ({ dataset }) as never,
      layout: () => ({ groundY: 200, laneGap: 20 }) as never,
      reduce: () => reduced,
      clock: () => 1,
      webdriver: () => false,
    },
    layers: { fx: g as never, glow: g as never, groundFx: [g as never] },
    marks: { step: noop, reset: noop, remember: noop, rewardEvidence: noop, recordCoin: noop } as never,
  };
}

test('trauma² shake decays to 0 and is deterministic', () => {
  const shake = createTraumaShake(6, 2.2);
  assert.equal(shake.trauma, 0);
  shake.add(0.45, false);
  assert.equal(shake.trauma, 0.45);
  const a = shake.step(0.05, false);
  assert.ok(Math.abs(a.x) > 0 || Math.abs(a.y) > 0);
  for (let i = 0; i < 20; i++) shake.step(0.05, false);
  assert.equal(shake.trauma, 0);
  assert.deepEqual(shake.step(0.05, false), { x: 0, y: 0 });
});

test('hit-stop overlap and expiry always restore timeScale to 1.0 with monotonic id', () => {
  const { host, layers, marks } = makeHost(false);
  const fx = createBattlefieldEffects(host, layers, marks);
  assert.equal(fx.hitStop.timeScale, 1);
  const id0 = fx.hitStop.id;
  assert.equal(fx.hitStop.triggerJuice(0.04, false), true);
  assert.equal(fx.hitStop.timeScale, 0);
  assert.equal(fx.hitStop.id, id0 + 1);
  // Overlapping trigger within 0.4s cooldown is rejected, id unchanged
  assert.equal(fx.hitStop.triggerJuice(0.09, false), false);
  assert.equal(fx.hitStop.id, id0 + 1);
  // Step past 40ms (frozen returns true on the frame stop hits 0, false after)
  assert.equal(fx.hitStop.frozen(0.05), true);
  assert.equal(fx.hitStop.frozen(0.016), false);
  assert.equal(fx.hitStop.timeScale, 1);
  // Cancel also restores timeScale and bumps id
  fx.hitStop.cancel();
  assert.equal(fx.hitStop.timeScale, 1);
  assert.equal(fx.hitStop.id, id0 + 2);
});

test('hud-pop CSS returns to rest-state scale(1) and reducedMotion gates shake and hit-stop', () => {
  const css = readFileSync(new URL('../src/ui/world-play.css', import.meta.url), 'utf8');
  assert.match(css, /@keyframes hud-pop\{0%\{transform:scale\(1\.08,\.92\)\}100%\{transform:scale\(1\)\}\}/);

  const shake = createTraumaShake(6, 2.2);
  shake.add(0.85, true);
  assert.equal(shake.trauma, 0);
  assert.deepEqual(shake.step(0.05, true), { x: 0, y: 0 });

  const { host, layers, marks } = makeHost(true);
  const fx = createBattlefieldEffects(host, layers, marks);
  assert.equal(fx.hitStop.triggerJuice(0.09, true), false);
  assert.equal(fx.hitStop.timeScale, 1);
});
