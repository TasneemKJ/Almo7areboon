// Who hits a gate from behind its painting? A fighter drawn under the gate (his depth below the gate's) and inside its width cannot be seen: the gate loses health to nobody
// (two blind players and a buyer, 2026-12-24). Counts, over whole battles, the gate blows struck by a hidden fighter. Run: node --experimental-strip-types scripts/qa-gate/behind-gate.ts <gate depth above groundY> [fights=12]
import { Game } from '../../src/game/simulation.ts';
import { defaultProfile } from '../../src/game/save.ts';
import { answerDue } from '../../src/game/first-push.ts';
import { troopDef } from '../../src/game/smithy.ts';
import { actorRenderDepth } from '../../src/view/lane-perspective.ts';
const [depth, FIGHTS, gap] = [12, 12, 12].map((d, i) => Number(process.argv[2 + i] ?? d));
for (const battle of [0, 1, 2]) {
  let blows = 0, unseen = 0;
  for (let s = 1; s <= FIGHTS; s++) {
    let q = s; const r = () => { q = (q * 48271) % 2147483647; return q / 2147483647; };
    const p = defaultProfile(); Object.assign(p, { played: battle > 0, wins: battle, furthestBattle: battle, enemyAge: battle }); if (battle) p.unlocked[1] = true;
    const g = new Game(p); g.dispatch({ type: 'start' }); let next = 1;
    for (let t = 0; g.state.phase === 'running' && t < 100; t += .1) {
      if (t >= next) { next += .8 + r(); const due = answerDue(g.state); if (!due || !g.dispatch({ type: 'order', order: due })) g.dispatch({ type: 'spawn', kind: battle && r() < .3 ? 1 : 0 }); }
      g.step(.1);
      for (const u of g.state.units) {
        if (!u.attacking || u.hp <= 0 || u.charger || u.kind === 1) continue;
        const gateX = u.side === 'player' ? 910 : 90; if (Math.abs(gateX - u.x) > troopDef(p, u).range) continue;
        blows++; if (actorRenderDepth(0, u.lane, gap, u.id) < depth) unseen++;
      }
    }
  }
  console.log(`battle ${battle + 1}: ${(100 * unseen / Math.max(1, blows)).toFixed(0)}% of the blows on a gate come from a fighter painted behind it (gate drawn at groundY+${depth})`);
}
