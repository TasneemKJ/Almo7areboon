import type { BattleState, Unit } from './types.ts';
import { activeBattleOrder, canIssueOrder } from './battle-orders.ts';

/**
 * Battle 1 (first timeline) had no stake: at a human tap pace every try won with the gate untouched (2026-12-08,
 * scripts/qa-gate/level1-pace.ts), and more enemies only stalled the line or walled slow players. One charger joins:
 * it runs past the guards (more taps do not stop it) and fatally breaches the gate if unblocked (2026-12-19 first-stake
 * pass); a line on Hold when it arrives stops it dead. At `at: 12` blind order spam wastes its first order before the
 * charger arrives, while an attentive player gets ~3.2 s of warning cue to tap Hold and win intact.
 */
/** at: seconds into battle 1; speed: px/s (guards march about 31); share: full gate breach on Battle 1. */
export const CHARGER = { at: 12, speed: 80, share: 1 } as const;
export function chargerBattle(p: { readonly enemyAge: number; readonly timeline: number }): boolean { return p.enemyAge === 0 && p.timeline === 1; }
/**
 * Later chapters (2026-12-09 design pass, studio/play/2026-12-09-camp-critic1..3.md: Challenge 3, Tension 3; a critic-policy
 * probe won every chapter 2-6 battle with the gate untouched and lost the rest outright): nothing ever passed a holding
 * line, so a fight was a clean win or a collapse. Chargers return in every later chapter, timed against the waves, so
 * Advance costs gate and Hold costs time. CHARGES[chapter] = seconds into the battle; LATE_SHARE = gate share per strike.
 */
export const CHARGES: readonly (readonly number[])[] = [[], [22], [44], [18, 41], [16, 36, 52], [19, 38, 58]];
export const LATE_SHARE = 0.2;
/** A charger that strikes while the line is on Advance hits an unguarded gate (kit/PRESSURE.md 2026-12-09): blind Advance costs gate. */
export const OPEN_GATE = { mult: 2 };
/** The cue window: Hold is due once the charger is within `gap` px ahead of the front guard. */
export const CUE = { gap: 280 };
export const setCue = (o: Partial<typeof CUE>) => Object.assign(CUE, o);
export const setOpenGate = (o: Partial<typeof OPEN_GATE>) => Object.assign(OPEN_GATE, o);
export function chargeTimes(p: { readonly enemyAge: number; readonly timeline: number }): readonly number[] {
  if (chargerBattle(p)) return [CHARGER.at];
  return CHARGES[Math.min(CHARGES.length - 1, Math.max(0, Math.floor(p.enemyAge)))] ?? [];
}

export interface ChargerHost { spawnCharger(): Unit | undefined; emit(event: { type: 'charger'; outcome: 'charging' | 'stopped' | 'struck'; x: number; lane: number; amount?: number }): void }

/** Releases each charger once, at its time. */
export function releaseCharger(state: BattleState, host: ChargerHost, times: readonly number[] = [CHARGER.at]): void {
  const sent = state.chargersSent ?? (state.chargerReleased ? 1 : 0);
  if (sent >= times.length || state.time + 1e-9 < times[sent]) return;
  state.chargersSent = sent + 1; state.chargerReleased = true;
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
    const fatal = !state.lateCharges && (!state.chronicle?.enabled || state.chronicle.objective === 'siege') && !state.dusk; // Battle 1 siege: ignoring Hold fatally breaches the gate
    const open = activeBattleOrder(state, state.time) === 'advance' ? OPEN_GATE.mult : 1;   // the line ran out on Advance: the gate stands unguarded
    const amount = fatal
      ? Math.max(0, state.playerHp)
      : Math.max(0, Math.min(state.playerHp - 1, Math.round(state.playerMaxHp * (state.lateCharges ? LATE_SHARE : 0.25) * open)));   // later chapters and non-siege story routes: never the blow that ends the battle
    state.playerHp -= amount; state.stats.gateDamageTaken += amount; state.stats.damageTaken += amount; state.stats.chargerStrikes = (state.stats.chargerStrikes ?? 0) + 1;
    unit.hp = 0; host.emit({ type: 'charger', outcome: 'struck', x: unit.x, lane: unit.lane, amount });
  }
}
/** The moment Hold stops the charger: it is within 220 px ahead of the front guard (not yet past it) and an order can be cast. The battle cue and the scripted players share it. */
export function chargerHoldDue(state: Readonly<BattleState>): boolean {
  const charger = state.units.find(u => u.charger && u.hp > 0);
  if (!charger || !canIssueOrder(state, 'hold')) return false;
  if (state.time < (state.freezeUntil ?? 0)) return false;   // frozen, he waits: a 4 s Hold cast now would burn out before he moves
  const front = Math.max(0, ...state.units.filter(u => u.side === 'player' && u.hp > 0).map(u => u.x));
  const gap = charger.x - front;   // past the front (gap below -26, actCharger's reach) Hold no longer meets him
  return front > 0 && gap >= -26 && gap < CUE.gap;   // time to read the line and tap (kit/PRESSURE.md: 2 s or more)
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
  if (!state.lateCharges) {
    if (chargerHoldDue(state)) return 'hold';
    return gateSealEarned && state.chargerReleased && !state.units.some(u => u.charger && u.hp > 0) && canIssueOrder(state, 'advance') ? 'advance' : null;
  }
  if (!gateSealEarned) return chargerHoldDue(state) ? 'hold' : null;
  return canIssueOrder(state, 'advance') ? 'advance' : null;
}
