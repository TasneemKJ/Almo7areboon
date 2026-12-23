# Almo7areboon character bible
Locked: v1.1 · 2026-12-23 · changes need the owner (creative calls inside the bible stay with Claude)

Who lives in the tale, what each one is in code, and how each is drawn. Hidden `check:` tags hold the exact text in the
cited file. How figures move is [ANIMATION.md](ANIMATION.md) and [MOTION.md](MOTION.md); the look is
[STYLE.md](STYLE.md); where they live is [WORLD.md](WORLD.md); what they say is [STORY.md](STORY.md) and
[LANGUAGE.md](LANGUAGE.md).

## 1. The cast at a glance
| Who | In code | Drawn? |
|---|---|---|
| The player's company, 3 troops per chapter (18) | `chaptersEn` / `chaptersAr` units, `src/ui/chapter-presentation.ts` | yes: painted strips and portraits |
| The rival company, same troops mirrored | `storybookArt` comment "mirroring and halos identify sides" | yes |
| Rival commanders: Abu Firas, the meticulous aunt, the slow procession | `commanderFor`, `src/game/chronicle.ts` | no: name and wave pattern only |
| Captains: Sitt Salma (gatekeeper), Younes (lantern-mender) | `CAPTAINS`, `src/game/chronicle.ts` | no: name and skill only |
| Veterans: Rima, Nabil | `veteranName`, `src/game/chronicle.ts` | no: names in text |
| The storyteller (الحكواتي) | `firstBattleTaleHtml`, `src/ui/results-screen.ts`; `src/ui/first-battle.ts` | no: a voice in text |
| The Bell Keeper (boss route) | `ROUTES` id `bell` | the bell is a prop (`chronicle-view.ts`) |
| The cat on the missing-page route | `chronicleCatFrame`, `src/view/chronicle-cat.ts` | yes, in code |
| The Lamplighter (subscription) | `src/ui/lamplighter-screen.ts` | no: only his lanterns (`gate-lanterns.ts`) |
| The smith (الحدّاد) | `src/ui/smithy-screen.ts` | no: only his forge and wall (`smithy-art.ts`) |

## 2. The troops
Each chapter has a melee, a ranged and a heavy troop (`troops`, `src/game/data.ts`: costs 3, 5 and 7 or 9 food). The
shown names come from `chapter-presentation.ts`; the internal names in `data.ts` (`Caveman`, `Dino`, `Tank` …) never
reach the screen (`DESIGN.md` "names that belong to this tale").
<!-- check: src/ui/chapter-presentation.ts ::  {title:'First Fires',subtitle:'A warm threshold. A silent valley.',period:'EARLY SETTLEMENTS',units:['Pathkeeper','Thrower','Lizard Rider']}, -->
<!-- check: src/game/data.ts ::   ['Caveman', 'Thrower', 'Dino'], -->
- First Fires: Pathkeeper, Thrower, Lizard Rider (حارس الدرب، الرامي، فارس الضبّ).
- Olive Terraces: Fieldhand, Slinger, Harvester. Harbor Watch: Quay Guard, Archer, Rider.
- Lantern Quarter: Gatekeeper, Musketeer, Cannon. Hillside Watch: Sentinel, Scout, Tank.
- Courtyards Beyond: Light Guard, Trooper, Sky Skimmer.
- Optional role marks: circle melee, triangle ranged, square heavy (`preferences-screen.ts` "Troop shapes").

## 3. Named people
- **Sitt Salma, gatekeeper** (ستّ سلمى، حارسة البوّابة): skill "Stand together", protects the company and gate for six
  seconds in place of Food Drop. **Younes, lantern-mender** (يونس، مُصلح القناديل): "Borrowed dawn", reveals shadows
  and stills the bell for six seconds.
<!-- check: src/game/chronicle.ts :: get name(){return tr('Sitt Salma, gatekeeper','ستّ سلمى، حارسة البوّابة');} -->
- **Rival commanders** set the wave pattern, not an AI: "rush" (Abu Firas, the impatient), "volley" (the meticulous
  aunt), "bulwark" (the slow procession). `chronicleEncounter` is "Deterministic, bounded variations on the existing
  authored schedule, never input-reactive AI".
<!-- check: src/game/chronicle.ts :: /** Deterministic, bounded variations on the existing authored schedule, never input-reactive AI. */ -->
- **Veterans.** A melee veteran is "Rima, the steady hand", after three victories "Rima of the Patched Buckler"; any
  other role is Nabil ("the nervous thrower", then "of the Counting Stones").
- **The storyteller** speaks once at the first battle's start (`FIELD_TALE`, `src/ui/intro-screen.ts`) and tells the
  lessons after it, naming troops and the village, never the player (`src/ui/first-battle.ts`).
