import { ERAS, baseUpgradeCost, foodUpgradeCost, unlockCost } from './data.ts';
import type { Game } from './simulation.ts';
import type { Profile } from './types.ts';

/**
 * The one place in Camp worth a visit now, or null when nothing is affordable. Read-only; Camp lights that place and the
 * defeat card names it. Food comes first because it decides how many warriors reach the field: in the rules simulation
 * (scripts/qa-gate/chapter2-sim.ts) a slow tapper who spends on food wins chapter 2 on the first or second try, while
 * one who spends the same coins on troop unlocks or the gate never does. So: five
 * levels of bread (five, not four, since the 2026-11-14 audit: a one-card player then clears chapter 2 on the second
 * try in scripts/qa-gate/bot-sim.ts), two of gate, then a waiting troop joins (an early fragile archer does not win chapter 2 by itself; a
 * fuller storehouse does), then food up to three levels ahead of the gate, then whatever is affordable.
 */
export type CampCounsel = { readonly station: 'storehouse' } | { readonly station: 'company'; readonly kind: 1 | 2 } | { readonly station: 'gate' };
const FIRST_BREAD = 5, FIRST_BRACE = 2, FOOD_LEAD = 3, MAX_LEVEL = 100;

export function campCounsel(p: Readonly<Profile>): CampCounsel | null {
  // Evolution resets coins, upgrades and unlocks: when it is affordable, no lantern should send coins into what it wipes.
  if (p.age < ERAS.length - 1 && p.age <= p.enemyAge && p.coins >= ERAS[p.age].evolveCost) return null;
  const food = p.foodLevel < MAX_LEVEL && p.coins >= foodUpgradeCost(p as Profile);
  const gate = p.baseLevel < MAX_LEVEL && p.coins >= baseUpgradeCost(p as Profile);
  if (food && p.foodLevel < FIRST_BREAD) return { station: 'storehouse' };
  if (gate && p.baseLevel < FIRST_BRACE) return { station: 'gate' };
  for (const kind of [1, 2] as const) if (!p.unlocked[kind] && p.coins >= unlockCost(kind, p)) return { station: 'company', kind };
  if (food && p.foodLevel <= p.baseLevel + FOOD_LEAD) return { station: 'storehouse' };
  return gate ? { station: 'gate' } : food ? { station: 'storehouse' } : null;
}

/**
 * The counsel Camp lights for this player now: always in the free chapters, and later only after a defeat (while the
 * pacing director's streak is live) or in a camp just moved, so a lantern that never goes out does not become noise as coins pile up.
 */
export function litCounsel(p: Readonly<Profile>): CampCounsel | null {
  return p.furthestBattle < 2 || (p.lossStreak ?? 0) > 0 || freshCamp(p) ? campCounsel(p) : null;
}
/**
 * A camp just moved, before its storehouse has its first five levels of bread: the lamp lights there too, so the purse
 * the company carried is spent on bread before the first battle in the new place (free-path-sim.ts: without it a
 * carried purse sat idle and the first battle after Move camp was nearly always lost).
 */
export function freshCamp(p: Readonly<Pick<Profile, 'age' | 'foodLevel'>>): boolean {
  return p.age > 0 && p.foodLevel < FIRST_BREAD;
}

/** The step that wins the next battle and how far it has come, whatever the purse holds; null when it is done. In the free chapters, after a loss and in a camp just moved, like the lamp. */
export function nearStep(p: Readonly<Profile>): { station: 'storehouse' | 'gate'; now: number; need: number } | null {
  if (!(p.furthestBattle < 2 || (p.lossStreak ?? 0) > 0 || freshCamp(p))) return null;
  return p.foodLevel < FIRST_BREAD ? { station: 'storehouse', now: p.foodLevel, need: FIRST_BREAD } : p.baseLevel < FIRST_BRACE ? { station: 'gate', now: p.baseLevel, need: FIRST_BRACE } : null;
}

/** The one action that buys what the lit place offers (Camp's in-world act and the bot both spend through this). */
export function counselAction(counsel: CampCounsel): { type: 'upgrade'; stat: 'food' | 'base' } | { type: 'unlock'; kind: 1 | 2 } {
  return counsel.station === 'storehouse' ? { type: 'upgrade', stat: 'food' } : counsel.station === 'gate' ? { type: 'upgrade', stat: 'base' } : { type: 'unlock', kind: counsel.kind };
}

/** Spends as the counsel says until nothing is affordable (the QA bot's and the tests' model of a guided player). */
export function followCounsel(game: Game, limit = 60): number {
  let bought = 0;
  for (let counsel = campCounsel(game.profile); counsel && bought < limit; counsel = campCounsel(game.profile)) {
    const ok = game.dispatch(counselAction(counsel));
    if (!ok) break;
    bought++;
  }
  return bought;
}
