# Almo7areboon story bible
Locked: v1.0 · 2026-12-04 · changes need the owner (creative calls inside the bible stay with Claude)

What the tale says, where each line lives, and the rules for store and purchase words. Hidden `check:` tags hold the
exact text in the cited file. The people are [CHARACTERS.md](CHARACTERS.md); the places [WORLD.md](WORLD.md); how
Arabic and English are written [LANGUAGE.md](LANGUAGE.md); where text sits on screen [UI.md](UI.md).

## 1. The premise
At dusk a valley keeps its lamps lit; a rival company marches across the fields; the player gathers a company and
holds the gate (`INTRO_BEATS`, `src/ui/intro-screen.ts`; store description, `ios/store/listing.json`). The tale then
walks six places (WORLD.md §2). Tone: "Warm, restrained, Levantine dusk; humor and dread only where the setting earns
them" (`DESIGN_RULES.md` principle 7).
<!-- check: src/ui/intro-screen.ts ::  {id:'rival',en:'Across the fields, a rival company marches.',ar:'عبر الحقول، تزحف سريّةٌ منافسة.',ms:3700}, -->

## 2. Where the lines live
- **The first line.** A first launch opens on the live field with one line: "At dusk a company crosses the fields,
  making for your village gate." (`FIELD_TALE`, held `FIELD_TALE_MS = 4800`). It carries the fact needed next, not a
  saying (L5). The three-beat tale stays in Settings › Watch intro.
<!-- check: src/ui/intro-screen.ts :: export const FIELD_TALE={en:'At dusk a company crosses the fields, making for your village gate.',ar:'عند الغروب، تعبر الحقولَ سريّةٌ تقصد بوّابة قريتك.'} as const; -->
- **The storyteller's chronicle** after the first battle names troops and the village, never the player
  (`src/ui/first-battle.ts`), shown by `firstBattleTaleHtml` (`src/ui/results-screen.ts`).
- **Defeat counsel.** "Courage was not short; bread was." (`src/ui/counsel-copy.ts`), with the primary button pointing
  to a Camp place, never buying (`DESIGN.md` "1.1: counsel after defeat").
<!-- check: src/ui/counsel-copy.ts ::     line: tr('Courage was not short; bread was. Their waves came faster than your food. You have the coins to fill the storehouse.', 'لم تنقصك الشجاعة، نقصك الخبز: جاءت موجاتهم أسرع من مؤونتك. ومعك من النقود ما يملأ المخزن.'), -->
- **Broken blades.** "A broken sword knows more about war than a new one." and, when nobody fell, "The smith will be
  bored tonight." (`HAKAWATI_BLADE_LINE`, `NO_BLADE_LINE`, `src/ui/smithy-screen.ts`). Weapons are named for their
  battle ("Sword of First Fires").
- **The storybook.** Route names, rules and rewards (`ROUTES`), captains (`CAPTAINS`) and featured tales (`TALES`: The
  Empty Bowl, The Borrowed Bell, The Olive Thread) in `src/game/chronicle.ts`.
- **The film** "Those who walk together", captions only, no narration (`src/ui/company-film.ts`; `CREDITS.md`
  "Narration: none").
