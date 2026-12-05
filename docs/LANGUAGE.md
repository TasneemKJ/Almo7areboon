# Almo7areboon language rules (Arabic and English)
Locked: v1.0 · 2026-12-04 · changes need the owner (creative calls inside the bible stay with Claude)

How the game writes in its two languages, and where it stands against the studio's Arabic gate today. The studio
Arabic bible (`~/Projects/tas-studio-notes/bibles/ARABIC.md`) wins where the two differ. The repo's own mechanics page
is `docs/i18n.md` (glossary, chapter table); this page adds player address, the input verbs and the lint. Tone and
what the lines say are [STORY.md](STORY.md); type and layout are [UI.md](UI.md).

## 1. Bilingual, both ways
- Every player-facing string is an inline pair where it is shown: `tr('English','Arabic')` (`src/game/locale.ts`),
  read at render time, never at module top level (`docs/i18n.md` "Mechanics").
<!-- check: src/game/locale.ts :: export function tr(en: string, ar: string): string { return current === 'ar' ? ar : en; } -->
- **First language.** `?lang=` in the address, then the saved choice, then the device (`src/app/language-boot.ts`,
  `pickLanguage`). It changes only through Preferences → Language, which saves and reloads.
- Numbers go through `n(…)`, which wraps them in `<bdi dir="ltr">` (`src/ui/i18n.ts`). Digits stay Western (0-9) in
  both languages (`docs/i18n.md`); a test checks clock times (`tests/arabic-type.test.ts`).
<!-- check: src/ui/i18n.ts ::   return `<bdi dir="ltr">${value}</bdi>`; -->
- The field is a picture and is not mirrored: your gate is always on the left (WORLD.md §4).
- Names stay in their own script inside Arabic: App Store, Apple, iPhone, iPad and Tas («لعبة من Tas Games»,
  `preferences-screen.ts`; «ألعاب أخرى من Tas», More from Tas).

## 2. Fusha only
Modern Standard Arabic "with the warmth of a Levantine folk tale" (`docs/i18n.md` "Voice"). The studio lint finds no
dialect word (§6).

## 3. Addressing the player (studio rule X3)
- **What DESIGN.md decides.** It does not give the player a grammatical gender. It states the ungendered intent only
  in backlog ideas: #86 "The weather lines pass the fusha check and name no player gender", and #92 names "never
  gendered toward the player". So the studio default X3 applies: ungendered address, no masculine-only imperative to
  the player; use a verbal noun, the passive, or a line about the company.
<!-- check: DESIGN.md :: - The weather lines pass the fusha check and name no player gender. -->
- **What the repo's own guide says.** `docs/i18n.md` "Voice" asks for "Imperatives for buttons (ابدأ، تقدّم، اجمع)"
  and its glossary gives «العب» for Play, «اثبُت» for Hold and «استلم» for Claim. This is the opposite of X3.
<!-- check: docs/i18n.md :: (حكواتي), not a legal text. Imperatives for buttons (ابدأ، تقدّم، اجمع). Full tashkeel only where a word would be -->
- **Where the code stands.** Masculine commands are the norm on buttons, hints, quest titles and store copy (§6). The
  storyteller lines after the first battle follow X3: they name the troops, not the player (`src/ui/first-battle.ts`).
- English has no grammatical gender for "you"; the English copy uses plain imperatives.

## 4. Input verbs and the forbidden root
- A tap is «انقر» (17 strings start with it, e.g. «انقر على «المعركة»» in `hud-sync.ts`). «اضغط» is not used for a
  tap (lint 0). The game has no long press.
- A drag is the banner («اسحب» is not in the shown strings; the banner hint names the result, `field-controller.ts`).
- Nothing from the root the owner banned on 2026-11-14 (the one meaning "touch"): lint 0. There is no test in this
  repo that guards it (other Tas games have `tests/no-ambiguous-words.test.*`).
- Tas in Latin letters: lint 0; no test guards it here.

## 5. Script and type
- Arabic is never letter-spaced: `letter-spacing:0 !important` on every Arabic element (`src/ui/arabic-type.css`),
  checked by `tests/arabic-type.test.ts`.
