# Every battle asks (turn 2, 2026-12-24; began as "ground that is won and kept")
State: OUT, by its own kill rule (three new players, 15:15). The rule stays in the code, switched off (`SIGN_CHAPTERS.last`); the rough is on the branch `wip/battle-2-asks`, not for main. Source: three blind players of 12:52 (`studio/play/2026-12-24-said.md`), `scripts/qa-gate/where-the-fight-is.ts`, `scripts/qa-gate/ground-trial.ts`.
Met at: `studio/play/2026-12-24-09-46.md`, 90 s, the second battle.
Proof, one fact: 3 of 3 new players say, for one sign of battle 2, what they saw and why they answered as they did, with no banner naming the button.

**IDEAL**
*Identify.* Middle of three: 8 4 5 4 4 4 4 (Atmosphere, Challenge, Fairness, Interface, Fun, Reward, Ease). Two of three stopped in battle 2 with the enemy gate "still 264/264".
*Define.* Sixty simulated fights a hand. In battle 2 nobody who starts with no coins ever hurts their gate: 0% won, by spamming or by answering every sign (true only without coins: see Root cause). The front turns 4 to 6 times in 72 to 85 seconds and nothing of it stays. A player's minute leaves no mark they can see.
*Explore.* (a) Three stones on the road: drive the others past one and it is yours, your soldiers set out from it. (b) Their gate loses a piece for each wave broken. (c) Tune battle 2 down: easier, still no mark. (a) first, because the mark is on the field and asks "press on or dig in?".
*Act, trial 1.* (a) as written, forty to sixty fights a hand: whoever takes the first stone wins everything. Spam goes from 0 to 100% (bread from stones or not), 43% when they start with two stones of their own. Advance at every chance 90%, hold at every chance 93%.
The hand that "reads the ground" does worst (23 to 78%) because it was written to send archers 45% of the time and archers are the weaker buy here: a fault of the trial, not proof about the rule. Next trial: the same buying for every hand, only the orders differ.

**/better.** Pro: a tug of war needs a rope that pulls back, so what is won must cost something to keep. Rawest: the front's place second by second, not the win share. Method: one rule at a time over the real battle, then plain shapes with three players. Shown right by: the fact above.

**Devil's advocate.** 1. "Kept ground snowballs": it did, at once. So a stone has to be held by somebody who then does not march, or the next stone must lie further from bread. 2. "Three more things to read on a field that already has too many signs" (3 of 3 named the banners): the stones replace the
banner that names the button, or this is not built. 3. "The owner chose the look of the troops": nothing here touches how they are drawn.

*Act, trial 2* (every hand buys the same, guards and one archer in four; the enemy starts with two of the three stones; a stone won is where your next soldiers set out; sixty fights a hand):

| Battle 2, no coins | today | with ground |
|---|---|---|
| sends only, never an order | 0% won | 2% |
| holds at every chance | 0% | 33% |
| reads the signs | 0% | 38% |
| advances at every chance | 0% | 48% |
| stones won and lost in a fight | none to see | 3 won, 1 or 2 lost |

What it gives: a mark on the field in every fight, a fight that sending alone does not win, and one that orders can. What it does not give yet: a reason to hold rather than advance. Giving a held stone cover (.7 to .15) or a little bread moves nothing apart (bread .05 lifts all three to 55 to 63%).
The rule goes to plain shapes with three players for the mark. The order that is right waits for the charge: a rider let through behind an advance should cost the stone, not only the gate.

**The outside judge on (a)** (Gemini, before any code; three real frames and the numbers): kill it. "The open road between the two cottages is barely four sprites wide." Measured after: 145 of 390 px between the gates, a fighter about 50. True, and three stones do not fit. (a) is out.

*Act, (b), a part of their gate for each broken wave* (`scripts/qa-gate/wave-trial.ts`). The mark comes, the choice does not. Today's battle 2, one hundred fights a hand:

| won today | no coins | 490 coins spent on archer, bread, gate | 463 coins on bread and gate |
|---|---|---|---|
| sends only | 0% | 0% | 38% |
| Hold every time it lights | 0% | 59% | 100% |
| Advance every time it lights | 0% | 19% | 94% |
| reads what comes, never wrong | 0% | 1% | 87% |

**Root cause.** Battle 1 speaks in signs: a rider lifts his mace, a thrower climbs the gate, and reading decides (one order always 0%, right 3 times in 4 64%, always right 100%). Battle 2 has one rider at 22 seconds and no signs. What was bought decides it, and after that one order pressed
whenever it lights: that beats a perfect reader in every column. The game teaches reading in its first minute and rewards not reading ever after. (Two versions of this paragraph were wrong today: "nobody can win battle 2" came from a simulation without coins, "reading adds nothing" from reading hands that a slip in the script
never let act. The advisor found the second.)

**(c), chosen: every battle asks, and one rule marks it.** *Whatever you stop, a rider, a thrower or a whole wave, takes one stone off their gate. Seven stones.* A sign answered wrong takes a third of ours.

