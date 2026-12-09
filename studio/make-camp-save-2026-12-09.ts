// Writes studio/saves/camp-after-battle1.json: a profile after the first win (in camp, 400 coins), for staged looks.
import { writeFileSync } from 'node:fs';
import { firstLaunchProfile, saveProfile, decodeSave } from '../src/game/save.ts';
const p: any = firstLaunchProfile();
p.coins = 400; p.wins = Math.max(1, p.wins || 0); p.introPending = false; p.furthestBattle = Math.max(1, p.furthestBattle || 0);
const store: Record<string, string> = {};
saveProfile(p, { setItem: (k: string, v: string) => { store[k] = v; }, getItem: (k: string) => store[k] ?? null });
for (const k of Object.keys(store)) if (!decodeSave(store[k]).profile && k.endsWith('v1')) throw new Error('bad save');
writeFileSync(new URL('./saves/camp-after-battle1.json', import.meta.url), JSON.stringify(store, null, 1));
console.log(Object.keys(store), Object.keys(p).slice(0, 30).join(','));
