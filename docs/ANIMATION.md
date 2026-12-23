# Almo7areboon animation bible
Locked: v1.2 · 2026-12-23 · changes need the owner (creative calls inside the bible stay with Claude)

How things move frame by frame, and how long each moment lasts. Every concrete value names the file and the
constant or function it comes from. Hidden `check:` tags hold exact text in that file. Game feel (hit-stop, camera
kicks, the press) and reduced motion are in [MOTION.md](MOTION.md); idle life of the place is in
[ATMOSPHERE.md](ATMOSPHERE.md); the people being animated are in [CHARACTERS.md](CHARACTERS.md); sounds tied to
these moments are in [SOUND.md](SOUND.md).

## 1. The rule
Painted sprite strips carry the motion; code adds only small accents on top. `src/view/character-gesture.ts`:
"Values stay intentionally small so animation frames remain the primary motion." Presentation never moves the
simulation: recoil, lift and lean are view-only (`src/view/combat-choreography.ts`).
<!-- check: src/view/character-gesture.ts ::  * Values stay intentionally small so animation frames remain the primary motion. -->

## 2. Troop strips
- Each chapter has three roles, each a six-frame strip (`chapters` in `src/view/storybook-art.ts`; `frames: 6` and
  `width: art.frameWidth*6` in `src/view/visual-assets.ts`). Frame widths: 256 px in chapter 1, 224 in chapters 2 to
  4, 216 in chapters 5 and 6; strip height 192.
- Both sides share one strip; mirroring and halos tell the sides apart (`src/view/storybook-art.ts` comment).
- `troopPose` (`src/view/visual-theme.ts`) picks the frame:
  - standing: frame 0;
  - walking: `WALK_SEQ = [1,2,3,2]`: far foot forward, feet pass, near foot forward, feet pass, at 4.8 poses a second
    (front line), 4.4 (ranged), 4 (heavy), with a small lift as the feet pass and a small lean. Two poses are one step;
  - attacking with a known progress: frame 5 for the wind-up (first 28%), frame 0 at contact, frame 4 for the follow
    through after 62%.
<!-- check: src/view/visual-theme.ts :: const WALK_SEQ=[1,2,3,2] as const; -->
- While paused the frame is not advanced (`poseTroop`, `src/view/battlefield-troop-paint.ts`).
- A fallback vector troop exists for a missing texture (`drawBodyAndHead`, `drawWeapon`, `src/view/art.ts`).

## 3. Moments and their timings
| Moment | Length | Source |
|---|---|---|
| A recruit arrives (squash and settle) | 0.3 s | `ARRIVAL_FOR`, `src/view/recruit-arrival.ts` |
| A fallen troop's residue fades and shrinks 18% | 0.36 s | `DeathVisuals.step`, `src/view/death-visuals.ts` |
| Impact ring | 0.32 s | `ring`, `src/view/battlefield-particles.ts` |
| Coin flies home (at most 6 at once) | 0.9 s life, 0.72 s travel | `SPOILS_HOMECOMING_*`, `src/view/spoils-homecoming.ts` |
| The village musters | 2.4 s | `VILLAGE_MUSTER_DURATION`, `src/view/village-muster.ts` |
| Win or loss pose of the company | capped at 1.3 s | `aftermathElapsed`, `src/view/battlefield-army.ts` |
| Result card after the last blow | 1.3 s (0.35 s reduced; 1.5 s after a dusk win) | `resultDue`, `src/app/lifecycle.ts` |
| Extra wait while broken blades lie | +3.5 s, then 0.45 s after the last is carried | `BLADE_HOLD_MS, BLADE_LAST_MS`, `src/game/smithy.ts` |
| Result numbers count up | 0.8 s | `COUNT_UP_MS`, `src/ui/count-up.ts` |
<!-- check: src/view/recruit-arrival.ts :: export const ARRIVAL_FOR=.3; -->
<!-- check: src/game/smithy.ts :: export const BLADE_HOLD_MS = 3500, BLADE_LAST_MS = 450; -->
<!-- check: src/ui/count-up.ts :: export const COUNT_UP_MS = 800; -->

Battle 1's signs (2026-12-23, the shipped thrower and rider strips, no new art): both hold the raised-arm frame while they
get ready. The thrower stands on his own gate for 6 s, then three stones fly; the rider waits 3 s before his gate on the
near lane while his beast sinks and paws the ground, then charges. One sign at a time. Until
the first victory the field holds still at each sign until an order is given (40 s at most); a blow brings the same sign back. Look: `scripts/look-signs.mjs`.
<!-- check: src/view/battlefield-troop-paint.ts :: export const SIGN_THROWER={x:372,lift:64,tip:-9,tipUp:34}; -->
<!-- check: src/game/first-push.ts :: rest: 2, reread: 7, wait: 40, ready: 3, draw: 6, speed: 160, share: 0.5 } as const; -->

