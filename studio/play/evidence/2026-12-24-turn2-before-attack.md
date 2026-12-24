# Attack: turn2-before

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A paid Arabic iPhone game, portrait, started in Arabic. One road, two gates: bread fills by itself, the player taps a fighter card to send a guard; two orders, Hold and Advance, become ready when a bar fills. The owner has chosen how the fighters are drawn and likes them; do not judge the faces or bodies. Shot 1 is the home screen, 2 the first seconds of the first battle, 3 the first fight, 4 the result after a loss (the gate fell to a rider). Judge logic, layout, reading of the Arabic, how much of the screen the fight uses, consistency, and whether each screen looks like a game or an app.

## Pictures
1. before-home-ar.jpg (9027f5a9b7be)
2. before-field-ar.jpg (b1d7ba889566)
3. before-fight-ar.jpg (678ab1576bc0)
4. before-result-ar.jpg (e9bcbec3024d)

## The attack
### 1. Verdict
This plays and reads like a web-app dashboard pasted over a single painted illustration, squeezing the entire game into a 14% horizontal ribbon while contradicting its own controls, lore, and defeat state.

### 2. Worst Issues
*(Fighter faces and bodies excluded per brief; no non-fighter faces appear.)*
1. **3.jpg, center & bottom:** Duplicate `اثبُت` and `تقدّم` buttons appear simultaneously over both gates AND in the bottom dock, contradicting the banner (`انقر بوّابتك أو بوّابتهم`).
2. **2.jpg–4.jpg, center road:** The playable battlefield uses ~14% of the screen height; ~50% is dead sky, static houses, and empty dark bushes.
3. **4.jpg, center road & bottom:** Defeat text blames the rider (`ضرب الفارس بوّابتك`), yet no rider is on screen—only three club-wielding footmen.
4. **4.jpg, left gate:** Text says `سقطت البوّابة` at `0` HP, yet the gate stands intact with door shut, pots upright, and banner hanging—merely darkened.
5. **2.jpg–3.jpg, top-left & card:** Resource described as bread is drawn as a roasted meat drumstick.
6. **4.jpg, center road:** Two identical enemy footmen overlap vertically like a copy-paste glitch, one appearing piggybacked on the other.
7. **3.jpg, right road:** Two fighters stack into an unreadable clump with zero unit HP bars or team-color indicators.
8. **2.jpg–3.jpg, bottom-left:** `اثبُت` and `تقدّم` morph from brown nailed wood planks (`2.jpg`) into teal stitched cloth banners (`3.jpg`).
9. **4.jpg, top-right:** Active gameplay Pause (`||`) button remains live-looking on the defeat screen.
10. **1.jpg–4.jpg, left gate:** Foreground gatehouse looks pasted on like a sticker—bright midday lighting and hard ink outlines over dim night dirt.
11. **2.jpg, right gate:** A thin pink oval ring floats awkwardly over the enemy gate’s brazier and left stones.
12. **2.jpg–4.jpg, bottom edge:** A flat brown slatted drawer cuts across painted bushes with a razor-straight horizontal line.
13. **2.jpg–3.jpg, bottom tray:** Two of three battle cards (`الرامي` 150, `فارس الضبّ` 400) are locked coin purchases while `النقود 0`, wasting two-thirds of the deck.
14. **2.jpg–3.jpg, top pill:** `بوّابتك 180/180 · العدوّ 160/160` duplicates the floating HP bars already above both gates.
15. **2.jpg, top-center:** Intro story (`كان يا ما كان...`) is low-contrast grey over dark sky with `بابها.` orphaned on line two.
16. **2.jpg, bottom-left:** Unready `اثبُت`/`تقدّم` planks lack a disabled/locked state and look tappable like `العب` in `1.jpg`.
17. **2.jpg–3.jpg, dock labels:** `ضرر -25%` is ambiguous (damage dealt vs. taken), and signs sit in LTR order (`-25%`, `+20%`) inside Arabic labels.
18. **4.jpg, bottom links:** `التفاصيل` and `الرئيسية` are bare unframed text links like a utility modal footer.
19. **4.jpg, bottom center:** `0` beside a coin icon has no label (reward vs. balance).
20. **1.jpg, top:** Six chapter dots (`الفصل 1 من 6`) look like static app-onboarding dots with no arrows or tap cue.

