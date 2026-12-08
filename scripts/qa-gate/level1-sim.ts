// Level 1 (battle 0, Stone Age, timeline 1, fresh save) played headless by the game's own rules. One try per seed, the
// way a first-time player meets it. Strategies:
//   guard          the dumb strategy: tap the first troop (guard = melee, kind 0) whenever food allows, one tap every
//                  0.5-1.0 s (a human cadence), no orders, no unlocks.
//   guard+advance  the same taps, plus Advance whenever the charge reaches the order cost.
//   guard+hold     the same taps, plus Hold as the charger (first-push.ts) nears the line, when the charge allows.
//   hold+advance   Hold at the charger, then Advance as soon as the charge refills (both seals in one run, if skill allows).
//   archer         guard taps until 150 coins allow the Thrower (ranged, kind 1) unlock, then taps the Thrower whenever
//                  food allows. The unlock is bought while paused (the UI's prepare state), so no time passes.
// Reports the outcome, time to win (or to the end), own units lost and gate damage taken.
// Run: node --experimental-strip-types scripts/qa-gate/level1-sim.ts [seeds=200]
import { pathToFileURL } from 'node:url';
import { Game } from '../../src/game/simulation.ts';
import { canIssueOrder } from '../../src/game/battle-orders.ts';
import { chargerHoldDue } from '../../src/game/first-push.ts';
import { unlockCost } from '../../src/game/data.ts';
import type { UnitKind } from '../../src/game/types.ts';

export type Strategy = 'guard' | 'guard+advance' | 'guard+hold' | 'hold+advance' | 'archer';
export interface Result { outcome: 'won' | 'lost' | 'stalled'; seconds: number; unitsLost: number; gateDamage: number; kills: number; ordersCast: number; unlockedAt: number | null }
export const STRATEGIES: readonly Strategy[] = ['guard', 'guard+advance', 'guard+hold', 'hold+advance', 'archer'];
export const SECONDS_CAP = 300;
const STEP = 0.1;

function seeded(s: number) { let seed = s >>> 0 || 1; return () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** One first try at level 1 with the given strategy; the seed fixes the tap cadence and the game's own random draws. */
export function playLevel1(strategy: Strategy, seed: number): Result {
  const rnd = seeded(seed); Math.random = seeded(1000 + seed);
  const game = new Game();
  const wantsArcher = strategy === 'archer';
  let lost = 0;
  let unlockedAt: number | null = null, nextTap = 0.5 + rnd() * 0.5, ordersCast = 0;
  game.dispatch({ type: 'start' });
  for (let guard = 0; game.state.phase === 'running' && game.state.time < SECONDS_CAP; guard++) {
    const s = game.state;
    if (wantsArcher && !game.profile.unlocked[1] && game.profile.coins >= unlockCost(1, game.profile)) {
      s.paused = true; // the prepare state: buying is allowed only while paused or ready (see canPrepare)
      if (game.dispatch({ type: 'unlock', kind: 1 })) unlockedAt = +s.time.toFixed(1);
      s.paused = false;
    }
    if (strategy === 'guard+advance' && canIssueOrder(s, 'advance')) {
      if (game.dispatch({ type: 'order', order: 'advance' })) ordersCast++;
    }
    // Hold timed for the charger: the game's own cue (first-push.ts chargerHoldDue), the moment the battle hint names.
    if ((strategy === 'guard+hold' || strategy === 'hold+advance') && chargerHoldDue(s)) {
      if (game.dispatch({ type: 'order', order: 'hold' })) ordersCast++;
    }
    if (strategy === 'hold+advance' && s.stats.ordersCast && canIssueOrder(s, 'advance')) {
      if (game.dispatch({ type: 'order', order: 'advance' })) ordersCast++;
    }
    if (s.time >= nextTap) {
      const kind: UnitKind = wantsArcher && game.profile.unlocked[1] ? 1 : 0;
      if (game.deploymentStatus(kind).allowed) game.dispatch({ type: 'spawn', kind });
      nextTap = s.time + 0.5 + rnd() * 0.5;
    }
    game.step(STEP);
    for (const event of game.drainEvents()) if (event.type === 'death' && event.side === 'player') lost++;
  }
  const s = game.state;
  const outcome = s.phase === 'won' ? 'won' : s.phase === 'lost' ? 'lost' : 'stalled';
  return { outcome, seconds: +s.time.toFixed(1), unitsLost: lost, gateDamage: Math.round(s.stats.gateDamageTaken), kills: s.stats.kills, ordersCast, unlockedAt };
}

export interface Summary { strategy: Strategy; seeds: number; wonPct: number; gateUntouchedWinPct: number; zeroUnitLossWinPct: number; lostPct: number; stalledPct: number; meanWinSeconds: number | null; meanUnitsLostWhenWon: number | null; meanGateDamage: number; sealAndGateWinPct: number; meanOrders: number }
/** "Clean" = the gate took no damage (the stake the critic saw untouched); own unit losses are reported beside it. */
export function summarize(strategy: Strategy, seeds: number): Summary {
  const runs = Array.from({ length: seeds }, (_, i) => playLevel1(strategy, i + 1));
  const won = runs.filter(r => r.outcome === 'won');
  const gateClean = won.filter(r => r.gateDamage === 0);
  const noLoss = won.filter(r => r.unitsLost === 0);
  const avg = (xs: number[]) => xs.length ? +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1) : null;
  const pct = (n: number) => +(100 * n / seeds).toFixed(1);
  return {
    strategy, seeds,
    wonPct: pct(won.length), gateUntouchedWinPct: pct(gateClean.length), zeroUnitLossWinPct: pct(noLoss.length),
    lostPct: pct(runs.filter(r => r.outcome === 'lost').length), stalledPct: pct(runs.filter(r => r.outcome === 'stalled').length),
    meanWinSeconds: avg(won.map(r => r.seconds)), meanUnitsLostWhenWon: avg(won.map(r => r.unitsLost)),
    sealAndGateWinPct: pct(gateClean.filter(r => r.seconds <= 39).length), // both chapter-0 seals in one run
    meanGateDamage: avg(runs.map(r => r.gateDamage)) ?? 0, meanOrders: avg(runs.map(r => r.ordersCast)) ?? 0,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const seeds = Number(process.argv[2] ?? 200);
  for (const strategy of STRATEGIES) console.log(JSON.stringify(summarize(strategy, seeds)));
}