- **The smith and the Lamplighter** exist through their work: the forge, hooks and wall (`smithy-art.ts`), and three
  lanterns that light one by one behind the gate (`gateLanternPlan`, `src/view/gate-lanterns.ts`). Neither figure is
  drawn.

## 4. How a troop is drawn
- **Painted strips.** One WebP strip per troop with six poses, frame width per chapter in `storybookArt`
  (`src/view/storybook-art.ts`), feet on a common baseline (`BASELINE = 181` in
  `scripts/prepare-storybook-art.cjs`). Both sides share the art; sides differ by mirroring and halo.
- **Code fallback.** `src/view/unit-illustrations.ts` builds SVG troops from `garmentSvg`, `headwearSvg`,
  `clothingPalette` and `skinPalette` (`src/view/levantine-wardrobe.ts`); faces get small expressions
  (`characterExpressionSvg`, `src/view/character-expression.ts`).
- **Dress.** "Fictional chapter costumes, not historical reconstructions"; the fourth chapter's open coat takes its
  cut from a museum Syrian damir coat, and the trim is "not a copied Palestinian embroidery pattern"
  (`levantine-wardrobe.ts` header).
<!-- check: src/view/levantine-wardrobe.ts :: // Fictional chapter costumes, not historical reconstructions. The fourth chapter's -->
- **Pose.** `troopPose` (`src/view/visual-theme.ts`) picks the frame: the walk `WALK_SEQ = [1,2,3,2]`,
  attack frames 4 and 5, frame 0 when still or under reduced motion. ANIMATION.md owns the timing.

## 5. Dignity and the trope check (studio rule)
- The source brief asks for "round belly and cheeks", "short stout legs" and "peculiar" expressions
  (`art-source/storybook/README.md`).
- On 2026-11-24 the owner made a trope call: no troop sprites on Home, "the round-nosed figures stay off the first
  screen", and `npm run review:home` fails if one is drawn (`DESIGN.md` "Home scene and tablets").
<!-- check: DESIGN.md :: No troop sprites on Home (owner trope call, 2026-11-24: the round-nosed figures stay off the first screen; review:home fails if one is drawn) -->
- **Decided by the owner, 2026-12-23** (closes the open question on noses): the original chapter 1 rider, with big round
  eyes, a big rosy nose, curls, a chubby body and speckled paint, is the look they prefer, shown beside a version with a
  smaller nose and calmer eyes. The first paintings of all 18 troops are that hand: keep their faces as they are. The
  smoother Pathkeeper with a staff (2026-12-19) was another hand; the first one is back. Dignity still holds: every
  troop, on both sides, is drawn the same warm way, and nobody is mocked for how they look.
- No pose shows an attack on
  people beyond the lane fight, and there is no blood (`listing.json` `ageRating.note`).

## Recipes

### Recipe: Add or redraw a troop
1. Write the brief from §4 and STYLE.md §1. Give the painter the chapter 1 rider (`art-source/storybook/rider.webp`) as
   the paint and face reference, with upright posture and accurate everyday dress for the chapter.
2. Generate a six-pose sheet, put it in `art-source/storybook/<chapter>/`, pack it with
   `scripts/prepare-storybook-art.cjs --<chapter>` (feet on `BASELINE`).
3. Add its shown name to both tables in `chapter-presentation.ts`; never rename the internal `data.ts` name (saves and
   tests read it).
4. Check it beside the other two troops of its chapter and beside the rival copy (mirrored).
Gate: `npm test` (`tests/character-expression.test.ts`, `tests/character-gesture.test.ts`), then
`npm run review:layering`; a blind "which one does not belong" look at the lineup.

### Recipe: Give a named person a line
1. Decide who speaks: the storyteller for lessons and memory, a captain or commander for a route.
2. Add the line as a `tr('English','Arabic')` pair where it is shown (LANGUAGE.md §1), in plain fusha, with no command
   to the player.
3. Name troops and places, not the player (`first-battle.ts` rule).
Gate: `npm test`; the studio Arabic lint's masc count must not grow (LANGUAGE.md §6).

## Contradictions found
- The Home trope call removes the troops from one screen only; the strips it objects to remain the field's characters
  (§5).
- `DESIGN.md` "The Lamplighter" says "an old lamplighter lights a row of three hanging lanterns", and the store says
  the same; no lamplighter figure is drawn in code, only the lanterns (`gate-lanterns.ts`).
- `docs/i18n.md` lists the First Fires heavy as «فارس الديناصور»; the shown name is «فارس الضبّ»
  (`chapter-presentation.ts`), renamed in 1.1 (`DESIGN.md`).
- `DESIGN.md` #22 and #92 (named veterans who can die) are backlog; the code has only the two fixed veteran names
  above, chosen by role, with no loss.

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
- v1.1 · 2026-12-23: the owner chose the first paintings' faces; the first Pathkeeper is back; new walk poses.