### 3. LOGIC
- **Scale:** In `1.jpg`–`4.jpg`, the foreground gatehouse is smaller than the background house doorway behind it; in `3.jpg`, the lizard-rider is taller than the enemy gate’s arched door he supposedly exited.
- **Architecture:** In `1.jpg`, a freestanding gate sits alone in an open yard with no walls—enemies could walk around it.
- **Geography:** In `2.jpg`–`4.jpg`, the enemy fortress sits inside the player’s own lit village courtyard, meters from the player’s gate, with peaceful lit houses behind both.
- **Lighting:** Starry night sky and glowing windows, yet the player gate is lit like noon.
- **Cause & effect:** Gate at `0` HP (`4.jpg`) shows no collapse or fire; defeat blames an absent rider.

### 4. CONSISTENCY
- **Player gate (`1.jpg` vs `2.jpg`):** Centered and large with no ring in `1.jpg`; shrunk, pushed far left, and given a cyan ground ring in `2.jpg`.
- **Order buttons (`2.jpg` vs `3.jpg`):** Brown nailed wood planks (`2.jpg`) become teal stitched cloth (`3.jpg`), plus duplicate dark-green pills appear on the gates (`3.jpg`).
- **Top header (`2.jpg` vs `3.jpg`):** Story text (`كان يا ما كان...`) in `2.jpg` is replaced by chapter title (`النيران الأولى`) in `3.jpg`.
- **Top bar (`3.jpg` vs `4.jpg`):** Drumstick counter and stats pill vanish in `4.jpg`, but the Pause `||` button stays.
- **Secondary actions (`1.jpg` vs `4.jpg`):** Wood-plank button (`الإعدادات`) in `1.jpg` vs. bare white text (`التفاصيل`, `الرئيسية`) in `4.jpg`.

### 5. Score & Verdict per Shot
**Visuals: 4.5/10** (below the 7/10 paid threshold).
- **1.jpg:** APP (carousel dots + stacked menu bars over a poster).
- **2.jpg:** APP (dashboard pills + flat bottom tray choking a tiny art strip).
- **3.jpg:** APP (modal banner + duplicate floating buttons over a cluttered sprite stack).
- **4.jpg:** APP (bottom-sheet summary dialog with bare text links).

### 6. Three Changes to Build Today
1. **Reclaim the screen for the fight:** Crop/zoom the camera so the road spans at least 35% of screen height; delete the dead bottom bushes, remove the redundant top HP pill (`بوّابتك/العدوّ`), and integrate the dock edge with stone/earth framing instead of a straight brown cut.
2. **Unify controls and fix art truth:** Remove the duplicate `اثبُت`/`تقدّم` pills on the gates, keep one consistent button material (wood-to-lit-wood or cloth-to-lit-cloth) with a clear greyed/locked unready state, swap the drumstick icon for bread, and hide locked shop cards from the battle deck.
3. **Fix defeat honesty and readability:** Add a real collapsed/burning `0` HP gate sprite, freeze the actual killing unit (rider) at the gate on loss, remove the Pause button on `4.jpg`, separate overlapping unit lanes/Y-offsets, and add compact team-colored HP ticks above fighters.

## What we did
These are the screens before this turn's changes. What they decide for `studio/design/2026-12-24-every-battle-asks.md`:
- 1 (Hold and Advance twice on one screen, and a banner sending the player to the gates), 2 (the fight is a thin strip of the screen), 7 (bodies in one clump): true, and in the way of reading a sign without a banner. They go into the rough: one pair of buttons, the road larger, the sign clear of the crowd.
- 3 and 4 (the rider who took the gate is gone, the fallen gate stands whole): true. The fallen gate and the one who broke it stay on the page of the loss. Next after the rough.
- 8, 9, 14, 16 and 17: true, small: planks that turn to cloth, a pause button after the end, the same two numbers twice, planks that look ready, a minus sign that reads two ways. With the buttons.
- 5, a drumstick for bread: true (I first wrote that the game never says bread; it says «خبز» 83 times). The icon becomes a loaf in this turn.
Accepted, open: 6, 10 to 13, 15, 18 to 20, and LOGIC on scale and light. The owner chose this drawing style; the light on the gate and its size beside the houses are fair and wait for the picture work.
