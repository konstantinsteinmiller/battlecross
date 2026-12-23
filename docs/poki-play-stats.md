# Reading the play stats in a Poki Player Fit Test (#Analytics-1)

Every Poki build reports where its sessions go through `PokiSDK.measure`
(`src/game/playStats.ts`). The rows show up in the test's **Events** table in
Poki for Developers. Nothing has to be switched on: any Poki build from this
version on sends them, in every playtest and Player Fit Test.

## How to read a row

The Events table shows one row per **category · what**, with these columns:
Gameplays, Started, Completed, Failed. It only shows the actions `start`,
`complete` and `fail`, so every figure is put into the row's name (a bucket),
and each moment is sent as a `start` with its `complete` straight after it.
That means:

- **Gameplays**: the number of sessions that sent this row at least once (for
  example, sessions that fell in the Hollows at least once).
- **Started**: how many times it happened across all sessions (for example,
  every fall in the Hollows).
- **Completed**: the same as Started for every row except `level`.
- The **Left** column does not mean "quit here". Use the `quit*` rows for that.

Sort by Gameplays to read a funnel from top to bottom.

## The rows

A **scene** is what the player is in. It is a zone (`plains`, `hollows`,
`woods` …), one of the story's set pieces (`intro`, `descent`, `undercroft`,
`assault`, `party`), a town (`sunford`, `oakhaven` …), the colosseum (`arena`),
or a fight on the road (`encounter`, `siege`). The world map is not a scene.

| Category | What | Answers |
|---|---|---|
| `level` | `<scene>`: start, then complete (won) or fail (lost or left) | The per-level funnel. Started = visits, Completed = wins, Failed = defeats and retreats. A start with no complete or fail means the session ended inside the level. Towns and films have no `level` row. |
| `scene` | `<scene>` | Every scene entered, films and towns included. Gameplays = sessions that reached it. |
| `death` | `<scene>` | Every fall of the hero, counted even when Second wind gets him up. Started / level Started = deaths per visit. |
| `death_cause` | `<scene>:boss`, `:elite`, `:foe`, `:hazard` | What killed the hero. `elite` covers elites and champions. `hazard` is anything with no enemy behind it: traps, pools, blasts. |
| `session_deaths` | `n01` … `n10`, `n11+` | Gameplays of `nXX` = sessions with at least XX deaths. |
| `first_input` | `<scene>:s00-01`, `s01-03`, `s03-10`, `s10-30`, `s30+` | Seconds from the start of the scene to the player's first move, tap, key or skill. The scene's own clock is used, so a hero choice or a lesson that pauses the fight does not count. If `scene` Started is higher than the sum of these, some visits never got an input. |
| `level_time` | `<scene>:m00-01`, `m01-02`, `m02-04`, `m04-08`, `m08-15`, `m15+` | How long a level took, whether it was won, lost or left. Time with the tab hidden is not counted. |
| `level_cleared` | `<scene>:p000`, `p001-024`, `p025-049`, `p050-074`, `p075-099`, `p100` | How much of the level's main chain of packs was beaten when the level ended. This replaces the brief's "capsules connected": Battlecross has no capsules. |
| `hero_level` | `lv02` … | Hero levels gained in the session. Gameplays = sessions that reached that level during the session. A returning player's starting level is not counted. |
| `quit` | `<scene>`, or `map` | The scene the page was left in. |
| `quit_at` | `<scene>:<phase>` | What was going on: `fight`, `boss`, `explore`, `won` (zone won, not yet left), `down`, `second_wind`, `results`, `talk`, `menu_<window>`, `town`, `film`, `loading`, `ad`, `map`, `map_<window>`. |
| `quit_spot` | `<scene>:c<i>of<n>` | Which main pack of the level the hero was nearest to (zones only). Layouts change from visit to visit, so this is used instead of coordinates. The exact metres are in the customEvent copy. |
| `quit_level_time` | `<scene>:<m bucket>` | How long the scene had been running at the leave. |
| `quit_time` | `<m bucket>` | How long the session had been running at the leave. |
| `quit_peak` | `<scene>` | The furthest scene of the story the session reached (`intro` → `plains` → `descent` → `undercroft` → `sunford` → `assault` → `hollows` → `party` → `woods` → …). This is the "highest level reached". |
| `quit_deaths` | `n00` … `n11+` | Deaths in the session, counted at the leave. |
| `step` | `<scene>:<beat>` | A beat of the story's first scenes (`intro`, `plains`, `descent`, `undercroft`, `sunford`, `assault`, `hollows`), sent once a session the moment it happens. Gameplays = sessions that got there, so sorted by Gameplays the rows of one scene read as its funnel. Beats: the intro's `pick-shown` (the hero pick on screen) and `pick` (a hero picked), `shown` / `shown-late` / `shown-slow` (the scene was on screen after under 3 s, 3–6 s, or more), `no-build`, `film`, `done`, `skipped`; in a level `dummy`, `chest1`…, `pack1`…, `rune`, `gate-key`, `cage-key`, `trap`, `mimic`, `lesson-dodge`, `lesson-bash`, `lesson-potion`, `lesson-bag`, `lesson-hop` (the cart ride's hop pressed at its stop) or `lesson-hop-missed` (the stop ran out after 3 s and the cart hit the obstacle), `level<n>`, `boss-<kind>`, `won`, `lost`; the Undercroft's `under-brazier`, `under-cartStart`, `under-cartEnd`, `under-warden`, `under-won`; the siege's `tower<n>`, `breach`, `sally`; the Hollows cart's `ride-leap`, `ride-clear`; Sunford's `arrive`, `mara` (the elder walked up with the Goblin King, the first day) and `gate` (on from Sunford to the Hollows' gate); anywhere `talk-<npc>`, `menu-<window>` and `map` (the map opened from that scene). |
| `alive` | `m01`, `m02`, `m03`, `m04`, `m05`, `m06`, `m08`, `m10`, `m12`, `m15`, `m20`, `m30` | A heartbeat: the session has been in view that many minutes. Gameplays of `m05` = sessions that played 5 minutes, which matches the fit test's curve without relying on the leave row. |
| `player` | `new`, `returning` | One row per session, once the save is read: a brand-new save, or one that has played. Sizes the traffic outside a fit test. |
| `load` | `s00-05`, `s05-10`, `s10-20`, `s20-40`, `s40+` | Seconds from the page's start to the end of the loader. |

