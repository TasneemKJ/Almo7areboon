import type { BattleState, Unit } from './types.ts';
import { activeBattleOrder, canIssueOrder, ORDER_COST } from './battle-orders.ts';

/**
 * The charger of battle 1's story routes (its siege speaks in signs, below) and of every later chapter: he runs past the
 * guards, more taps do not stop him, and he strikes the gate once; a line on Hold when he arrives stops him dead.
 */
/** at: seconds into the battle; speed: px/s (guards march about 31); share: gate lost per strike on battle 1's story routes. */
export const CHARGER = { at: 12, speed: 80, share: 0.25 } as const;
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

export interface ChargerHost { spawnCharger(sign?: Sign): Unit | undefined; emit(event: { type: 'charger'; sign?: Sign; outcome: 'charging' | 'stopped' | 'struck'; x: number; lane: number; amount?: number }): void }

/**
 * Battle 1 as a siege, 2026-12-23 (studio/play/turn-1-2026-12-23.md; it replaces the one fatal blow of 2026-12-19): signs
 * come one at a time and ask for opposite answers. A rider raises his mace before his gate, then charges: Hold stops him
 * at the line. A thrower climbs his gate and aims at yours: Advance drives him off. The order changes with each try, so the sign is read, not learned
 * by heart. Each sign admits one answer, always payable. An unanswered or wrongly answered sign costs half the gate;
 * the first blow never takes it.
 */
export type Sign = 'run' | 'draw';
export const SIGNS = { times: [8, 15, 22, 29], rest: 2, reread: 7, wait: 40, ready: 3, draw: 6, speed: 160, share: 0.5 } as const;
/** After battle 1 some signs come in pairs: a rider before his gate and a thrower up on it, together. The rider strikes first, so he is answered first. */
const LATE_ORDER: readonly (readonly (Sign | 'pair')[])[] = [['run', 'draw', 'pair', 'run'], ['draw', 'run', 'pair', 'draw'], ['run', 'pair', 'draw', 'pair'], ['draw', 'pair', 'run', 'pair']];
export const PAIR = { on: true, /** seconds the thrower of a pair gives from the moment both show */ draw: 9 };
const SIGN_ORDER: readonly (readonly Sign[])[] = [['run', 'draw', 'draw', 'run'], ['draw', 'run', 'run', 'draw'], ['run', 'draw', 'run', 'draw'], ['draw', 'run', 'draw', 'run']];
export interface SignState { sent: number; order: number; next: number; now?: Sign; answered?: boolean; held?: number; /** every second waited in this battle, so the field keeps breathing */ waited?: number; until: number; lastBlow?: { kind: Sign; at: number }; /** gate lost by a miss after battle 1, in points */ miss?: number; /** the thrower of a pair, up on his gate while the rider is answered */ behind?: { id: number; until: number } }
/** The sign the player can see and answer now, or null. */
export function signShown(state: Readonly<BattleState>): Sign | null { return state.phase === 'running' && state.signs?.now ? state.signs.now : null; }
/**
 * Until its first victory a company meets every sign with the field held still, a beat after it shows, until an order is
 * given: a first meeting is never a test of speed. With no order at all the field goes on by itself after `wait` seconds.
 */
