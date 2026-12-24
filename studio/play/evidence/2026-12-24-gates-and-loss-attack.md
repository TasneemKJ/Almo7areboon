# Attack: gates-and-loss

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
An Arabic battle game in a storybook style the owner chose: do not judge how faces or bodies are drawn. Screens 1-3: a lost battle's result page, its details page, and the camp after it. Screens 4-7: the road during a fight, where both gates are now painted behind the fighters. Attack logic, text, layout, what covers what.

## Pictures
1. loss-1.png (731989342a2f)
2. loss-2.png (174248734883)
3. camp.png (928a3ccb5b7a)
4. gf-now-6.png (ab6527fb34c2)
5. gf-now-8.png (c816236a9ba8)
6. gf-now-11.png (10c58aa525fe)
7. gf-now-13.png (322765025d70)

## The attack
**1. VERDICT**
Cut it: broken depth sorting, pasted-on props, UI that decapitates characters, and a receipt-like details page turn a playable prototype into something no player would pay for.

**2. WORST ISSUES**
1. `3.png`, lower-right: "حسّن المؤونة • 50 من النقود" completely amputates the middle warrior's head and slices off the right warrior's eyes.
2. `3.png`, upper-left sky: Three lanterns on a wooden bar float in mid-air with zero poles, ropes, or roof.
3. `6.png`–`7.png`, left gate: The enemy walks past the door and stands on top of the clay jars, hacking at the outer wall.
4. `1.png`, left gate: Four identical hoe-men collapse into one vertical totem pole on the gate's far-left flank, facing away from the door.
5. `5.png`, right gate: The giant farmer stands mid-air on the cottage's stone wall, feet higher than the doorway base.
6. `5.png`, left gate: The attacker floats on the gate's right masonry corner while his hoe clips through the lit lantern.
7. `7.png`, left gate: A white flash, cyan ring, and "10" blob obliterate the attacker and gate facade; two others walk straight across the closed door.
8. `3.png`, bottom-left: A giant brass lantern with a hanging ring floats upright on grass ("الطريق"), attached to nothing.
9. `3.png`, center-left: A second lantern hovers left of "المخزن" with no post or bracket.
10. `3.png`, lower-center: A microscopic table with a book and lantern sits beneath the mount—smaller than a warrior's boot.
11. `3.png`, whole screen: Demands "50 من النقود" while displaying zero player coin balance anywhere.
12. `1.png`, center road: Jagged cyan diamond/arrow VFX sit glued across the two enemies' legs.
13. `1.png`, top-right: The active `||` pause button remains clickable on a finished defeat screen.
14. `1.png`, left gate: At 0 HP, the "fallen" gate is completely intact—just tinted grey.
15. `2.png`, bottom: Celebrates "مجموع غنائم المعركة: 0 — أُضيفت إلى نقودك" ("0 added to your coins").
16. `2.png`, upper-center: "نقودك في أمان" floats under a huge empty margin with a generic shield and no coin figure.
17. `2.png`, middle: "جاء معظم الضرر... 100%" ("most damage... 100%") is nonsensical copy; no actual unit breakdown or chart exists.
18. `3.png`, bottom bar: Pairs a beige stitched cloth button ("الرئيسية") right beside a nailed wooden plank ("المعركة").
19. `4.png`–`7.png`, bottom-left: A clipped dark button overlaps the left gate's ground ring.
20. `4.png`–`7.png`, top-center: "التجميد" sits directly on the stone terrace wall with no anchor or state indicator.
21. `1.png`, bottom bar: Three bare text links sit floating on flat brown planks with no hit-target framing.
22. `1.png`, left gate: An orphaned red unit HP bar floats on the gate roof with no clear owner.

*Ten-face check:* `3.png` rider = human (nose/eyes/mustache); `3.png` middle warrior = unreadable (head covered by UI); `3.png` right warrior = half-decapitated (eyes/forehead cut off, only beard visible); `5.png` giant = human (brows/mustache/nose); `4.png` center, right-front, right-rear hoe-men = dolls (identical cloned faces, flat dot eyes); `6.png` left hoe-man = doll (stiff cutout pose despite open mouth); `6.png` right slinger = human (distinct brow/eye/nose); `1.png` center slinger = doll (frozen expressionless profile).

**3. LOGIC**
- **Daylight under stars (`1.png`, `4.png`–`7.png`):** Pitch-black starry night sky sits over bright, sun-drenched yellow dirt and sunlit cottages while lanterns glow anyway.
- **Broken scale (`3.png`, `1.png`, `4.png`–`7.png`):** In `3.png`, the foreground warriors are taller than the entire "بوّابة الديار" building behind them, which itself is smaller than the background village doorway. In `5.png`, one farmer nearly matches the cottage roof.
- **World mismatch (`3.png`):** A cartoon green spotted dinosaur with a collar stands in an Arabic olive-terrace village.
- **Broken collision (`1.png`, `4.png`–`7.png`):** Painting gates behind fighters lets attackers walk over doors, walls, lanterns, and jars instead of stopping at the entrance.
- **Cause and effect (`5.png`→`6.png`):** The giant brute vanishes between frames with no player defenders on screen.

