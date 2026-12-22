# Almo7areboon lights bible
Locked: v1.1 · 2026-12-23 · changes need the owner (creative calls inside the bible stay with Claude)

Where light comes from, its colour and how it is painted. Every concrete value names the file and the constant or
function it comes from. Hidden `check:` tags hold exact text in that file. Shade and contact shadows are in
[SHADOWS.md](SHADOWS.md); mist, motes and mood are in [ATMOSPHERE.md](ATMOSPHERE.md); palette and plates are in
[STYLE.md](STYLE.md); lit objects (lanterns, forge) are listed in [OBJECTS.md](OBJECTS.md).

## 1. The light in one line
Dusk over a Levantine valley: one warm key light per chapter falling across the lane, warm practical lamps on the
painted houses, cool air in the distance, and a vignette that keeps the lane brightest. DESIGN.md "Overview" and
`DESIGN_RULES.md` principle 7 ("Warm, restrained, Levantine dusk").
<!-- check: DESIGN_RULES.md :: 7. **Folk-tale tone.** Warm, restrained, Levantine dusk; -->

## 2. The chapter grade (one row per chapter)
- `GRADES` in `src/view/cinematic-grade.ts`, read through `eraGrade(age)`: saturation 1.22 to 1.34, contrast 1.18 to
  1.24, a per-channel highlight gain and a small shadow lift, a vignette, a key light and a stage pool.
- The key light is warm in chapters 1 to 5 (`0xffb866` to `0xffcf8a`) and cool cyan in chapter 6 (`0x9fe9ff`,
  Courtyards Beyond). Key x sits between 196 and 236 of the 450-wide arena; its rise grows from 34 to 106 above the
  ground.
<!-- check: src/view/cinematic-grade.ts ::   {saturation:1.3,contrast:1.24,gain:[.98,1.02,1.08],lift:[4,6,16],vignette:{inner:.62,outer:.98,alpha:.62,floor:.54,color:0x080c1e},key:{x:225,rise:70,color:0x9fe9ff,rays:5,alpha:.04},stage:{color:0xa9eaff,alpha:.07}}, -->
- The grade is a 5x4 colour matrix: saturation about Rec.709 luma, contrast about mid-grey, then split tone
  (`gradeMatrix`). It is baked into the static art once (`bakeGrade`, `src/view/battlefield-grade.ts`), "no per-frame
  post pass", so Canvas and WebGL match.
<!-- check: src/view/battlefield-grade.ts ::  * Bakes the chapter grade into its static art once: no per-frame post pass, and Canvas and WebGL match. -->