## 4. The opening tale
- Three beats (`INTRO_BEATS`, `src/ui/intro-screen.ts`): dusk 3.8 s, rival 3.7 s, gather 3.8 s, then a 0.7 s settle
  (`INTRO_SETTLE_MS`).
- One critically damped spring per axis (scale, pan x, pan y, dusk dim) drives the plate (`src/ui/intro-camera.ts`).
  Targets per beat are `BEAT_FRAMES`: dusk scale 1.2, rival scale 1.4 panned to the far road, gather 1.05, settle back
  to `HOME_FRAME`. Responses (3.6 to 4.2 s) are longer than the beats, so the camera never stops between them.
<!-- check: src/ui/intro-camera.ts ::   dusk: { frame: { scale: 1.2, x: 0, y: 1.5, dim: .16 }, response: 4.2 }, -->
- The company walks with CSS strips (`intro-walk`, `intro-march-left`, `intro-march-right`, `src/ui/intro.css`).
- A first launch no longer plays the tale: it shows one line over the live field for 4.8 s (`FIELD_TALE_MS`).

## 5. DOM animation
CSS keyframes carry the Camp and field accents: `camp-breathe`, `camp-lamp-sway`, `camp-worked`, `smithy-ember`,
`smithy-spark` (`src/ui/camp.css`); `banner-stir`, `banner-beckon`, `banner-hint`, `banner-want` (`field-board.css`);
`field-ripple`, `field-dust`, `field-food-breathe`, `blade-glint`, `blade-carried` (`world-play.css`).

## 6. Not decided in code
Easing curves as one shared set (each module writes its own), a frame count for new roles beyond six, and idle
animation for a standing troop (it holds frame 0): not decided in code.

## Recipes

### Recipe: Redraw a walk
1. Put the troop's stride (cell 1 of `art-source/storybook/<chapter>/<troop>.webp`) three times in a row on flat #FF00FF.
2. Ask Gemini to **edit** it into three key poses: stride (kept as it is), feet passing (standing leg straight, the other
   boot lifted and overlapping, body slightly higher), opposite stride (near leg in front, far leg behind, heel raised,
   a little darker). List what must not change: face, clothes, what the hands hold, ink, paint, ground line.
3. `python3 -I scripts/pack-walk.py "$(python3 -m site --user-site)" <chapter or .> <troop> <sheet>`: cells 1 to 3 only,
   the body matched to the stride so only the legs move, body rise at most 4%, the far leg shaded alike in both strides. Then `python3 scripts/style-lock.py`.
Gate: `npm test` (`tests/style-lock.test.ts`), then `node scripts/look-walk.mjs <out> <chapter> <troop>` and look: the legs
open, close and open again, and no boot is pale or missing.

### Recipe: Add a new timed effect
1. Write a pure frame function with a named length constant (`export const X_FOR = …`) and a `reduced` argument, as in
   `recruitArrivalFrame`. Return the neutral pose when reduced, finished or given bad input.
2. Feed it the renderer's clock (`this.clock`, which stops while paused or reduced), never `Date.now()`.
3. Keep it view-only: never change a unit's x, lane or hp.
4. Add a row to the table in §3.
Gate: `npm test` (1704 at HEAD; add a unit test like `tests/death-visuals.test.ts`); a frame strip of the moment at
390x844.

### Recipe: Retime a moment
1. Change the one constant in the table in §3; nothing else should hold the same number.
2. If it gates a screen (result, blades), check `resultDue` in `src/app/lifecycle.ts` still orders the moments.
3. Check the reduced-motion length too (the result uses 350 ms under reduced motion).
Gate: `npm test` (`tests/battle-termination.test.ts`, `tests/count-up.test.ts`).

## Contradictions found
- DESIGN.md "Opening tale (10 October 2026)" says "a nine-second tale"; the beats add to 11.3 s plus a 0.7 s settle
  (`INTRO_BEATS`, `INTRO_SETTLE_MS`). The later DESIGN.md "Company cinema" says "now lasts 12 seconds", which matches.
- DESIGN.md "Shipped 2026-11-14 (the free path and the smith)" says "The result waits up to 3.5 s while they lie";
  the code adds 3.5 s on top of the 1.3 s base (`resultDue+=BLADE_HOLD_MS`), so up to 4.8 s.
- DESIGN.md #106 "Art: the kneeling is one sprite frame"; strips have six frames and no kneel frame (backlog).

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
- v1.1 · 2026-12-23: battle 1's two signs (bible locks delegated by the owner, 2026-12-21).
- v1.2 · 2026-12-23: a real walk for the 16 troops with legs, asked for by the owner.