export function signHolds(p: { readonly wins: number }, state: BattleState, dt: number): boolean {
  const s = state.signs;
  if (p.wins !== 0 || !s?.now || s.answered || state.time < s.until - (s.now === 'run' ? SIGNS.ready : SIGNS.draw) + 0.8) return false;
  s.held = (s.held ?? 0) + dt;
  if (s.held > SIGNS.wait) return false;
  s.waited = (s.waited ?? 0) + dt; return true;
}
/** The sign the field is waiting at now, for the line that describes it. */
export function signWaiting(state: Readonly<BattleState>): Sign | null {
  const s = state.signs;
  return s?.now && !s.answered && !!s.held && s.held <= SIGNS.wait ? s.now : null;
}
/** The last chapter that speaks in signs (0: battle 1 only), scripts/qa-gate/wave-trial.ts, 2026-12-24. */
export const SIGN_CHAPTERS = { last: 1, /** gate lost by a missed sign after battle 1, as a share of the gate before any upgrade: a stronger gate forgives more */ share: 0.34, /** how far the line must have come to drive a thrower off his gate */ reach: 500, /** seconds he keeps his head down at most before he climbs down anyway */ patience: 12 };
export const setSignChapters = (o: Partial<typeof SIGN_CHAPTERS>) => Object.assign(SIGN_CHAPTERS, o);
/** A chapter of the first timeline as a siege that speaks in signs. */
export function signBattle(p: { readonly enemyAge: number; readonly timeline: number }, state: Readonly<BattleState>): boolean {
  return p.timeline === 1 && p.enemyAge >= 0 && p.enemyAge <= SIGN_CHAPTERS.last && !state.dusk && (!state.chronicle?.enabled || state.chronicle.objective === 'siege');
}
function settleSign(state: BattleState, unit: Unit, host: ChargerHost, outcome: 'stopped' | 'struck'): void {
  const signs = state.signs!, kind = signs.now!;
  if (outcome === 'struck') {
    const first = !state.stats.chargerStrikes, amount = Math.min(first ? state.playerHp - 1 : state.playerHp, Math.round(signs.miss ?? state.playerMaxHp * SIGNS.share));
    state.playerHp -= amount; state.stats.gateDamageTaken += amount; state.stats.damageTaken += amount;
    state.stats.chargerStrikes = (state.stats.chargerStrikes ?? 0) + 1; signs.lastBlow = { kind, at: state.time };
    host.emit({ type: 'charger', outcome, sign: kind, x: 90, lane: unit.lane, amount });
  } else host.emit({ type: 'charger', outcome, sign: kind, x: unit.x, lane: unit.lane });
  if (state.orders) state.orders.until = Math.min(state.orders.until, state.time); // the order was for this sign; the next asks again
  unit.hp = 0;
  if (signs.behind && signs.behind.id !== unit.id) { // the rider of a pair is settled, one way or the other: now his thrower
    signs.now = 'draw'; signs.answered = false; signs.held = 0; signs.until = Math.max(signs.behind.until, state.time + SIGNS.ready); signs.behind = undefined;
    if (state.orders) state.orders.charge = Math.max(state.orders.charge, ORDER_COST);
    return;
  }
  signs.now = undefined; signs.next = state.time + (outcome === 'struck' ? SIGNS.reread : SIGNS.rest);
  if (outcome === 'struck') signs.sent--; // the same sign comes back, so what the blow taught is used at once
}
/** Shows the next sign when the last is settled and its time has come. `tries` turns the order. */
export function releaseSigns(state: BattleState, host: ChargerHost, tries: number, miss?: number): void {
  const signs = state.signs ??= { sent: 0, order: Math.abs(Math.floor(tries)) % SIGN_ORDER.length, next: 0, until: 0, miss };
  if (signs.now) {
    // The answer lasts until its sign is settled, and a frozen sign's clock waits with it.
    if (signs.answered && state.orders?.active) state.orders.until = Math.max(state.orders.until, state.time + 0.5);
    if (state.time < (state.freezeUntil ?? 0)) signs.until = Math.max(signs.until, state.freezeUntil + 1);
    return;
  }
  if (signs.sent >= SIGNS.times.length || state.time + 1e-9 < Math.max(signs.next, SIGNS.times[signs.sent])) return;
  const asked = miss !== undefined && PAIR.on ? LATE_ORDER[signs.order][signs.sent] : SIGN_ORDER[signs.order][signs.sent], pair = asked === 'pair', kind: Sign = pair ? 'run' : asked;
  if (pair) { const thrower = host.spawnCharger('draw'); if (!thrower) return; thrower.charger = true; thrower.sign = 'draw'; signs.behind = { id: thrower.id, until: state.time + PAIR.draw }; }
  const unit = host.spawnCharger(kind);
  if (!unit) { signs.behind = undefined; return; }
  signs.sent++; signs.now = kind; signs.answered = false; signs.held = 0; signs.until = state.time + (kind === 'run' ? SIGNS.ready : SIGNS.draw);
  if (kind === 'run') { unit.x = Math.min(unit.x, 735); unit.lane = 2; } // in front of his gate, on the near lane, in plain sight
  unit.charger = true; unit.sign = kind; state.chargerReleased = true;
  if (state.orders) state.orders.charge = Math.max(state.orders.charge, ORDER_COST);
  host.emit({ type: 'charger', outcome: 'charging', sign: kind, x: unit.x, lane: unit.lane });
}
function actSign(state: BattleState, unit: Unit, dt: number, host: ChargerHost): void {
  const order = activeBattleOrder(state, state.time), signs = state.signs!, line = state.units.filter(o => o.side === 'player' && o.hp > 0);
  if (signs.behind?.id === unit.id) return; // he waits up there while the rider comes
  if (unit.sign === 'draw') {
    // A beat for the line to start moving; then the thrower climbs down.
    const near = signs.miss === undefined ? line.length > 0 : line.some(o => o.x >= SIGN_CHAPTERS.reach); // after battle 1 somebody has to get there
    if (order === 'advance' && line.length && (near && state.time >= signs.until - SIGNS.draw + 1 || state.time >= signs.until + SIGN_CHAPTERS.patience)) settleSign(state, unit, host, 'stopped');
    // Answered right, he keeps his head down while a line is marching at him: a right answer is never struck for being far away (2026-12-24).
    else if (state.time >= signs.until && !(signs.miss !== undefined && order === 'advance' && line.length)) settleSign(state, unit, host, 'struck');
    return;
  }
  if (state.time < signs.until) return;
  if (order === 'hold' && line.some(o => Math.abs(o.x - unit.x) <= 26)) { settleSign(state, unit, host, 'stopped'); return; }
  unit.x = Math.max(90, unit.x - SIGNS.speed * dt);
  if (unit.x <= 118) settleSign(state, unit, host, 'struck');
}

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
  if (unit.sign) { actSign(state, unit, dt, host); return; }
  const holding = activeBattleOrder(state, state.time) === 'hold';
  const met = state.units.some(o => o.side === 'player' && o.hp > 0 && Math.abs(o.x - unit.x) <= 26);
  if (holding && met) { unit.hp = 0; host.emit({ type: 'charger', outcome: 'stopped', x: unit.x, lane: unit.lane }); return; }
  unit.x = Math.max(90, unit.x - CHARGER.speed * dt);
  if (unit.x <= 118) {
    const open = activeBattleOrder(state, state.time) === 'advance' ? OPEN_GATE.mult : 1;   // the line ran out on Advance: the gate stands unguarded
    const amount = Math.max(0, Math.min(state.playerHp - 1, Math.round(state.playerMaxHp * (state.lateCharges ? LATE_SHARE : CHARGER.share) * open)));   // never the blow that ends the battle
    state.playerHp -= amount; state.stats.gateDamageTaken += amount; state.stats.damageTaken += amount; state.stats.chargerStrikes = (state.stats.chargerStrikes ?? 0) + 1;
    unit.hp = 0; host.emit({ type: 'charger', outcome: 'struck', x: unit.x, lane: unit.lane, amount });
  }
}
/** The moment Hold stops the charger: it is within 220 px ahead of the front guard (not yet past it) and an order can be cast. The battle cue and the scripted players share it. */
export function chargerHoldDue(state: Readonly<BattleState>): boolean {
  if (state.signs) return state.signs.now === 'run' && canIssueOrder(state, 'hold');
  const charger = state.units.find(u => u.charger && u.hp > 0);
  if (!charger || !canIssueOrder(state, 'hold')) return false;
  if (state.time < (state.freezeUntil ?? 0)) return false;   // frozen, he waits: a 4 s Hold cast now would burn out before he moves
  const front = Math.max(0, ...state.units.filter(u => u.side === 'player' && u.hp > 0).map(u => u.x));
  const gap = charger.x - front;   // past the front (gap below -26, actCharger's reach) Hold no longer meets him
  return front > 0 && gap >= -26 && gap < CUE.gap;   // time to read the line and tap (kit/PRESSURE.md: 2 s or more)
}
/** The order that answers what the field shows now: a sign's own answer, or Hold at a later chapter's charger. Bots and probes play by it. */
export function answerDue(state: Readonly<BattleState>): 'hold' | 'advance' | null {
  if (state.signs) return state.signs.now && canIssueOrder(state, 'hold') ? (state.signs.now === 'run' ? 'hold' : 'advance') : null;
  return chargerHoldDue(state) ? 'hold' : null;
}
/** The sign whose blow has just landed, for the seconds its lesson is told. */
export function blowTold(state: Readonly<BattleState>): Sign | null {
  const blow = state.signs?.lastBlow;
  return blow && !state.signs!.now && state.time - blow.at < 6 ? blow.kind : null;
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
  if (state.signs?.now) return answerDue(state);
  if (!state.lateCharges) {
    if (chargerHoldDue(state)) return 'hold';
    return gateSealEarned && state.chargerReleased && !state.units.some(u => u.charger && u.hp > 0) && canIssueOrder(state, 'advance') ? 'advance' : null;
  }
  if (!gateSealEarned) return chargerHoldDue(state) ? 'hold' : null;
  return canIssueOrder(state, 'advance') ? 'advance' : null;
}