**4. CONSISTENCY**
- **Defeat reason (`1.png` vs `2.png`):** `1.png` scolds you for holding 36 provisions and not sending warriors; `2.png` claims an enemy bypassed your guards while your Path Guard dealt 100% of your army's damage.
- **Button materials (`1.png` vs `2.png` vs `3.png`):** Wood planks + bare text (`1.png`), cloth ribbons (`2.png`), and a clash of both plus dark gold-rimmed pills (`3.png`).
- **Home Gate scale (`3.png` vs `1.png`, `4.png`–`7.png`):** Miniature dollhouse prop in camp vs full battle gate on the road.
- **Enemy gate HP (`1.png`, `4.png`–`7.png`):** Frozen at `264` across all five combat images.

**5. VISUALS & CLASSIFICATION**
- **Visuals:** **4/10** (far below the 7/10 pay bar).
- **GAME or APP (text covered):** `1.png` GAME | `2.png` APP | `3.png` GAME | `4.png` GAME | `5.png` GAME | `6.png` GAME | `7.png` GAME.

**6. THREE CHANGES TO BUILD TODAY**
1. **Fix gate collision, spawn masking, and 0-HP art (`1.png`, `4.png`–`7.png`):** Clamp melee attack positions to the gate's front edge (`x = gateFrontX`) so units hit the door, never the jars or wall; split each gate into back/front layers so units emerge from the doorway; swap in a collapsed/burning 0-HP gate sprite on defeat.
2. **Clear camp overlaps and floating props (`3.png`):** Move "حسّن المؤونة • 50 من النقود" above the stall or into a modal so no warrior is covered; delete the sky-lantern bar and grass lantern (attach icons to real posts); add a top-bar coin counter; unify the bottom buttons into one material.
3. **Rebuild the details screen as a game HUD (`1.png`–`2.png`):** Replace `2.png`'s prose paragraphs with a visual unit/damage bar breakdown, suppress "0 added to your coins" when loot is zero, remove the `||` pause button from `1.png`, and drive both defeat summaries from one consistent cause-of-loss rule.

## What we did
Checked against the shots. Fixed = changed with a test; wrong = the picture or code says otherwise; open = true, a PENDING row; accepted = kept on purpose.

| Charge | Answer |
|---|---|
| 1 price bubble covers two heads | open: true |
| 2 lantern rack floats | open: true |
| 3 attacker stands on the jars | open: the rules stop him at 90 of 1000, inside the drawn gate, past the door on the far side. It was so before; he was hidden behind the gate then |
| 4 three attackers in one pile past the door | open: same stop line, and the one-man column (the redesign) |
| 5 farmer's feet above the doorway | accepted: a back lane stands higher than the front one |
| 6 attacker on the gate's corner | accepted: he strikes the gate and is drawn in front of it |
| 7 hit flash covers the man and the gate | accepted: a short flash on contact |
| 8, 9 two lanterns with no post | open: true |
| 10 tiny table with a book | open: true |
| 11 a price with no coin count | open: true, the camp overview never shows the purse |
| 12 cyan shapes over two legs | open: it is the mark where your guard fell, and reads as a glitch |
| 13 pause button on a finished battle | fixed |
| 14 fallen gate only greyed | open: needs a picture, the owner's yes (owner-steps) |
| 15 "0 added to your coins" | fixed |
| 16 large empty head on the details page | open |
| 17 "100% of what your army dealt" | fixed: said only with two kinds or more |
| 18 cloth button beside a plank | accepted: the game's look, not changed without the owner |
| 19 clipped button bottom left | wrong: it is the gather button cut by this crop of the road |
| 20 freeze button on the wall | accepted: a button sits over the scene |
| 21 three text links on planks | open: small targets to measure |
| 22 orphan red bar on the roof | wrong: the bar of the man standing under it |
| Night sky over a bright road | accepted: the style the owner chose |
| Company taller than the gate in camp | open: true |
| The mount is a lizard | accepted: the game's own creature |
| The big man vanishes between frames | wrong: the frames are seconds apart, not consecutive |
| 36 food unused vs an enemy got past | open: two readings of one loss on two pages |
| Gate scale differs camp and road | accepted |
| Enemy gate stays 264 in every frame | wrong: nobody reached it in that battle |
| Visuals 4 of 10; details page reads as an app | taken into the sheet (one run) |
