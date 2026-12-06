// Blind critics (2026-12-06, twice): a deploy tap with too little meat looked dead, because a disabled button gets no click.
// Too little meat must leave the card clickable (aria-disabled), and a refused deploy must shake and flash it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const sync = readFileSync('src/ui/hud-sync.ts', 'utf8'), listeners = readFileSync('src/app/listeners.ts', 'utf8'), css = readFileSync('src/ui/battle-banner.css', 'utf8');
test('a card short of meat stays clickable and says so', () => {
  assert.doesNotMatch(sync, /button\.disabled=locked\?p\.coins<unlockCost\(kind,p\):!status\.allowed/, 'must not disable a card only for meat');
  assert.match(sync, /aria-disabled/, 'the card must carry aria-disabled');
});
test('a refused deploy shakes and flashes the card', () => {
  assert.match(listeners, /classList\??\.add\('short'\)/);
  assert.match(css, /\.unit-card\.short\s*\{[^}]*animation/);
  assert.match(css, /@keyframes cardShort[^]*box-shadow/, 'a ring, not only a small move');
  assert.match(css, /prefers-reduced-motion[^}]*\{[\s\S]*\.unit-card\.short/);
});
test('a refused deploy also says why, in a toast that outlasts the shake', () => {
  assert.match(listeners, /classList\?*\.add\('short'\)[^]{0,260}ports\.toast\(troopShortMessage/, 'the refusal must toast the shortfall (blind critic 2026-12-06 saw no shake, 8 dead taps)');
});
