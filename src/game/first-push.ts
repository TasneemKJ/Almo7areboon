import type { BattleState, Unit } from './types.ts';
import { activeBattleOrder, canIssueOrder } from './battle-orders.ts';

/**
 * Battle 1 (first timeline) had no stake: at a human tap pace every try won with the gate untouched (2026-12-08,
 * scripts/qa-gate/level1-pace.ts), and more enemies only stalled the line or walled slow players. One charger joins:
 * it runs past the guards (more taps do not stop it) and strikes the gate once for a fixed share; a line on Hold when
 * it arrives stops it dead. The order meter fills once before it comes, so the one order is a choice: Advance for the
 * quick win, or Hold for the whole gate.
 */
/** at: seconds into battle 1; speed: px/s (guards march about 31); share: of the gate's full strength. Swept 2026-12-08 over 60 seeds and four tap paces. */
export const CHARGER = { at: 16, speed: 80, share: 0.25 } as const;
export function chargerBattle(p: { readonly enemyAge: number; readonly timeline: number }): boolean { return p.enemyAge === 0 && p.timeline === 1; }

export interface ChargerHost { spawnCharger(): Unit | undefined; emit(event: { type: 'charger'; outcome: 'charging' | 'stopped' | 'struck'; x: number; lane: number; amount?: number }): void }

/** Releases the charger once, at its time. */
export function releaseCharger(state: BattleState, host: ChargerHost): void {
  if (state.chargerReleased || state.time + 1e-9 < CHARGER.at) return;
  state.chargerReleased = true;
  const unit = host.spawnCharger();
  if (unit) { unit.charger = true; host.emit({ type: 'charger', outcome: 'charging', x: unit.x, lane: unit.lane }); }
}

/** The charger's turn: run on, stopped by a holding line, or strike the gate once. */
export function actCharger(state: BattleState, unit: Unit, dt: number, host: ChargerHost): void {
  unit.attacking = false;
  const holding = activeBattleOrder(state, state.time) === 'hold';
  const met = state.units.some(o => o.side === 'player' && o.hp > 0 && Math.abs(o.x - unit.x) <= 26);
  if (holding && met) { unit.hp = 0; host.emit({ type: 'charger', outcome: 'stopped', x: unit.x, lane: unit.lane }); return; }
  unit.x = Math.max(90, unit.x - CHARGER.speed * dt);
  if (unit.x <= 118) {
    const amount = Math.max(0, Math.min(state.playerHp - 1, Math.round(state.playerMaxHp * CHARGER.share)));   // never the blow that ends the battle
    state.playerHp -= amount; state.stats.gateDamageTaken += amount; state.stats.damageTaken += amount;
    unit.hp = 0; host.emit({ type: 'charger', outcome: 'struck', x: unit.x, lane: unit.lane, amount });
  }
}
/** The moment Hold stops the charger: it is within 220 px ahead of the front guard (not yet past it) and an order can be cast. The battle cue and the scripted players share it. */
export function chargerHoldDue(state: Readonly<BattleState>): boolean {
  const charger = state.units.find(u => u.charger && u.hp > 0);
  if (!charger || !canIssueOrder(state, 'hold')) return false;
  const front = Math.max(0, ...state.units.filter(u => u.side === 'player' && u.hp > 0).map(u => u.x));
  const gap = charger.x - front;   // past the front (gap below -26, actCharger's reach) Hold no longer meets him
  return front > 0 && gap >= -26 && gap < 220;   // about 3 s at his speed: time to read the line and tap
}
/** The charger is on the field and not yet past the front guard: the window the battle hint speaks in. */
export function chargerAhead(state: Readonly<BattleState>): boolean {
  const charger = state.units.find(u => u.charger && u.hp > 0);
  if (!charger) return false;
  const front = Math.max(0, ...state.units.filter(u => u.side === 'player' && u.hp > 0).map(u => u.x));
  return charger.x - front >= -26;
}
/**
 * Battle 1's order as a player plays it, for bots and sims: Hold stands the line for 10 s, so one run earns either
 * Gate Unbroken (Hold at the charger) or the time seal (Advance), never both (scripts/qa-gate/level1-sim.ts). The
 * first run holds; once the gate seal is earned (mastery bit 2) the replay races with Advance.
 */
export function chargerBotOrder(state: Readonly<BattleState>, gateSealEarned: boolean): 'hold' | 'advance' | null {
  if (!gateSealEarned) return chargerHoldDue(state) ? 'hold' : null;
  return canIssueOrder(state, 'advance') ? 'advance' : null;
}