- Arabic text uses the bundled Noto Sans Arabic ("Almo Arabic"), offline (`arabic-type.css`; `CREDITS.md` "Fonts").
<!-- check: tests/arabic-type.test.ts :: test('Arabic letters stay joined: no letter-spacing anywhere on an Arabic page (eyebrows, kickers, buttons)', () => { -->

## 6. Studio Arabic lint, measured 2026-11-29
`python3 ~/Projects/tas-studio-notes/bibles/gates/arabic_lint.py ~/Projects/Almo7areboon` at commit 89b718f: 73 files
with Arabic scanned (`src/`, `index.html`, `ios/store/listing.json`, `ios/game-center/progress.js`, `film/*.py`,
some scripts), **256 findings**, exit 1. It does not scan `docs/`, `tests/`, `ios/Almo7areboon/InfoPlist.xcstrings` or
`ios/Almo7areboonTests/Almo7areboon.storekit` (both read by hand: noun phrases, no commands).

| Category | Count |
|---|---|
| lams (the banned root) | 0 |
| tas (Tas in Arabic letters) | 0 |
| dialect | 0 |
| tapword («اضغط» for a tap) | 0 |
| masc (masculine command to the player) | 256 |
| spacing (letter-spacing on Arabic) | 0 |

**Where the 256 sit:** `src/ui` 202, `src/app` 23, `src/game` 18, `ios/` 8 (store promo, description, screenshot
caption «احمِ بوابة القرية», one Game Center line), `src/main.ts` 2, `src/view` 2, `scripts/` 1.
**By verb (top):** «اختر» 32, «عُد» 21, «أرسِل» 20, «تابع» 16, «اجمع» 15, «افتح» 15, «احمِ» 11, «حاول» 11, «ابدأ» 8,
«أعِد» 8, «العب» 5, «اشترك» 5, «استلم» 5, «أبقِ» 5.

**Hand read.** Every verb that can also be a noun or past tense was read in place («عد», «تابع», «حاول», «طوّر», «قوِّ»,
«حطّم», «أصلِح», «دع», «تخطّ»); all but two are commands to the player:
- **Not to the player (2):** `scripts/qa-gate/cold-bot.mjs:146` is a regex in a test bot; «عُد إلى البيت»
  (`battlefield-scene.ts:221`, the "COME HOME" cue) is said to the rescued scout. It is still a masculine command.
- **True commands (254):** buttons (Play «العب», Continue «تابع», Return «عُد», Try again «حاول مجدّداً», Skip «تخطّ»),
  hints («اختر بطاقة مقاتل…»), quest titles («أرسِل 25 محارباً», `src/game/data.ts`), route rules («حطّم بوّابة
  العدوّ»), the smith's plate «أصلِح», the store promo and description «اجمع سريّتك واحمِ البوّابة».

**The lint misses more** (counts are string occurrences in `src/`, `ios/store/`, `ios/game-center/`), so 256 is a
floor: «انقل» Move camp (10), «اثبُت» Hold (14), «اهزم» (9), «جرّب» (8), «لترسل…» (10), «تستطيع» (5), «تحتاج» (5),
«ارْوِ» (5), «جمّد» (5), «أطلق» Release (5), «حرّر» (4), «شاهد» Watch (4), «جهّز» (4), «احرس» (3), «افحص» (3),
«رافِق» (3), «استدعِ» (3), «حسّن» (3), «تفقّد» (2), «تعرّف» (2), «قف» (2), «احزم» (2), «اتبع» (1), «أخرِج» (1),
«لتستلم» (1). «انقر» and «اضغط مطوّلاً» are the allowed input verbs and are not counted.
Nothing was changed by this doc; the findings are listed for the owner's decision.

## Recipes

### Recipe: Add an Arabic line
1. Add a `tr('English','Arabic')` pair where the text is shown; write the Arabic as Arabic, plain fusha, the common
   word (`docs/i18n.md` glossary for game words).
2. No command to the player: a verbal noun («بدء المعركة»), the passive, or a line about the company; only «انقر» may be
   a command.
3. Numbers through `n(…)`; Latin names (Tas, App Store) stay Latin.
4. No exclamation mark, nothing from the banned root, Tas in Latin letters.
Gate: `npm test` (`tests/arabic-type.test.ts`); the studio lint's masc count must not grow.

### Recipe: Fix a gendered command
1. Find it with the lint, then read the neighbouring strings by hand (§6 lists what it misses).
2. Replace it with a verbal noun or the passive; keep the length close (buttons are 44px tall).
3. Change the same act everywhere it is named: the button, any hint that quotes it, the store copy in
   `ios/store/listing.json`, the screenshot caption, and the glossary in `docs/i18n.md`.
4. Check the line in place at 320x568 and 390x844 in Arabic.
Gate: the lint's masc count drops by the lines fixed; `npm test` stays at 1704 passing; `npm run review:clip`.

## Contradictions found
- `docs/i18n.md` asks for imperatives on buttons; the studio rule X3 forbids masculine-only commands to the player.
- `DESIGN.md` #86 and #92 promise lines that "name no player gender"; 254 lint hits plus the misses above do.
- `DESIGN.md` "Typography" calls English "the shipped locale"; the store's primary language is ar-SA.
- `docs/i18n.md` glossary keeps «فارس الديناصور»; the game shows «فارس الضبّ» (CHARACTERS.md).
- `UX-CONTRACT.md` says "English/en-US numbers … are the existing locale contract"; numbers in Arabic are wrapped in
  `<bdi>` and stay Western, which agrees, but the contract does not mention Arabic at all.

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f, with the lint run the same day.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
