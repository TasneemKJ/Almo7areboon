# Almo7areboon interface bible
Locked: v1.2 · 2026-12-23 · changes need the owner (creative calls inside the bible stay with Claude)

The screens, the controls and their CSS, as one rule set. Hidden `check:` tags hold the exact text in the cited file.
The interaction contract is the root `UX-CONTRACT.md` and the design rules `DESIGN_RULES.md`; this page describes the
code. Colours are owned by [STYLE.md](STYLE.md) §3; words by [LANGUAGE.md](LANGUAGE.md); motion of the interface by
[MOTION.md](MOTION.md); interface sound by [SOUND.md](SOUND.md).

## 1. Shape of the app
- DOM for every screen, one Phaser canvas for the field (`ARCHITECTURE.md`). Portrait column at most 480px wide,
  `100dvh` tall (`.game-shell`, `src/style.css`).
<!-- check: src/style.css :: .game-shell { width:100%; max-width:480px; height:100dvh; min-height:540px; max-height:1020px; -->
- Touch target 44px everywhere (`--touch: 44px`, `src/style.css`; `CLAUDE.md` "controls are native buttons at least
  44px"). Focus ring `3px solid #edb755` on `:focus-visible`.
<!-- check: src/style.css ::   --touch: 44px; -->
- Tablets (at least 700x700) get larger type and a larger field HUD in `src/ui/tablet.css`.
<!-- check: src/ui/tablet.css :: @media (min-width:700px) and (min-height:700px){ -->
- Phone landscape uses a side rail (`src/ui/landscape-rail.css`, `UX-CONTRACT.md`).

## 2. Screens and their controls
| Screen | File | Root controls |
|---|---|---|
| Home | `src/ui/entry-screen.ts` | Play or Continue, Settings (Camp or Leave battle when relevant) |
| Opening tale | `src/ui/intro-screen.ts`, `src/app/intro.ts` | Skip, story language |
| Field | `src/ui/field-controls.ts`, `field-controller.ts`, `battle-hud.ts` | troop tokens on the board, banner, camp target, Pause |
| Pause | `src/ui/pause.ts` | Resume, Settings, Home |
| Result | `src/ui/results-screen.ts` | one primary next action, Details, Home |
| Camp | `src/ui/camp-screen.ts` | Battle, Home; four places as scene objects |
| Preferences | `src/ui/preferences-screen.ts` | fields, Save & recovery, Start over…, Done |
| Purchase cards | `full-journey-screen.ts`, `lamplighter-screen.ts` | buy, Restore, Not now, Terms, Privacy |
<!-- check: src/ui/entry-screen.ts ::  return {action:hasSavedProgress?tr('Continue','تابع'):tr('Play','العب'),chapter:chapter.title,subtitle:chapter.subtitle}; -->
- **Home** is one composed scene from the field's plates, no troop sprites, text at 4.5:1 on its worst pixel
  (`DESIGN.md` "Home scene and tablets"; `npm run review:home`).
- **The field HUD is minimal.** Food plate at the top left, Pause the one corner control; orders are the dragged
  banner, Gather is a tap on your own camp (`DESIGN.md` 1.3). Native Advance and Hold buttons stay as visually hidden
  proxies in `#order-banner` for VoiceOver and the keyboard.
- **Preferences** fields: Language, Sound, Atmosphere, Effects volume, Atmosphere volume, Battle speed, Motion (system or
  reduced), Troop shapes (`preferencesHtml`, `preferences-screen.ts`). In the app it adds Chapters 4–6, The
  Lamplighter, Support and Privacy; it shows the version and "A game by Tas Games".
<!-- check: src/ui/preferences-screen.ts :: <p class="preferences-about">${tr('Almo7areboon','المحاربون')} ${n(GAME_VERSION)} · ${tr('A game by Tas Games','لعبة من Tas Games')}</p>`; -->
- **More from Tas** is a quiet row in Preferences, absent from the pause path (`src/ui/more-games-screen.ts`;
  catalogue in `src/vendor/more-games/catalog.json`).

## 3. Materials
- **Paper, wood and cloth** (`src/ui/paper.css`, 2026-12-23). Words sit on things from the tale, never on a card, tile or panel:
  a page of the company's ledger (dialogs), a honey-wood sign (the one act), undyed linen (the other ways, back), teal cloth (an act
  that changes the company), dark wood (the title's quiet ways, an order not ready). A choice made is ringed in ink; a list is
  separated by a dashed pen line; a count is pen strokes in fives, never a bar.
<!-- check: src/ui/paper.css ::  border-image:url('/art/storybook/interface/ledger-page.webp') 120 58 120 74 fill/64px 31px 64px 40px/0 stretch; -->
- The long screens (the Road, the cards) are pages of the same ledger. Settings are drawn with the same pen: an ink box and tick,
  a cord and a wooden bead. The close mark is a pen cross, never a badge. A collectible's rarity is the colour of its ink rule.
- Brass controls: dark foot, thin brass seam, small inner highlight (`src/ui/material-language.css`;
  `.order-banner button` in `src/ui/battle-banner.css`).
- Type: Latin body on the system stack (`src/style.css` `:root`), display headings in Georgia
  (`.screen-heading h2`); Arabic everywhere in the bundled "Almo Arabic" (Noto Sans Arabic) with letter-spacing forced
  to 0 (`src/ui/arabic-type.css`).
<!-- check: src/ui/arabic-type.css :: :root[lang="ar"] *,:root[lang="ar"] *::before,:root[lang="ar"] *::after{letter-spacing:0 !important} -->

## 4. Feedback on every press
A short haptic tap and a soft wooden tick when sound is on; recruits a firmer tap (`DESIGN.md` "Touch and sound on
every press"; `src/ui/press-feedback.ts`).

## 5. Accessibility
Native controls, visible keyboard focus, non-colour state labels, one stable hidden status region for changes of
meaning, no live region per second (`DESIGN.md` "Physical field continuity"; `UX-CONTRACT.md`). Reduced motion: a
global CSS rule removes animations and transitions (`src/style.css`); MOTION.md owns the full list.
<!-- check: src/style.css :: @media(prefers-reduced-motion:reduce) { *,*:before,*:after {animation:none!important;transition:none!important;scroll-behavior:auto!important;} } -->

## Recipes

### Recipe: Add a sheet or a card
1. Write the template as a pure function in `src/ui/` returning HTML with `tr` pairs; open it through `showModal`
   (`src/app/navigation.ts`), never by itself on a timer.
2. Paper surface, brass rule, Georgia title; controls are native buttons of at least 44px; a Back or Close that
   returns focus to the opener.
3. Use logical CSS (`inset-inline-*`, `margin-inline-*`) so Arabic mirrors; no letter-spacing on Arabic.
4. Check it at 320, 390 and 430 widths and on a tablet, in both languages.
Gate: `npm test`, then `npm run review:clip`, `npm run review:overlap` and `npm run review:mobile-touch`.

### Recipe: Move a HUD element on the field
1. Ask first whether it can be a thing in the world (`AGENTS.md` "Prefer direct battlefield interaction over adding
   menus, toasts or persistent panels").
2. Place it in the field CSS (`src/ui/world-play.css`, `field-board.css`), clear of the safe areas and of Pause.
3. Keep the tablet sizes in `tablet.css` in step.
Gate: `npm test` (`tests/world-first-hud.test.ts` and the layout tests), then `npm run review:overlap` at 320x568 and 844x390.

### Recipe: Paint a surface for words
1. Give Gemini one of the game's own painted objects of the same material (the ledger came from `public/art/storybook/camp/journal.webp`)
   on flat #FF00FF and ask for the new surface by the same hand: seen flat from the front, thick wobbly ink edge, details near the
   edges, **the middle calm, empty and even**, no text, no shadow.
2. `python3 scripts/pack-paper.py <page sheet> <signs sheet>`: keys, despills, crops; sources in `art-source/storybook/paper/`.
3. Use it as a `border-image` with `fill`: slices keep the corners and the edge, only the calm middle stretches.
Gate: `npm test` (`tests/paper-material.test.ts`), then `node --experimental-strip-types scripts/look-paper.mjs <out> ar` and `en` and look.

## Contradictions found
- `DESIGN.md` "Flat Preferences" lists seven fields; the code has eight (Language is the first).
- `UX-CONTRACT.md` opens with "no real-money transactions or backend calls"; the iPhone app sells Chapters 4 to 6
  and the Lamplighter (`src/app/store-flow.ts`).
<!-- check: UX-CONTRACT.md :: Gameplay and rewards are deterministic client-side state; no real-money transactions or backend calls. -->
- `DESIGN.md` "Typography" says "English is the shipped locale; complete Arabic/RTL … remain future acceptance work";
  the game and the store ship Arabic as the primary language (`listing.json` `primaryLanguage: ar-SA`).
- Home's English title is "Almohareboon" (`entryScreenHtml`); every other English surface writes "Almo7areboon".
- Settings shows the version from `package.json` (1.1.0, through `__GAME_VERSION__` in `vite.config.ts`); the store
  sells 1.7 (PIPELINE.md).

## The camp is the menu (v1.2)
The company stands in the camp as people, the front row and the biggest thing on the screen; a tap on one plants a sign with
their trade, their price and one button. The road is the chapter's own painted valley: a won battle has a lit lamp, the next one
glows, later ones stand in mist. The road fills the screen; its battles keep a strip of ground that the sign never covers. Nobody and nothing here is a card, a tile or a list. On an iPad the camp grows with the picture.
Recipe: `troopLineHtml()` in `src/ui/camp-screen.ts`, `battleRoadHtml()` in `src/ui/road-screen.ts`, `src/ui/camp-menu.css`; portraits
are the shipped unit portraits, shown by height because the figure fills only the middle half of its picture. No new colours: paper,
wood and cloth as in v1.1. Look with `scripts/look-all.mjs <out> ar 393x852 80,81,82,83`.
<!-- check: src/ui/camp-menu.css :: .camp-places .camp-place-company{grid-area:2/1/3/6; -->
<!-- check: src/ui/camp-screen.ts :: export function troopLineHtml(p:Readonly<Profile>,forward?:UnitKind):string { -->
<!-- check: src/ui/road-screen.ts :: export function battleRoadHtml( -->

## Changelog
- v1.2 · 2026-12-23: the company and the road are places in the camp, not lists (bible locks delegated by the owner, 2026-12-21).
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
- v1.1 · 2026-12-23: paper, wood and cloth replace the cream cards and enamel buttons (bible locks delegated by the owner, 2026-12-21).
