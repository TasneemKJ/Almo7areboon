# Almo7areboon recipes, the index
Locked: v1.0 · 2026-12-04 · changes need the owner

Every recipe in Almo7areboon's docs, found by the job you want to do. A recipe lives in exactly one doc (its steps and
its gate); this page only points to it. Read that doc's rules before following its recipe. The names below were taken
from the `### Recipe:` headings when this was written: 31 recipes in 14 docs. The older notes in `docs/`
(`i18n.md`, `storybook-interface.md`, the audits) have no recipe headings; `docs/i18n.md` "Mechanics" works as a
how-to for strings and is linked from LANGUAGE.md. Verified by : every recipe added to a bible must stay indexed here.
The test command is `npm test` (1704 tests at HEAD).
<!-- check: package.json ::     "test": "node --experimental-strip-types --test tests/*.test.ts", -->

## By job
**The battle**
- [Paint a building in the game's own hand](OBJECTS.md)
- [Add a field object](OBJECTS.md) · [Add a projectile shape](OBJECTS.md)
- [Add a route to the storybook](WORLD.md)

**Places and chapters**
- [Change a chapter's place](WORLD.md)

**People**
- [Redraw a walk](ANIMATION.md)
- [Add or redraw a troop](CHARACTERS.md) · [Give a named person a line](CHARACTERS.md)

**Look**
- [Add a painted plate or prop](STYLE.md) · [Change an interface colour](STYLE.md)

**Light and dark**
- [Add a glow](LIGHTS.md) · [Retune a chapter's key light](LIGHTS.md)
- [Give a new object a shadow](SHADOWS.md) · [Change shadow strength for the whole field](SHADOWS.md)

**Life and movement**
- [Add a piece of idle life](ATMOSPHERE.md) · [Change a chapter's air](ATMOSPHERE.md)
- [Add a new timed effect](ANIMATION.md) · [Retime a moment](ANIMATION.md)
- [Add a game-feel answer to a result](MOTION.md) · [Tune the banner drag](MOTION.md)

**Sound**
- [Add a one-shot sound](SOUND.md) · [Change a chapter bed](SOUND.md)

**Interface**
- [Paint a surface for words](UI.md)
- [Add a sheet or a card](UI.md) · [Move a HUD element on the field](UI.md)

**Words**
- [Write store copy or a purchase line](STORY.md) · [Add a storyteller line](STORY.md)
- [Add an Arabic line](LANGUAGE.md) · [Fix a gendered command](LANGUAGE.md)

**Building and shipping**
- [Ship a change from source to the app](PIPELINE.md) · [Add a purchasable product](PIPELINE.md)

## Whole jobs (several recipes in order)
- **A new troop for a chapter:** CHARACTERS "Add or redraw a troop" → SHADOWS "Give a new object a shadow" →
  ANIMATION "Retime a moment" (walk and strike) → SOUND "Add a one-shot sound" → LANGUAGE "Add an Arabic line" (its
  name) → PIPELINE "Ship a change from source to the app".
- **A new storybook route:** WORLD "Add a route to the storybook" → OBJECTS "Add a field object" (its props) → LIGHTS
  "Add a glow" → CHARACTERS "Give a named person a line" → LANGUAGE "Add an Arabic line".
- **A new purchase:** PIPELINE "Add a purchasable product" → STORY "Write store copy or a purchase line" → UI "Add a
  sheet or a card" → LANGUAGE "Fix a gendered command" (its buttons).
- **Closing the Arabic gate:** LANGUAGE "Fix a gendered command" (254 true lint hits plus the misses in
  LANGUAGE.md §6) → STORY "Write store copy or a purchase line" (the ar-SA promo and description) → UI "Add a sheet or
  a card" step 4 (check in Arabic).

## Contradictions found
- Two docs touch purchase wording: STORY.md §4 (the studio rules) and PIPELINE.md "Add a purchasable product" (the
  product IDs). They agree, but `DESIGN.md` "iPhone app" still owns what a purchase opens.
- Many gate lines name `npm run review:*` browser checks; none of them run in `npm test`, so a recipe can pass its
  first gate with the browser checks never run.

## Changelog
- draft v1 · 2026-11-29: first write, from the docs at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
