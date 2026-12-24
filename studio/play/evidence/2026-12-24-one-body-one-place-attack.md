# Attack: one-body-one-place

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A paid Arabic iPhone game: a small company defends its gate on one road. One sheet of twelve crops: battle 1 before and now, battle 2 before and now. What changed is only where fighters stand, never how they are drawn; the owner chose the drawing style, do not judge it. Judge whether each fighter can be told from the next, where bodies still overlap, who seems to float or hit the air, and what still makes the fight hard to read.

## Pictures
1. one-body-in-one-place.jpg (0337f1e9842c)

## The attack
**1. Verdict**
Cut it: spreading fighters vertically in "NOW" failed to separate overlapping bodies, pushed units onto vertical walls, and left combat unreadable for a paid iPhone release.

**2. Worst Issues**
1. `1N-R`, enemy gate: back-row allies have feet planted halfway up the vertical stone wall, floating off the road.
2. `1N-M`, right melee: 5+ allies and the enemy fuse into one white-and-brown knot; the enemy is buried behind an ally's back.
3. `1N-L`, center road: 5 allies still overlap torso-to-torso into a multi-legged clump; individual fighters cannot be counted at a glance.
4. `1N-R`, enemy gate: ~6 allies pack the fort front so tightly that shields, limbs, and tunics merge into wallpaper.
5. `2N-R`, center-right: stacked damage numbers (`-6`, `11`, `10`) sit directly over the fighting ally's face and chest, hiding the hit.
6. `2N-L`, center-right: the dark **"التجميد"** pill covers the tall enemy's hat/head while 3 fighters tangle underneath it.
7. `2B-R` & `2N-M`, center-right: ally and enemy fight across a visible gap of empty dirt—swinging at air.
8. `1N-R`, left gate: floating gold coins directly cover the `180` HP bar.
9. `1B-L`, `1B-R`, `2B-L`, upper road: gold coins float loose over background walls with no arc, glow trail, or destination.
10. `1B-L` & `1N-L`, enemy gate left corner: an empty ground oval sits on the dirt with no unit inside it.
11. `2B-M` & `2N-M`, right cottage: brown/terracotta enemies disappear into the matching terracotta cottage wall behind them.
12. `1N-M` & `1N-R`, right gate: tiny unit HP bars vanish against dark stone and overlap neighboring heads.
13. `1N-L` & `2N-R`, left gate: newly spawned allies clip into the stone doorframe, jars, and each other's shields.
14. `1B-R`, right gate: `-6` and `+2` numbers pile on top of each other over the fort corner.
15. All 12 crops, bottom-left: **"اجمع"** button never changes state, count, or highlight whether coins exist or not.
16. **Ten-face check** (5 marching allies in `1N-L`, 3 in `2N-M`, 2 enemies in `2N-L`): the 8 allies read as **stamped dolls**, decided by identical copy-pasted dot eyes, hairlines, and frozen mouths repeated in lockstep; the 2 enemies read as **blurry cutouts** because the dark hood (`1N-M`) and `"التجميد"` pill / overlapping limb (`2N-L`) erase their eye-line and jaw.

**3. LOGIC**
- Gravity fails at the right fort (`1N-R`): fighters stand on a sheer stone wall above the doorway threshold.
- Bluetooth melee (`2B-R`, `2N-M`): weapons do not reach the target yet damage fires.
- Forts lose 20%–30% HP (`180→144`, `160→112`) with zero cracks, dust, or damage state.
- Lit night/dusk lanterns and glowing windows in Battle 1 cast zero warm rim light or directional shadows onto evenly lit daytime fighters.
- `"التجميد"` (Freeze) triggers in `2N-L` with no ice, frost tint, or halted pose on any fighter.

**4. CONSISTENCY**
- **Road bounds**: `1B-R` keeps allies on the dirt road; `1N-R` pushes them up onto the enemy fort's stone wall.
- **Enemy gate HP vs art**: `1N-M` (`160`) and `1N-R` (`112`) show identical undamaged fort art; same for left gate in `2N-L` (`180`) vs `2N-M` (`144`).
- **Status UI**: `2N-L` shows the `"التجميد"` pill; `2B-L` at the same encounter moment does not.
- **Coin UI**: `1N-R` drops coins onto the `180` bar; `1B-R` floats them over the mid-road wall; `"اجمع"` looks identical in both.

**5. Visuals & Verdict per Picture**
- **Score: 4.5 / 10** (below the 7/10 paid bar because combat readability breaks down the moment 3+ units meet).
- **GAME or APP (text covered):** All 12 crops read as **GAME** (road, gates, fighters, HP bars read immediately as lane defense, though cramped).

**6. Three Changes to Build Today**
1. **Clamp Y-lanes strictly to the dirt road + enforce minimum unit separation:** cap fighter foot-Y below the gate threshold line (never onto walls), and add a hard horizontal/radial separation radius (`>= 0.7×` sprite width) plus melee attack-slot rings around each gate so units queue or flank instead of stacking into blobs or hitting air.
2. **Separate combat UI from faces and bars:** anchor damage numbers and `"التجميد"` pills at least `24px` above the tallest head in the stack with slight horizontal jitter/fan-out, add a clear freeze tint/icon on affected units, and route coin arcs away from the gate HP bars into the `"اجمع"` button (with a live badge/pulse).
3. **Fix figure-ground and ally/enemy separation:** add a subtle dark contact shadow directly under every foot, slightly desaturate/darken background walls behind the road lane, and give enemies a distinct rim-light or team-color silhouette accent so Battle 2's brown enemies stop vanishing into the terracotta house.

## What we did
Reverted the same day (the rows drew blows at empty air, and the measure behind the claim was fooled). Nothing to fix in a version that is gone.
