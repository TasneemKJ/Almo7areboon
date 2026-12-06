# Level 1 challenge (2026-12-06), proposal only, data not applied
Trigger: blind critic, 46 calls. Level 1 won itself; guard spam won with the gate never touched; Advance and Hold showed little effect (G2).
Sim: `node --experimental-strip-types scripts/qa-gate/level1-sim.ts 500` (fresh save, one first try per seed, taps guard every 0.5-1.0 s when food allows).
"Clean" = the player's gate took no damage. Own-unit losses are shown beside it. Zero-unit-loss wins are not the test: guard already loses 2.5 units per win, so "zero losses" would pass today.
BEFORE (current data, 500 seeds): guard won 100%, gate untouched 100%, win 43.8 s, units lost 2.5 per win. guard+advance won 100%, gate untouched 100%, zero-loss wins 25%, win 38.2 s. archer: 0 of 200 runs can afford the Thrower unlock (150 coins), so it plays as guard.
CHANGE (encounters.ts, age 0 line): replace `wave(38,'rush',[0,[0,0.6]]),wave(52,'bulwark',[2])` with `wave(30,'bulwark',[2,[2,4]]),wave(38,'rush',[0,[0,0.6]])`. Two Dinos (heavy, already in game) at 30 s and 34 s; the 52 s heavy moves earlier. Five waves stay sorted.
AFTER (same sim, 500 seeds): guard won 49%, lost 51%, gate untouched 6.8%, win 130.8 s. guard+advance won 99.4%, lost 0.6%, gate untouched 83.2%, win 117.2 s. guard+hold won 66.6%. archer = guard (49%): the Thrower (5 food, 8.7 HP) is worse per food than the Caveman, so archers do not rescue level 1.
Margin is thin: the Dino wave at 28 s makes guard lose 100%; at 32 s guard wins 100% (gate untouched 8%). Confirm with blind play before shipping.
GATE: tests/level1-challenge.test.ts (3 asserts, 200 seeds). Today: fails "guard wins with gate untouched in 100% (must be under 50%)" and "guard loses 0% (must be at least 30%)"; passes the Advance assert. After the change: all 3 pass.
PASS MARK (critic, blind, fresh build): first-time player clears level 1 in 50-80% of tries, at most 1 hint, first Advance cue seen and used by most who win clean.
DEPENDENCY (not data): Advance must be visible when charge reaches 60 (ux-designer and writer). Writer line only if the cue needs text; none in this change.
CANON: no new unit art, no new mechanic, no text change; enemy types and costs unchanged; gate HP unchanged.
