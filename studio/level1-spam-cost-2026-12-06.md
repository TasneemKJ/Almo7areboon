# Level 1 spam cost (2026-12-06): measures only, nothing applied to src/ or tests/
Sim: scripts/qa-gate/level1-sim.ts copied to a scratch repo, knobs by env, 500 seeds per strategy. Cells: won % / gate clean % of all runs / mean win seconds. "Surcharge per deploy" = extra food for each deployment of that kind already made in the battle.
| candidate | guard | guard+advance | npm fails |
|---|---|---|---|
| base (current data) | 100 / 100 / 43.8 | 100 / 100 / 38.2 | 1 (pre-existing, also on the untouched copy) |
| surcharge per deploy, +1, +2, +3, +5 | 0 / 0 / - | 0 / 0 / - | not run |
| surcharge per living unit, +0.25 | 100 / 100 / 90.5 | 100 / 100 / 60.2 | not run |
| surcharge per living unit, +0.5 | 100 / 100 / 108.2 | 100 / 100 / 109.6 | not run |
| surcharge per living unit, +1 | 100 / 100 / 127.5 | 100 / 100 / 127.1 | not run |
| cooldown per kind 3 s | 100 / 100 / 69.9 | 100 / 100 / 60.5 | not run |
| cooldown 5 s | 100 / 100 / 120.0 | 100 / 100 / 117.7 | not run |
| cooldown 6 s | 100 / 58.0 / 136.0 | 100 / 51.8 / 136.1 | not run |
| cooldown 7 s | 100 / 0 / 146.2 | 100 / 0 / 147.0 | not run |
| cooldown 8 s | 0.6 / 0 / 149.8 | 0.6 / 0 / 149.8 | not run |
| Advance x1.6 alone | 100 / 100 / 43.8 | 100 / 100 / 35.7 | not run |
| Advance x2.0 alone | 100 / 100 / 43.8 | 100 / 100 / 34.9 | not run |
| 28 s bulwark pair, Advance x1.6 | 0 / 0 / - | 99.2 / 47.2 / 122.3 | not run |
| 30 s bulwark pair, Advance x1.2 (BEST) | 49 / 6.8 / 130.8 | 99.4 / 83.2 / 117.2 | 13 (12 new) |
| 30 s bulwark pair, Advance x1.6 | 49 / 6.8 / 130.8 | 100 / 99.4 / 107.5 | 16 (15 new) |
| 31 s bulwark pair, Advance x1.6 | 90 / 28.4 / 128.0 | 100 / 99.8 / 102.1 | not run |
| 32 s bulwark pair, Advance x1.6 | 100 / 8.2 / 130.8 | 100 / 100 / 95.3 | not run |
Best: the 30 s bulwark pair, data only, Advance unchanged. It meets spam won < 70 (49), spam gate clean < 30 (6.8), guard+advance won > 90 (99.4) and guard+advance win time < 120 s (117.2). It misses one reading: spam's own wins take 130.8 s, so it passes only if "first win" means the win a player who uses Advance gets. The band is narrow: spam goes 0 (28 s), 49 (30 s), 90 (31 s), 100 (32 s).
npm test (full scratch copy, only the encounters line changed): 13 fail, 1 of them pre-existing (the root ل-م-س check fails on the untouched copy too). The 12 new: six encounters arrival table, first chapter boss within two minutes, free-player chapter 6 win, two First Fires tests, two skill-tutorial tests, teaching fixture, escort, fresh mixed timeline, launch owes no rating, real quiet gap.
Diff (src/game/encounters.ts, age 0 line): `wave(38,'rush',[0,[0,0.6]]),wave(52,'bulwark',[2])],` becomes `wave(30,'bulwark',[2,[2,4]]),wave(38,'rush',[0,[0,0.6]])],`
No tested change keeps every older gate green and meets the sim goal. The two-minute rule and the encounter-table gate must be decided by the owner or the game-designer before the change can ship.
