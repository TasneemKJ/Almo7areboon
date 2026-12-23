# Almo7areboon objects bible
Locked: v1.1 · 2026-12-23 · changes need the owner (creative calls inside the bible stay with Claude)

The things in the world that are not people: gates, the banner, the sack, projectiles, blades, lanterns, cards and
icons. Every concrete value names the file and the constant or function it comes from. Hidden `check:` tags hold
exact text in that file. The troops are in [CHARACTERS.md](CHARACTERS.md); the places in [WORLD.md](WORLD.md); the
look in [STYLE.md](STYLE.md); their shadows in [SHADOWS.md](SHADOWS.md); their light in [LIGHTS.md](LIGHTS.md); the
pipeline that packs their images in [PIPELINE.md](PIPELINE.md).

## 1. Two ways an object is made
- **Painted raster** (WebP under `public/art/storybook/`), produced from `art-source/storybook/` by the packing
  scripts (ARCHITECTURE.md). Loaded by `src/view/visual-assets.ts`.
- **Drawn in code**: SVG strings (`src/view/levantine-bases.ts`, `src/view/smithy-art.ts`, `src/view/icons.ts`) or
  Phaser Graphics (`src/view/battlefield-camp.ts`, `src/view/gate-lanterns.ts`).
Which one an object uses is decided per object; there is no single rule in code.

## 2. The gates (the two bases)
- Each chapter has a painted `shelter.webp` (and `shelter-hd.webp`) in its folder (`chapters`,
  `src/view/storybook-art.ts`). Drawn 148 units wide; the enemy copy is mirrored and tinted `0xdf9f88`
  (`createBaseSprite`, `src/view/battlefield-sprites.ts`).
- **Chapter 1 has two gates** (owner's style decision, 2026-12-23): the home gate (`shelter.webp`: cream plaster, tiles,
  vine, a teal cloth with a cream diamond, a lit lantern) and the rival's own (`rival-gate.webp`: one low block of
  rust-brown stone, flat roof, torn red cloth, brazier, throwing stones), neither mirrored nor tinted (`rivalGate`).
<!-- check: src/view/storybook-art.ts :: export const rivalGate=(age:number):boolean=>age===0; -->
<!-- check: src/view/battlefield-sprites.ts ::     if(mirrored)image.setTint(0xdf9f88); -->
- A code-drawn fallback exists per chapter: `stone-shelter`, `terrace-store`, `quay-gate`, `workshop-gate`,
  `hill-station`, `courtyard-station` (`names`, `src/view/levantine-bases.ts`). "Gameplay outposts are fictional and
  are not religious or identifiable civilian monuments."
<!-- check: src/view/levantine-bases.ts :: /** Gameplay outposts are fictional and are not religious or identifiable civilian monuments. */ -->
- Damage shows as cracks and material colours on opaque masonry (`BASE_DAMAGE_PALETTES`, `PAINTED_CRACKS`,
  `src/view/base-damage.ts`); it never changes the simulation.

## 3. The company banner
The one order control in the field: the painted standard `interface/standard.webp`, cut from the icon atlas
(DESIGN.md "1.3: lead the company"). Its cloth lights from the staff as momentum grows; four brass rings count the
quarters; at 60 momentum it glows and two chevrons appear. MOTION.md §3 owns the drag.

## 4. The supplies sack and the camp target
- The sack sits by the player's camp; its contents dim once the food skill is used (`skillsUsed.includes('food')`,
  `src/view/battlefield-camp.ts`). Its DOM target breathes when a soldier can be paid for (`field-food-breathe`,
  `src/ui/world-play.css`).
- The cover landmark (a road shelter Meteor can break) is static local geometry; "The authoritative status owns all
  semantics" (`chronicleLandmarkFrame`, `src/view/chronicle-landmark.ts`).

## 5. Projectiles
`ProjectileShape` (`src/view/projectile-art.ts`): `stone`, `sling`, `arrow`, `bullet`, `cannonball`, `shell`,
`energy`, `meteor`. `projectileStyle` picks by chapter: stone in 1, sling in 2, arrow in 3, bullet in 4 and 5
(cannonball for chapter 4 heavies, shell for chapter 5 heavies), energy in 6. Five have painted props
(`proj-stone`, `proj-arrow`, `proj-cannonball`, `proj-shell`, `proj-meteor` in `src/view/visual-assets.ts`).
<!-- check: src/view/projectile-art.ts :: export type ProjectileShape='stone'|'sling'|'arrow'|'bullet'|'cannonball'|'shell'|'energy'|'meteor'; -->

## 6. Blades, weapons and the forge
- Drawn in code in the camp's ink `#243e4a`, brass `#c7a773` and steel `#cfd6d2` (`src/view/smithy-art.ts`): a
  broken blade for the field, a whole weapon for a hook or the wall, the forge (anvil on a stump, a brazier).
