# Almo7areboon world bible
Locked: v1.0 · 2026-12-04 · changes need the owner (creative calls inside the bible stay with Claude)

The places of the tale, how the road joins them, and the rules of the field. Hidden `check:` tags hold the exact text
in the cited file. People are [CHARACTERS.md](CHARACTERS.md); the tale told over these places is
[STORY.md](STORY.md); their light and air are [LIGHTS.md](LIGHTS.md) and [ATMOSPHERE.md](ATMOSPHERE.md); the props on
the field are [OBJECTS.md](OBJECTS.md).

## 1. Setting
A fictional Levant at dusk: "Fictional Levantine settings, not exact historical reconstructions" (`CREDITS.md`), and
"original art, not exact historical reconstruction" (`DESIGN_RULES.md` principle 7). The kicker on Home is "A
LEVANTINE FOLKTALE" / «حكاية من بلاد الشام» (`entryScreenHtml`, `src/ui/entry-screen.ts`); the page title is
"Almo7areboon: Through the Levant" (`documentTitle`).
<!-- check: src/ui/entry-screen.ts :: export function documentTitle():string { return tr('Almo7areboon: Through the Levant','المحاربون: عبر بلاد الشام'); } -->

## 2. Six chapters, six places
The shown names and periods are in `chaptersEn` / `chaptersAr` (`src/ui/chapter-presentation.ts`); the
internal era keys in `ERAS` (`src/game/data.ts`) and the scene palettes in `VISUAL_ERAS` (`src/view/visual-theme.ts`)
stay hidden.

| # | Place | Subtitle | Period | Art folder |
|---|---|---|---|---|
| 1 | First Fires · النيران الأولى | A warm threshold. A silent valley. | Early settlements | `/art/storybook` |
| 2 | Olive Terraces · مدرّجات الزيتون | The last lamps above the fields. | Farming communities | `olive` |
| 3 | Harbor Watch · حراسة الميناء | Quiet quays after the ships depart. | Coastal antiquity | `harbor` |
| 4 | Lantern Quarter · حيّ الفوانيس | Shutters close around the courtyard. | Historic craft towns | `lantern` |
| 5 | Hillside Watch · حراسة التلّة | One lit window above a sleeping town. | An imagined present | `hillside` |
| 6 | Courtyards Beyond · ساحاتٌ وراء الأفق | Old thresholds beneath unfamiliar stars. | An imagined future | `courtyards` |
<!-- check: src/ui/chapter-presentation.ts ::  {title:'Courtyards Beyond',period:'AN IMAGINED FUTURE',units:['Light Guard','Trooper','Sky Skimmer']}, -->

## 3. The road between places
- **Move camp** (was "Evolve") moves the company to the next chapter. Its coin price per chapter is `evolveCost` in
  `ERAS`: 2,500, 20,000, 170,000, 1,300,000, 13,000,000, and `Infinity` for the last ("never purchasable").
<!-- check: src/game/data.ts ::   { name: 'Stone Age', year: '70,000–20,000 BC', color: '#72be79', ground: '#b8d993', units: troops(0), evolveCost: 2500 }, -->
- Prices and coin rewards grow by `eraEconomyScale(age) = 8 ** age` (`data.ts`).
- Troops who joined and coins left after the price come along; the storehouse and gate are built again (`DESIGN.md`
  "the free path and the smith").
- **The free arc.** In the iPhone app chapters 1 to 3 are free: `FREE_AGES = 3` and `pastFreeArc`
  (`src/ui/app-bridge.ts`) gate any chapter at index 3 or later and any timeline above 1. The web build is open.