## 3. Key-light rays and the stage
- `keyLightRays` (`src/view/cinematic-grade.ts`): 4 to 6 additive rays from the key light, alpha 0.04, fanning down
  across the lane. Baked with the vignette (`src/view/battlefield-grade.ts` header: "full-screen blended layers cost
  ~5 fps each on fill-limited GPUs").
- `vignetteStops`: inner 0.62, outer 0.98, alpha 0.52 to 0.62, so "the lane is the brightest band".
- `stageGlow`: a warm pool along the lane (alpha 0.045 in chapters 1 to 3, 0.07 in 4 to 6) plus a cool player beacon
  and an ember enemy beacon, scaled by each gate's hp ratio.
- `teamHalo` (same file): a halo at each troop's feet, bigger for heavies, brighter on a hit, iced when frozen.

## 4. Practical lights
- **Village lamps.** `duskLightAnchors(age)` (`src/view/dusk-atmosphere.ts`) holds one or two lamp positions per
  chapter in plate source space (900x1000). Glows and reflections are projected with the same crop as the art
  (`projectDuskMark`: "lighting never slides off the lamps").
- **Warm near, cool far.** `lightingHierarchyFrame` (`src/view/lighting-hierarchy.ts`): warm fields near the lamps,
  weaker cool fields on the far hills (`coolFields`), three nested soft ellipses each, "without bloom/shader state".
<!-- check: src/view/lighting-hierarchy.ts :: /** Warm practical-light hierarchy near authored lamps plus weaker cool distance fields. */ -->
- **Window panes.** `src/view/village-life.ts` lights and darkens the painted windows by clipping to each pane
  (`clip`, Sutherland-Hodgman), "with zero coverage on masonry".
- **The Lamplighter's lanterns** (subscription, app only): three lanterns behind the player's gate at x 18, 64 and
  128 (`POSTS`, `src/view/gate-lanterns.ts`), lit one by one from 0.4 s, 0.7 s apart, then breathing between 0.86 and
  1.0. Brass `#c7a773`, glass `#ffdc92`. Reduced motion shows them lit and still.
<!-- check: src/view/gate-lanterns.ts :: const POSTS = [{ x: 18, lift: 58, scale: .9 }, { x: 64, lift: 74, scale: 1 }, { x: 128, lift: 62, scale: .85 }]; -->
- **A fallen gate goes dark.** `gateDark` (`src/view/base-damage.ts`): when a gate falls a copy of its picture, painted
  over in dusk blue `#566280` (`darkGateTexture`, `src/view/enemy-gate-texture.ts`), fades in over 0.8 s and its ground glow stops, on either side, in every chapter. Reduced motion shows it dark at once.
  Recipe: no new art, one dark copy of the shipped gate; look with `scripts/look-signs.mjs` (`result.png`).
<!-- check: src/view/enemy-gate-texture.ts :: paintedCopy(scene,key,'dark','#566280') -->
- **Dusk raid lamps.** `paintDuskLamps` (same file): three halo rings (radius 76, 48, 24) on a staff where the player
  hung each lamp; the light on the raiders is the rule `duskSight` in `src/game/dusk-raid.ts`.
- **Camp lamps (DOM).** The counselled place glows `drop-shadow(0 0 16px #ffd18ab3)` (`.camp-place-counsel`,
  `src/ui/camp.css`); a lit forge `drop-shadow(0 0 8px #ff9d47aa)`.

## 5. Sky light
`src/view/living-sky.ts`: clouds, stars that twinkle out of phase, and one shooting star per about 11 s, never above
`SKY_CEILING = .42` of the ground height. Stars hold still and the shooting star is off under reduced motion.

## 6. Not decided in code
A single light direction shared by all props (each painter places its own highlight), a night or weather variant
of any chapter (DESIGN.md #86 is backlog), and a measured contrast floor for the field: not decided in code. Home
text contrast is measured by `npm run review:home` (DESIGN.md "Home scene and tablets").

## Recipes

### Recipe: Add a glow
1. Add a pure frame function in `src/view/` that returns marks (`x, y, rx, ry, color, alpha`) from chapter, time and
   `reduced`, like `stageGlow` or `lightingHierarchyFrame`.
2. Freeze the time input under reduced motion (`clock(time, reduced)` returns 0).
3. Paint it into an existing Graphics layer (`glow` or the atmosphere layer); do not add a full-screen blend layer.
4. Anchor it in plate source space and project it with the plate's own placement.
Gate: `npm test` (1704 at HEAD; `tests/cinematic-grade.test.ts`, `tests/dusk-atmosphere.test.ts`); a screenshot at
390x844 in both languages.

### Recipe: Retune a chapter's key light
1. Edit that chapter's row in `GRADES` (`src/view/cinematic-grade.ts`): `key.x`, `key.rise`, `key.color`, `rays`.
2. Keep the lane the brightest band: do not raise `vignette.alpha` above the current 0.62.
3. Run `applyGrade` on the plate's lightest and darkest colours and check highlights do not clip.
Gate: `npm test`; `node scripts/export-dusk-review.mjs` to view the graded plates.

## Contradictions found
- DESIGN.md "First Fires spatial depth" says "no global wash"; `GRADES` applies a full colour matrix to every
  chapter's art (`bakeGrade`). It is baked, not a live wash, but it changes every pixel.
- `docs/VISUAL-OVERHAUL.md` describes six environments as "emerald cliffs and a waterfall; golden farmland and
  windmills; a marble coast; a sunset citadel; a wooded modern frontier; and an alien landscape". The shipped plates
  are the storybook villages (`src/view/storybook-art.ts`: olive, harbor, lantern, hillside, courtyards). The internal
  `VISUAL_ERAS` names in `src/view/visual-theme.ts` still carry the old scene names.
- Chapter 6 uses a cool cyan key light; DESIGN_RULES.md 7 asks for a warm dusk across the game.

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
- v1.1 · 2026-12-23: a fallen gate's lamps go out (bible locks delegated by the owner, 2026-12-21).