- One outline per troop kind: a sword (front line), a javelin (throwers), a lance (heavies) (`weapon(kind)`).
<!-- check: src/view/smithy-art.ts ::  * front line, a javelin for the throwers, a lance for the heavies. -->
- Rules for blades (how many, when they drop) are in `src/game/smithy.ts`; STORY.md and WORLD.md own their meaning.

## 7. Lanterns
- The scenery's lantern motif: ink hanger, brass body `#c7a773`, warm glass `#ffdc92` (`src/view/gate-lanterns.ts`
  header). Used for the Lamplighter's lanterns, the dusk raid lamps, Camp's counsel lamp
  (`public/art/storybook/props/lantern.webp`, `campLampIllustration`, `src/view/camp-illustrations.ts`) and the
  postcard (`src/ui/victory-postcard.ts`).

## 8. Cards, coins and icons
- Thirty cards, each with a painted illustration `public/art/storybook/cards/card-00.webp` to `card-29.webp`
  (`cardArtSrc`, `src/view/card-illustrations.ts`). "The storybook collection: thirty objects from the village's own
  tales" (`src/game/cards.ts`).
<!-- check: src/game/cards.ts :: // The storybook collection: thirty objects from the village's own tales (renamed 2026-11-14; ids unchanged for saves). -->
- The coin flying home is `spoils-coin.webp`, at most 6 at once (`SPOILS_HOMECOMING_CAP`).
- Interface icons: 17 WebP files in `public/art/storybook/interface/` (battle, cards, coin, evolution, flag, food,
  freeze, gear, gem, heart, lock, meteor, quest, shield, skills, standard, trophy); see `docs/storybook-interface.md`.

## 9. Not decided in code
A size scale shared by all props, a rule for when an object is raster or code, and art for the backlog objects
(the millstone #114, the well #73, the patched banner #99): not decided in code.

## Recipes

### Recipe: Paint a building in the game's own hand
1. Never describe the style from nothing: words alone gave thin ink (12% dark edge against 55%, 2026-12-23). Put the
   nearest shipped painting from `art-source/storybook/` on flat #FF00FF and ask Gemini to **edit** it: list what stays
   (ink contour, speckled gouache, chunky stones, colour, view), then what changes, then what is removed.
2. Cut it with `scripts/key-magenta.py`, save the cut-out in `art-source/storybook/`, pack with `scripts/pack-gates.py`.
3. Measure with `scripts/style-measure.py`: ink edge 37 to 59%, colour strength 53 to 60% (the older houses).
4. Place its cracks on stone (`base-damage.ts`), refresh `tests/fixtures/storybook-shelter-alpha.json`.
Gate: `npm test`, a blind line-up with the outside judge, then `node scripts/look-signs.mjs <out> 0 none ar`.

### Recipe: Add a field object
1. Decide raster or code. Raster: add the source to `art-source/storybook/`, pack it with the scripts, list it in
   `src/view/visual-assets.ts`. Code: an SVG or Graphics painter in `src/view/` in the scenery's ink and brass.
2. Give it a contact shadow (SHADOWS.md recipe) and sort it by its foot line.
3. If the player can act on it, give it a native button target of at least 44 px (`.world-hit`,
   `src/ui/world-play.css`) and a name; nothing invisible takes a tap.
4. Keep it view-only unless the simulation owns its meaning.
Gate: `npm test` (1704 at HEAD; `tests/bundle-budget.test.ts` for size); a screenshot at 390x844 and 1280x800.

### Recipe: Add a projectile shape
1. Add the shape to `ProjectileShape` and a branch in `projectileStyle` (`src/view/projectile-art.ts`).
2. Add its glyph geometry (marks: line, circle, triangle) and, if painted, a `proj-*.webp` entry.
3. Add its trail in `src/view/projectile-trail.ts` if it needs one.
Gate: `npm test` (`tests/combat-feedback.test.ts`); `node scripts/export-art-review.mjs`.

## Contradictions found
- `public/art/storybook/props/smithy-forge.webp` and `smithy-sword.webp` are tracked but nothing in `src/` loads them;
  `src/view/smithy-art.ts` draws the forge and weapons in code. `src/ui/camp.css` still styles `.smithy-forge-img`.
- DESIGN.md "1.1: names that belong to this tale" keeps open that card names "(Dino Ribs, T-Rex Head, Trojan Horse,
  UAV-3.0 …) follow" another game's card list. `src/game/cards.ts` already shows other names ("Shepherd's Bread",
  "Golden Sickle"); only the saved ids keep the old words.
- `tests/store-compliance.test.ts` forbids "Golden Sickle" and "Olive Wood Shield" in the store description under
  the comment "no cards promised that the game lacks", while `src/game/cards.ts` ships a card shown as "Golden Sickle".

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
- v1.1 · 2026-12-23: chapter 1's rival has a gate of its own (bible locks delegated by the owner, 2026-12-21).