<!-- check: src/ui/app-bridge.ts :: export const FREE_AGES = 3; -->
- **Timelines.** After chapter 6 the road can start again harder: enemy factor `1 + 0.22 * (timeline - 1)`
  (`prestige.ts`, the next-timeline preview). Timeline variants ("The lamps were never lit", "The olive roots
  remember", "An unlikely neighbour") come from `timelineVariant` (`src/game/chronicle.ts`).

## 4. The field
- One lane, read left to right: the player's gate on the left, the rival's on the right, in either language; the
  battlefield is a picture and is not mirrored (`docs/i18n.md`; `DESIGN.md` 1.3 "Forward means world +x").
- The art is 450 units wide (`ART_WIDTH`), ground at 66% of its height (`arenaLayout`, `visual-theme.ts`). The
  simulation runs its own x from gate to gate (`FIELD_MIN = 90`, `FIELD_MAX = 910`, `src/game/dusk-raid.ts`).
<!-- check: src/view/visual-theme.ts ::   return {scale,width:ART_WIDTH,height:logicalHeight,groundY:logicalHeight*.66,laneGap:12}; -->
- **Routes** (the storybook, `ROUTES` in `src/game/chronicle.ts`): The old road (siege), The flour cart (escort), The
  last watch (hold 75 s), The crooked alley (rescue the scout), The unlit path (hold a lantern 18 s), The Bell Keeper
  (boss), The missing page (follow the cat, rescue a neighbour).
- **The dusk raid** (`src/game/dusk-raid.ts`): after the first victory, wall lamps in Camp; three lamps
  (`DUSK_LAMPS`) hung on the field, light reaching `LAMP_REACH = 120`; raiders show only in lamplight; it pays nothing.
<!-- check: src/game/dusk-raid.ts :: export function duskAvailable(p: Readonly<Pick<Profile, 'dusk' | 'wins'>>, day: number, lit: boolean): boolean { -->

## 5. Camp
"THE COMPANY AT REST" (`campRootHtml`, `src/ui/camp-screen.ts`): four places on one courtyard plane —
Storehouse (المخزن), Home gate (بوّابة الديار), Your company (سريّتك), Journal (الدفتر) — with Battle and Home as the
only root controls. The smith's corner appears once a blade is home, the wall lamps after the first victory. Starting
nothing on open is a rule. No sentence says so: the Battle button does (`camp-screen.ts`); the footer speaks only of the road ahead.
<!-- check: src/ui/camp-screen.ts :: <footer class="camp-footer">${road?`<p class="camp-road-note">${road}</p>`:''} -->

## 6. What the world never has
Not decided in code as a list. From `DESIGN.md` and `listing.json`: no blood or realistic injury (age rating note),
no named real country or modern conflict, no subtitle naming the Levant (`tests/store-compliance.test.ts`).

## Recipes

### Recipe: Add a route to the storybook
1. Add the route to `ROUTES` in `src/game/chronicle.ts` with an objective the simulation already knows, a rule, a
   reward and a duration; text through `tr` getters.
2. Add its props and depth in `src/view/chronicle-view.ts` and `chronicle-presentation.ts` (OBJECTS.md).
3. Add its guidance line in `src/game/chronicle-combat.ts`, without a command to the player (LANGUAGE.md).
4. Run `scripts/simulate-chronicle.ts` and keep every route winnable.
Gate: `npm test` (`tests/chronicle-routes.test.ts`, `tests/chronicle.test.ts`).

### Recipe: Change a chapter's place
1. Change the shown name in both tables of `chapter-presentation.ts`; never the `ERAS` key.
2. Change the palette row in `VISUAL_ERAS` and, if the plate changes, follow STYLE.md "Add a painted plate or prop".
3. Update the store copy that lists the six places (`ios/store/listing.json`, both languages) and `docs/i18n.md`.
Gate: `npm test` (`tests/store-compliance.test.ts`), then `npm run review:home` in both languages.

## Contradictions found
- `DESIGN.md` 1.3 says chapters 1 to 3 are free and "Every 'chapter 2' below now reads 'chapter 3'", but later
  sections still say Full Journey "opens chapters 3-6" ("the free path and the smith", "Measured first").
- `DESIGN.md` "#51 first slice" says "Not yet: the dusk banner keepsake on the village wall"; the keepsake is built
  (`DuskStamp.kept`, `dusk-raid.ts`; `campDuskHtml`, `camp-screen.ts`).
- The store subtitle avoids "Levant" by test, while the page title shown in the browser says "Through the Levant".
- The store keywords still list "evolve" and "eras" (`listing.json` en-US); `DESIGN.md` 1.1 removed that vocabulary
  from the game.

## Changelog
- 2026-12-24: the Camp footer no longer says that battle waits for its button (three readers found the sentence obvious).
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
- v1.0.1 · 2026-12-10: the tab title takes a colon in place of the long dash (owner: "Fix long dash issues").
