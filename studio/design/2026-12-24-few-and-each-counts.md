# Few, and each one counts (turn 2, round 2, 2026-12-24)
State: OUT on paper, by measurement; what it was for is solved without it (see Look back).
Met at: `studio/play/2026-12-24-12-06-p3.md`, 90 s, the first crowd at the gate.
Proof, one fact: 3 of 3 new players say how many fighters each side had at one moment they choose, and what one of them did.

**IDEAL**
*Identify.* 35 of 48 after round 1: 8 5 4 5 4 4 5. Six of six players of this turn name the heap.
*Define.* `scripts/qa-gate/heap.ts`: a fighter counts when more than half of them is drawn inside a friend. 43%, 28%, 53% in battles 1 to 3. Root cause: up to 13 bodies a side, 30 to 46 points wide, on 145 points of road. Room and staggered rows leave 16, 22 and 40%.
*Explore.*

| Way | why it wins or loses |
|---|---|
| A. At most four a side on the road; a card costs three times as much and sends one worth three; the enemy's waves in the same measure | every tap is an event, every loss is seen; the drawings stay as the owner chose |
| B. The camera closer, following the front | shows half a road, and both gates are what the game is about |
| C. Smaller fighters | the owner chose them big and chubby; and small things are harder to read |

A. B may come after it. C is against the owner's look.
*Act.* The same battles with four a side and three times the worth: does the heap fall under 10%, and do the hands of battle 1 still win and lose as they do? Then plain numbers in the game, no new drawing. Then three players.

**/better.** Pro: cuts the count until each unit can be named, then gives it weight. Rawest: the frame at the gate where every player stopped. Method: one number, the heap; one rule, four a side. Shown right by: the fact above.

**Devil's advocate.** 1. "Three times fewer taps is three times less to do": true, and players already say they tap and wait. So a tap must be worth thinking about: who, and when. 2. "Four a side is a duel, not a war": the village has a small company, not an army; the text says so. 3. "It upsets every number in the game": all six chapters. So chapters 1 and 2 first,
and the rest only if the fact holds.

**Look back (`scripts/qa-gate/few-trial.ts`, `heap.ts`).** With four a side the heap got worse, 50% to 83%: fighters who reach the enemy stop at one spot, however many they are. So the count was never the cause, and "what is left is the number of bodies" in the note before this one is wrong.
The cause is places. Tried in the rules, places for everybody took the heap to 0 to 2% and made battles drag or never end; so they are given in the drawing only (`src/view/road-places.ts`): rows like bricks, nobody drawn in the place of the friend ahead, the one who strikes keeps his spot.
| drawn mostly inside a friend | battle 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| before | 43% | 28% | 53% | 10% | 16% | 56% |
| now | 0% | 3% | 5% | 2% | 4% | 5% |

Same drawings, same rules, same results of every battle. Next: three new players; the fact to hear is a number of fighters, not a heap. Picture: `studio/play/evidence/2026-12-24-turn-2/one-body-in-one-place.jpg`.