## Why the beats and the heartbeat exist

The 0.12.2 fit test (#Event-Analysis, `reports/event-analysis-report.html`) showed that the leave rows arrive for only about one session in six: a leave is sent on `pagehide`, which an iframe on Poki often never gets. The `step` and `alive` rows are sent while the player plays, so they arrive for every session, and the first level's funnel can be read beat by beat.

### The first level's numbered rows (#277)

In the first level the main beats carry a number, so the rows sort in the order a player meets them and the drop between two neighbours is the share lost there:

| Row | The beat |
| --- | --- |
| `plains:01-dummy` | The training dummy knocked down (it stands first on the road again). |
| `plains:02-chest` | The first chest opened, a little north-west of the dummy (its blade put on). |
| `plains:03-guard` | The dying caravan guard has said his "Raiders… north…". |
| `plains:04-dog` | The stray dog has come down the road and the hero has asked it "Where do you come from?". |
| `plains:05-cagepan` | The teachers' cry for help and the view's pan to the cage (after the dog, in the corridor north). |
| `plains:06-pack1` | The two goblins of the second room beaten. |
| `plains:07-nettle` | The road teacher's skill taken from her card ("Take Shadowstep", one tap); she waits in the corridor behind the goblins. |
| `plains:08-shaman` | The goblin shaman of the tall grass beaten (the thorn hedges wither). |
| `plains:09-dodge` | The dodge lesson on the trapdoor (the world slows to a tenth of its speed; the roll goes backwards). |
| `plains:10-raiders` | The ambush (the trapdoor and the three raiders) beaten; the first level-up comes with its second raider. |
| `plains:11-archer` | The archer behind the cart beaten (he shoots over it from the moment it comes into sight; the row goes out as he falls). |
| `plains:12-strafe` | The wolves woke and the drake strafed them (three burn). |
| `plains:13-wolves` | The wolves beaten. |
| `plains:14-hat` | The golden chest of the wolves' den opened: the Hedge Mage's Hat, put on at once. |
| `plains:15-gate` | The four before the palisade beaten (it lowers by itself). |
| `plains:16-chief` | The bandit chief beaten (level 3 with the last of his crew, for a hero who beat everyone on the way). |
| `plains:16b-free` | The Bandit Chief's offer (#286) answered "Free the teachers". |
| `plains:16b-deal` | The offer answered "Sell them to the Syndicate": 750 gold, the cage's people gone, no Undercroft. With `16b-free`, the split of the first choice. |
| `plains:17-cage` | The cage opened (its key flies from the Chief's drop into the lock). |
| `plains:18-victory` | The level won. |
| `plains:19-learn` | A skill learned from the camp's three cards. |
| `plains:19b-blood` | On the deal only: Doctor Sangrel's first lesson taken from his card (he walks in from the exit gate). |
| `plains:20-out` | The way out taken (the gate in the north rim, the light, "Leave"). |

Renumbered on 2026-12-12 for the first level after the owner's notes on 0.14.x (the old first rooms, the dog, the shaman, the archer, the den's hat; the opening on the cage, the goblin rush and the chest thief are gone): rows of 0.14.1 to 0.14.3 read `01-opening` … `16-out`. Renumbered again on 2026-12-08 (#Event-Analysis round 3: the opening on the cage, the chest thief; the cut to the cage from the trapdoor is gone): rows of 0.14.0 and earlier read `01-pack1` … `15-out`. Renumbered on 2026-12-05 for the new first level (the rush at the landing, the chest and the dummy after it, the drake's strafe, the palisade without a key, the cards in the camp): rows of 0.13.2 and earlier read `01-dummy` … `11-victory` in the old order and do not line up with these.

Unnumbered rows of the same level say what the player saw, not what they did: `plains:drake1` (the drake's shadow swept over, at about 0:08 of play; it sets nothing alight there any more), `plains:drakeRaiders` (its shadow again as the trapdoor's raiders come out), `plains:drakeLand` (its shadow passed over the cage at the victory, toward the Hollows), `plains:wolfScare` (the wolf and the pup pounced out of the trees the moment the trapdoor's last raider fell), `plains:balloon1`, `plains:bolt2` and on (each surprise of the quiet stretches, numbered in the order they came, at most three). `plains:idle-walk`: a hero left 4 s without input after the rush set off to the goal by himself (sent once). The middle of the level, split for #Event-Analysis round 4 (C), each sent once: `plains:fight-<pack>` (the pack woke: the fight was seen; `<pack>` is `pack1`, `raiders`, `wolves`, `key` or `chief`), `plains:long-<pack>` (that fight was still on 20 s of play after it woke), `plains:walk-<next>` (after the raiders, the wolves or the key's four fell, the hero set off 6 m toward the next: `walk-wolves`, `walk-key`, `walk-chief`) and `plains:idle10-<last>` (10 s with no input, no fight and nothing open after `<last>` fell and before the Chief: a player who put the game down). `plains:dodge-missed`: the dodge lesson's slow motion ran out without a roll (the hatch gave way under the hero, or the charge landed). The heartbeat (`alive`) is unchanged.

The bridge under the archers' ledge (#279, between `06-pack1` and `07-nettle`; rows since the build after 0.14.5), each sent once: `plains:gorge` (the hero stepped onto the bridge and the archers began), `plains:lesson-gorge` (the first volley's slow motion with the dodge button lit was shown: only to a player who has not learned the dodge), then one of `plains:gorge-roll` (he rolled as the first volley flew), `plains:gorge-hit` (it struck him: 8 % of his health) or `plains:gorge-clear` (it missed him without a roll: he stood behind the crates or had walked out of its line). How the archers were met: `plains:gorge-step` (he stood on the ledge without walking up the ramp: Shadowstep), `plains:gorge-climb` (he walked up the ramp); a blow from below that lets them go sends no row of its own; `plains:gorge-out` (both archers are down). `gorge` without `gorge-out` and with `07-nettle` after it is a player who walked on past them.

`plains:raider-pit`: the trapdoor took the first raider with it (the hero had rolled off the hatch in time, so he fights two, not three; #Event-Analysis round 5, C). `plains:down-<where>`: the hero fell on the first level, and where: `<where>` is the fight nearest him as it happened (`pack1`, `shaman`, `raiders`, `wolves`, `key`, `chief`, `gorge` for the ledge's archers, `archer` for the one behind the cart, `side` for another pack off the road, `road` when no foe was awake). It comes with `plains:lost`.

The owner's notes of 2026-12-16 (rows since the build after 0.16.0), each sent once: the optional bear across the river, south out of the
room of the four with the key: `plains:bear-seen` (the hero stood on the river's south bank under her den, where the view leans
over the water to her and her cub asleep), `plains:bear-way` (he walked into the corridor to her den, past the dead goblins and the
wolf at its mouth), `plains:bear-fight` (she woke: he came into her den), `plains:bear-cub` (the cub was killed while she lived: her
12 s rage), `plains:bear-down` (she was beaten) and `plains:bear-ring` (her golden chest opened: the Den Mother's Ring).
`bear-way` / `bear-seen` is how many who saw her went; `bear-down` / `bear-fight` how many who fought her won.
The gnomes' pocket across the river north of the dummy (#294), each sent once: `plains:gnomes-seen` (the hero stood on the bank at
the bridge's foot, where the view leans over the water to the three at their ore and the overseer), `plains:gnomes-bridge` (he
crossed the bridge), `plains:gnomes-fight` (the overseer woke), `plains:gnomes-free` (the overseer fell: they thank him and run)
and `plains:gnomes-ore` (he picked up the first of the two heaps of ore they left). `gnomes-bridge` / `gnomes-seen` is how many who
saw them went over; `gnomes-free` / `gnomes-fight` how many who fought him won.
`plains:stash`: the silver chest east of the wolves' den opened (a common piece; the den's pack now lies at the den's north end).

The Goblin Hollows (rows since the same build): `hollows:hollows-soft` (the hero fell under 70 % of his health: the three soft minutes began, enemy blows 30 % lighter and nothing that hardens foes in force; a visit without the row was never that hard on him), `hollows:hollows-soft-end` (they ran out with the visit still on) and `hollows:hollows-windrunner` (the hero took Gale Arrow from Sefa Galewing in the entrance hall).

## When a leave is reported

A leave is reported when the tab goes out of view (on a phone this is the only
signal that can be relied on) or when the page is unloaded. Each time, it is
reported once. If a player switches away, comes back and leaves later, the
session sends two leaves, so a session can appear in more than one `quit` row.
Read `quit_peak` and `quit_time` with this in mind.

The rows are handed to the SDK during `pagehide` (checked in a real browser).
Whether Poki's SDK gets them sent before the page is torn down is on Poki's
side. If the `quit` rows' total Gameplays is much lower than the test's
player count, some leaves are being lost.

## The same data with exact numbers

Every moment also goes through `track()` (`src/use/useAnalytics.ts`). It
reaches Poki as `PokiSDK.customEvent('Battlecross', <event>, {...})` with
exact seconds, metres and the killer's kind. The events are `scene_start`,
`scene_end`, `first_input`, `hero_down`, `level_up` and `quit`. Poki's
dashboard does not show customEvents. They are there if Poki can export them.
In a dev build, `window.__analytics()` lists them for the current session.
