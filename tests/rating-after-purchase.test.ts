import test from 'node:test';
import assert from 'node:assert/strict';
import { askForRatingAfter, createAppBridge } from '../src/ui/app-bridge.ts';

// A purchase in the session (Full Journey or a Lamplighter plan turning owned) withdraws the ask for the rest of it.
test('a purchase in this session means the store is never asked for a rating in it', () => {
  let onUpdate: ((b: unknown, before: Record<string, boolean>) => void) | undefined;
  const app = { inApp: true, owned: {} as Record<string, boolean>, calls: [] as string[], requestReview() { this.calls.push('requestReview'); return true; } };
  (globalThis as unknown as { createTasBridge: unknown }).createTasBridge = (options: { onUpdate?: typeof onUpdate }) => { onUpdate = options.onUpdate; return app; };
  createAppBridge({});
  assert.equal(typeof onUpdate, 'function', 'the bridge reports store changes through onUpdate');
  app.owned = { lamplighterMonthly: true };
  onUpdate!(app, {});
  assert.equal(askForRatingAfter([{ type: 'win' }], app as never), false, 'a plan bought in this session');
  assert.deepEqual(app.calls, []);
});
