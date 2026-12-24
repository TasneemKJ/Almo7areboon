# Attack: closing-loss-pages

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
An Arabic battle game in a storybook style the owner chose: do not judge how faces or bodies are drawn. One picture holds two screens side by side: a lost battle's result page (left) and its details page (right), after three text and button fixes. Attack logic, text, layout, what covers what.

## Pictures
1. loss-pages-closing.jpg (64b8182b886a)

## The attack
**1. Verdict**
Cut it: the details screen literally slices its own text in half at the bottom edge, while both screens look like two unrelated apps bolted together with contradictory buttons and broken defeat feedback.

**2. Worst issues**
1. **1.jpg (Right, bottom edge):** The final line of Arabic text is brutally sliced horizontally in half by the bottom of the parchment with no scrollbar or fade.
2. **1.jpg (Left, center lane):** A glowing cyan-and-grey horizontal bar/blade floats across both fighters’ shins, held by neither hand and clipping straight through their legs.
3. **1.jpg (Left, left hut):** Three or more attackers are mashed into one overlapping vertical pile clipping into each other and the doorway.
4. **1.jpg (Left, left hut):** Headline screams "The Gate Fell" (`سقطت البوّابة`) and HP reads `0`, yet the stone gatehouse stands completely intact with zero rubble, fire, or breach.
5. **1.jpg (Right, upper center):** An intact, gleaming blue-and-gold shield headlines a defeat screen, signaling victory/defense instead of loss.
6. **1.jpg (Left, bottom CTA):** The biggest, brightest button on a loss screen is "To the Home Gate" (`إلى بوّابة الديار`), burying "Retry Battle" (`أعد المعركة`) as tiny bare text at the bottom right.
7. **1.jpg (Left, bottom bar):** `أعد المعركة`, `التفاصيل`, and `الرئيسية` have no frames, hit-target cues, or dividers, and sit too close to the iOS home-indicator zone.
8. **1.jpg (Left, primary vs. bottom-left):** Having both `إلى بوّابة الديار` and `الرئيسية` offers two unclear exit paths with no explanation of how they differ.
9. **1.jpg (Right, top half):** Huge dead cream whitespace around the shield and `نقودك في أمان` pushes the bottom objectives off the screen into clipping.
10. **1.jpg (Right, top banner):** `عُد إلى النتيجة` wastes full-width banner height and uses the exact same grey stitched style as `اختر فصلاً سابقاً`, disguising a back link as a primary action.
11. **1.jpg (Right, body copy):** Mentions `«اثبُت»` with no icon or control hint; a "Details" screen also drops the exact number `36` shown on the summary screen.
12. **1.jpg (Right, mid-right):** `◀ كيف تقوّي سريّتك` floats right-aligned in empty space between centered blocks with no row container or border to signal interactivity.
13. **1.jpg (Right, bottom pills):** Three identical dashed pills (`اجتياز`, `بوّابة لم تُكسر`, `كلّ الأيدي`) show no active state, leaving the description below orphaned from its pill.
14. **1.jpg (Right, bottom text):** `كلّ الأيدي` reads like a stiff literal translation of "All hands," and `باقي: 2,400 من النقود · 50 من الجواهر` is ambiguous right under `0` coins earned.
15. **1.jpg (Right, loot section):** Dedicating a full bordered section to `مجموع غنائم المعركة: 0` repeats the left screen’s `0` and steals the exact vertical height needed to stop bottom clipping.
16. **1.jpg (Left, mid-lower seam):** The flat brown plank panel cuts straight across the painted battlefield along a harsh 1px pale line with no shadow or transition.
17. **1.jpg (Left, HP bars):** Generic dark pills with tiny Western digits (`0`, `264`) look pasted onto a storybook painting; `264` overlaps the stone terrace wall behind the cottage.
18. **1.jpg (Left, top):** `مدرّجات الزيتون` floats bare on the night sky with no banner or backing plate.

