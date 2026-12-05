# Almo7areboon sound bible
Locked: v1.0 · 2026-12-04 · changes need the owner (creative calls inside the bible stay with Claude)

What the game sounds like and how the sound is built. Every concrete value names the file and the constant or
function it comes from. Hidden `check:` tags hold exact text in that file. Mood and idle life are in
[ATMOSPHERE.md](ATMOSPHERE.md); timing of on-screen moments is in [ANIMATION.md](ANIMATION.md); game feel (the press,
the hit-stop) is in [MOTION.md](MOTION.md); the Preferences panel that holds the sliders is in [UI.md](UI.md).

## 1. The rule: all sound is made in code
- No audio files ship. Every cue is one oscillator with a pitch contour and a gain envelope (`definitions`,
  `renderCombatCue`, `src/view/audio.ts`). The chapter beds are synthesized into PCM (`synthesizeSoundscape`,
  `src/view/soundscape.ts`), in a worker when one exists (`createSoundscapeSynthesis`).
- The header of `src/view/soundscape.ts` states the limit: no sampled performance, no borrowed melody, no claim of
  historical instruments.
<!-- check: src/view/soundscape.ts :: /** Original fictional score: plucked strings, breath-like tones and environmental noise. -->
- No narration, ever (DESIGN.md "Store compliance (2026-11-14)").
<!-- check: DESIGN.md :: No narration, ever shipped or planned -->

## 2. Two buses and the player's mix
- One `AudioContext`, two gain buses: `effects` and `atmosphere` (`createContext`, `src/view/audio.ts`).
- Levels come from `AudioMix` (`src/game/audio-mix.ts`): 0 to 100 in steps of 5, default 100 each
  (`DEFAULT_AUDIO_MIX`, `normalizeAudioMix`). A change ramps over 0.05 s (`updateAudioMix`).
<!-- check: src/game/audio-mix.ts :: export const DEFAULT_AUDIO_MIX:AudioMix={effects:100,atmosphere:100}; -->
- No context is made before a user gesture with Sound on (`unlockAudio`). Hidden or muted pages suspend it
  (`suspendAudio`).

## 3. The cue set
`CombatCueId` (`src/view/combat-cues.ts`) lists 29 cues. Groups, from `definitions` in `src/view/audio.ts`:
- **Press:** `press`, a 0.06 s triangle tick from 520 to 380 Hz, peak 0.028, "quieter than any combat cue".
- **Orders:** `order-hold` (a dry gate tap) and `order-advance` (a muted brass rise).
- **Story accents:** `story-rally`, `story-bell`, `story-shatter`, `story-protect`, `story-cover`, `story-breach`,
  `story-landmark`, `story-rescue` (`storyAccent`, `src/view/combat-cues.ts`).
- **Combat:** `deploy`, four hit timbres by troop kind (`hit-blunt` kind 0, `hit-flick` kind 1, `hit-hollow` kind 2,
  `hit-neutral` otherwise), `base-player`, `base-enemy`, `death`.
- **Skills and economy:** `freeze`, `meteor`, `food`, `coin`, `upgrade`, `summon`, `evolve`.
- **Results:** `win` rises 330 to 660 Hz; `lose` falls 330 to 294 Hz, both 0.6 s.
- **World teaching:** `horn`, a low two-note call (174.6 and 196 Hz, 1.2 s) before a stronger wave (`playHornAudio`).
<!-- check: src/view/audio.ts ::  horn:{wave:'triangle',duration:1.2,frequency:[[0,174.6],[.28,196],[.85,196],[1.2,174.6]],envelope:[[.09,.05],[.3,.04],[.85,.038],[1.2,0]]}, -->

## 4. Budget and priority
- At most 3 cues per event batch, sorted by priority (`selectCombatCues`); a win or loss replaces the batch.
- At most 8 voices at once and 6 non-critical (`playSelectedCues`); the soundscape's accents share the 8
  (`acquire` in the `SoundscapePlayer` constructor call).
- Cooldowns per family: deployment 0.12 s, unit hit 0.09 s, base hit 0.18 s, coin 0.25 s, death 0.25 s (`intervals`).
<!-- check: src/view/audio.ts :: const intervals:Readonly<Record<CueCooldown,number>>={deployment:.120,'unit-hit':.090,'base-hit':.180,coin:.250,death:.250}; -->

## 5. The chapter beds
- Each chapter has a 24 s loop (`SOUNDSCAPE_SECONDS`, `src/view/soundscape.ts`): a quiet drone at half the root with
  slow beating, filtered wind or tide noise, plucks with two echoes, a breath tone.
- Roots and plucks per chapter are in `CHAPTER_SCORES` (`src/view/chapter-score.ts`): D (146.83 Hz) for chapters 1, 3
  and 6, C (130.81 Hz) for 2 and 4, A (110 Hz) for 5.
- First Fires alone adds seeded hearth crackles slightly left of centre (`FIRST_FIRES_HEARTH_CRACKLES`,
  `addHearthCrackles`).
- The bed reacts to the village mood: a higher `alarmMix` lowers volume and the filter cutoff and adds a pulse every
  1.8 s at full alarm (`src/view/soundscape-player.ts`). ATMOSPHERE.md §3 owns the mood.

## 6. The opening tale's score
- Data in `src/view/intro-score.ts`: a bed of a fifth on D (73.42 and 110 Hz), a short Hijaz motif on D
  (D Eb F# G A Bb), one or two accents per beat (`SCORE_BEATS`: a bell for dusk, two far drums for the rival, a rally
  rise for the gather), then `SCORE_RESOLVE`. Skip fades all in 0.2 s (`SKIP_FADE`, `endIntroScore`).
- Peaks are capped by `SCORE_PEAK_LIMIT = .045`.
<!-- check: src/view/intro-score.ts :: export const SCORE_PEAK_LIMIT = .045; -->

## 7. Haptics with sound
`pressFeedback` (`src/ui/press-feedback.ts`): `navigator.vibrate(8)` on a press and 14 on a deploy, plus the press
tick when Sound is on. A deploy keeps its own `deploy` cue instead of the tick.
<!-- check: src/ui/press-feedback.ts ::   try { env.vibrate(press.kind === 'deploy' ? 14 : 8); } catch { /* haptics are optional */ } -->

