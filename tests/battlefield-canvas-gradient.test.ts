import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { paintVerticalFeather } from '../src/view/feather-paint.ts';

test('battlefield-atmosphere avoids WebGL-only fillGradientStyle (renders solid black in Phaser CanvasRenderer)', () => {
  const src = readFileSync(new URL('../src/view/battlefield-atmosphere.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /fillGradientStyle\s*\(/);
});

test('paintVerticalFeather emits only fillStyle + fillRect with bounded [0,1] alpha and contiguous strip coverage', () => {
  const ops: Array<{ op: string; color?: number; alpha?: number; x?: number; y?: number; w?: number; h?: number }> = [];
  const g = {
    fillStyle(color: number, alpha = 1) { ops.push({ op: 'fillStyle', color, alpha }); },
    fillRect(x: number, y: number, w: number, h: number) { ops.push({ op: 'fillRect', x, y, w, h }); },
  };
  paintVerticalFeather(g, 0, 10, 450, 160, 0x102036, 0.22, 0, 8);
  const styles = ops.filter((o) => o.op === 'fillStyle');
  const rects = ops.filter((o) => o.op === 'fillRect');
  assert.ok(styles.length >= 6 && styles.length === rects.length);
  for (const s of styles) assert.ok(s.alpha! > 0 && s.alpha! <= 1, `alpha out of range: ${s.alpha}`);
  assert.ok(styles[0].alpha! > styles[styles.length - 1].alpha!, 'fades downward');
  assert.equal(rects[0].y, 10);
});
