# Almo7areboon motion bible
Locked: v1.1 · 2026-12-19 · changes need the owner (creative calls inside the bible stay with Claude)

Game feel: what answers a finger, how hard a blow lands, and what reduced motion keeps. Every concrete value names
the file and the constant or function it comes from. Hidden `check:` tags hold exact text in that file. Frame
timings are in [ANIMATION.md](ANIMATION.md); the sounds of these answers are in [SOUND.md](SOUND.md); the controls
themselves are in [UI.md](UI.md).

## 1. The rule
Feel is presentation only. DESIGN.md "Incoming heavy-hit stop integration" and DESIGN_RULES.md 8: "reduced motion
keeps strength and meaning". Effects are bounded: AGENTS.md "Keep visual effects bounded".
<!-- check: DESIGN_RULES.md :: reduced motion keeps strength and meaning -->

## 2. A press
- Every press: `navigator.vibrate(8)`, a recruit 14, plus the soft press tick (`pressFeedback`,
  `src/ui/press-feedback.ts`; SOUND.md §7).
- Recruits arrive with a 0.3 s squash and settle (`recruitArrivalFrame`, `src/view/recruit-arrival.ts`).

## 3. The banner drag
- The company banner follows the finger up to `BANNER_TRAVEL = 72` px; under `BANNER_COMMIT = 36` px, or a mostly
  vertical drag, it plants back with nothing spent (`src/ui/banner-gesture.ts`; DESIGN.md "1.3: lead the company").
<!-- check: src/ui/banner-gesture.ts :: export const BANNER_TRAVEL=72; -->
- Forward is world +x for both languages (the rival gate is always on the right).
- CSS answers: `banner-stir`, `banner-want`, `banner-want-back` (`src/ui/field-board.css`).

## 4. Blows
- **Hit-stop.** A heavy troop's hit on a unit freezes the scene for 0.05 s, at most once per 0.5 s (`hitStop.trigger`,
  `src/view/battlefield-effects.ts`; triggered in `src/view/battlefield-scene.ts`).
