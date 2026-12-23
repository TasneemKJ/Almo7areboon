import type { BattleState } from './types.ts';
export type BattleOrder = 'advance' | 'hold';
/** holdLine: under Hold, the world x where the front stood when the order was given; no troop steps past it. */
export interface BattleOrders { charge: number; active: BattleOrder | null; until: number; holdLine?: number; }
export const ORDER_COST = 60, ORDER_DURATION = 10;
/** Hold is a brace, not a stance (kit/PRESSURE.md, 2026-12-09): held blind it rarely meets a charger; cast at the cue it stops him. Advance keeps ORDER_DURATION. */
export const HOLD = { duration: 4 };
export const setHold = (o: Partial<typeof HOLD>) => Object.assign(HOLD, o);
export const orderDuration = (order: BattleOrder | null | undefined): number => order === 'hold' ? HOLD.duration : ORDER_DURATION;
export const ORDER_EFFECTS = { advance: { damage: 1.2, movement: 1.15 }, hold: { received: .75 } } as const;
export function createBattleOrders(): BattleOrders { return { charge: 0, active: null, until: 0 }; }
export function earnMomentum(state: BattleState, amount: number): void {
  if (!state.orders || state.phase !== 'running' || !Number.isFinite(amount) || amount <= 0) return;
  state.orders.charge = Math.min(100, state.orders.charge + Math.floor(amount));
}
export function activeBattleOrder(state: Readonly<BattleState>, time: number): BattleOrder | null {
  return state.phase === 'running' && state.orders && time < state.orders.until - 1e-9 ? state.orders.active : null;
}
export function canIssueOrder(state: Readonly<BattleState>, order: unknown): order is BattleOrder {
  return (order === 'advance' || order === 'hold') && state.phase === 'running' && !state.paused &&
    !!state.orders && state.orders.charge >= ORDER_COST && (state.signs?.now ? !state.signs.answered : activeBattleOrder(state, state.time) === null);
}
export function issueBattleOrder(state: BattleState, order: unknown): boolean {
  if (!canIssueOrder(state, order)) return false;
  if (state.signs?.now) state.signs.answered = true; // one answer to a sign (first-push.ts)
  state.orders!.charge -= ORDER_COST;
  state.orders!.active = order;
  state.orders!.until = state.time + orderDuration(order);
  state.orders!.holdLine = order === 'hold' ? Math.max(140, ...state.units.filter(u => u.side === 'player' && u.hp > 0).map(u => u.x)) : undefined;
  state.stats.ordersCast = (state.stats.ordersCast ?? 0) + 1;
  return true;
}
