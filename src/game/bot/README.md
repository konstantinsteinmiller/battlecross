# The training run (the bot that plays arc 1)

It plays the whole first arc, from wherever the save stands to the fall of the Dread Fortress, on a Dexterity build. It is a set of
rules read from the current state, tuned over whole campaigns; nothing in it is a neural net.

**Switch it on and off:** type `cmpnc` anywhere outside a text field, or tap the mute button thirty times in a row. It shows nothing of
itself and stops when the arc is done. Poki and Playgama builds do not contain it (`useAutopilotDoor.stub.ts`).

| Piece | What it does |
|---|---|
| `bot/plan.ts` | the head: next place, points, skills, gear, coins, the Windrunner, the story's answers. The dials are `POLICY` |
| `bot/level.ts` | the way through a level: chests, side packs, plates, keys, the finale last; what to do when stuck |
| `sim/bot.ts` | the fighting itself, shared with the balance tests (their reference player: do not change its defaults) |
| `autopilot.ts` | the hands: the same buttons and calls a player's taps reach, at a person's pace |

## Its tactics

- **Road:** the first place of the arc not won yet. Never one whose foes stand more than two levels above him (one level in the
  Frostlands and the Temple, which are tougher than their levels say): then it gains levels in the best place already won.
- **Beaten twice in a place:** it spends its coins and comes back a level stronger.
- **Points:** what the next lesson asks, then three in ten to Endurance, the rest to Dexterity.
- **Lessons:** every skill of the Windrunner, the Shadow and the Iron Monk. The Windrunner's master is met a few steps into the Goblin
  Hollows; missed there, Silverbridge is the first town after the Woods, for her test, its two swiftferns, and her lessons.
- **Coins:** the best Dexterity weapon of his level before all else (its price is kept back), its first three upgrades, the lessons, the
  gear, a flask more, then the smith with what is left.
- **Story:** the answers that help the build (`ANSWERS`): the King's ransom, the Oracle's Hourglass.
- **Scores:** a save it has played carries a note (`markTrained`) and posts nothing to any leaderboard.

## Training it

`tests/game/botCampaign.test.ts` plays campaigns without a screen, in virtual time (about 40 minutes of fighting in half a minute). It
uses the real levels, rewards, shops and decisions. It leaves out the walks on the map and in town, the set pieces and the first
level; it starts on the map after that one. A short run to the Whispering Woods is always on.

```sh
BOT_ARC=1 BOT_SEED=3 BOT_TRACE=1 npx vitest run tests/game/botCampaign.test.ts
BOT_ARC=1 BOT_POLICY='{"end":0.2}' npx vitest run tests/game/botCampaign.test.ts   # other dials
BOT_ARC=1 BOT_NOCARD=1 …   # the Windrunner by her test
BOT_ARC=1 BOT_SAVES=<folder> …   # the save after every visit, to go on from in a browser
```

Compare dials over at least eight seeds, and check the winner on eight others. Results of 2026-12-28, falls over eight campaigns (all
of them finished the arc):

| Points to Endurance / Skill | Seeds 1–8 | Seeds 11–18 |
|---|---|---|
| **30 % / 0 (in use)** | **0** | **1** |
| 20 % / 10 % | 3 | 5 |
| 30 % / 10 % | 5 | |
| 20 % / 0 | 2 | |
| 40 % / 0 | 3 | |

The table compares the dials on the bot as it was then. The finished bot, after the last fixes (the nearest town first, no town twice
between two levels, the way round the plates), on the dials in use: seeds 1–8 and 33–40 all finish the arc, one fall in each eight,
both in the Frostbite Tundra. A sweep before those fixes hung once (seed 23, to and fro before a plate in the Citadel); a run that
stands still now prints a `HANG` line with what he was at.

The level set-up in `tests/stubs/campaign.ts` follows `ZoneMode.create`; change the two together.