<!-- check: src/view/battlefield-effects.ts :: trigger():boolean {if(cool>0)return false;stop=.05;cool=.5; -->
- **Camera kicks.** `cameraKick(duration, intensity, rank)` (`src/view/action-echoes.ts`) goes through
  `createCameraImpulseLimiter` (`src/view/camera-impulses.ts`): at most 180 ms and intensity 0.0025, one kick per
  0.25 s unless a higher rank asks. Callers: a heavy hit (55 ms), a heavy death (70 ms), a meteor (180 ms, and 95 ms
  per bolt), a win (100 ms).
<!-- check: src/view/camera-impulses.ts ::    return {duration:Math.min(180,duration),intensity:Math.min(.0025,intensity)}; -->
- **Flashes.** Phaser camera flashes on a win (260 ms), freeze (220 ms) and meteor (180 ms)
  (`src/view/battlefield-scene.ts`).
- **Particles.** Sparks (at most 180), flares (48) and rings (24) (`src/view/battlefield-particles.ts`).
- **Recoil.** "Tiny view-only recoil" (`src/view/combat-choreography.ts`).

## 5. Reduced motion: how it is decided
- `reducedMotion(preference, system)` (`src/view/combat-feedback.ts`): reduced when the player picks it in
  Preferences or the system asks (`prefers-reduced-motion: reduce`, `motionQuery` in `src/app/runtime.ts`).
<!-- check: src/view/combat-feedback.ts ::   return preference === 'reduced' || system; -->
- `syncMotion` (`src/app/lifecycle.ts`) writes `data-motion="reduced"` or `"full"` on the root; CSS keys off it.
- Two global CSS rules stop all animation and transition: `src/style.css` under the media query, and
  `src/ui/continuation.css` under `[data-motion=reduced]`.
<!-- check: src/ui/continuation.css :: [data-motion=reduced] *,[data-motion=reduced] *:before,[data-motion=reduced] *:after { animation:none!important; transition:none!important; scroll-behavior:auto!important; } -->

## 6. Reduced motion: audit at 89b718f
**Gated (off or still under reduced motion):**
- Camera kicks: `request` returns null when reduced (`src/view/camera-impulses.ts`).
- Hit-stop: not triggered, and cancelled, when reduced (`src/view/battlefield-scene.ts`, the `hitStop.trigger()` and
  `hitStop.cancel()` lines).
- Camera flashes: win and freeze check `this.reduce` first; the meteor flash comes after the reduced early return.
- Sparks, flares, rings: `emit`, `flare`, `ring` return at once when reduced (`src/view/battlefield-particles.ts`);
  floating text keeps its words but loses its pop.
- The scene clock stops (`this.clock` advances only while running and not reduced, `update`, `src/view/battlefield-scene.ts`), so clock-driven sways freeze.
- Gate lanterns, dusk lamps, sky twinkle and the shooting star, recruit arrival, gestures, mist drift: each takes a
  `reduced` argument.
- All CSS keyframes, through the two global rules in §5; the teaching rings run only under `[data-motion="full"]`
  (`src/ui/skill-cues.css`, `src/ui/world-play.css`).
- The opening tale: three stills with 0.3 s cross-fades (`STILL_FADE_MS`, `src/app/intro.ts`); result count-up
  skipped (`src/app/navigation.ts`).
**Not gated:**
- The warm hit flash on a struck troop: `body.setTint(0xfff4d6)` while `hitFlash > .105`, about 55 ms on every hit,
  at `src/view/battlefield-troop-paint.ts:60` (matching the Canvas multiply pass in `src/view/enemy-gate-texture.ts`).
  It uses a multiplicative tint so internal ink lines remain visible under both WebGL and Canvas, keeping the
  static contact flash specified in `src/view/combat-choreography.ts`.
<!-- check: src/view/battlefield-troop-paint.ts :: body.setTint(0xfff4d6) -->
<!-- check: src/view/enemy-gate-texture.ts :: hit:'#fff4d6' -->
**Kept, with a cost:** under reduced motion `troopPose` returns frame 0 (`src/view/visual-theme.ts`), so troops
slide along the lane in one still pose.

## Recipes

### Recipe: Add a game-feel answer to a result
1. Pick one channel: a ring or flare (`src/view/battlefield-particles.ts`), a camera kick through `cameraKick`, a
   sound cue (SOUND.md), or a haptic in `pressFeedback`.
2. Route a kick through the limiter; never call `cameras.main.shake` directly.
3. Skip any flash when `this.reduce` is true, and give the reduced player a still mark that carries the same meaning (for
   example the `METEOR` floating text).
Gate: `npm test` (1704 at HEAD; `tests/combat-feedback.test.ts`, `tests/juice-camera-impulses.test.ts`, `tests/hit-stop.test.ts`); a frame strip with
Motion set to Reduced.

### Recipe: Tune the banner drag
1. Change `BANNER_TRAVEL` or `BANNER_COMMIT` in `src/ui/banner-gesture.ts`; keep commit at half the travel.
2. Keep the neutral zone: a short or vertical drag spends nothing.
3. Check at 320x568 that the banner stays at least 44 px (`src/ui/field-controller.ts`).
Gate: `npm test` (`tests/banner-gesture.test.ts`); `npm run review:mobile-touch`.

## Contradictions found
- `cameraKick(95,.0035,1)` for a meteor bolt (`src/view/battlefield-effects.ts`) asks for more than the limiter
  allows; it is clamped to 0.0025, so the number in the call is not what plays.
- DESIGN.md "Incoming heavy-hit stop integration" says the stop is "about 50 ms" for "an existing main-branch heavy
  unit hit"; the code triggers it only on a heavy hit on a unit, not on a gate (`e.target==='unit'`).
- Studio rule (no gliding figures) against reduced motion: troops hold frame 0 while moving (§6).

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
- locked v1.1 · 2026-12-19: owner-approved hit-flash change from flat cream fill (setTintFill 0xfff9db) to warm multiplicative tint (setTint 0xfff4d6) preserving ink line detail (WebGL and Canvas).
- 2026-12-19 (owner-approved juice pass): added tiered trauma² camera micro-shake (`0.15` clash / `0.45` heavy-gate / `0.85` fort break) in `src/view/camera-impulses.ts` + `src/view/action-echoes.ts`, budgeted hit-stop (`40 ms` elite kill / `90 ms` fort breach, `0.4 s` cooldown, monotonic `id` restoring `timeScale = 1.0`) in `src/view/battlefield-effects.ts`, and `hud-pop` (`1.08/0.92 -> 1.0` ease-out-back) on recruit/gold/food in `src/ui/world-play.css` + `src/ui/hud-sync.ts`, all gated by `reducedMotion`.
