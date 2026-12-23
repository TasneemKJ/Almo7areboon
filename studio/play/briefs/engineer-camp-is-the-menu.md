# Job: the camp is the menu (Almo7areboon, round 2)
Repo: games/Almo7areboon, branch `turn-1/two-signs` (PR #206). You are the only writer there. Touch no other repo.
Read first: AGENTS.md, CLAUDE.md, TODO.md section "Every screen, looked at" (the bullet "Next, the bigger step"), docs/UI.md or UI.md v1.1,
DESIGN.md's camp section, src/ui/camp-screen.ts, src/ui/evolution-screen.ts, src/ui/journey-screen.ts, scripts/look-all.mjs.

Why: a strict outside judge gave the nine menu screens 4 of 10 and called 7 of 9 "app". New paper and wood did not help (4 to 4): the shape
is the fault, a list of cards on a page. Pass mark: "game" and 6 of 10 or more on these two places.

Build two places only:
1. The company (hire and improve troops). The troops stand in line in the painted camp, drawn with the game's own troop pictures, feet on one
   ground line, each with a contact shadow. A tap on one: they step forward, and a small wooden sign planted beside them says name, one line of
   what they do, and one button (hire, or improve, with its price). A troop not yet owned stands back in shade, not greyed as a card.
2. The road (choose the next battle). The chapter's places sit on the painted valley as things (a gate, a well, a watchtower: use art the repo
   already ships), joined by a walked path; done ones have a lit lamp, the next one glows softly, later ones are in mist. A tap opens a planted
   sign with the name, the reward and one button to go.
No page, no card grid, no tab bar, no tiles in either. Everything the old page could do must still be reachable. The old page stays only as the
VoiceOver and keyboard path if that is the simplest way to keep every control a native button of 44px or more.

Limits: no new generated art and no downloads (list what art is missing instead). Never change prices, products, saves (`almo7areboon.save.v1`) or battle rules. Text: plain fusha
Arabic and English, no exclamation marks, no long dash, never the word "all" or "full" about a purchase. JS budget 540 KiB (now 535.9): if it
does not fit, remove code the new places replace; do not raise the budget. Never name a border picture through a CSS variable (WebKit skips it).
Tests first: a test in tests/ that fails on today's code (company and road render troops and places as buttons in the scene, no card grid),
then the change. Update UI.md (version, fact, check) and the recipe in the same commit.
Look: photograph both places with scripts/look-all.mjs or a small script like it, Arabic and English, 393x852, 320x568, iPad, landscape. Open every picture and
fix what is cut, colliding, floating or stretched. Save one sheet to studio/play/evidence/2026-12-23-camp-is-the-menu.jpg.
Commit by file name and push to the branch only when `npm test` says 0 failures. Do not merge the PR, do not touch main, no iOS build, no upload.
If something cannot be done, say so plainly; do not report a check you did not run.
Report, 15 lines or less: what the player sees now, commit id, test counts, the evidence path, what is unfinished, what art is missing.
