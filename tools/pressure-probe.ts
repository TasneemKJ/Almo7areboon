// The pressure probe (studio kit/PRESSURE.md): the first 240 s of fighting from a fresh save (battle 1, then the next
// battles), under three policies, by the game's own rules. Loss = gate strength lost; holding = the gate's full strength.
// warnSec = for each gate strike, the seconds the right order could still be given (answerDue) before it landed.
//   node --experimental-strip-types tools/pressure-probe.ts      prints one JSON line for the studio's tools/pressure-probe.mjs
import { Game } from '../src/game/simulation.ts';
import { canIssueOrder } from '../src/game/battle-orders.ts';
import { answerDue } from '../src/game/first-push.ts';
import { unlockCost } from '../src/game/data.ts';

const WINDOW = 240, STEP = 0.1;
type Policy = 'idle' | 'attentive' | 'spam';
function seeded(s: number) { let r = s; return () => ((r = (r * 16807) % 2147483647) / 2147483647); }

/** Between battles every policy shops the same way a player does: the thrower first, then food and gate in turn. */
function shop(g: Game) {
  g.state.paused = true;
  if (!g.profile.unlocked[1] && g.profile.coins >= unlockCost(1, g.profile)) g.dispatch({ type: 'unlock', kind: 1 } as any);
  for (let i = 0; i < 40; i++) if (!g.dispatch({ type: 'upgrade', stat: i % 2 ? 'base' : 'food' } as any) && !g.dispatch({ type: 'upgrade', stat: i % 2 ? 'food' : 'base' } as any)) break;
  g.state.paused = false;
}
export function probe(policy: Policy, seed = 1) {
  Math.random = seeded(1000 + seed); const rnd = seeded(seed);
  const g = new Game(); let clock = 0, loss = 0, holding = 0, firstThreat: number | null = null, battles = 0, lostBattles = 0, firstStakeLost: boolean | null = null;
  const warn: number[] = [];
  while (clock < WINDOW && battles < 12) {
    battles++; shop(g); g.dispatch({ type: 'start' } as any); let next = 0.5 + rnd() * 0.5, due = 0;
    holding = Math.max(holding, g.state.playerMaxHp);
    while (g.state.phase === 'running' && clock < WINDOW) {
      const s = g.state;
      if (answerDue(s)) due += STEP; // the player's own seconds, the wait included
      if (policy === 'attentive' && answerDue(s)) g.dispatch({ type: 'order', order: answerDue(s)! } as any);
      if (policy === 'spam') for (const o of rnd() < 0.5 ? ['hold', 'advance'] : ['advance', 'hold']) if (canIssueOrder(s, o as any) && g.dispatch({ type: 'order', order: o } as any)) break; // every order the moment it is ready, either one
      if (s.time >= next) { const k = g.profile.unlocked[1] && Math.floor(s.time) % 2 ? 1 : 0; if (g.deploymentStatus(k as any).allowed) g.dispatch({ type: 'spawn', kind: k } as any); next = s.time + 0.5 + rnd() * 0.5; }
      const hp0 = s.playerHp, t0 = s.time; g.step(STEP); clock += Math.max(0, s.time - t0); // fighting seconds: a field held at a sign is not fighting
      for (const e of g.drainEvents() as any[]) {
        if (e.type === 'charger' && e.outcome === 'charging' && firstThreat === null) firstThreat = +clock.toFixed(1);
        if (e.type === 'charger' && e.outcome === 'struck') { warn.push(+due.toFixed(1)); due = 0; }
        if (e.type === 'charger' && e.outcome === 'stopped') due = 0;
      }
      loss += Math.max(0, hp0 - g.state.playerHp);
    }
    if (g.state.phase === 'lost') lostBattles++;
    if (firstStakeLost === null && (g.state.phase === 'won' || g.state.phase === 'lost')) firstStakeLost = g.state.phase === 'lost';
    if (g.state.phase === 'won' || g.state.phase === 'lost') g.dispatch({ type: g.state.phase === 'won' ? 'next' : 'retry' } as any);
  }
  return { loss: Math.round(loss), holding, firstThreat, warn, battles, lostBattles, firstStakeLost: firstStakeLost === true };
}

export const SEEDS = [1, 2, 3, 4, 5, 6];
if (import.meta.url === `file://${process.argv[1]}`) {
const avg = (p: Policy) => { const rs = SEEDS.map((s) => probe(p, s)); return { ...rs[0], loss: Math.round(rs.reduce((a, x) => a + x.loss, 0) / rs.length), warn: rs.flatMap((x) => x.warn), firstStakeLost: rs.filter((x) => x.firstStakeLost).length > rs.length / 2 }; };
const r = { idle: avg('idle'), attentive: avg('attentive'), spam: avg('spam') };
console.log(JSON.stringify({ windowSec: WINDOW, firstThreatSec: r.idle.firstThreat, holding: r.idle.holding, warnSec: r.idle.warn,
  policies: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { loss: v.loss, battles: v.battles, lostBattles: v.lostBattles, firstStakeLost: v.firstStakeLost }])) }));
}
