// Writes studio/saves/camp-after-battle1.json (after the first win, 400 coins) or, with 'after2', camp-after-battle2.json
// (after battle 2: enemyAge 1, 4000 coins), for staged looks.
import { writeFileSync } from 'node:fs';
import { firstLaunchProfile, saveProfile, decodeSave } from '../src/game/save.ts';
const p: any = firstLaunchProfile();
const after2 = process.argv[2] === 'after2';
p.coins = after2 ? 4000 : 400; if (after2) { p.enemyAge = 1; p.wins = 2; } p.wins = Math.max(1, p.wins || 0); p.introPending = false; p.furthestBattle = Math.max(after2 ? 2 : 1, p.furthestBattle || 0);
const store: Record<string, string> = {};
saveProfile(p, { setItem: (k: string, v: string) => { store[k] = v; }, getItem: (k: string) => store[k] ?? null });
for (const k of Object.keys(store)) if (!decodeSave(store[k]).profile && k.endsWith('v1')) throw new Error('bad save');
writeFileSync(new URL(after2 ? './saves/camp-after-battle2.json' : './saves/camp-after-battle1.json', import.meta.url), JSON.stringify(store, null, 1));
console.log(Object.keys(store), Object.keys(p).slice(0, 30).join(','));
