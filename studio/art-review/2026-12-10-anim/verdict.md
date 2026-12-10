Animation score: 6/10

## Strips Captured
- `01-entry-ambient.png` — Entry screen idle life at 390×844 @3x (8 frames, 0 ms to +4763 ms)
- `02-entry-to-battle.png` — Tapping Play (`#entry-play`) into the Chapter 1 battlefield and opening tale fade (8 frames, 0 ms to +5442 ms)
- `03-recruit-and-march.png` — Recruiting a Pathkeeper (`unit-card`) and initial lane march (8 frames, 0 ms to +4281 ms)
- `04-combat-clash.png` — Mid-lane melee clash, charger callout, hit-flash, and impact sparks (10 frames, 0 ms to +4907 ms)
- `05-banner-order.png` — Sustained melee combat, floating damage numbers (`-6`), and HUD momentum state (8 frames, 0 ms to +3829 ms)
- `06-pause-modal.png` — Tapping the Pause button (`.field-pause`) to open "A moment by the fire" (8 frames, 0 ms to +1146 ms)

## Recent Git Commits Assessment
All observed animation and transition issues predate the last 15 commits (`94254c9` down to `7476b6b`). Those recent commits touched gameplay balance, charger telegraphs/HUD copy (`3a95728`, `c38fd8b`), Hold/Advance order rules (`425bdbf`), loss screen ordering (`f1a5e1d`, `8735954`), and `PENDING.md` notes, without regressing sprite animation, canvas DPR, or UI transitions.

## Fixes (by Priority)
1. **Replace solid white `setTintFill` hit-flash with a line-preserving flash**
   - **Where**: Battlefield melee hit reaction (`04-combat-clash.png` frame #8; `src/view/battlefield-troop-paint.ts:60`)
   - **Why it reads badly**: `body.setTintFill(0xfff9db)` overwrites the entire painted sprite with a flat cream-white cutout silhouette, erasing the ink outlines and gouache shading so the troop reads as a harsh white blob for a frame.
   - **Concrete fix**: Replace `setTintFill(0xfff9db)` with a warm highlight tint (`setTint(0xfff1cc)` or an additive flash overlay at ~0.45 alpha) paired with a 10% squash/recoil impulse (`combat-choreography.ts`), keeping the ink linework readable throughout the hit.

2. **Eliminate 1-frame pops on Entry-to-Battle and Pause modal**
   - **Where**: Entry screen exit (`02-entry-to-battle.png` frames #0–#1; `src/ui/simple-entry.css:10`) and Pause modal ("A moment by the fire", `06-pause-modal.png` frames #0–#1)
   - **Why it reads badly**: `.entry-screen[hidden]{display:none}` snaps straight from the title layout to the battlefield in 1 frame, and the pause card appears abruptly after the backdrop dim with no scale or opacity settle.
   - **Concrete fix**: Cross-fade `.entry-screen` over 240 ms (`opacity` + subtle `scale(1.02)` with `cubic-bezier(0.22, 1, 0.36, 1)`) before setting `hidden`, and animate the pause card from `opacity: 0; transform: translateY(10px) scale(0.96)` to `1` over 180 ms ease-out (bypassed under `data-motion="reduced"`).

3. **Add visible ambient life to the Entry screen and Chapter 1 dusk motes**
   - **Where**: Entry screen shelter/sky (`01-entry-ambient.png` frames #0–#7) and battlefield dusk backdrop (`03-recruit-and-march.png` frames #0–#7)
   - **Why it reads badly**: Across nearly 5 seconds on the Entry screen, the stars, shelter lantern glow, and blue banner appear virtually frozen, making the opening feel like a static poster. On the battlefield, Chapter 1's 15 firefly motes (`ERA_ATMOSPHERE`) are too faint against the warm ground/wall.
   - **Concrete fix**: Drive a gentle 3.2 s sinusoidal breathe on `.entry-light` (`opacity` 0.55–0.95, `scale` 0.96–1.05) and a ±2.5° cloth sway on the entry gate banner, and boost Chapter 1 firefly core alpha/radius slightly above the mid-ground wall so ambient drift reads clearly at 390×844.

4. **Give the `"HE RUNS FOR YOUR GATE"` combat callout a readable backing**
   - **Where**: Battlefield mid-lane warning text (`04-combat-clash.png` frames #1–#5)
   - **Why it reads badly**: The dark warning text floats directly over the textured stone wall and dark foliage around the enemy gate with low contrast, making it difficult to read while units are moving.
   - **Concrete fix**: Render the callout in a semi-transparent navy/ink pill (`rgba(20, 43, 59, 0.82)`) with warm cream text (`#f5eedb`) or a 2 px `#142b3b` text-stroke, and ease its entrance (`translateY(6px) -> 0`, 160 ms ease-out).
