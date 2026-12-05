# Almo7areboon shadows bible
Locked: v1.0 · 2026-12-04 · changes need the owner (creative calls inside the bible stay with Claude)

How things sit on the ground and how shade is drawn. Every concrete value names the file and the constant or
function it comes from. Hidden `check:` tags hold exact text in that file. Light sources are in
[LIGHTS.md](LIGHTS.md); the objects that cast these shadows are in [OBJECTS.md](OBJECTS.md); the people are in
[CHARACTERS.md](CHARACTERS.md); depth sorting by lane is in [WORLD.md](WORLD.md).

## 1. The rule
Every standing thing has a soft dark ellipse under it, drawn in code on a dedicated Graphics layer. DESIGN.md asks
for contact shadows on Home ("with a contact shadow and a warm pool of its light"), in Camp ("Contact shadows and
quieter lower scene placement") and in the film ("Contact shadows preserve the original painting").
<!-- check: DESIGN.md :: Contact shadows and quieter lower scene placement preserve the chapter landscape, shelter and company. -->
The battlefield draws shadows into `this.shadows` (`src/view/battlefield-scene.ts`), a Graphics object added to the
world container before the army layer.
<!-- check: src/view/battlefield-scene.ts ::    this.shadows=this.add.graphics();this.world.add(this.shadows); -->

## 2. Troop shadows
- `paintTroopGround` (`src/view/battlefield-troop-paint.ts`) stacks three ellipses: a cool outer `0x243c42`, a warm
  mid `0x1b120a` (alpha at most 0.42) and a dark core `0x120b06` (alpha at most 0.52), each offset 1 to 2.5 px down
  and right.
<!-- check: src/view/battlefield-troop-paint.ts :: /** Ground shadow, focus marks and team halo under a troop. */ -->
- Size and strength come from `lanePresentation` (`src/view/lane-perspective.ts`): width 27 (46 for a heavy) times
  the lane scale, height 7 (11 for a heavy), alpha `.11+lane*.035`, so the front lane casts a darker shadow.
<!-- check: src/view/lane-perspective.ts ::     shadowAlpha:.11+actualLane*.035, -->
- Lane scale is `LANE_SCALE = [.93, 1, 1.07]`: the back lane recedes, the front lane reads closer.
- A side ring and the team halo share the same foot point (`sideRing`, `teamHalo`); LIGHTS.md §3 owns the halo.

## 3. Gate and camp shadows
- Both gates sit on an ellipse 134x21 at x 70 and x 380, colour `0x120b06`, alpha 0.32, 15 units below the ground
  line (`src/view/battlefield-army.ts`).
<!-- check: src/view/battlefield-army.ts ::    g.fillEllipse(70,groundY+15,134,21); -->
- The supplies sack in the field casts `0x1a1210` at alpha 0.32, 0.18 once the food skill is used
  (`src/view/battlefield-camp.ts`).
- The SVG outposts carry their own ground ellipse at opacity 0.25 (`src/view/levantine-bases.ts`, `e(80,144,72,11,…)`).

## 4. DOM shadows
- Home's gate: `filter:drop-shadow(0 .6cqw .4cqw #0b1a1488)` (`.entry-gate`, `src/ui/simple-entry.css`).
- Camp places: `drop-shadow(0 4px 4px #140d0699)` (`.camp-place-art`, `src/ui/camp.css`).
- Text over painting uses `text-shadow` scrims (`.entry-copy`, `.camp-heading`) rather than boxes; UI.md owns them.

## 5. Shade inside the art
- The painted plates carry their own shade. The grade lifts shadows a little per channel (`lift` in `GRADES`,
  `src/view/cinematic-grade.ts`, 3 to 6 in red and green, 12 to 16 in blue), so dark areas lean blue.
- The vignette darkens the edges toward a near-black of the chapter (`vignette.color`, `0x080c1e` to `0x160f1c`).

## 6. Not decided in code
A shared shadow direction (each shadow is offset down-right by hand, while the key light x sits near the centre of
the arena), shadow length by time of day, and shadows for projectiles: not decided in code.

## Recipes

### Recipe: Give a new object a shadow
1. Draw an ellipse on the `shadows` Graphics (field) or a `drop-shadow` filter (DOM), never a box.
2. Width about the object's footprint, height about a sixth of the width; colour `0x120b06` or `0x1a1210`, alpha
   0.25 to 0.35, so it matches the gate and sack shadows.
3. If it stands in a lane, scale with `lanePresentation(lane, kind)` so it agrees with the troops beside it.
4. Put the ellipse at the object's foot line, not under its centre.
Gate: `npm test` (1704 at HEAD); a screenshot at 390x844, zoomed on the foot line.

### Recipe: Change shadow strength for the whole field
1. Change `shadowAlpha` in `lanePresentation` (`src/view/lane-perspective.ts`) for troops.
2. Change the gate alpha (0.32) in `src/view/battlefield-army.ts` and the sack alpha in
   `src/view/battlefield-camp.ts` by the same ratio.
3. Check that the front lane is still the darkest.
Gate: `npm test` (`tests/lane-perspective.test.ts`); screenshots of chapters 1 and 6.

## Contradictions found
- The key light sits near the arena centre (`key.x` 196 to 236 of 450, `GRADES`), above the lane. Every troop shadow is
  offset down and to the right (`x+2, y+2.5`) on both sides of the field, so shadows left of the key light fall
  toward it.
- DESIGN.md "Home scene and tablets" puts the Home gate "with a contact shadow" on the plate's ground line; Home
  uses a CSS `drop-shadow` of the gate image (`.entry-gate`), which follows the image's outline, not an ellipse on the
  ground like the field.

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