The outside judge on (c) (Gemini, before it was built): "your guards are wallpaper". Taken: Hold needs somebody at the line, as before; a thrower is driven off only when the line has come to the middle of the road. "Coins should buy margins that pay only on a correct read". Taken: a miss costs a fixed
third of a gate without upgrades, so a stronger gate forgives more. And a sign answered right brings four loaves: without them everything hung on a free bread button one player of three ever pressed (slow hand 12% and not 66%). Loaves for broken waves too were tried and taken out: sending blindly then won 82% for who had spent 463 coins.

| won, battle 2 as built (hands of `tests/every-battle-asks-2026-12-24.test.ts`, 100 fights each, guards only) | no upgrade | one gate level (40 coins) | bread 4, gate 2 (463 coins) |
|---|---|---|---|
| sends only | 0% | 0% | 15% |
| Hold every time | 0% | 1% | 0% |
| Advance every time | 0% | 0% | 58% |
| slow (first answer after 3.5 s), right 3 times in 4, never finds the free bread | 66% | 72% | 97% |
| the same, takes the free bread | 73% | 86% | 89% |
| right 9 times in 10 | 95% | 96% | 100% |

Not solved: who puts all 463 coins into bread and gate and only ever presses Advance still wins 58% (today 94%). The numbers stop here; three players say the rest.

- The banner names the button only in battle 1. From battle 2 the sign alone is shown, on the field.
- Battle 2 brings one new question, so it is not battle 1 again: **a pair**. A rider before his gate and a thrower up on it, together. The rider strikes first, so Hold, and then at once Advance. It needs no card from Camp: a player who never found the shop is not walled (first column). (First idea, a wall only an archer
  breaks, dropped: the archer costs 150 coins.)
- Battle 1 keeps its rule as it is: its gate falls when the four signs are answered and the line gets through. The stones start in battle 2, where they are the new thing to see.

**/better.** Pro: teaches with one sign, tests with it, then twists it; never drops the verb the player just learned. Rawest: the frames where players stopped (099, 112) and the share of fights each hand wins. Method: one switch over the real battle, hands that err like people. Shown right by: 3 of 3 new players say what a sign in battle 2 asked of them, with no banner on screen.

**Devil's advocate.** 1. "Four riddles with two answers is a quiz, not a battle": the strongest attack. A guesser wins about a third, one order always wins nothing. The troops still matter: Hold needs somebody standing at the line, and broken waves are two or three of the seven stones. If players say "I only pressed the lit button", (c) failed.
2. "Reading the answer off the screen is not a puzzle (G3)": so the banner goes from battle 2; the sign is a body doing something, not a sentence. 3. "It hides the economy": true of the first version, answered by the forgiving gate: 40 coins lift a slow player from 64 to 77% (before the loaves), and one order still wins nothing. The pull to go shopping still gets weaker while 2,500 for moving camp was already called a wall. Open, and the first thing to ask the three players: what would you buy, and why.
4. "Hands in code are not people": the 3-of-4 hand is a guess at a person; only three players settle it.

**Look back (three new players on the plain version; words in `studio/play/2026-12-24-battle-2-asks-said.md`, picture `studio/play/evidence/2026-12-24-turn-2/battle-2-asks-rough.jpg`).** Proof asked: 3 of 3 say what a sign of battle 2 showed and why they answered. Got 0 of 3. Two met the
signs, both knew the slinger from the written line, pressed Advance because the page of the loss had said so, and "couldn't see whether he came down"; the third fought another battle. First wish to stop: battle 2 for two of three. The pile of stones was "sacks", "a barricade", "dropped weapons or bones".
Middle scores 8 5 4 5 4 4 5 = 35 against 33 before: inside chance.
What the simulation could not know: a person cannot answer what a person cannot see. The hands in code read `signs.now`; the players had 145 points of road under a heap of bodies. Six of six players in both rounds name the heap ("a mush of overlapping bodies", "clones", "clumped"). So the picture of the fight comes before any rule about reading it.
**Next:** the heap itself, measured (`scripts/qa-gate/heap.ts`): one body in one place. Where a fighter stands is ours to change; how he is drawn is the owner's, and is shown to them first.

## The heap, measured (15:55, `scripts/qa-gate/heap.ts`; a fighter counts when more than half of them is drawn inside a friend)
| | battle 1 | battle 2 | battle 3 |
|---|---|---|---|
| today | 43% | 28% | 53% |
| more room in a row (22 to 40 units) | 41% | 26% | 53% |
| rows staggered like bricks, 16 points, and 70 units in a row | 16% | 22% | 40% |

Two tries, stopped (W14). Where they stand helps the first battle and not the next: a heavy is 46 points wide on 145 points of road, and up to 13 stand on one side. **What is left is the number of bodies.** Next note: few fighters, each one counted: at most four a side on the road, each worth about three of today's,
the same drawings, the same strength in all. It changes play, so it goes to paper, to Gemini and to three players in that order; it changes no drawing.