**3. LOGIC**
- **Unfortified "gate":** The "gate" (`البوّابة`) is a tiny standalone shack in an open dirt field; nothing stops enemies from walking two steps around it.
- **Broken scale:** Fighters are nearly as tall as the entire stone gatehouse doorway and ground-floor walls.
- **Light vs. hour:** A starry night sky sits above a foreground lane lit like flat midday stage lighting; glowing cottage windows cast zero warm light onto nearby fighters.
- **Cause and effect:** At `0` HP ("The Gate Fell"), the structure is undamaged and combat in the middle lane is still mid-swing.
- **Inverted detail:** The summary screen knows you had `36` provisions left; the "Details" screen forgets the number.

**4. CONSISTENCY**
- **UI material system:** Left uses a dark wood panel, nailed wooden plank button, and bare text links; Right uses a stitched parchment book with cloth banners and dashed dividers.
- **Primary action:** Left’s main CTA is `إلى بوّابة الديار`; Right’s is `استعدّ للمحاولة التالية ←`, with no `أعد المعركة` or `الرئيسية` anywhere on Right.
- **Troop terminology:** Left calls your units `المحاربين`; Right calls them `حرّاسك`, `المدد`, `سريّتك`, and `الجنود`—five different terms across two screens.
- **Telemetry:** Left gives `36` remaining provisions; Right gives generic text (`المؤونة الباقية`) without `36`.
- **Arrows:** Right puts `←` on `استعدّ للمحاولة التالية` but omits a back arrow on `عُد إلى النتيجة`; Left uses no arrows anywhere.

**5. Visuals**
- **Score:** 4/10 (nowhere near 7/10 pay quality).
- **Left:** GAME (top two-thirds), APP (bottom third).
- **Right:** APP (reads like a broken mobile receipt/settings sheet inside a book skin).

**6. Three changes to build today**
1. **Fix Right’s vertical budget and clipping:** Replace the full-width `عُد إلى النتيجة` banner with a compact top-right back arrow (`→ النتيجة`), cut the empty whitespace around the shield (and swap to a cracked/broken shield on defeat), remove the redundant `مجموع غنائم المعركة: 0` block on zero-loot losses, and place the objectives block inside a fixed-height container or scrollable area with a bottom fade so zero text clips.
2. **Unify actions and terminology across both screens:** Make `أعد المعركة` the primary wooden-plank/teal CTA on Left (moving `إلى بوّابة الديار` to a secondary button and removing the duplicate `الرئيسية` link), add `أعد المعركة` to Right, standardize one troop noun (`المحاربون`) across all copy, and carry the exact `36` provisions stat onto Right.
3. **Fix Left’s defeat state and battle readability:** Swap the `0` HP gatehouse to a visibly breached/smoking sprite, add horizontal unit spacing/staggering so attackers stop stacking into one blob, remove or anchor the stray cyan bar in mid-lane, and add a night-blue tint plus a ragged/shadowed transition where the bottom UI meets the ground.

## What we did
One run. Checked against the shot and the code.

| Charge | Answer |
|---|---|
| 1 last line cut at the bottom | accepted: the page scrolls; a fade to say so is in the details-page row |
| 2 cyan bar across two men | open: the guard's fall mark (row) |
| 3 attackers in one pile | open: stop line and one-man column (rows, redesign) |
| 4 fallen gate stands whole | open: needs a picture, the owner's yes |
| 5 whole shield on a defeat | accepted: the game's own mark for regroup |
| 6 retry is small, camp is big | accepted: the camp is where the step that wins is; 3 of 3 players went and improved the storehouse |
| 7 bare text links | open (row) |
| 8 camp button and home link | open: two ways out that sound alike |
| 9 empty head, 10 back link as a banner | open: details-page row |
| 11 «اثبُت» with no picture, the 36 missing | open: the two pages give two readings (row) |
| 12 fold line floats | accepted |
| 13 three pills with no state | open: reads like tabs (details-page row) |
| 14 «كلّ الأيدي» is a stiff translation | fixed: «الأنواع الثلاثة»; the reward line's wording stays open |
| 15 a whole block for 0 | accepted: the zero is true and is the only number there |
| 16 seam line, 17 bars over paint, 18 title on sky | accepted |
| Gate is a small hut; company as tall as it; night sky on a lit road | accepted: the drawn style the owner chose; scale in camp is its own row |
| Five words for your own people | open (new row) |
| Two button materials, two different main buttons | open: details-page row |
| Visuals 4 of 10; both pages read as an app in part | taken into the sheet (second run, same mark) |
