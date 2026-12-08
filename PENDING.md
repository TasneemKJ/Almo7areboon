
## 2026-12-08 Camp journal paragraph cut (L5)
- [x] The journal no longer explains its own menu; seen on a fresh build (studio/play/evidence/2026-12-08-journal-no-paragraph.png), gate tests/journal-says-nothing-extra.test.ts.
- [ ] Needs the owner (A5, locked docs/WORLD.md line 62): the camp footer «لا تبدأ المعركة إلا حين تختار المعركة» reads as robotic. Say «cut the camp footer line» to remove it.
- [ ] Flaky once-in-a-while: «First Fires hearth crackles…» audio test failed twice then passed 3 times on the same code.
- 2026-12-08 flaky sound test: not reproduced (20 runs alone, 3 full suites, 0 failures); the synth uses no randomness or clock. Left as is; capture the output if it fails again.

## 2026-12-08 Assets well placed and logical (owner: no cut-outs)
- [x] Checked title and battle at 2x (studio/play/evidence/2026-12-08-scene-{title,play1,play2}.png, studio/scene-shot-2026-12-08.py). Forts sit on the lane with ground shadows. The sprite feet were measured on all three troop strips: the lowest pixel is at frame row 135-135.8 of 144, and the sprite origin is at 136. The one gap seen under a walker is the stride frame with both feet off the ground (lift under 1 world px), so no fix.
- Retro: measured the sheet before changing code, which saved a wrong fix. Most tokens: tracing the troop paint. Lesson: a gap in one still is a motion question (Q4); check the pose lift before calling it floating.

## 2026-12-08 Battle 1 stake: the charger (goal: non-boring; Challenge flat 3/2/3)
- [x] da42729. At 16 s one enemy runs past the guards for the gate. Tapping alone costs 25% of the gate. Hold, cast while he is at the line, stops him (the cue line «بلغ صفّك. انقر «اثبُت» الآن لتوقفه.», float text, sounds). Seal moved to 39 s. Gates: tests/first-push.test.ts (fails on the old sim; mutation-checked on the cue guard).
- Measure (level1-sim, 60 seeds): guard 43.6 s, gate never whole; advance 37.9 s; hold 38.4 s, gate whole 100%. Pace sweep: 59-60/60 wins at 0.5-9 s taps, so no wall for slow players.
- Look (Q6, webkit 844x390): studio/play/evidence/2026-12-08-charger-nohold-en.png (gate 180→135, THE GATE SHAKES), -hold-ar.png (Hold on the Arabic cue, gate stays 180). Fixed during the look: the charging text was cut at the right edge (now clamped), the cue window widened 150→220 px (about 3 s to read and tap), and battle 1's quiet guide now shows the cue (it hid the HUD line).
- Open: Challenge gain NOT ASSESSED until 3 blind Sonnet critics on this build vs 3/2/3.
- Retro: the look found three real issues the 1755 tests missed (cut text, hidden cue, a short window). Most tokens: the look script (entry flow, duplicate data-unit/data-order selectors). Lesson lives in scripts/look-charger.mjs (a reusable battle-1 look: Play opens battle 1 directly; use .unit-card / #order-banner selectors).
- 2026-12-08 blind round on da42729 (3 Sonnet critics, iPhone portrait, serial): critic 1 Story 5 / Challenge 2 / Visuals 8 / Interface 5 / Atmosphere 7; critic 2 6 / 4 / 8 / 5 / 7; critic 3 pending (dist was rebuilt mid-run for 094b133: flag it).
- 2026-12-08 DONE 094b133 (seen twice in this round): "select an enemy, then Freeze" led to a dead tap; only the ringed enemy had the 48 px box. The box now spans the visible group. Gate tests/enemy-group-tap.test.ts (failed on old code). Look: studio/play/evidence/2026-12-08-enemy-tap-portrait.png.
- 2026-12-08 FOUND (both critics: "fighters small"; portrait strip studio/play/evidence/2026-12-08-charger-portrait-ar.png): the iPhone app is portrait-only, and there the battle is a thin band under a tall sky, fighters ~20 px. The charger's 25% gate hit barely reads. My first look was landscape (the web layout), not the player's. Next: a portrait battle camera (the band larger) as one design pass; lesson: look on the shipped orientation (ios/README.md), not the dev one.
