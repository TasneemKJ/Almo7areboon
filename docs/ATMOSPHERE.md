# Almo7areboon atmosphere bible
Locked: v1.0 · 2026-12-04 · changes need the owner (creative calls inside the bible stay with Claude)

The air of each place: mist, motes, sky, the village's mood and its idle life. Every concrete value names the file
and the constant or function it comes from. Hidden `check:` tags hold exact text in that file. Light is in
[LIGHTS.md](LIGHTS.md); the sound bed is in [SOUND.md](SOUND.md); the six places are in [WORLD.md](WORLD.md);
timing of moments is in [ANIMATION.md](ANIMATION.md); reduced motion is in [MOTION.md](MOTION.md).

## 1. The mood in one line
A quiet valley at dusk that tightens when the gate is in danger and settles again after. DESIGN_RULES.md 7: "Warm,
restrained, Levantine dusk; humor and dread only where the setting earns them".
Every atmosphere module is presentation only. `src/view/era-atmosphere.ts`: "gameplay never reads these marks".
<!-- check: src/view/era-atmosphere.ts :: /** Pure presentation model for era ambience; gameplay never reads these marks. */ -->

## 2. Motes per chapter
`ERA_ATMOSPHERE` (`src/view/era-atmosphere.ts`), one kind per chapter, in a vertical band of the field:
| Chapter | Kind | Count | Colour |
|---|---|---|---|
| 1 First Fires | firefly | 15 | `0xffe58c` |
| 2 Olive Terraces | pollen | 16 | `0xf4d58c` |
| 3 Harbor Watch | gull | 6 | `0xf4f0d4` |
| 4 Lantern Quarter | ember | 14 | `0xffb16d` |
| 5 Hillside Watch | leaf | 10 | `0xb7c89f` |
| 6 Courtyards Beyond | starlight | 20 | `0xaef8f3` |
<!-- check: src/view/era-atmosphere.ts ::   {kind:'gull', color:0xf4f0d4, count:6, speed:.08, band:[.20,.48]}, -->
Chapter names come from `src/ui/chapter-presentation.ts`.

## 3. The village mood
- Three moods: `'quiet'|'alarmed'|'recovering'` (`VillageMoodName`, `src/view/village-mood.ts`).
- Alarm starts when the player's gate is hit, or after 0.6 s of pressure: gate hp at or under 30%, or the nearest
  enemy within 300 units (`advanceVillageMood`). The alarm mix rises over 0.8 s.
<!-- check: src/view/village-mood.ts ::  const pressure=hp<=.30||enemy<=300; -->
- It counts real seconds, "never game speed", and does not advance while paused.
- The mood feeds the sound bed (SOUND.md §5) and the painted windows (`src/view/village-life.ts`).

## 4. Mist, depth and water
- `duskAtmosphereFrame` (`src/view/dusk-atmosphere.ts`): mist bands, lamp glows, water ripples and depth washes in
  plate source space, per chapter (`mistBands`, `water`, `depthPalette`). Chapter 5 has no water row.
<!-- check: src/view/dusk-atmosphere.ts :: /** Source-space atmosphere. No combat state, randomness, timers or owned game objects. */ -->
- `duskRefinement40` groups forty bounded strengths into eight groups
  (`DUSK_REFINEMENT_GROUPS`: depth, light, materials, air, motion, grounding, mobile, signature); the `motion` group is
  constant under reduced motion.
- First Fires has two traced cool-air pockets on the hill faces and two warm reflections under its lamps
  (`src/view/storybook-depth.ts`, traced against `village.webp`; DESIGN.md "First Fires spatial depth").

## 5. Sky
- `src/view/living-sky.ts`: three parallax cloud banks, stars, a rare shooting star, all above `SKY_CEILING = .42`
  of the ground height so the sky never crosses buildings or troops.
<!-- check: src/view/living-sky.ts :: export const SKY_CEILING=.42; -->
- `skyOmensSvg` (`src/view/sky-omens.ts`) paints one quiet sky motif per chapter: `valley-watch`, `terrace-wind`,
  `harbor-haze`, `quarter-smoke`, `hillside-storm`, `courtyard-light`; "the center stays clear for the stage HUD".

## 6. Idle life in the world
- Windows light and darken on the painted houses (`src/view/village-life.ts`), and residents appear for the verdict
  and the muster (`village-verdict.ts`, `village-muster.ts`, `VILLAGE_MUSTER_DURATION = 2.4`).
- The chronicle cat (`src/view/chronicle-cat.ts`, `public/art/storybook/props/cat.webp`).
- Gate lanterns breathe (LIGHTS.md §4); Camp's lamp sways (`camp-lamp-sway`, ±3°, `src/ui/camp.css`); the forge
  embers pulse (`smithy-ember`).
- The field remembers where meteors fell and troops stood (`src/view/battlefield-memory.ts`).

## 7. Not decided in code
Weather (DESIGN.md #86 «طقس الوادي» is backlog), seasons, a day or night change inside one battle, and fog
(backlog #16): not decided in code. No module reads the device clock for mood.

## Recipes

### Recipe: Add a piece of idle life
1. Write a pure frame function in `src/view/` from chapter, time and `reduced`, returning marks, like `cloudFrame`
   or `atmosphereFrame`. No randomness per frame: seed from the index (`noise(seed)`).
2. Keep it out of the lane band and the HUD bounds (the sky stays above `SKY_CEILING`; village marks respect
   `hudSourceBounds`).
3. Under reduced motion return a still frame, not nothing, so the place keeps its life.
4. Paint into the existing ambience Graphics; do not add per-frame game objects.
Gate: `npm test` (1704 at HEAD; `tests/era-atmosphere.test.ts`, `tests/environment-vignettes.test.ts`); a 5-second
frame strip at 390x844.

### Recipe: Change a chapter's air
1. Edit the chapter's row in `ERA_ATMOSPHERE` (kind, colour, count, speed, band).
2. Edit its `mistBands`, `water` and `depthPalette` rows in `src/view/dusk-atmosphere.ts` to match.
3. Retune its bed's `air` and `water` in `CHAPTER_SCORES` (`src/view/chapter-score.ts`) so sound and picture agree.
Gate: `npm test`; `node scripts/export-dusk-review.mjs` and a listen to the chapter.

## Contradictions found
- Chapter 3's mote is a gull (`ERA_ATMOSPHERE`) and its bed has water (`CHAPTER_SCORES` row 3, `water:.019`); chapter
  5 Hillside Watch has no water row in `dusk-atmosphere.ts` but its sky motif is `hillside-storm`, a storm with no
  rain or wind sound in its bed (`air:.016, water:0`).
- `docs/VISUAL-OVERHAUL.md` says "an alien landscape" for the last place; the shipped chapter is "Courtyards Beyond",
  "Old thresholds beneath unfamiliar stars" (`src/ui/chapter-presentation.ts`), with starlight motes.
- DESIGN.md "First Fires spatial depth" says the extra depth uses "no global wash or new assets"; the chapter grade
  (LIGHTS.md §2) is a full colour matrix baked into all art.

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