## 8. Not decided in code
Loudness targets (LUFS), a master limiter, music beyond the 24 s beds, and per-chapter cue variants: not decided in
code. Cue levels carry the comment "these initial levels await perceptual/device review" (`src/view/audio.ts`).

## Recipes

### Recipe: Add a one-shot sound
1. Add the id to `CombatCueId` in `src/view/combat-cues.ts` and map its event in `selectCombatCues` (or add a
   `play…Audio` export like `playHornAudio` for a non-event cue).
2. Add a `definitions` entry in `src/view/audio.ts`: one wave, a frequency contour, an envelope that ends at 0.
3. Keep the peak at or under the existing cues of its family; pick `critical` only for a cue the player must hear.
4. If it can repeat fast, give it a `CueCooldown` and an `intervals` value.
Gate: `npm test` (1704 at HEAD; `tests/combat-audio.test.ts`, `tests/audio.test.ts`), then listen with Sound on and
with Effects at 0.

### Recipe: Change a chapter bed
1. Edit that chapter's row in `CHAPTER_SCORES` (`src/view/chapter-score.ts`): root, air, water, pluck, breath, seed,
   pluck positions.
2. Keep the loop at `SOUNDSCAPE_SECONDS`; do not add a sampled sound.
3. Check the alarm mix still reads (`src/view/soundscape-player.ts`) by letting the gate fall below 30% hp.
Gate: `npm test`; `node scripts/export-soundscape-review.mjs` for a listening file.

## Contradictions found
- `SCORE_PEAK_LIMIT` (`src/view/intro-score.ts`) is documented as "the loudest level an existing combat cue reaches"
  (0.045). The `definitions` in `src/view/audio.ts` go well above it: `meteor` 0.088, `win` 0.082, `base-player`
  0.082, `evolve` 0.080. The intro is quieter than the combat cues, not matched to them.
- In `src/view/audio.ts` the comment "A press: a soft, dry wooden tick" sits above the `horn` entry, not `press`.
- DESIGN.md "Company cinema" calls the film score "newly composed modal"; the game's own chapter beds are separate
  code-made PCM. Nothing in `src/` plays the film score; it lives in `film/`.

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 89b718f.
- locked v1.0 · 2026-12-04: locked canonical bible and added tests/bibles.test.ts gate.
