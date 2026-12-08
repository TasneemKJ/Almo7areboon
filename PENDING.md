
## 2026-12-08 Camp journal paragraph cut (L5)
- [x] The journal no longer explains its own menu; seen on a fresh build (studio/play/evidence/2026-12-08-journal-no-paragraph.png), gate tests/journal-says-nothing-extra.test.ts.
- [ ] Needs the owner (A5, locked docs/WORLD.md line 62): the camp footer «لا تبدأ المعركة إلا حين تختار المعركة» reads as robotic. Say «cut the camp footer line» to remove it.
- [ ] Flaky once-in-a-while: «First Fires hearth crackles…» audio test failed twice then passed 3 times on the same code.
- 2026-12-08 flaky sound test: not reproduced (20 runs alone, 3 full suites, 0 failures); the synth uses no randomness or clock. Left as is; capture the output if it fails again.

## 2026-12-08 Assets well placed and logical (owner: no cut-outs)
- [x] Checked title and battle at 2x (studio/play/evidence/2026-12-08-scene-{title,play1,play2}.png, studio/scene-shot-2026-12-08.py). Forts sit on the lane with ground shadows. The sprite feet were measured on all three troop strips: the lowest pixel is at frame row 135-135.8 of 144, and the sprite origin is at 136. The one gap seen under a walker is the stride frame with both feet off the ground (lift under 1 world px), so no fix.
- Retro: measured the sheet before changing code, which saved a wrong fix. Most tokens: tracing the troop paint. Lesson: a gap in one still is a motion question (Q4); check the pose lift before calling it floating.
