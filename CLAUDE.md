# CLAUDE.md

**Read `AGENTS.md` first.** It holds the iteration workflow, the guards and the owner's standing rules. This file keeps the day-to-day conventions for **Almo7areboon**, a mobile-first Levantine folk-tale battle game (TypeScript, Phaser 3, Vite).

## Run and verify

`npm ci`, then `npm run dev` (Vite, set a port you own). `npm run build` type-checks (unused locals included, also `npm run lint`) and builds `dist/`. `npm run test:fast` is the quick unit set used by the PR gate; `npm test` runs everything and should pass before a push. Browser checks live under `scripts/` (`npm run review:*`). Node 22.18+.

## Code organization

- `src/game/`: typed deterministic simulation, economy, cards, saves. No DOM beyond the injectable storage in `save.ts`.
- `src/view/`: Phaser rendering, vector art, combat feedback, synthesized audio.
- `src/ui/`: DOM templates, dialogs, pause and focus helpers, per-screen presentation (small pure functions plus CSS).
- `src/app/`: the shell as factories (lifecycle, navigation, quests, listeners), each owning its state and wired through `{dom, ports}`; only `runtime.ts` and `dom-port.ts` touch browser globals. `src/main.ts`: composition only. `index.html`, `src/style.css` and the `src/ui/*.css` files carry the styles.

## Conventions

- Preserve `almo7areboon.save.v1` and its backup; new profile fields are optional and normalized in `decodeSave`.
- State changes go through `Game.dispatch`; UI reads state and never awards rewards while rendering.
- Keep text in the existing English copy style; controls are native buttons at least 44px.
- Every fix gets a test in `tests/`; tests that load `main.ts` through a stub list the imports it needs (`tests/main-integration.test.ts`).
- Verify in a browser at phone width with touch, and view the screenshots.

## Tas Games studio
This repo is one game in the Tas Games studio (~/Projects/tas-games-studio, its games/ folder). Work from the studio:
open Claude at ~/Projects/tas-games-studio. Opened here instead, the studio's RULES.md loads only after you approve
its import the first time (it sits outside this folder).
- This game's card, own rules and notes: studio/CARD.md (next job under "Open work"), studio/RULES.md if present,
  studio/ notes, studio/play/ (play and critic logs), studio/game.json (its identity).
- Task list: TODO.md. Run: `npm run dev`, `npm test`, `npm run build`. Commit only when `npm test` shows 0 failures.
- When rules disagree: approvals, money, store, builds and schedules follow the studio RULES.md; code, architecture,
  design, style and this repo's git flow follow this repo's own docs (AGENTS.md, ARCHITECTURE.md, docs/).