<!-- check: CREDITS.md :: - **Narration:** none. Neither film nor the game carries a voice or ElevenLabs narration (checked 2026-11-14: both films' audio is the procedural score from `film/produce.py`, matching `film/manifest.json`). -->
- **The postcard home** after a win in the app: the chapter's plate, «نصرٌ في …» and the chapter's line, Arabic first
  (`src/ui/victory-postcard.ts`; `DESIGN.md` 1.1).

## 3. Humour
Dry and small, carried by the storyteller and the smith ("The smith will be bored tonight."; "Nabil, the nervous
thrower"). `DESIGN.md` backlog entries hold more lines that are not in the code.

## 4. Store and purchase words (studio rules)
- **Purchases name exact content.** The product is "Chapters 4 to 6" (`Tas.Almo7areboon.fullGame`, US$4.99); its card
  lists "${chapterName} and the two chapters after it", "Nine new troops in new wardrobes" and "The harder timeline
  after the last chapter", then "Bought once and yours to keep. No ads, no timers." (`src/ui/full-journey-screen.ts`).
  No "all", "every", "full" or "whole" in the purchase copy; the old name "Full Journey" is gone from player text
  (renamed in 1.4, `DESIGN.md`) and survives only in code comments.
<!-- check: src/ui/full-journey-screen.ts :: tr('Nine new troops in new wardrobes', 'تسعة جنود جدد بأزياء جديدة'), -->
- **The subscription brings what is already in the game.** The Lamplighter card offers the dusk raid once a day and the
  lanterns at the gate, and says "He does not fight, and gives no food, coins or strength"
  (`src/ui/lamplighter-screen.ts`). No line promises new or future content.
<!-- check: src/ui/lamplighter-screen.ts :: tr('You hang three lamps on the field, and the raiders show only in their light. A different fight, not a stronger army', 'تعلّق ثلاثة قناديل في الساحة، فلا يظهر المغيرون إلا في نورها. قتالٌ آخر، لا جيشٌ أقوى'), -->
- **No birth or pregnancy wording.** A search of `src/`, `ios/store/` and `DESIGN.md` at HEAD finds none in player text
  (the one "born" is a code comment in `src/view/floater-stack.ts`).
- **No narration, ever** (`DESIGN.md` "Store compliance").

## Recipes

### Recipe: Write store copy or a purchase line
1. Name the exact content: chapter names, troop count, the timeline. Never "all", "every", "full", "whole" or
   "onward" for what a purchase opens.
2. For the Lamplighter, describe only what exists today (the lanterns, the dusk raid); never promise new content.
3. Write the Arabic as Arabic, plain, with the ordinary command where one is needed (LANGUAGE.md); keep the promo and description in step in
   both languages of `ios/store/listing.json`, and the StoreKit file `ios/Almo7areboonTests/Almo7areboon.storekit`.
4. Do not say "hand-painted" (STYLE.md contradictions).
Gate: `npm test` (`tests/store-compliance.test.ts`); read both languages side by side.

### Recipe: Add a storyteller line
1. Pick the moment: a result, a blade, a route end. One line, after the act, not before it.
2. Name troops or places; never address the player with a gender (LANGUAGE.md §3).
3. Put the pair in the file that shows it (`first-battle.ts`, `smithy-screen.ts`, `counsel-copy.ts`) as a `tr` pair or
   an `{en, ar}` constant.
Gate: `npm test`; the studio Arabic lint (LANGUAGE.md §6) must not grow.

## Contradictions found
- `DESIGN.md` #79 quotes a chronicle line in the second person, «أرسلتَ ثلاثةً …»; the shipped lines in
  `first-battle.ts` name the troops instead. The design text is stale, the code follows the rule.
- `DESIGN.md` "The Lamplighter" calls his benefit "a presence and not power"; since #51 the subscription also opens a
  daily extra battle (`duskAvailable`, `src/game/dusk-raid.ts`). It pays nothing, but it is play bought with money.
- The store says "Six hand-painted chapters"; `CREDITS.md` says the plates were generated (STYLE.md).
- Borderline against the "never onward" rule: once bought, both purchase cards close with a button "Onward" /
  «إلى الأمام» (`full-journey-screen.ts`, `lamplighter-screen.ts`). It names no content, so it is a close label, not a
  promise; listed for the owner.
- The store's What's New lists "balanced pacing across Chapters 2, 3 and 6"; there is no 1.7 entry in `CHANGELOG.md`
  (top entry 1.1.0) to back it (PIPELINE.md).

## Changelog
- v1.1 (2026-12-24): the first line says who is coming and for what; four players and two buyers read the old one as stock, or as untrue over a village of houses.
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
