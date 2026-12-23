# Almo7areboon pipeline bible
Locked: v1.0 · 2026-12-04 · changes need the owner (creative calls inside the bible stay with Claude)

How a change goes from source to the web build and the iPhone app: tools, tests, art packing, store files. Hidden
`check:` tags hold the exact text in the cited file. The layering is in the root `ARCHITECTURE.md`; the workflow and
owner rules in `AGENTS.md`. Art direction is [STYLE.md](STYLE.md); store words are [STORY.md](STORY.md) §4.

## 1. Stack
TypeScript, Phaser 3 for the field, native DOM for screens, built by Vite (`package.json`, `ARCHITECTURE.md`). Node
22.18+ (`CLAUDE.md`). Layers import downward only: `game ← view ← ui ← app ← main.ts`, with a 500-line cap per module,
both enforced by `tests/architecture.test.ts`.

## 2. Commands
| Command | What it does |
|---|---|
| `npm run build` | `tsc --noEmit && vite build && node scripts/check-size.mjs` |
| `npm test` | every `tests/*.test.ts` under `node --test` (1704 tests, 0 failing at HEAD) |
| `npm run test:fast` | all but the slow suites listed in `scripts/test-fast.mjs`; the PR gate |
| `npm run review:*` | Playwright browser checks: home, clip, overlap, contrast, layering, monkey, mobile-touch … |
<!-- check: package.json ::     "test": "node --experimental-strip-types --test tests/*.test.ts", -->
<!-- check: package.json ::     "build": "tsc --noEmit && vite build && node scripts/check-size.mjs", -->
- JavaScript budget 540 KiB gzip (`JS_BUDGET_GZIP_BYTES`, `scripts/check-size.mjs`; `docs/javascript-budget.md`).
<!-- check: scripts/check-size.mjs :: export const JS_BUDGET_GZIP_BYTES = 540 * 1024; -->
- Simulations for balance live in `scripts/` and `scripts/qa-gate/` (`simulate-*.ts`, `chapter2-sim.ts`,
  `free-path-sim.ts`, `cold-bot.mjs`), cited by `DESIGN.md`.

## 3. CI and the web build
- `verify.yml` runs `npm ci`, `npm run build`, `npm run test:fast` on pull requests; heavy suites are manual or weekly
  (`weekly-full.yml`), per `AGENTS.md` rule 5 and `tests/ci-layout.test.ts`.
<!-- check: .github/workflows/verify.yml ::         run: npm run test:fast -->
- Offline: the Vite plugin `complete-offline-installation` fills `INSTALL_ASSETS` in `public/sw.js` at build
  (`vite.config.ts`).
- Since 2026-12-23 (owner): no game is published to Vercel. Git deployments are off (`vercel.json`); `preview.yml` makes a manual preview with
  `vercel deploy --prebuilt`. `AGENTS.md` rule 7: no Vercel tool calls from sessions.

## 4. Art
- Painted sources in `art-source/storybook/` (brief in its `README.md`), packed with `sharp` by
  `scripts/prepare-storybook-art.cjs` (strips and portraits; frame 256, 224 or 216 by 192, baseline 181),
  `prepare-storybook-hd.cjs` (HD plates for the DOM) and `prepare-storybook-icons.cjs` (the 16 interface icons). Output
  goes to `public/art/storybook/`. `sharp` is not a dependency; install it or set `NODE_PATH`.
<!-- check: scripts/prepare-storybook-art.cjs :: /** Offline asset packing. Install sharp locally or expose it through NODE_PATH. */ -->
- Code art and sound need no build step (STYLE.md §2, SOUND.md).
- The film: `film/produce.py` and `film/youtube.py` compose the plates and the procedural score (`CREDITS.md`).

## 5. The iPhone app
- A thin TasKit shell (`ios/README.md`): `dist/` is copied into the app as `game/` and served offline at
  `almo7areboon://app/`. Needs `../tas-engine` beside the repo.
- Products (`ios/Almo7areboon/Almo7areboonConfig.swift` `Catalog`): `Tas.Almo7areboon.fullGame` (non-consumable,
  "Chapters 4 to 6"), `Tas.Almo7areboon.lamplighter.monthly` and `.yearly` (one subscription group). Prices and store
  text are in `ios/store/listing.json`; the test StoreKit file is `ios/Almo7areboonTests/Almo7areboon.storekit`.
<!-- check: ios/Almo7areboon/Almo7areboonConfig.swift ::     static let fullGame = TasCatalogItem(key: "fullGame", productID: "Tas.Almo7areboon.fullGame", kind: .nonConsumable) -->
- The page side asks StoreKit through `src/ui/app-bridge.ts` (`almoApp.owns`, `buy`, `restore`); the gate is
  `pastFreeArc` with `FREE_AGES = 3` (WORLD.md §3).
- Release steps: `ios/RELEASE.md`. Screenshots: `ios/store/capture.sh`. Studio rule: no TestFlight build unless the
  owner asks.

## 6. Version numbers
Settings shows `package.json` `version` through `__GAME_VERSION__` (`vite.config.ts`).
<!-- check: vite.config.ts ::   define: { __GAME_VERSION__: JSON.stringify(pkg.version) }, -->
At HEAD: `package.json` 1.1.0, `CHANGELOG.md` top 1.1.0, Xcode `MARKETING_VERSION = 1.1`, `listing.json`
`app.version` "1.7", and the HEAD commit is titled "Release 1.7". `tests/docs-consistency.test.ts` checks only that
`package.json`, the lock file and the CHANGELOG agree.

## Recipes

### Recipe: Ship a change from source to the app
1. Change `src/`, add a regression test in `tests/` (`CLAUDE.md`).
2. `npm run build` and `npm test`; run the `review:*` checks the change touches and view the screenshots at 390x844
   and 1280x800 (`AGENTS.md` step 6).
3. If player text changed, run the studio Arabic lint (LANGUAGE.md §6) and update `ios/store/listing.json` if the
   store describes it.
4. Bump `package.json`, the lock file, `CHANGELOG.md` and Xcode `MARKETING_VERSION` together.
5. Build the app per `ios/RELEASE.md` only when the owner asks for a build.
Gate: `npm test` (1704 at HEAD) and `npm run build` green; `xcodebuild … test` for the app.

### Recipe: Add a purchasable product
1. Get the owner's decision (money is the owner's call).
2. Add the `TasCatalogItem` to `Catalog` in `Almo7areboonConfig.swift`, the product to `listing.json` `products` and to
   the StoreKit test file.
3. Add its own gate in `src/ui/app-bridge.ts`; never widen `pastFreeArc` ("a future pack needs its own product and its
   own gate", `DESIGN.md`).
4. Write its card naming the exact content (STORY.md §4).
Gate: `npm test`, the iOS `StoreTests`, and a look at the card at 390x844 in both languages.

## Contradictions found
- Four version numbers disagree (§6): the store says 1.7, the app and Settings say 1.1.
- `AGENTS.md` asks for "a separate branch and PR for each substantive iteration"; the recent history is direct
  commits on `main` (for example `89b718f` "Release 1.7").
- `ios/README.md` says the shell was built against tas-engine `040aa0e` and synced to `ffcf5bc` "not yet built here";
  `tests/more-from-tas.test.ts` pins the vendored catalogue to `ffcf5bc`.
- `docs/VISUAL-OVERHAUL.md` records "`npm test`: 139 passed"; the suite now has 1704 tests.

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
