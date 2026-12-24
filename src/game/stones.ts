import type { BattleState } from './types.ts';
/**
 * After battle 1 the enemy gate is seven stones (studio/design/2026-12-24-every-battle-asks.md): whatever is stopped, a rider, a thrower or a whole
 * wave, takes one off. Reading decides and coins help: scripts/qa-gate/wave-trial.ts. Blows that reach the gate still count as they always did.
 */
export const STONES = 7;
/** Bread for a sign answered right, never for a wave that broke by itself: with bread for both, sending fighters blindly won 82% for who had spent 463 coins. */
export const SPOILS = { bread: 4 };
export interface StoneState { /** waves already counted as broken */ broken: number[] }
export interface PlannedSpawn { readonly waveIndex: number }
/** How many stones still stand, from the gate's strength; 0 when it has fallen. */
export const stonesLeft = (state: Readonly<Pick<BattleState, 'enemyHp' | 'enemyMaxHp'>>): number => Math.max(0, Math.min(STONES, Math.ceil(state.enemyHp / state.enemyMaxHp * STONES - 1e-6)));
/** Waves that have wholly come out and have nobody left standing, each named once. */
export function wavesJustBroken(state: BattleState, plan: readonly PlannedSpawn[], sent: number): number[] {
  const stones = state.stones; if (!stones) return [];
  const standing = new Set(state.units.filter(u => u.side === 'enemy' && u.hp > 0 && !u.charger).map(u => u.wave)), fresh: number[] = [];
  for (let i = 0; i < sent; i++) {
    const wave = plan[i].waveIndex;
    if (plan[i + 1]?.waveIndex === wave || standing.has(wave) || stones.broken.includes(wave)) continue; // more of it to come, somebody stands, or counted
    stones.broken.push(wave); fresh.push(wave);
  }
  return fresh;
}
