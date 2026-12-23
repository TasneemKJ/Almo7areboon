- [x] 2026-12-10 (owner: "Fix long dash issues") Tab title now «المحاربون: عبر بلاد الشام» / 'Almo7areboon: Through the Levant', matching index.html; locked docs/WORLD.md and NATIVE-REVIEW.md follow (v1.0.1, owner's call). The gate's title exemption and studio/game.json emDashAllow are removed. Built bundle checked: 0 long dashes. Retro: an exemption for a locked file should name the owner's question at once, so it does not linger.
- [x] 2026-12-10 (owner: play every game, fix what blocks) Blind play won battle 1 and started battle 2, no blocker (studio/play/2026-12-10-03-16-blind-drive.md). Fixed: em dash in player text («لعب مؤقّت — لن يُحفظ» under the battle, film label, chronicle line); the studio checker skipped .ts files. Gate tests/no-em-dash.test.ts fails on the old code. Look: studio/play/evidence/2026-12-10-temp-play-no-dash.png. Kept: the browser tab title still has the dash because the locked docs/WORLD.md quotes it (needs the owner, A5; never shown in the iOS app). Retro: a checker's file-type list is a gate too; .ts was missing for months.
# TODO

Ordered tasks. Tick a task when it is done and never delete finished tasks. This file replaces `docs/TODO.md` (its content is the Standing goals below).

## Turn 1, paid-game pass (2026-12-23, studio/play/turn-1-2026-12-23.md)
- [x] Battle 1 can be lost and learned: two signs with opposite answers (Hold stops the rider, Advance drives the thrower off), first blow never fatal, an order always ready for a sign. Before: 1 of 26 counted first battles won. Tests: `tests/two-signs-2026-12-23.test.ts`.
- [x] Freeze during a sign no longer spends the right answer (found while testing).
- [ ] The studio pressure probe reports FAIL on its mashing mark (39% of idle's loss, wants 80%): with two answers a blind order is right half the time. The game's test holds what matters: mashing loses the first battle at least half the time and costs twice what watching does.
- [x] The end of a battle is told on the field's own wooden board: what happened, what was earned, why, one main button (a loss went from 70 words to under 32). The reason now survives an offered camp upgrade. A fallen gate's lamps go out. Tests: `tests/result-on-the-board-2026-12-23.test.ts`; shots `studio/play/evidence/2026-12-23-endings.jpg`.
- [ ] **Style (owner, 2026-12-23: "chubby inkish storybook levantine style"): round 2's main change.** The line-up (`studio/play/evidence/2026-12-23-troop-lineup.jpg`) shows 17 of 18 troops already so; the Pathkeeper, replaced 2026-12-19, is the odd one. Paint chapter 1 first (3 troops, both gates), warm and never mocking. (Changed 2026-12-23: the owner chose the first paintings, big round eyes and big rosy noses stay; lock in docs/STYLE.md §4.) Then notebook and company in the same ink and paper. Other chapters only if the outside judge gives chapter 1 a 7. Lock, bible, recipe and palette in the same commit (W13).
- [ ] Notebook, company screen and camp bottom bar still read as an app (outside judge, before sheet frames 5 to 7).
- [ ] Carry the signs into chapters 2 to 6 once blind players confirm them.
- [ ] Cards come from a draw paid in gems: say so on the card screen; store page draft for the owner.

## Standing goals (from the former docs/TODO.md)
- Continue increasing direct battlefield agency without creating a second balance or reward path.
- Keep village life and command reactions tied to real simulation events and current authored storybook art.
- Exercise fresh and returning save paths whenever progression or upgrade behavior changes.
- Add/maintain Arabic and RTL acceptance where affected; English-first fixtures are not full RTL evidence.
- Keep physical-device/Safari and low-end performance validation separate from hosted browser automation.
- Evaluate progression and replay with lawful real-action traces; do not infer retention from test counts.
- Every visual iteration needs three current before views and matching exact-head after evidence before merge.

## Done
- [x] Observe actual renderer effect objects in the layering fixture after effects moved into their owner; preserve trait identity, graphics, lifetime, reset, projectile and reduced-motion assertions.
- [x] Migrate all 16 save-session review scenarios to Home, Camp, Preferences and Save & recovery; normalize ready fixtures before installation and retain profile, ownership, exact-byte, quota, receipt and temporary-session assertions.
- [x] Migrate the browser review to native Home, Camp and physical field controls; retain chapter/role portraits, text clipping, 44px targets, evolution, click/touch/keyboard isolation, exact food conservation and wave/trait checks. Synchronize resize assertions with stable rendered geometry.
- [x] Honor explicit `CHROMIUM_PATH` across standard npm browser reviews while preserving headless/timeout defaults and Playwright-managed behavior when unset; add regression coverage.
- [x] Ready-screen Journey button names the nearest reward (`src/ui/next-goal.ts`)
- [x] Hide the boxed focus ring on programmatic dialog-title focus unless keyboard-focused
- [x] Fast `verify` gate (build + `test:fast`); heavy workflows manual; `weekly-full.yml` safety net; failure-only trimmed CI evidence
- [x] Direct battlefield orders (#158)

- [x] Landscape side rail (battlefield left, deck right, no page scroll) and Gather spacing (round 3)
- [x] Lazy-load Phaser after the shell; Open Graph preview; result Journey button names the next reward
- [x] Touch check `npm run review:mobile-touch` (320-412 portrait, 844x390, 4x CPU, #158 tap orders to a result)

## Next
- [ ] 2026-12-08 placement pass, open lead: the enemy gate looks faintly translucent with a warm haze on its upper-left dome edge (studio/play/evidence/2026-12-08-scene-play2.png). Tried: dropping stageGlow's tall enemy beacon oval; blind A/B (Sonnet, same frame) scored a tie, 7/8/7 both, haze still seen, so it was reverted. The haze comes from elsewhere (next suspects: the canvas red copy in enemy-gate-texture.ts, the gate's own alpha or a second draw). Retro: the canvas trace should come before the fix; I guessed the drawer from code. Lesson lives in memory measured-blind-play (trace first).
- [x] Home is a composed scene of the player's own gate (troops removed 2026-11-24, trope call); tablet Home and field type; iPad in the iOS project; new icon; `review:home` in Full verification (2026-11-24).
- [ ] iPad 13" store screenshots of the new Home and field (needs the Simulator or a capture pass; the 2026-11-17 set on ios/taskit-1.3 shows the old Home).
- [ ] Home on a real iPad in WKWebView (only Chromium and headless WebKit checked).
- [x] 1.3: lead the company in the field: board-edge troop tokens, the company banner carries Hold/Advance (drag), momentum as banner cloth, Gather on the camp; scripted-player measurement in `docs/audits/2026-11-14-field-play.md`.
- [ ] 1.3: on a physical iPhone, check the banner drag (no page scroll, no accidental order), VoiceOver reaching the hidden Advance/Hold proxies and the camp, and the board at the home-indicator safe area.
- [ ] Port `scripts/mobile-touch-check.mjs` to the board tokens and the banner (it still taps the hidden pre-tray recruit targets).
- [ ] Repaint the supply basket (still a flat vector shape) in the storybook style now that the field carries more of the play.
- [ ] Consider a world deploy path (tap the road to send the last troop) only with an owner decision: it would move most taps onto the field but changes the 2026-11-13 "tap the troop below" rule.
- [x] Opening tale on first launch: three beats, spring camera, Skip, Watch intro, reduced-motion stills, synthesized score (docs/audits/2026-10-10-opening-tale.md)
- [ ] Opening tale: physical iPhone Safari check of the audio unlock and safe-area Skip; listening review of the score levels
- [x] Opening tale: optional narrated line per beat: decided 2026-11-14, no narration (the ElevenLabs free plan grants no commercial licence); captions only
- [ ] Opening tale: show the Arabic line when an Arabic locale ships
- [x] Entering the field after idling on Home stalled headless Chromium for 8-20s (native GL time, also on main): the hidden battlefield scene now stops drawing until it is shown
- [ ] Confirm the hidden-scene render saving on a real phone (battery and first-frame time)
- [ ] Weekly suite records the performance budgets in `docs/performance-budgets.md`; add frame-rate capture
- [x] First-battle teaching ring on the first troop card (0.3.8) and again while food piles up (0.3.12)
- [x] Count-up battle earnings on the result (round 6); victory/defeat motifs already existed
- [x] Settings and other dialogs in short landscape: no empty header band (round 6)
- [x] Colour-blind-safe troop-type shapes (shipped in 0.3.6, see below)
- [x] Streak grace day (optional `graceDay` field)
- [x] Colour-independent troop shapes (Settings, optional `marks` field)
- [ ] Optional haptics
- [x] Streak grace day (shipped in 0.3.7, see above)
- [ ] Capture and review victory/defeat, Journey, Chronicle and evolve-confirm screens on touch devices at 320, 360 and 412 widths
- [ ] Migrate Phaser 4, TypeScript 7 and Vite 8 as separate batches (Dependabot #161 closed: 126 type errors, Vite 8 `manualChunks` must be a function)
- [x] Compact dialog header in short landscape (round 4)
- [ ] Record the production domain and make `og:image` absolute
- [ ] Add `review:mobile-touch` to the weekly suite once its runtime is under ten minutes per engine
- [x] Evolution reveal: one-shot card flare, static with reduced motion (round 5)
- [x] First-Freeze cue when three enemies gather (Advance/Hold already cued by the order banner) (round 5)
- [x] True hit-stop on heavy hits (0.3.11; 50 ms, rate-limited, none with reduced motion) — original note: True hit-stop on heavy hits (heavy base hits already shake the camera, absent with reduced motion; a render freeze needs its own design)
- [x] Unearned seals shown on the chapter picker (already present via `masteryMarksHtml`; verified round 4)
- [x] RUSH wave panel moved out of the lane into the sky band (round 4)

## Shipped 2026-10-05 and 2026-10-06 (0.3.4 to 0.3.14)
- [x] First-Meteor cue (0.3.4); defeat recap naming the top damage dealer (0.3.5); weekly goal and skill badge target ring (0.3.13)
- [x] Settings last-saved line, heavier heavy deaths, opaque landscape dialog header (0.3.9); welcome-back line (0.3.10); hit-stop (0.3.11)
- [x] Weekly goal edge: week opens at battle start and a first-seen win counts its own seals (0.3.14)
- [ ] Feel check of hit-stop and heavy deaths on a physical phone (headless software rendering cannot measure the freeze)
- [ ] GPU-backed or physical-device frame-rate capture (headless measured 8-14 fps at 4x throttle on software WebGL)

## Prior-main regression pass, 2026-10-06 (after 0.3.13)
These incoming results describe that prior-main source and do not replace the exact-head physical field/Camp/Preferences/Quests release gate.
- [x] `review:mobile-touch` at 390x844, 844x390, 320x568 (victory by touch, 4x throttle), `review:overlap`, `review:clip`, `review:monkey`, `review:contrast`, `review:save-sessions` (16 cases), `review:browser`, `review:layering` (91 cases) pass; `npm test` twice
- [ ] `review:upgrade-text` fails at `320x568-root16-ready` ("clipped upgrades require an internal reflow scroll"); it fails identically on the v0.2.0 build, so it predates 0.3.x and needs its own look
- [ ] `review:mastery` did not finish inside 590 s with software WebGL (exit by timeout, no assertion failure); run it on a quieter machine or in the weekly suite
- [ ] The review scripts hard-code ports 4175, 4176 and 4177, which other repos on a shared machine also use (the save-session and browser reviews fail against a foreign server on 4175); make the port an environment variable
- [ ] `review:contrast` reports setting-row labels at 4.05:1 (Motion and Troop shapes status chips) and the daily-reward button at 4.41:1 as candidates; confirm or fix

## Visual pass, 2026-10-12
- [x] Hold/Advance gate labels grow inward from the screen edge (the Advance label was clipped off the right edge at 360-412 widths) and rise above the base health bars instead of covering them (portrait and landscape)
- [x] Sticky Back to Camp on Cards/Evolution keeps paper above it, so scrolled cards no longer peek over the button
- [ ] Battle result screen not captured in this pass: a touch-only battle at Harbor/First Fires did not end within 7 minutes on software WebGL

## Village command response, 2026-10-05
- [x] Implement quieter gate readiness from authoritative Hold/Advance validity, with static reduced-motion parity
- [x] Route accepted simulation order events to distinct bounded Hold/Advance accents; test rejected input, draining, mute and voice limits
- [ ] Capture and inspect current before/after readiness and active-command screenshots at required phone/landscape/desktop sizes before verified visual release
- [ ] Listen to the new command contours alongside battle/atmosphere on browser and physical mobile output
- [ ] Complete the original cinematic atmosphere roadmap in real, behavior-tested slices; forty visually verified refinements are still unfinished

## First Fires depth, 2026-10-05
- [x] Inspect exact-current phone, landscape and desktop baseline views and register two hill-air pockets and two masonry reflections to the original 900×1000 painting
- [x] Implement a bounded immutable depth mesh in the real storybook branch, with crop/HUD/source-ink exclusions and static reduced motion
- [x] Add near-hearth/far-valley synthesis within the existing First Fires buffer; retain byte-identical audio for the five other chapters
- [x] Verify source registration and actual Phaser triangle-command decoding; run combined source tests and the unchanged engine-inclusive 500 KiB JS budget
- [ ] Capture and inspect exact-payload after views plus Canvas/WebGL, touch, crop/chapter changes and same-scenario 4× CPU evidence before visual release
- [ ] Complete browser OfflineAudioContext checks, listening review and physical mobile acceptance for First Fires spatial audio

## Arena-first active command deck — 2026-10-05

- [x] Inspect exact 8086b00 gameplay captures at 320, 360, 390, 412 portrait, 844 landscape and desktop; preserve the existing storybook identity.
- [x] Record IDEAL/5Ws and twenty candidates in docs/audits/2026-10-05-arena-first-controls.md.
- [x] Reproduce absent compact-live CSS contracts before implementation; preserve original troop markup in every chapter.
- [x] Compact the existing active roster/food/nav surfaces and narrow the landscape rail without changing actions or gameplay.
- [ ] Verify full source/build, independent review and same-scene native before/after gains, touch/focus/scroll, cost/lock/warning and repeated state transitions before release.

## Simple opening redesign (5 October 2026)
- [ ] Verify the new two-control Home and short results in native320/390/844browser captures, including save recovery, return focus and expedition choices.
- [ ] Replace the dense active deployment/navigation/upgrade/power layout with legible direct world interactions and at most3UI controls; preserve real troop/skill/order/Gather access.
- [ ] Record genuine empty-profile120second play and representative later saves; audit actual world targets separately from UI chrome.

## Physical-field UI simplification
- [x] Source slice: shared painted/native recruit anchors, physical gate/standard/supply interaction and contextual tactical controls.
- [ ] Exact-source native first120seconds from an empty profile, returning saves, keyboard/touch/rotation and visual review.
- [ ] Replace retained Camp catalogues, result Details actions and long Preferences with focused surfaces; current source is not all-screen acceptance.

- [x] Give the temporary-session notice its own intrinsic row beneath physical play; retain optional role shapes on waiting recruits.
- [ ] Native verify temporary-session warning, actual recruit ownership after resize, role shapes and later Camp/Chronicle paths on the integrated source.

## Flat Preferences and Home/Camp ownership — 2026-10-06
- [x] Source: seven flat native preference fields, three actions, focused save/recovery and explicit import/reset confirmation owners.
- [x] Source: Pause Resume/Settings/Home, actual-play Home history, receipt-first Continue and confirmed canonical leave-battle to noncombat ready Camp.
- [x] Source: preference node/focus preservation, persistent save warning, session conflict interruption, optional exact-true history normalization/reset tests.
- [ ] Exact-candidate native verification: seven fields/three actions, 320px/portrait/short-landscape, keyboard/reader semantics, focus/scroll, reset/import cancellation, temporary/future/conflict saves, held receipts and expedition provision paths.
- [ ] Adapt inherited browser scripts that still assume old Settings buttons, one-step retreat and pre-physical-field dashboard; they are not final-candidate acceptance evidence.
- [ ] Replace existing dense Camp and result Details catalogue in a separate approved slice; this batch is not all-screen simplicity acceptance.
- [ ] Native blocker from exact base 27917fe2: at 320×568 Camp food upgrade y528–572 is effectively 40px and covered by bottom navigation. Resolve through the next Camp redesign, preserving the real upgrade and 44px minimum; source-green Preferences is not publication acceptance.

## Physical ready Camp — 2026-10-06
- [x] Review approved written design and concrete implementation plan; view original 27917fe paused-state 320px failure without mislabelling it current ready evidence.
- [x] Source: separate illustrated four-place Camp with Battle/Home, canonical local food/gate/recruit/preparation actions and transient ready-only owner.
- [x] Source: read-only visit, exact economy boundaries, old-hidden-control rejection, origin-aware return, deliberate Start and recovery-precedence regression tests.
- [ ] Exact candidate native matrix: touch/focus/topmost44px/short-phone/safe-area/200%-text/rotation/background/all-six-age art and real audio; no browser/server was run in this source slice.
- [ ] Replace retained dense chapter/Chronicle/Journey/Cards/Quests/Evolution/result Details leaves with reviewed focused models. Temporary handoffs preserve access but are not all-screen acceptance.
- [ ] Future cards: native quantity/cost preview; future quests: read-only records + selected Claim/Back; future chapters/routes: genuine illustrated spatial travel with selected Travel/Back, no binary picker maze.

- [x] Integrate main badaba22 timestamp/evidence hooks; keep the welcome line as quiet Home subtitle rather than a boot toast. Cover recovery/failure priority and deliberate entry clearing, and align both lockfile versions.

## Incoming hit-stop reconciliation — 6 October 2026
- [x] Reconcile main 0.3.11, align both lockfile version fields, and keep minute-rounded lastSeen on saved copies.
- [x] Reproduce and correct transient hit-stop/cooldown leaking past scene, pause, visibility, motion and canonical state replacement boundaries; exercise the real update/event/reset and main step/pause owners.
- [ ] Verify the integrated hit-stop visually and by native frame timing with representative combat, reduced motion and reset/recovery flows; the separate pinned Camp run is not acceptance of this integration.
- [x] Reproduce ready Camp incorrectly entering the field draw path; gate the caller with its authoritative field/Camp presentation owner and verify actual predicate, update, resize and mount-readiness seams.
- [ ] Native-check the separate Camp animation delay on the corrected render gate; no CSS duration or timeout adjustment is part of this source correction.

## Main weekly and food-cue reconciliation — 6 October 2026
- [x] Reconcile exact main 0bd42c4/0.3.13 over the lifecycle-corrected physical field source, preserving prior Home, Camp, Preferences and receipt owners.
- [x] Reproduce the dead physical food cue and reuse the waiting defender/ring with canonical trigger and priorities.
- [x] Reproduce fractional-week admission, unguarded Quests synchronization and first-win baseline loss after week rollover/import/reset; repair the current owners without changing 3 seals/60 gems.
- [x] Keep import/reset initialization inside the existing guarded replacement transaction; test failed writes, once-only claims, held receipts and paused/unowned frames.
- [ ] Exact-source native review of food cue/ring and weekly flows, including reduced motion, real week rollover and reset/import/recovery. No images or browser acceptance are included in this source-only reconciliation.
- [ ] Replace retained dense Quests/other advanced leaves with reviewed simple models; do not count this integration as all-screen simplicity acceptance.
- [x] Characterize the inherited weekly rollback/stale-token reward duplication on sealed v1 and the incoming-stage source; retain exact week/gems/claim sequences.
- [x] V2 source: refuse backward sync, make rejected claims mutation-free, require a current local-week UI token, and test forward earning, repeat clicks, failed persistence, held receipts, import/reset and invalid/future/old tokens. No reward or schema change.

## Grounded Camp composition — 6 October 2026
IDEAL + 5Ws: a phone player preparing the company needs the four actual places to belong to the existing dusk courtyard, rather than float over its skyline. The previous original390px frame showed a floating gate, vector work props and an empty middle band. Selected bounded scope: lower-plane composition, matching journal work prop, shared art/button footprints and contact shadows.
Twenty ideas: (1) lower the gate; (2) lower the storehouse; (3) group company on the same courtyard; (4) replace journal vector with painted work table; (5) restrained contact shadows; (6) keep names visible; (7) match native footprints to art containers; (8) keep Battle/Home; (9) preserve chapter art; (10) retain original asset provenance; (11) normalize every portrait; (12) add fireflies; (13) add drifting smoke; (14) add new game time; (15) replace the whole background; (16) add a compass; (17) add more root destinations; (18) add a welcome toast; (19) add background door hotspots; (20) animate upgrades. Select1–10. Defer11; reject12–20 for this bounded slice.
- [x] Recover and preserve the approved journal original; ship a512px WebP derivative rather than the1.66MB original.
- [x] Journal root/focus source regression RED→GREEN; preserve canonical simulation/actions.
- [x] Move the four existing places into a responsive lower courtyard layout with contact shadows.
- [x] Replace the mismatched Storehouse vector with a distinct painted provisioning awning; keep its original and optimized derivative provenance.
- [ ] Review the final composed phone/landscape/desktop originals before visual acceptance.
- [ ] Verify combined incoming-main/lifecycle source, purchases, rotation, large text and later chapters before publication.
Advanced Camp leaves remain dense and unaccepted. This work does not claim all-screen simplicity or physical-device performance.

## Focused quest records — 6 October 2026
- [x] Replace the dense Quests leaf with one native Goal field, exact selected record and Claim/Back; keep all twelve choices and canonical rewards.
- [x] Test real native change/click handlers for selection/focus preservation, once-only live claims, stale tokens/day rollover, session recovery, failed/temporary persistence, held receipts and Camp return.
- [ ] Complete exact-source browser and physical-device picker, keyboard, touch/rotation/200%-text and visual review before publication; keep remaining dense leaves explicitly unaccepted.
- [x] Refresh open quest details across midnight/Monday without sync/save/reward; retain native focus, explain future/invalid device dates, and verify existing returning-save Journey routes.

### Desktop Camp contact bounds
- [x] Record the actual 1280px station bounds: 476px native buttons surrounded much narrower painted objects.
- [x] Limit each shared object/label button to210px and center it in the unchanged grid. Phone and short-landscape columns are already narrower.
- [ ] Recheck native center/corner/label contact, empty-courtyard rejection and unchanged phone composition on the final combined source.

## PR182 reconciliation with the physical-world batch
- [x] Preserve integer/monotonic weekly admission, mutation-free claims, reset/import ownership and no repeated rollback checks.
- [x] Count a just-settled receipt when Monday begins between pre-step baseline and event drain; retain accepted-start-only synchronization.
- [ ] Recheck exact reconciled source, native weekly ownership, required CI and unchanged main before the root merge decision.

## Portfolio field audit — 2026-10-08

IDEAL / 5Ws and twenty candidates for each bounded iteration: `docs/audits/2026-10-08-portfolio-repair.md`. No design rule override; source-only findings are not deployed-play evidence.

- [x] AM1: expose canonical Meteor cover breaking through the painted cover target.
- [x] AM2: retain canonical gate-danger instruction in the physical field cue.
- [x] AM3: carry canonical Chronicle mission guidance into the existing field cue.
- [x] AM4: name the actual support ability at the supplies choice and teach that target.
- [x] AM5: add supported next-attempt advice to compact Regroup while retaining three choices.
- [x] AM6: separate changing visual progress from stable spoken instructions.
- [x] Verify source regressions, broad tests and typecheck; record exact verification in the audit.
- [ ] Exact-source native browser/touch/AT/visual acceptance remains open; local Chromium cannot launch.

- [x] AM7: require owned, strict/configurable preview and fixture startup; prove foreign-server rejection before browser launch.

## Bug audit M3 — 8 October 2026

- [x] Reproduce and minimally repair current offline-dependency eviction during stale-bundle cleanup. The 20-probe IDEAL / 5Ws review and evidence are tracked in `docs/audits/2026-10-08-bug-audit.md`.
- [x] Verify 29 production service-worker/download regressions and the production build (487,827 bytes gzip); all five emitted bundles retain current dependency protection.
- [x] Complete the final full test run: 1,337 passed, zero failures, skips or cancellations.
- [ ] Complete independent review of the frozen fix and regression evidence.
- [ ] Complete native offline/reload acceptance when an authorized browser is available.


## Current review, cycles 22–28 — 2026-10-08

IDEAL/5Ws and twenty alternatives per distinct scenario: `docs/audits/2026-10-08-field-reliability.md`. Checked against the current design and interaction rules; no overrides or economy changes.

- [x] 22: Preserve canonical critical-gate guidance in the actual physical field.
- [x] 23: Explain the available Food Drop route through physical Supplies during a wait.
- [x] 24: Retain formation, incoming-wave and Chronicle objective guidance beyond opening.
- [x] 25: Offer the existing Meteor command at intact road cover when no enemy exists.
- [x] 26: Name the actual captain replacement on the visible support button.
- [x] 27: Replace three card purchase buttons with native quantity/cost preview and one guarded Summon command, as approved in the existing future-cards task.
- [x] 28: Keep countdowns visible while announcing only meaningful field instruction changes.
- [x] Verify the exact batch with all source tests, lint, build and an independent source review; record the distinct red/green scenarios in the audit.
- [ ] Native touch, rotation, enlarged text, screen-reader and screenshot acceptance: the existing mobile-touch script could not open a page because local Chromium exited with SIGTRAP. No visual or physical-device acceptance is claimed.

- [x] Reconcile PR190 with main `d8eb374`: retain both documentation additions and all original source blobs; combined full suite 1,356 passes, build 488,910 gzip bytes, and all five emitted bundles protected by the offline manifest/page. Integration evidence is appended to `docs/audits/2026-10-08-field-reliability.md`; native acceptance remains open.


### PR190 reconciliation with PR189 — 8 October 2026

- [x] Merge latest physical-field main `a4bb398` into published head `3e671b3`, retaining one guidance/status path, native cover focus safety, both skill effects, Regroup advice and owned review-server checks.
- [x] Re-run combined source gates: targeted 45/45; full npm test 1,375/1,375 with zero failures/skips; TypeScript/build pass, 489,329/512,000 gzip bytes.
- [ ] Complete required exact-head rendered/mobile/offline checks; the separate production play review is not PR-head acceptance. No gate waiver, browser workaround or manual workflow trigger is part of this integration.

- [x] Replace the missing-font battlefield Pause glyph with two painted bars; preserve its accessible name and pause behavior (2026-10-08 playtest).

## World-first mobile pass (8 October 2026)
- [x] Bring the review:* browser journeys up to date with the world-first shell (shared launcher, 47xx ports, real routes).
- [x] Field food readout at the top-left edge; Camp next-goal line; place-name plates; full-height Camp pages; no sideways dialog pan.
- [x] Preferences through Game.dispatch; architecture test forbids shell writes to game state.
- [ ] Retire the hidden legacy battle HUD (resources, ready panel, deployment cards, upgrades, bottom navigation, battle skills): it still renders invisibly and several state probes read it.
- [ ] Investigate the first-frame stall when a battle starts (7-12 s in headless software GL at 2x density, all in WebGL ReadPixels during commit); check on real phones before acting.
- [ ] Evolution's evolve action sits below six era cards at 390x844; consider surfacing it near the top.

## Review-script reconciliation (10 October 2026)
- [ ] Two sessions rewrote the review journeys in parallel; main's versions were kept at merge. Move `verify-save-sessions`, `capture-mastery-review`, `capture-upgrade-text-review`, `capture-browser-review` and `capture-layering-review` onto `scripts/lib/browser.mjs` (free 47xx ports, current Camp and field routes) and empty `pendingUpdate` in `tests/review-scripts.test.ts`.

## Company cinema, 12 October 2026
- [x] Produce two original local 60-second English/Arabic portrait company films from authored artwork.
- [x] Extend the canonical opening to 12 seconds with language selection and retained skip/reduced-motion/once-only semantics.
- [x] Add an optional Preferences movie with native seeking, retry, background pause and canonical modal ownership.
- [ ] Physical iOS/Android/Safari cinema and listening acceptance.

## Grounded cinema correction — 13 October 2026
- [x] Share source camera projection, road contact and scale across portrait/wide film.
- [x] Remove unsupported valley figures; correct translucent shadows, planted standard, portrait spacing and thumbnail footing.
- [x] View all 24 native shot/language/format frames; pass three renderer regressions.
- [x] Finish four final encodes, update manifests and verify decoded final files.

## Waiting company legibility — 13 October 2026
- [x] View current phone/desktop field and preserve the authored Home composition.
- [x] Enlarge waiting recruits within shared native/painted geometry, with bounded shadow and combat clearance.
- [ ] Verify final mobile matrix, real deployment, rotation, reduced motion and full source/build.

Combined-main camp/cinema acceptance:1464tests/build pass; six-size native touch/deployment/rotation matrix passes, including390px at4×CPU. Four corrected cinema exports independently decoded and visually reviewed. Incoming remote-main evolution, gate and scroll fixes preserved.

## iPhone 1.0 gate (2026-11-13): open items from the QA gate (ios/store/GATE.md)
- [x] (1.1, counsel: defeat card names the storehouse, Camp lights it; sim 0% -> 100% by try 2 at 0.75 taps/s; DESIGN.md) Chapter 2 (Olive Terraces) is a wall for a slow tapper: the cold bot (0.75 taps/s) lost it 11 times in a row; a quick player beats it on the second try. Tune its waves or coach after the first defeat (point at the next unlock, offer Replay First Fires). A one-line hint does not fix it: the field guide already says "food is piling up, tap a troop" (`battleGuidance`, `foodIsPiling`), and the bot that reads it still loses on wave timing at 0.75 taps/s.
- [ ] First damage to the enemy gate lands at about 35-48 s; the owner's band is about 20 s.
- [ ] Days 3-7 are nearly empty for a free player (no new chapter, seals frozen, coins pile up with nothing to buy). Find an honest bounded beat from the game's own content.
- [ ] Coins become meaningless for a free player stuck at the paywall (millions by day 7). Still open: the smith (#60) is a shallow sink (2-9M of 57-75M idle at the chapter 6 win in free-path-sim.ts), and Move camp now keeps the purse; the day-7 plateau is not re-measured.
- [x] (1.1: the counselled place carries the village lantern, others step back, daily line waits) Camp's first visit has four stations and a daily-reward detour; put it on rails (one highlighted action).
- [ ] Art: Cards (flat vector icons, native select), Settings (stock form), the store cards and pause sheet (flat cream cards) do not belong to the painted world yet. The Lamplighter's lanterns are small at phone size; one sits behind the gate's health plate.
- [ ] A mid-battle reload drops the battle without a word; say so on the title ("Your last battle ended when the game closed").
- [ ] The result card draws a focus ring around the Victory heading.
- [ ] Battle and Camp titles name the army's era, not the opponent's chapter (title screen and battle can disagree).
- [x] (56f0b89: "To Camp" primary, the sheet on purpose) After the chapter 2 win a free player who closes Full Journey is shown the same Continue, which reopens it (cold bot looped 10+ min in both b5c0443 and 1.1). Offer the free path (replay a chapter / Camp) as the primary after Close.
- [ ] Postcard share: verified in WebKit (Playwright) only; check once in the simulator that the canvas exports under the app scheme.
- [ ] Settings: Done is below the fold on 844-tall screens; add a close button at the top.

## After 1.0 (studio bar, section B "first update"; do not build before 1.0)
- [ ] Rating prompt at a moment of delight (SKStoreReviewController), at most once per version.
- [ ] Local notifications for the return beat, asked for only after the player chooses it.
- [ ] iCloud save sync; Game Center achievements and leaderboards.
- [ ] App Store preview video, custom product pages, in-app events.
- [ ] iPad layout, landscape in the app, controller support.
- [ ] More languages (French, Turkish, Urdu, Indonesian).
- [ ] Seasonal beats (Ramadan, harvest, Eid) from the game's own world.
- [x] (1.1: postcard home after a victory, Arabic first, TasKit share) A share moment (a result card from the game's own art through the iOS share sheet).

## 1.1 audit items (2026-11-13)
- [x] (b24a60b) An imported save past the free chapters could start paid chapters without Full Journey: every battle start now asks the store; the save is held, never rewritten.
- [x] (2658fcd) EVOLVE showed a coin cost for a chapter behind Full Journey: a lock and the store price, opening the card.
- [x] (165a7e6) Borrowed names: Dino Rider, Evolve/Evolution, age/era wording (DESIGN.md, docs/NATIVE-REVIEW.md).
- [ ] Card names in `src/game/cards.ts` (Dino Ribs, T-Rex Head, Trojan Horse, UAV-3.0 …) follow the reference game's list and each has its own illustration: rename with the art, not as a copy pass. The store description promises "the Olive Wood Shield … the Golden Sickle", which the game does not have: make one of the two true.
- [ ] "Timeline" (the harder replay) is also the reference game's word; decide whether it gets the tale's own name.
- [ ] A held save whose own army or timeline is paid has no free battle to offer (only Full Journey, Restore or Start over); decide whether it should.
- [ ] Native read of the new Arabic (docs/NATIVE-REVIEW.md), including «فارس الضبّ».
- [ ] Device check of the held-save card and the locked Move camp control on an iPhone with a StoreKit sandbox account.

## Store compliance (2026-11-14)
- [x] Confirm no ElevenLabs narration ships: both films carry only the procedural score (`film/manifest.json`); CREDITS records it
- [x] Listing: gunsOrOtherWeapons INFREQUENT_OR_MILD (musketeer, rifleman, cannon, tank); subtitles «حكاية معارك من زمن الحكايات» / "Battles from a storybook age"; keywords without غزو, castle, kingdom, medieval, td (and their Arabic pairs); no cards named that the game lacks
- [x] Docs and comments no longer call the game a recreation of another game: a lane battle across eras
- [x] CREDITS: painted art generated by the owner with ChatGPT, files listed
- [ ] Card names in `src/game/cards.ts` and the unit table still follow the reference game's lists (see the open item above)
- [x] Dusk raid (#51): the keepsake dusk banner on the village wall.
- [ ] Dusk raid: real-touch check of lamp hanging on iOS.
- [x] Pacing director past chapter 2 for a player who never opens Camp: a rally closes the age gap; streak-sim mode 0 worst streak 3 over 20 players x 30 battles
- [ ] Game Center: the bundle ID capability, provisioning profile and the com.apple.developer.game-center entitlement (coordinator, at ship time); the seven achievements and the leaderboard exist in App Store Connect.

## Free path and the smith (#60, 2026-11-14)
- [x] Free-path sim (scripts/qa-gate/free-path-sim.ts): a free player by the rules to the chapter 6 win
- [x] Move camp keeps the company and the purse; the lamp lights a camp just moved
- [x] Broken blades on the field; the smith reforges them into named sidegrades; three hooks; the keepsake wall
- [ ] The Thursday caravan «قافلة الخميس» (#60 backlog)
- [ ] Show the hung weapon on the troops in battle (a glint on that kind's weapon)
- [ ] Real-touch check on iOS of carrying a blade before the result card
- [ ] Owner decision: a free path to chapter 6 in the app would need Full Journey to sell something other than chapters 3-6
- [x] 1.3: chapter 3 is free; Full Journey opens chapters 4-6 and the harder timeline. Camp's footer names the wall before it is met; 1.2 saves load unchanged (tests/save-migration-1-2.test.ts); free-path sim STORE=app reaches the chapter 3 win in 5-7 battles

## 1.3: More from Tas, Start over in the app (2026-11-15)
- [x] More from Tas: tas-engine's `more-games.js` and catalogue (ffcf5bc, byte for byte, pinned by hash in `tests/more-from-tas.test.ts`), a quiet Preferences row, the sheet (`ui/more-games-screen.ts`), `moreGames` in `Almo7areboonConfig.swift`, the page bridge synced (`openStoreProduct`).
- [x] Start over sticks in the app: the TasKit vault (flush, copy, restore only when no `almo7areboon` key exists) never brings the old save back (`tests/start-over-vault.test.ts`).
- [ ] Build the app against tas-engine ffcf5bc and check the store sheet opens for each live game on a phone (owner, Xcode).

## 2026-12-05 Ratings and reviews (studio R1)
- [x] «قيّم اللعبة» in Settings (writeReview); the ask waits for the result to close, once a session, never after a purchase. Live: first battle won, "next", 1 ask in the camp.
- [ ] Needs a new build (owner asks, A3); then check the review page and the prompt on a device. NOT ASSESSED here.
- 2026-12-05: App preview draft (iPhone, Arabic, 20 s, silent track): ios/store/preview/ (record.sh). Upload is the owner's. iPad preview not made.
- 2026-12-06 own look (studio/play/2026-12-06-14-14.md, fresh build): title is rich; the first battle screen is a near-white pale field with grey bands, far from the title's night mood. Possible big visual gap OR a headless render gap (battlefield is a lazy-loaded renderer; no earlier battle screenshot in studio/play/evidence to compare). Next: capture the battle on the real simulator or a normal Chrome window and compare; if it is the real look, this is the game's top visual job (backdrop art per chapter via Gemini under the art bible). NOT ASSESSED: real-device look, other chapters, iPad, shot-check candidates (6, none opened).
- 2026-12-06 RESOLVED the pale-battlefield flag: in a normal Chrome window (dist served on localhost) the first battle is a rich painted night village: warm lit windows, olive trees, two stone huts (blue and terracotta), foreground leaves and flowers, cards at the bottom. The pale near-white field seen earlier is a play-tool (headless) render gap of the lazy-loaded battlefield, NOT the game. No art job needed. Consequence: tas-play critic rounds and play_check on this game see a blank battlefield, so their scores and shot-check on battle screens are not valid for it. Next: fix the tool gap (let the headless browser render the battlefield) or run this game's critics in real Chrome. Retro: check a surprising visual against a real browser before opening an art job; cost one detour, saved a wrong Gemini job.
- 2026-12-06 root cause of the pale battlefield found and fixed in the studio tool, not the game: tools/play-mcp.mjs routed every request ('**/*') through Playwright; in headless WebKit that made Phaser's image loads fail ("Failed to process file ... image landscape-0"), so the battlefield painted as a pale blank. Reproduced in a plain Playwright script with the same route, and verified fixed with a predicate route that blocks only non-local URLs (the game renders the full painted village). Gate tools/play-mcp-route.test.mjs (failed on the old code). Takes effect when the tas-play MCP restarts (the Claude Code restart). Earlier Almo7areboon play logs and shot-checks on battle screens are invalid. Retro: a surprising look needed three renders (real Chrome, plain headless, headless plus the tool's route) to find that the tool, not the game, was at fault.
- 2026-12-06 blind run on a rebuilt fresh build (one Sonnet critic, 46 calls, the first run to meet the 40-call minimum): goal known at call 3; first coins call 9; Victory screen call 28; wrong tries 2; dead taps about 4; nothing broke. Scores (one run, noise about 1): Story 5, Challenge 3, Visuals 8, Interface 6, Atmosphere 8. Main finding: level 1 won itself (guard spam, no risk); Advance and Hold had little visible effect; rapid taps swallowed once; a toast covers the unit cards.
- 2026-12-06 level 1 challenge, measured (scripts/qa-gate/level1-sim.ts, 500 seeds, node --experimental-strip-types; proposal studio/level1-challenge-2026-12-06.md): BEFORE guard spam won 100%, gate untouched 100%, win 43.8 s. The proposed one-line wave change (age-0 line: a bulwark pair at 30 s) gave AFTER guard 49% win, gate untouched 6.8%, win 130.8 s, guard+advance 99.4% win, i.e. the dumb strategy now risks losing, a competent one wins. **Not applied**: I applied it and ran npm test: 12 fail vs 2 on the unchanged data (the 2 are the new gate itself). The change breaks 10 older gates, among them «the first chapter boss is a won climax within two minutes of combat from a fresh game», «a free player ... reaches the chapter 6 win with no wall», First Fires, the six-encounter arrival table. Those encode earlier decisions; the new rule would need the owner or a design review to change them. The gate is kept out of tests/ in studio/open-gates/level1-challenge.test.ts.txt because it fails on current data (W4). Open: a gentler change that keeps the first win under 2 min (try a smaller second wave, or make Advance matter), measured with the same sim, then blind play. Also open: Advance and Hold visibility (UX), toast over the unit cards. Retro: a balance fix that wins its own measure broke ten others; lesson: run npm test on the scratch change before applying, which the brief now must say. Lives here.
- 2026-12-06 four gentler wave variants for level 1, same sim (300 seeds each; the reverted source is unchanged): (V1) bulwark at 44 s instead of 52: guard wins 100%, gate untouched 100%, win 45.7 s. (V2) rush 34 s, bulwark 42 s: 100%, 100%, 54.3 s. (V3) an extra bulwark at 36 s and the rush at 40 s: 100%, 100%, win 99.9 s (still under 2 min, but still zero risk). (V4) the 46 s bulwark pair: 100%, 100%, 46.9 s. None of them makes guard spam risky; only the 30 s bulwark pair did (49% win, 131 s) and it breaks the two-minute rule. Conclusion: moving waves cannot add risk and keep the first win under 2 min; the tension has to come from somewhere else (a cost to spamming: a cooldown or a rising guard price, an enemy that punishes a single-type army, or a reason to use Advance/Hold). That is a design change for the game-designer and the owner's review of the two-minute rule (A2 covers taste, not the older gate). Next: write that spec with the same sim as the measure. Retro: a cheap sweep (4 variants, 4 minutes) closed the "just move a wave" idea; lesson lives in this row.
- 2026-12-06 DECISION (A2, studio call, taste): level 1 stays easy. Evidence: studio/level1-spam-cost-2026-12-06.md (game-designer, scratch copies only, 500 seeds; I did not rerun it, but the 30 s wave row matches my own run): the only candidate that adds risk is the 30 s bulwark pair (guard spam wins 49%, advance wins 99.4%), and it fails 12 older gates (npm test 13 fail, 1 of them pre-existing: a root check for the forbidden touch word fails on the untouched copy too, which I did not verify myself). Rejected by the sim: a per-deploy surcharge, a per-living-unit surcharge, a cooldown (cliff between 3-7 s and about 0% at 7-8 s), Advance alone. Spam's win band is very narrow (0% at 28 s, 49% at 30 s, 90% at 31 s), so a shipped value would swing on noise. Devil's advocate: a first level that teaches by winning is normal flow design (challenge rises with skill); the critic's low Challenge score judged level 1 alone. So: no data change; the challenge belongs to later levels. Next measure: the same 46-call blind run on a level that should bite (level 3 or the first boss), and whether Advance and Hold change the result there; the "Advance/Hold show little effect" finding stays open as a UX lead. Retro: three measured rounds closed a wrong fix; lesson lives in this row and the spec file.
- 2026-12-06 blind run past level 1 (one Sonnet critic, about 86 calls, build fresh 16:57 UTC, alone on the tool): goal known at call 5; first payoff call 6; level 1 took 1 try (trivial, "pure tap-spam win", consistent with the sim); the challenge first bit on level 2 at call 52 (gate 180 to 152), try 1 lost at about call 58 (a brute and archers), try 2 unfinished at call 86. This SUPPORTS the 2026-12-06 decision (level 1 stays easy, the bite starts at level 2). Scores, one run, noise about 1 (the level 1 run: Challenge 3): Story 5, Challenge 5, Visuals 9, Interface 6, Atmosphere 8. Advance and Hold: still no visible before/after for the player (the bar lights, a 10 s timer, gate numbers move, nothing says it worked; Hold did not stop a lost try), so the UX lead stays open and now comes back twice (W6: a gate once the fix is designed). Dead taps about 8 to 10 (deploys swallowed during the cooldown; meat piled to 24-25 unspent; no visible cooldown on the card). Leads, unverified: the defeat card said "you won 1 thousand coins" on a loss (the results code has no such plain line; may be a misread of the coin total, NOT ASSESSED); title and level number do not change between levels; "Rate 0.94 -> 0.80 meat/s" reads as worse after an upgrade; the 150 and 400 coin units stay locked at 1556 coins with no reason shown; coins jumped 590 to 1606 after the level 2 loss (not explained). Next: design the Advance/Hold feedback (a flash on units and the damage number) with the same blind run as the measure, then the deploy-card cooldown. Retro: the next-level run cost 86 calls and answered the question the sim could not; lesson lives here.
- 2026-12-06 Advance/Hold feedback, first step (finding came back twice: two blind runs could not tell the order did anything): while an order is on, the banner now names its effect with its timer: "Advance · +20% damage · 10 s" / "Hold · -25% damage taken · 10 s" (Arabic: "تقدّم · ضرر +20% · 10 ث"). The effect numbers were already on the two buttons before casting; the banner after casting said only the name and seconds. Gate: tests/order-label-effect.test.ts (failed on the old label, now npm test 1733 pass, fail 0). Look (Q6): fresh build 17:03 UTC, five guards deployed, bar full, Advance tapped, 3-frame strip: the banner reads the line above and counts 10 to 9, the Advance button stays lit (studio/play/2026-12-06-17-03.md). Before/after, same measure: before, the active banner had no effect text; after, it has. NOT ASSESSED: that a blind player now sees the order worked (the result itself, e.g. a damage number or a unit flash, is still not shown; there are small unit marks already from the order-presentation frame). Hold was not looked at in play (only Advance); the Hold label is covered by the gate. Next: a blind run on level 2 again to see whether the finding repeats. Retro: the code already held half the fix (button numbers, unit marks), so the real gap was one line; lesson lives in the gate.
- 2026-12-06 blind run on level 2 after the order label (1 Sonnet critic, ~68 calls, build fresh): the label WORKS (read "تقدّم · ضرر +20% · 10 ث" counting down, saw damage numbers). Still opaque: whether the order helped; no result number. About 3 dead taps: deploy tap with 0 meat gave no feedback. Scores (one run, noise ~1): Story 6, Challenge 5, Visuals 8, Interface 6, Atmosphere 8. L1 won in ~40 s, L2 lost in ~15 s (fort 180 to 0, brute plus archer; Hold did not stop it).
  ROOT CAUSE of the dead tap (read in src/ui/hud-sync.ts:67): `button.disabled=!status.allowed`. A disabled button gets no click, so a refused deploy cannot show any feedback from its click handler. A first try (a `short` class in the click branch) could never run; a second try (disabled card pointer-events:none plus a root pointerdown that finds the card under the finger and shakes it) passed all 1734 tests but showed NO shake in two 4-frame strips (meat 2 and 0, cost 3, soldiers deployed when meat regenerated), so per Q6 it was reverted, not committed. NOT ASSESSED: why the pointerdown path did not show (the tap tool may dispatch to the element directly, or a field-mode style may override). Next step: use aria-disabled instead of disabled (affects ~every test that reads .disabled), or test the pointerdown seam with a real touch. Leads kept: a cue before the L2 brute, teach Hold's role, show the order's result.
  Retro: a green gate on a path I had not seen run was false comfort; the look caught it. Lesson lives in this row (check what a disabled element can receive before putting feedback on it).
- 2026-12-06 third try at the dead deploy tap (aria-disabled instead of disabled in src/ui/hud-sync.ts, so the card stays clickable; refused spawn returns false in src/game/simulation.ts doSpawn, then the click branch adds a `short` shake): gate written first (failed), then 1735 pass, fail 0, build fresh 17:16. Q6 look: three 4-5 frame strips at meat 0-1, cost 3: NO shake or outline visible. Reverted, not committed. Ruled out: action() returns false correctly (lifecycle.ts:164), the click gate only skips `button.disabled`, cards re-render only when units change. NOT ASSESSED: the real cause (needs the page DOM; the tas-play tool has no script eval or class read). Next: add a `play_eval`-style read to the tool, or a debug route that logs the card's class after a tap. Retro: three green gates, three empty looks; lesson: for a feedback fix, first prove the class lands on the element (DOM read), then style it.
- 2026-12-06 dead deploy tap FIXED and seen (fourth try). Cause proven with a DOM probe (WebKit, real build): `button.disabled` for too little meat gave no click. Now src/ui/hud-sync.ts sets `aria-disabled` (the card stays clickable, same dim look in battle-banner.css), a refused spawn adds `.short` in src/app/listeners.ts: shake 9 px, a salmon ring (#e8836a) and a red tint for 0.55 s, reduced-motion safe. Gate tests/short-meat-feedback.test.ts (failed first); tests/first-minutes.test.ts regex updated for `status.allowed` in the teach pulse. 1735 pass, fail 0. Look (Q6): the probe tap on the refused card, 90 ms in: studio/play/evidence/2026-12-06-short-meat-shake.png shows the ring and tint (the earlier gold outline looked like the selected frame, so the strips showed nothing: that was too subtle, not a missing class; the DOM showed `short` and x moving 9, 12, 7). Before/after: critic ~3 dead taps with no feedback; NOT ASSESSED: whether the next blind run reads it (run on level 1 and 2). Not done: no text line for the shortfall; a cost-versus-meat cue on the card. Retro: three blind tries cost an hour; a DOM probe (scratchpad script, WebKit + the same dist) found it in one run. Lesson lives here; a reusable probe could go to tools/ if it comes back.
- 2026-12-06 blind run after the shake (1 Sonnet critic, ~56 calls, fresh build): the shake did NOT register: about 8 dead taps; "I saw the card dimmed and the food counter unchanged, no message, no shake" (its screenshots arrive after the 0.55 s shake ends, so a short cue cannot be seen in blind play, and a fast real tap may miss it too). Scores (one run, noise ~1): Story 6, Challenge 5, Visuals 9, Interface 6, Atmosphere 8. Asked: say why a card fails (a food line), confirm or mark coin purchases, telegraph the L2 brute, rename L2 (still titled "النيران الأولى", an open lead). Fix 2: a refused deploy also shows a toast "يحتاج 3 من المؤونة؛ انتظر 1 ث." (src/ui/army-screen.ts troopShortMessage; the first try reused the unlock message and showed "Pathkeeper unlocked!", caught in the look and replaced). Gate extended (failed first). Look: studio/play/evidence/2026-12-06-short-meat-toast.png, 700 ms after the tap, toast on screen. 1736 pass, fail 0 (first-fires hearth test is load-flaky in the full suite: 7 of 7 alone, with and without this change; lead: loosen its timing). NEW LEAD (found by the critic): a tap on a locked card buys it silently (coins 510 to 360), no confirm, no mark; check the design intent before changing. NOT ASSESSED: the next blind run reading the toast (dead taps before: ~3 then ~8, noise high). Retro: the first look caught a wrong message a gate would not; lesson: look at the screen after the cue, not only the DOM.
- 2026-12-06 lead closed, no change: "a locked card tap silently buys it (coins 510 to 360)". Read: src/app/listeners.ts routeDataAction sends a tap on a locked unit card to the `unlock` action (soft coins only, no real money); it toasts troopUnlockMessage, and docs/chapter-mastery-balance.md plans the first victory's 560 coins around two 550-coin unlocks. Intended, not silent (a toast shows). Not a store purchase, so A1 does not apply. Possible later polish (not done): a confirm or a cost on the locked card's label, only if a blind run reports surprise.
- Retro: (1) slow: none, a read; (2) cost: 2 small reads; (3) lesson: the lead was in the summary without its reason; leads now carry the file they point at.

- 2026-12-06 rotation turn, BEFORE-RUN 1 of 3 (clean: rebuilt first, build fresh 20:29 UTC after the other session's last code commit; the 17:23 run was stale and is discarded). Sonnet critic, about 40 calls, iPhone, won level 1 at about 90 s. Goal half-known at 20 s, fully at the win. Hints 0; wrong tries about 1; dead taps about 5 (deploy with low food or on cooldown, "no feedback"); longest idle 12 s. Story 6, Challenge 3 (spamming the guard card wins level 1), Visuals 8, Interface 6, Atmosphere 8.
  NOTE for whoever owns the deploy feedback: commits cd34456 and 7f17256 (shake, ring, "Needs 3 food; wait 1s") ARE in this build, yet the critic still reported no feedback on refused taps. Headless critics hear no audio and may not read a shake; the toast text is the only thing it could have seen. Check with a frame strip on a refused tap before trusting either claim (NOT ASSESSED).
  L5 (owner /better 2026-12-06), checked in code: the win card line «خرج حرّاس الدرب واحداً بعد واحد، فلم يبلغ الغبارُ البوّابة. ثبتوا.» (src/ui/first-battle.ts:47) narrates the battle the player just watched; two of the lesson lines also retell it («بقيت المؤن عند البوّابة مغلقة…»). The result card was designed as the storyteller's chronicle (code comment), so this needs the writer plus creative-director call, not a silent trim. «الزخم جاهز. اختر تقدّم أو اثبُت أدناه.» (field-guidance.ts:24) is one plain instruction, left as is.
  Run counts: 1 before (clean), 0 after. Layer not picked yet. Candidates: the win card (L5 trim to the lesson only) and level 1 having no decision (Challenge 3, matches studio/level1-challenge-2026-12-06.md from the other session; read it first).

- 2026-12-06 Win-card trim (L5, creative call A2): the result card's first line retold the battle ("the guards went out one after another"); now one fact, «ستنام القرية الليلة خلف بوّابتها.». Gate: tests/win-card-no-retell.test.ts (failed on old text). Look: fresh 20:33 build, win card seen, studio/play/evidence/2026-12-06-win-card-no-retell.png. After-runs (3 blind critics) NOT run yet: score effect NOT ASSESSED; no gain claimed.
  Retro: (1) first win attempt lost by tapping too slowly, cost ~2 min; (2) most tokens went to screenshots while spamming; (3) lesson lives in the gate win-card-no-retell.test.ts.

- 2026-12-07 Result-card lessons (L5, owner's standing /better rule; A2): one blind Sonnet text read (studio/blind-text-read-2026-12-07.md) flagged 6 of 8 card lines (narrating "stayed planted/closed/in its jar", scolding what was not done, praise "it was enough"). Rewritten to the fact only (src/ui/first-battle.ts); gate: tests/win-card-no-retell.test.ts "the lessons state the fact" (failed on old text). Measure: blind-reader flags 6 of 8 before; after NOT re-read yet (no claim). Look on fresh build 21:09: studio/play/evidence/2026-12-07-lessons-trimmed.png (loss card shows 3 trimmed lines). Lead: the card's bold headline («فلم تُرسل أحداً في هذه المحاولة») still tells the player what he left undone; next L5 pass.
  Retro: (1) a 3-run play score cannot see a text change; a blind text read can, so text jobs now use it; (2) cost: one Sonnet agent, ~53k tokens, plus a 90 s loss run; (3) lesson lives in the gate and this row.

## 2026-12-08 No cringe, no over-explaining (owner)
- Done: outside read; slogans and announced-feeling tails trimmed in both languages (tests/quiet-words.test.ts).
- Left: the baker line is in the locked story bible; the film narration must match its audio; help/settings filler not cut. Not looked at on screen: NOT ASSESSED, so not done.
- Looked (390x844 and 500x900, headless Chrome): title and first battle screen render, no page errors (studio/play/evidence/quiet-words-*-2026-12-08.png). Skills sheet, smithy, chronicle and film screens: NOT ASSESSED.
- 2026-12-08 level 2 trace (studio/level2-trace-2026-12-08.ts, 200 seeds): no spending, or the hunter first (even with upgrades after), wins 0%; storehouse then gate (the camp lantern) wins 100%; the brute wins 100%. The first win card told the player to unlock the hunter: it now says to fill the storehouse (tests/first-win-advice.test.ts, seen in studio/play/evidence/2026-12-08-first-win-advice.png).
- [x] Corrected: Continue does not skip Camp. It lands in the ready camp with the storehouse lit and priced (seen: studio/play/evidence/2026-12-08-continue-lands-in-camp.png). My earlier line was an unchecked guess.
- [x] (answered by the next row) Balance: the hunter as a first purchase is a trap (0%), and with the lantern's spending, casting Advance whenever ready also loses (0%). Needs the game-designer.
- [x] 2026-12-08 hunter-first is not a trap (corrects the note above): following the camp lantern after each fall, level 2 is won on attempt 3 in 200 of 200 seeds (studio/level2-recovery-2026-12-08.ts). No balance change. Whether two falls here lose real players: NOT ASSESSED.

- [x] 2026-12-08 battle top bar no longer repeats the momentum count that the bar under the field shows. Evidence studio/play/evidence/2026-12-08-momentum-once.png. The enemy gate's red tint never showed on iPhone (its canvas renderer ignores tint); fixed with a painted copy, gate tests/enemy-gate-tint-canvas.test.ts, evidence studio/play/evidence/2026-12-08-enemy-gate-red.png (headless WebKit; real phone NOT ASSESSED). Enemy troops fixed the same way, evidence studio/play/evidence/2026-12-08-enemy-troops-red.png. Hit flash and frozen blue now painted too (flash seen: studio/play/evidence/2026-12-08-hit-flash-canvas.png; frozen blue on screen: NOT ASSESSED).
- [x] 2026-12-08 placement leads closed by measurement, no change. (1) "Soldier walk frame with both feet off the ground": every frame of the three troop strips (public/art/storybook/*-strip.webp) reaches the same foot line, lowest opaque row 179-180 of 192, and troopPose lifts the body by under 1 px (src/view/visual-theme.ts), so no frame floats; the mid-stride frame shows the back foot raised, as in a walk. (2) The teal ring under the player's base and the ember one under the enemy's are the side beacons in stageGlow (src/view/cinematic-grade.ts), on the ground line by design. Frame looked at: studio/play/evidence/2026-12-08-scene-play2.png. Retro: the lead came from one still; measuring the sheet's foot line settled it in one call; the check lives in this row, no gate (nothing to guard).

## 2026-12-08 level 1 decision (Challenge 3): measured, not shipped
- Goal: give level 1 one real choice (G2) without first-level losses. The untouched-gate star (+50 coins, mastery.ts) is the payoff to aim at.
- Sim (scripts/qa-gate/level1-sim.ts, 200 seeds): level 1 is won at about 44 s, so any threat at 52 s never arrives (two or three Dinos there: no change). Two Dinos at 33 s is the best timing found: rushing guards wins 100% with the gate untouched in 33%; Advance keeps it untouched in 98%; nobody loses (31 s: 11.5% losses; 35 s: no bite). One Dino at 30-36 s: no bite.
- Blocked: the 33 s line breaks 9 tests: the tutorial teaching windows (skill tutorial, native fixture), "boss within two minutes", and "free player reaches chapter 6 with no wall". The level grows to about 105 s, so the 75 s time star needs a new target. Reverted.
- Next: game-designer pass: re-time the tutorial windows to the new first minute, set the time star to about 105 s, re-run the free-path sim, then 3 blind critics before and after.
- Retro: slow = assuming wave 52 s mattered before reading the win time; tokens = 7 sims of 200 seeds; lesson lives here (check when the level ends before moving waves).

## 2026-12-08 11:5x level 1 sweep (scripts/qa-gate/level1-sim.ts, 200 seeds each, nothing shipped)
| Variant (level 1 waves) | guard: won / gate untouched / s | guard+advance: won / untouched / s |
|---|---|---|
| today | 100 / 100 / 44 | 100 / 100 / 38 |
| + 2 Dinos at 33 (0.8 apart), 38 rush kept | 1.5 / 0.5 / 147 | 64.5 / 41 / 136 |
| 2 Dinos at 33 in place of 38 rush, 0.8 / 4 / 7 apart | 4-6.5 / 0 / 144-146 | 94-95 / 56-74 / 97-130 |
| 1 Dino at 30, 38 rush kept | 100 / 82 / 116 | 100 / 100 / 94 |
| 3 Throwers at 31, or 4 Cavemen at 31 | 100 / 100 / 52-105 | 100 / 100 / 41-92 |
- Reading: only a Dino reaches the gate, and a Dino stalls the lane, so every variant with a bite makes the first battle 2-3x longer (grind, not choice). The earlier note "2 Dinos at 33 s, 100% wins" did not reproduce; its exact waves were not saved.
- Devil's advocate: Challenge 3 is a whole-session score. Level 2 already has stakes (no storehouse = 0% wins, studio/level2-trace-2026-12-08.ts). The three 12-08 critic logs (01-17, 01-29, 02-32) are empty, so no fresh score exists: NOT ASSESSED.
- Next: one scored blind critic run that reaches level 2-3 before touching level 1 again; if level 1 still needs a bite, make the Dino cheaper to stop (an answer the player can learn) rather than adding troops.
- Retro: slow = re-deriving a variant that was never saved; lesson: a sim variant worth noting is saved as a named option in the sim script, not prose.

## 2026-12-08 11:32 blind run (Sonnet, 77 calls, fresh build, reached battle 3)
- Scores: Story 6, Challenge 2, Visuals 8, Interface 6, Atmosphere 8, Aliveness 6. Challenge was 3 last round: flat for two rounds, so the next Almo turn is a design pass (economy + battle stakes as one batch with sim gates), not per-finding patches.
- Root lead: coins 1330 after battle 1 and 4.7k after battle 2 (log line 172), so every upgrade is bought at once and no battle asks for a choice; the level 2 trace's 0% no-spend loss is erased by that cash. Measure coins per battle against upgrade prices in the sim first.
- Not bugs: the food line «0.80 مؤونة/ث ← 0.94» is a rise read right to left (status-queries.ts:16, nextValue = level+1); "no soldier after the first tap" is the spawn delay; the enemy gate bar staying full for 15 calls matches the 44 s level (sweep above). Logged as exists, misread.
- Open, Interface: the supply-wagon mode keeps the order buttons dead until «رجوع» (call ~25); own and enemy troops read alike.
- Retro: tokens = one critic for a fresh score, worth it (three empty logs before); lesson: a stalled Challenge with a flood of coins is an economy problem first.
- Measured 2026-12-08 (rules sim, guard taps, fresh profile): battle 1 won at 42.6 s pays 560 coins (win 120 + mastery up to 300 + kills + damage). First prices: food 50, gate 40, Thrower 150, so one win buys every first choice with change. The critic held 1330 after battle 1 and 4.7k after battle 2: about 770 and more come from outside the battle rules (gifts, cards, story receipts?): trace that first in the design pass.
- 2026-12-08 tap-pace measure (scripts/qa-gate/tap-pace.ts): level 1 is decided by tap pace alone. A guard every 0.75-2 s wins in ~45 s with the gate untouched; every 8 s still wins (gate 56/180); every 12 s or slower loses. Coins top out near 560 (kills 93, damage + win 467); fighting slower earns less, so no farming inside the battle rules, and the critic's extra coins came from somewhere else (mastery award at win, simulation.ts:479, is not in the event stream; NOT traced yet). Root cause of Challenge 2: an engaged player can't lose and has no choice that matters (one troop, no counter). Design pass direction (A2, next): give the level 1 waves a counter-pick moment (a wave that beats guards and needs the archer or an order) so the margin comes from a choice, not tap speed; gate: the guard-only strategy must take gate damage or lose in the sim, the mixed strategy must win. Retro: the 33 s Dino variant was lost earlier because sims weren't saved; this one is saved as a script.
- 2026-12-08 battle 2 measure (scripts/qa-gate/battle2.ts, after a guard win of battle 1 with 560 coins): battle 2 is LOST by every plan: guards, archer mix, all archers, 4 food upgrades, 5 gate upgrades, archer + either (gate damage = full gate every time, 53-103 s). Coin trace: nothing outside the battle pays coins (quests, daily and weekly pay gems); the only coin source is Game.reward(), scaled by eraEconomyScale(enemyAge) = 8^enemyAge, while upgrade prices scale by eraEconomyScale(profile.age) and 1.42-1.45^level. So the curve is: battle 1 no stakes (any tapping wins untouched), battle 2 a wall for a fresh profile, and any battle-2 win (after rally easing) pays ~8x and buys every upgrade at once: no choice survives. Root cause for Challenge 2: reward scale by enemy era vs price scale by own era. Design pass (A2, next, one batch with sim gates): (1) battle 1 asks for one order or wave reading (the gate takes damage for guard-only play at 1 tap/s); (2) battle 2 winnable by at least one 560-coin plan and lost by guard-only; (3) battle-2 pay is at most ~2.5x battle 1, so after battle 2 the player can afford some upgrades, not all. Check the rally rules and later eras before touching eraEconomyScale (it likely also matches enemy unit costs at evolve). Gate = battle2.ts plans as an npm test.
- 2026-12-08 CORRECTION to the battle 2 line above (advisor: reconcile the sim with the real run first). With orders in the sim (battle2.ts), food upgrades x4 + advance orders WIN battle 2 at 45 s, gate untouched, 4211 coins after; this matches the critic (food x3, gate x2, advance/hold orders, won, 4722 coins). A lost battle 2 still pays ~480. Evolve costs 2500, so the battle-2 purse is mostly the price of the next camp: NOT a flood, and eraEconomyScale stays. Real findings: (a) battle 2 already asks for a choice (food + orders; guards alone, gate upgrades, or the archer lose); (b) battle 1 never teaches orders: guard taps win untouched; (c) the archer bought before battle 2 makes it a loss even with food + orders (a trap purchase); (d) the critic did not evolve with 4.7k in hand: check whether evolve is visible. Next: battle 1 teaches the order (guard-only takes gate damage, an advance order keeps the gate whole), gate in npm test.
- 2026-12-08 DONE (A2) battle 1 teaches the Advance order. The timed seal "Before the Embers Fade" was 75 s and every way of tapping guards earned it, so battle 1 asked for nothing. Waves were tried first: a stronger battle 1 only made it longer (grind) and broke the free-path no-wall test in chapters 3-4, so the waves stay. Now: FIRST_BATTLE_SEAL_SECONDS 40 for the siege and plain battles (the other chronicle objectives, like the 75 s courtyard watch, keep 75); the seal text shows the real target per route (it was a fixed "1:15" string); a late first win with no order shows on the result screen «نادِ «تقدّم» حين يكتمل الزخم: يضرب الجند أقوى ويسيرون أسرع.». Measured: sim guard-only 42-49 s (fastest taps 41-42), Advance 36-41 s (fast taps 37-38.4 s). Gate tests/first-battle-seal.test.ts (guard-only seal rate <= 0.2, Advance >= 0.6 and 0.5 above guard-only, hint shown only when it applies) fails 3/3 at 75. Browser look on a fresh build: guard taps 0:43, seal missed, hint shown (studio/play/evidence/2026-12-08-first-seal-guard-only.png); guard taps + Advance 0:40, seal earned (…-first-seal-advance.png). Watch: in the browser the margin is ~1-3 s, narrower than the sim; if blind critics call it unfair, try 42 s. Also fixed: level1-sim.ts unused locals broke `npm run build` (tsc). Retro: the 75 s pin was shared by the watch route and the seal text was a fixed string, found only by the pinned tests; the first sim root cause (8x flood) was wrong until the sim used orders like the real run; lesson lives in critic-round skill? no: in this entry and the gate. Next for Challenge: the archer bought before battle 2 makes battle 2 a loss (trap purchase); check evolve visibility after battle 2.
- 2026-12-08 DONE (A2) battle 2 loss advice names food production. Measured (5 seeds, battle 1 won first): guard taps with Freeze, Meteor or the food skill lose; Advance alone loses; 3 food upgrades + Advance win in 44-46 s; the archer is not a trap by itself (archer + food + Advance wins at a 0.7 s tap pace, loses at 1 s); after one loss the coins buy 6 food upgrades and guard taps win (W49). The loss card already said «نقصك الخبز» with «إلى المخزن», but Details (masteryAdvice) said "Try Freeze", a contradiction (G7). New rule: a lost battle with an affordable food upgrade names it first, with its price. Gate tests/loss-advice-food.test.ts (the advice names food, and buying it wins the retry with the same taps), fails on the old code. Look: studio/play/evidence/2026-12-08-battle2-loss-card.png and -battle2-loss-details-food.png. Retro: the "archer trap" from the last entry was a one-seed, 1 s-pace reading; more seeds and paces turned it into a lesser finding; lesson in this entry and the gate. Open: the unlock-ranged advice now shows only when food upgrades cost more than the unlock.

## 2026-12-08 14:1x blind run after the battle-1 Advance seal and the battle-2 food advice (studio/play/2026-12-08-14-06.md, Sonnet, ~85 calls, fresh build 14:06, won battle 2)
- Scores: Story 6, Challenge 3, Visuals 8, Interface 6, Atmosphere 8, Aliveness 6 (11:32: 6/2/8/6/8/6). Every score inside one critic's band: the two fixes show no gain. Challenge has been 2-3 for three runs.
- Its reading: battle 1 is "one repeated tap"; orders did not feel like decisions; tension only when its gate fell to 72/180 in battle 2. The 40 s seal is a star, not a stake, so a player who ignores it never meets the Advance lesson.
- Seen twice (W6 candidate): the supply mode («المؤن» / «اجمع») shows no visible result (11:32: order buttons dead in supply mode; 14:1x: gather and supplies did nothing visible). Next Almo turn: missing-cue check, then gate.
- Next (design pass, per critic-round: a score flat for 3 runs = redesign, not patches): battle 1's stake. Options to sim first: the enemy's own push at ~25 s that guard-spam alone cannot hold without one order (a loss the player can read and fix), against the free-path no-wall test.
- Retro: slow = none; cost = one Sonnet critic (~89k); lesson = a lesson behind an optional star is not taught, noted here.

## 2026-12-08 IDEAL: battle 1 Challenge (flat 3/2/3) — measured, design pass opened, no change shipped
- Identify: Challenge is the largest gap (mean 2.7 vs a bar of 6). Root cause, measured with scripts/qa-gate/level1-pace.ts (new, 60 seeds) and level1-sim.ts: at a human pace battle 1 has NO stake: 0.5-1 s taps win 60/60 with the gate untouched, 2-3 s win 60/60 untouched; only a 5-9 s tapper (the critic's tool pace) loses gate (down to 50%). guard+hold never fires (the gate is never hit); the orders are mild (Advance +20% damage, Hold -25% taken).
- Explore (sim sweep of one extra push wave at 19 s, scoped to battle 1 timeline 1, reverted): 3-4 melee = no gate damage, the line just stalls (win 44 → 98-112 s), slow tappers lose 60/60; 3 throwers = 2-3 s tapper loses 42/60 (a wall); 1 heavy = the right shape (guard-only gate damage mean 8, worst 28% left; +Advance worst 75%) but win time 44 → 129 s and slow tappers lose 60/60; heavy+thrower = loses 13/60.
- Lesson: in this battle any added threat buys stake with length (2-3x) and a wall for slow players: a number tweak cannot add a decision. The design pass needs a threat that orders answer and taps do not (orders stronger or a different kind, e.g. a gate-ram the line cannot body-block), with a win time cap (~60 s) and a slow-pace floor as gates. Not started: it changes the battle's rules (A2 call, but a new kind of change: advisor first, then sim gates, then 3 critics).
- Retro: slow = my zsh word-split bug cost 2 runs; cost = ~40k tokens of sweeps; lesson lives in scripts/qa-gate/level1-pace.ts (pace + Advance sim) and this row.

- [x] 2026-12-09 the supplies choice says what it gives (W6: seen in 3 blind runs, 2026-12-08 11:32, 14:1x, 16:34 "explain food/collect/supplies"). The field choice showed only «إمداد المؤونة»; its "+10" lived in a badge the button never drew. Now «إمداد المؤونة +10» (CAP, FULL or ✓ as the state is), via foodChoiceText in src/ui/skill-cues.ts; a captain's replacement keeps its own name. The first look found the Arabic read «10+» (bidi), so the badge is a left-to-right isolate in Arabic. Gate tests/food-choice-says-gain.test.ts failed 2 on the old code; two older tests updated to the new text; npm test 1767/0. Look on dist (WebKit, Arabic, the critic's taps): studio/food-choice-look-2026-12-08.py, evidence studio/play/evidence/2026-12-08-food-choice-{open,zoom}.png. «اجمع» (gather) not changed in this job; the player effect is NOT ASSESSED until the next blind run.
  Retro: slow = the first look caught a bidi flip the unit test could not; cost = two builds and looks; lesson lives in the gate's Arabic test (numbers with a sign get an LTR isolate).
- [ ] 2026-12-09 economy measure (free-path-sim 12 seeds, counsel, mix): baseline wins each chapter in 1-2 battles (ch3 2, ch4 1.3, ch5-6 1). Temporary sweep of battle pay x1/.5/.33/.25, and pay+evolve cost x.5/.33/.25 together: still 1-2 battles a chapter, no walls, spent/earned stays ~30%. Verdict: coin supply is NOT the lever for "too easy"; exponential prices (1.42-1.45^L) absorb any income change. Next: measure fight margin (own base HP left at the win, per chapter) and tune enemy strength per chapter, the battle itself, not pay. Knobs reverted, no code changed.
  - /better: pro = find which variable controls difficulty before tuning; raw = sim per-chapter output; method = one-factor sweep; proof = sim battles per chapter + 3 blind critics' Challenge.
  - Retro: the first sweep was void (zsh did not split "0.5 0.5", NaN pay); lesson = pass each env value on its own, and check that a sweep changes the output before reading it.

## Every screen, looked at (owner, 2026-12-23: "have you checked all the screens and all the scenes")
`node --experimental-strip-types scripts/look-all.mjs <out> [ar|en] [WxH]` photographs 29 jobs (six battlefields, camps, dusk raid, win, loss,
pause, film, store cards, every settings page) and names any it missed. Sheets: `studio/play/evidence/2026-12-23-every-screen-*.jpg`.
- [x] Menus, buttons, settings, Road, cards, story, store cards and results on one material: paper, wood, cloth.
- [x] Buttons drawn blank in WebKit when their picture came through a CSS variable (14 of 18 shots); gate in `tests/paper-material.test.ts`.
- [x] The film's cover showed English words in the Arabic game: now a cover with no words.
- [x] The company is people standing in the camp and the road is the painted valley (`evidence/2026-12-23-camp-is-the-menu.jpg`; 320, 393,
  iPad, landscape). Fixed on the way: raid lamps lay over the goal line on small and sideways phones; "64 أضعاف" is now "×64".
- [ ] After it, still open: the results screen keeps the old battle list; road places are numbered linen on posts (no gate, well or tower
  drawn); on a sideways phone the raid's label touches the home gate.
- [x] Outside judge, same nine menus after the camp: 4 of 10 again, 7 of 9 "app". The company turned from app to game ("painted by one hand");
  the road stayed an app because it was a picture inside a page, so it now fills the screen.
- [ ] Phone 320 wide: the status line is cut ("Enemy 1957/1...") and a two-line chapter name runs under it.
- [ ] The status line touches the pause and food buttons in chapters 5 and 6 at 393 wide.
- [ ] Landscape camp: the next-goal line runs under the lamp rail.
- [ ] Battlefield signs (food, pause, Gather, Supplies, status, camp labels) are still flat green pills.
- [ ] The company on the field: identical guards, and the rival wears our clothes in red.
- [ ] Not photographed yet: the five story routes in battle, new timeline, import, damaged save, expedition result, a finished chapter 6.
- [x] Outside judge on the same nine menu screens, same words: 4 of 10 before the second pass, 4 of 10 after; "app" for 8 of 9, then 7 of 9.
      Stopped: loop, because two repaints gained nothing (W14). Cause: the material changed, the shape did not. They are still lists, forms and
      paragraphs on a page; only the title, where the player stands in a place, reads as a game.
- [ ] **Next, the bigger step: the camp is the menu.** The things in the camp do the work where they stand: the storehouse fills when it is
      improved, the company stands in line and a troop steps forward to be hired, the road is walked on the painted valley, a card is drawn from a
      chest. A page opens only for the story and the settings. Prove it on two places (company, road) and judge those before building the rest;
      go on only at 6 of 10 or more and "game" for both.
- [x] 2026-12-23 blind player (round 2): a soldier's sign had no close mark and nothing outside it answered (a shipped trap, from the camp change). Fixed: a close mark, back to where
  the player came from; a test holds every camp window to one way back; the photo script fails if the mark is covered.
- [ ] Same player: the fight stands still for an order and nothing says it is waiting; camp troops are giants cut by the bottom bar; guards are copies; battle 1 is won with one card.

- [x] 2026-12-23 Round 2, three blind players: the held field was silent (the line now says it waits and points at both gates, never naming an order) and one tap on a locked card mid-fight spent 400 coins (now two taps). Open from the same round: fighters small and identical, menus read as forms, level 2 looks like level 1, no reason for the war, Ease of use 3-5.
