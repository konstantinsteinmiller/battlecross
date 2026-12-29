# Outstanding decisions and questions

Things only the owner can settle. Each has a default that is in effect until
answered. Answered items move to the decision table in
[`game-implementation-plan.md`](./game-implementation-plan.md) and are removed
here.

Last updated: 2026-10-19 (63 answered: D149).

## Needs an answer

### 8. Weak builds

A Chrono-Weaver-only hero and a late-game Aegis-only hero clear fewer zones
than the other classes. Buff them, or accept (the game is about mixing
classes)?

- **In effect:** accepted.
- **Recommended:** a small buff to Chrono-Weaver's damage.

### 9. Music

One code-composed soundtrack. Commission or generate authored tracks
(`sound-todo.md` lists the drop-in names)?

- **In effect:** code-composed.
- **Recommended:** listen first; authored tracks before the first big portal
  submission if it falls short.

### 29. GameMonetize leaderboard

The build makes no request to our Cloudflare Worker (GameMonetize
re-distributes the archive to many partner sites): it ships the baked board
like Poki (rank chip, no top-100 list, no names). Live board instead?

- **In effect:** baked.
- **Recommended:** keep baked.

### 30. GameMonetize ad order

The midgame interstitial runs on Continue / Retry after the result screen has
closed, never over it. Move it in front of the result screen on this portal?

- **In effect:** after, on Continue.
- **Recommended:** keep; the result jingle and loot reveal are not cut.

### 33. German and Dutch choice screen

"Dein Held" / "Jouw held" stay masculine before the player has chosen.
"Deine Heldin oder dein Held"?

- **In effect:** masculine.
- **Recommended:** keep; it is the neutral generic there.

### 34. Slavic small talk

Feminine variants cover what is said to and about the hero; idle town chatter
that never addresses the hero was left out.

- **In effect:** left out.
- **Recommended:** keep.

### 35. Nudges (#69)

In town, should the gate and the road out hop too when the player stands
about? The bag hops only when it holds an upgrade; should it also hop when it
is nearly full?

- **In effect:** neither.
- **Recommended:** add the gate; leave the bag as is.

### 36. Soundfont credit in the game

The boss music ("The Last Light") is rendered with FluidR3_GM samples
(CC BY 3.0): the credit is in `CREDITS.md`. Also show it in the game (a
settings or about line) or on the portal pages?

- **In effect:** `CREDITS.md` only.
- **Recommended:** one line in each portal's description; an in-game line if
  a credits screen ever exists.

### 37. Where "The Last Light" plays

It replaces the synthesized boss theme in every boss fight (a 45 s loop of its
driving sections). Keep it there, or use it elsewhere (the finale only, a
zone)?

- **In effect:** every boss fight.
- **Recommended:** keep.

### 44. Quality names (#90, D98)

Item tiers become quality names. Common, Uncommon, Rare, Epic and Legendary
fit five of the six tiers. What is tier 5 (orange) called?

- **In effect:** Common, Uncommon, Rare, Epic, Heroic, Legendary.
- **Recommended:** keep, or name another word for tier 5.

### 45. Gambler prizes and the hero's level (#91, #92, D113)

Every legendary needs hero level 28–30, every epic 17–20. A prize won at level
6 waits in the bag a long time.

- **In effect:** a random item of that quality the hero does not own yet,
  worn at its own level.
- **Recommended:** keep (a long-term goal in the bag).

### 46. The four secret classes (#86, D109)

- **In effect:** Windrunner (bow), Frostwarden (ice blade), Lightbringer
  (holy healer), Beastcaller (beast companions).
- **Recommended:** keep. Other options: Stormcaller, Bard, Iron Monk
  (decision report).

### 47. Where the memory gambler stands (#91, D110)

- **In effect:** the market of the new big town, Silverbridge.
- **Recommended:** keep.

### 48. The item battle: is the gambler's item shown? (#92, D111)

- **In effect:** its picture and quality show; its coin value is revealed
  only after both items are laid.
- **Recommended:** keep (fully shown, the player just lays the cheapest item
  that beats it).

### 49. A sharp world map on phones (#81, #94, D116)

The free Gemini app returns 1376 px. A full-screen map on a 3× phone needs
about 2500 px.

- **In effect:** paint it as four overlapping quarters, stitched to about
  2600 px, checked by the blur probe.
- **Recommended:** keep.

### 50. Where equipment is upgraded (#90, D99)

- **In effect:** an Upgrade button on the equipment page, in any town.
- **Recommended:** keep (a blacksmith to walk up to is the alternative).

### 63. The painted map landmarks (`art-todo.md`, world map landmarks)

Every place on the map now has a painted landmark. The towns and the early
wilds are the strong takes. The far wilds (tundra, temple, citadel, peak,
fortress, rift) are an interim take, flatter than the rest. The burned towns
are not painted yet. The account's daily image limit stopped the queue.

- **In effect:** all 18 painted landmarks ship. A burned town shows its
  burned drawing until `sheet-landmarks-ruins` is painted.
- **Recommended:** when the limit resets, run `pnpm art:desk` and queue
  `sheet-landmarks-wilds-2`, then `sheet-landmarks-ruins`. Optionally queue
  `sheet-landmarks-towns` again so Silverbridge's river loses its square-cut
  ends. To go back to the drawings, delete `public/images/landmarks/`.

Decision report for #78–#94: https://claude.ai/artifact/QkADooVg1f8ndUYurrpaYi

### 64. Longer levels and the way to the camps (#playtest-weakspots, report item 1)

Every level now has a short way between each two camps, wide enough to fight
in, with a small pack of two or three plain foes on it. That makes the walk
about 26–34 % longer. The Hollows end in a cart ride up a tunnel to the
King's hall. The chevrons lead to the next camp still standing; in the
Hollows they lead to the cart first, then to the King. Try Again keeps the
layout.

- **In effect:**
  - The Peak (the path round the mountain) and the Fortress (the castle) are
    not stretched: they are built to plans of their own.
  - The Crags stretch a little less, because their lava leaves little rock
    for the ways off the road.
  - A small pack stands two levels below the camps and never counts toward
    the camps beaten (at the same level they wore the reference bot down
    before the invaded Citadel's boss).
  - Decided: the zone badge reads "Goblin camps 0/4" in the Hollows ("Enemy
    camps" elsewhere), and the goal pill names the next camp to beat.
  - The chevrons show by themselves whenever no fight is on, and stop 7 m
    short of the camp. There is no pinned arrow at the screen edge to the
    boss.
- **Recommended:**
  - Decided: no pinned edge arrow for now. Watch the next playtest for players
    who still wander; if they do, add it then.
  - Stretch the Peak and the Fortress by hand in their own layouts, if their
    playtests still read short.

### The first level's bear, den and dog (owner notes of 2026-12-16)

Defaults taken while building them; overrule any.

- **The bear's strength.** "Mother Bear", an elite at level 2 (one over the level), 12 blows of the hero's to fall, a slam that
  knocks down and a charge. Her cub falls to one blow; killed while she lives, she rages 12 s (+50 % damage, +30 % speed).
  - **In effect:** as above. Watch `bear-down` / `bear-fight` on the next playtest; under half: fewer blows (9 or 10).
- **Her name.** "Mother Bear" (the cub: "Bear Cub"), in all 39 languages. Her ring: "Den Mother's Ring", uncommon, +3 Intelligence.
- **Her ring's art.** Painted (2026-12-16): a bronze band with an amber stone in a claw setting. A thin green crescent on its left rim is
  Gemini's; it reads as a highlight at bag size. Say if it should be re-rolled.
- **The dog.** It leads from the moment it meets the hero (after a one-second sit in front of him): to the bridge, then the cart,
  the palisade and the cage. It still keeps to his heel while a foe is awake beside him.
- **The silver chest east of the wolves.** An iron chest (the game's silver-trimmed one) with one common piece the hero does not
  own and a little gold.
- **The intro's fight.** The second fireball now always knocks the hero out, even mid-roll (a roll used to turn it aside and
  leave him standing through the film).
- **The rescue, 6 s (owner: "shorten the rescue scene to about 6 seconds too").** Every beat of the film plays at two thirds
  of its old second: the two heroes are on the field from their leap to the fade for about 6.1 s (it was 9.2 s), and the whole
  film after the knock-out is 8.4 s (was 12). The fight's music plays one and a half times as fast (200 BPM in place of 133),
  so every blow still lands on its drum; the gunslinger's cameo on the plains uses the same piece at its old speed. The
  wolf drags the hero off and the pack trots after its mistress 1.5 times as fast. "A few hours later…" holds 1.7 s on the
  black (was 1.9 s). The beast caller's second line ("Be rest assured!") comes 2.9 s after his first, so both are said
  before the fade in every language. Change: the factor (`FILM_K` in `intro/script.ts`, 2/3).

## Defaults taken in the playtest pass, overrule any

The full table is in `game-implementation-plan.md` section 6.

### The new first level and Sunford's first day (owner's batch of 2026-12-05): defaults chosen

- **The goblin rush at the landing** charges 1.6 s after the hero is up, or as soon as he has walked 1.4 m (a talk, a window or the
  hero pick does not count toward it).
- **The demo dummy** (the one that showed the Shield Slam before the rush) is gone from the new layout: the rush is the lesson. The
  second clearing keeps its dummy (to knock down, or skip by walking on north).
- **The camp's cards are paid now**, not a free gift: each card says "Learn" with its price. The Chief's purse is topped up so
  the hero can always pay for all three (the difference rounded up to 5 gold, shown as loot where the Chief fell).
- **Closing the cards without learning** still lets the knight's poster line play and the way out open: nobody is stuck in the camp.
- **The goal chip is hidden while the knight speaks** (from his thanks to the poster line), then reads "Leave the area" with the
  chevrons to the light.
- **"Find the prisoners" is skipped** on the new layout: the cut to the cage at the trapdoor shows them, so the chip goes straight
  to "Rescue the prisoners".
- **Nettle waits out any cameo** before she walks up to the hero.
- **The skill-taking foes' health multiplier is 1.9** (was 2.0): with the palisade opening by itself there is no walk to the key
  and back before the Chief, and one bot run in twelve lost at 2.0. 1.9 wins all twelve with the median at 28 % health left.
- **The cage opens from the Chief's drop on every first level**, the classic layout too: the key flies into the lock 0.55 s after
  it lands, wherever the hero is.
- **The drake is only its shadow** (owner's notes after the first build: the rig "looks shitty and moves abruptly", and the far
  circle that followed the hero was "stupid and distracting"). There is no rig and no circle. A dragon's silhouette (a wingspan of
  about 10 m, 34 % dark) glides over the ground only when the drake comes by to set something alight. Each glide is a straight
  line with a gentle bow, at 7 m/s; the wings beat twice, then it glides. It is drawn over the trees and the people it passes over,
  and the fire falls from above the picture. Its three glides:
  - **The 0:08 swoop** crosses the field from the side, a little up the screen from the hero, about 5 s, and sets a tree at the
    top of the picture alight.
  - **The strafe** crosses the wolves from the side the hero is not on and burns its three; the fight is held 3.2–4.6 s with the
    camera on the wolves.
  - **The farewell at the victory** replaces the landing (a shadow cannot land): it passes up the screen over the cage, roars
    above it, and is off toward the Hollows. The `plains:drakeLand` row now marks this pass.
- **Nettle is seen walking up** (owner: "appears out of nowhere"). The view sees about 8 m up the screen from the hero, 7 m to each
  side and only 4.5 m down; she used to come from the bottom when the hero stood by the cart (under a second on screen), or pop
  up beside him when the top had no room. Now she comes from the top, then the upper sides, then the sides, the bottom only
  when nothing else has 7 m of open ground, starting 8–10.5 m out. Her card opens 1.2 s after she has stopped beside him. Measured
  in the browser: 2.5 s on screen before the card.
- **The camp's first lesson is free** (the knight says so): while the card window is up and none is taken, each card shows its
  fee struck through and 0; the next ones cost the fee. The Chief's purse now tops the purse up to the two dearest cards (the
  cheapest is the free one at worst).
- **The chevrons lead to the way out's light** once the first level is won and the lesson taken (they stop 2.4 m short of it).
- **"[L] Leave":** the key sits inside the button, before the word.
- **The "accompany" chip** is shortened in every locale, as asked: "Accompany the teachers to town." / "Begleite die Lehrmeister in
  die Stadt." (the chip is not voiced).
- **The wolves after the trapdoor's raiders** (owner, 2026-12-07: "a small scare moment"): the moment the last raider falls, a
  grown wolf and a pup lie in the trees 8.5 m to the left and the right of the hero (just off the picture), a little up the
  screen. A snarl from both sides 0.3 s later; the wolf springs at 0.8 s, the pup at 1.15 s, each 0.7 s in the air, 1.7 m high
  at the top, straight through trees and boulders (nothing can hit them in the air), landing 1.3 m short of where the hero
  stood. A hero still there is bitten and knocked back (one ordinary blow each). Then they fight like any wolf. Nettle waits
  until both are down (the ambush's group clears only then). Its stats row: `plains:wolfScare`. It counts as one of the
  level's surprises, so the next timed surprise waits its usual gap after it.
- **The Undercroft's daylight pool** (owner, 2026-12-07: the light "weirdly turns off" after the mole): the fall in and the mole's
  peek stay fully lit; then the dark fades in over 1.4 s, but daylight through the hole they fell through keeps a wide pool lit
  where they landed (4.2 m fully lit, soft to about 8 m, a warm wash over it). Walking out of it leaves the lantern's small pool,
  as before. The dark used to show for the second of the fall, lift for the mole, then shut at once.
- **Mara's call**: she is moved, off camera, to about 6.5 m from the hero 0.9 s after the arrival and walks up; her lines start by
  4.6 s at the latest even if she is not there yet. Only her Goblin King topic plays (no greeting), then the window: green
  "Defeat the Goblin King" (straight to the Hollows, as the goal chip's tap) and blue "Stay in Town". Once per save.
- **The post-King window** keeps one button ("Into the Whispering Woods"); its title and text no longer mention two roads.
- **The step rows were renumbered** to the new order (`01-pack1` … `15-out`), so the way out is `plains:15-out`, not `12-out`:
  three new beats sit before it (the cut to the cage, the drake's strafe, the camp's learn). docs/poki-play-stats.md has the table.
- **Lazy first load**: on a fresh profile's first level, the rigs and views of the wolves, the four before the palisade, the
  Chief's pack and the caged teachers are built after the level is on screen (several at a time while the hero pick or a lesson
  holds the world, else one per quiet frame), and all at once if the hero gets within 32 m of any of them. The merge of the level
  into fewer draws waits until they are all built. `?lazy=0` (dev) builds everything up front, for an A/B.
  Measured 2026-12-05 (headed Chrome, dev server, 2 runs per arm): the far half is built while the hero pick is up, so play starts
  with nothing left to build in both arms. The long frames in the first 10 s of play are the same in both arms (12–17 over
  50 ms, p95 18–22 ms). They come from the rush's arrival and the swoop, not from the loading. A CPU profile shows those frames
  mostly idle on the main thread (the GPU or the compositor, not script). A production build had 6 frames over 50 ms, the worst
  233 ms. The drake's rig and the effects' ring and ground-mark shaders are now made at load; the ring used to compile on the
  rush's frame.

### 10. Dialogue presentation

Speech bubbles over heads with the world still running and the choices in a
list at the bottom, or a Gothic-style letterboxed camera with subtitles?

- **In effect:** bubbles, choices at the bottom.
- **Recommended:** keep; it reads on a phone.

### 12. Trading rules

Items stay unique, sell-back 25 %, merchants never run out of gold, same-visit
buy-back. Finite merchant gold or stock?

- **In effect:** unlimited.
- **Recommended:** keep.

### 16. Battle buttons on touch

Six skills fill three columns from the bottom-right (skill 1 nearest the
thumb), the two flasks sit on the row above, the dodge roll left of the
bottom row.

- **In effect:** as described.
- **Recommended:** play it on a phone and say if the flasks should be nearer.

### 19. Mana potion price

At the healer: 20 + 6 × hero level gold.

- **In effect:** 20 + 6 × level.
- **Recommended:** keep.

### 20. Over-levelled optional champion

Appears in 6–16 % of visits, by zone.

- **In effect:** 6–16 %.
- **Recommended:** keep; raise if players never meet one.

### 21. World map info card on desktop

It can cover a neighbouring place. Dock it in the table margin on wide
screens?

- **In effect:** over the map.
- **Recommended:** move it to the margin.

### 24. Three small gifts in conversations

Elder Mara 60 gold, Madam Ash 250 gold, a copper band from Tilly at
Charisma 8.

- **In effect:** in.
- **Recommended:** keep.

### 25. Sword thrust

It reads weakly when the hero faces away, so it is the rarer fourth beat of
the combo. Keep, or a third cut instead?

- **In effect:** kept, rare.
- **Recommended:** watch a fight and say.

### 26. Critical-hit impact size

Large when the camera is close. Calmer?

- **In effect:** large.
- **Recommended:** watch a fight and say.

### 28. Backdrops

Three paintings; the healer reuses the trade table, the character page the
satchel.

- **In effect:** three.
- **Recommended:** keep.

### 60. The first minute: five features that could make it addictive (#136)

Built for #136 now (the minimum you asked for): the three-plate puzzle, a new
gambler with a fast mini-game, the Shadowblade teacher stepping in after the
first two goblins, and the tutorial boss's arrow rain, spear line and gnome
helpers. Five bigger features that fit this game are proposed; none is built.
Pick any.

1. **The Lucky Stranger (a rolling first-hour "next reward" ladder).** A
   visible five-rung track in the HUD (kill 2 goblins, open the chest, pull
   the plates, win a round at the gambler, learn Shadowstep). Each rung pays at
   once and the next one is always in sight, so the first minute never has a
   dead stretch. *Why it fits:* the game already has goals, a coach and
   contracts; this chains them into one hook. *Cost:* medium; no new art
   beyond rung icons. *Risk:* feels like a checklist if the rewards are flat.
2. **Fishing with a lent rod (your idea, made a loop).** An NPC angler hands
   over a pre-given rod and shows one cast. Fishing is a timing mini-game
   (tension ring, three bite types); fish are visible only in the fish
   trader's window, sell for coins or trade for gear one tier above the zone.
   A "fish of the day" gives a first-hour bonus. *Why it fits:* Silverbridge
   has a river and quay; a calm counterweight to combat. *Cost:* high (new
   window, 12 fish, 12 icons, 2 NPCs, voice). *Risk:* must stay out of the
   tutorial's first 30 s or it splits attention.
3. **The Wager Totem (a risk-it streak on every pack).** After a pack dies, a
   totem offers "double or nothing": keep the loot, or fight a harder
   mirror-pack for twice the drops. Three wins in a row pay a chest of the
   next tier. *Why it fits:* the combat already has telegraphs and packs;
   it adds a choice per fight without a new system. *Cost:* medium. *Risk:*
   a loss must feel fair, so the harder pack needs its own preview.
4. **A companion egg in the tutorial.** A cracked egg lies behind the chest;
   it hatches after the boss into a small pet that fights beside the hero
   and grows with the number of zones cleared. *Why it fits:* the game has
   a mystery-egg idea in the playbook and strong creature art. *Cost:* high
   (pet rig, AI, save). *Risk:* a pet that blocks lanes or dies annoys.
5. **A dungeon-in-a-minute preview ("Glimpse of the Deep").** After the
   boss, a 60-second scripted run with every class's best skill unlocked
   (a taste of the late game), ending on a locked door that opens at level 10.
   *Why it fits:* #130's trailer-style intro shows the same idea in play;
   it answers "what is the rest of the game?" directly. *Cost:* medium;
   reuses skills and a fixed arena. *Risk:* power fantasy then a drop; keep
   it short and clearly labelled.

- **In effect:** none of the five; only the minimum set above.
- **Recommended:** 1 first (cheap, lifts retention at once), then 3, then 2.

### 61. Buffs do not stack, and the hero cannot buff anyone but himself and his minions (wiki support and buffer builds)

Found while measuring the Hymnkeeper Warden and Choirmaster Warlord guide
builds. Two gaps cap what a support or buffer build can be:

1. **Same-kind buffs take the strongest, they do not add.** Ballad of Valor
   (+30% damage), Banner of Victory (+35%), Command Focus (+50%) and Grand
   Finale (+15%) are all "damage up": a second one only refreshes the first.
   Only different kinds add (damage up plus Alpha Howl's enrage, attack speed,
   haste, defence). Songs are 13 s long on 18-22 s cooldowns, so the aura has
   gaps. The Choirmaster build works around it, but a "stack every buff" fantasy
   is mostly one buff.
2. **There is nobody to heal.** Heals and shields (Mending Light, Dawn Shield,
   Healing Power) only reach the hero; the area heals reach his minions. A
   support build is a self-healer with a court, not a team healer.

- **In effect:** as is; the guide says so in both entries.
- **Recommended:** let each buff kind stack to a cap (for example two sources,
  second at half strength) and add one party-wide cooldown skill that makes a
  minion untargetable or immune for a few seconds.

### 62. The item gap-fill: 105 new pieces, drop tables and strength versus endurance (items-gap-audit.md)

The audit found 105 empty cells in the line x slot x quality matrix and filled
each with a fixed piece (nine icon sheets, `sheet-items-fill-1` to `-9`, still
to be painted; the procedural icons stand in). Three things are the owner's:

1. **Bigger tables.** Every zone's chest table roughly doubled (7-10 pieces to
   15-19); the first finds are unchanged (a chest draws something the hero
   does not own yet), but collecting a whole zone takes longer. The Dread
   Fortress's boss now pays one of eight legendaries (it was four), so a full
   set takes eight finale kills. The Void Rift is untouched.
2. **Strength and endurance share heavy gear.** A plate that leads with
   endurance and carries strength serves both builds (as it always did); only
   weapons are split by what the blow scales on (END now has maces and axes at
   every quality). Strictly separate lines would need a twin of each heavy piece.
3. **Shops list more.** Armourers and weaponsmiths read the catalogue, so each
   shelf of a quality shows about twice as many pieces.

- **In effect:** as built.
- **Recommended:** keep; move a few Fortress boss legendaries to the Rift's
  boss if eight kills feels long.

## Needs an action from the owner before a submission

### A. Portal ids

Create the game on the remaining portals and put each id in its env / config
file: Poki (P4D), Playgama, Wavedash, Glitch.

- **Why it waits:** every id is blank on purpose (the predecessor's were
  removed). `pnpm deploy:poki` refuses to run without one. GameMonetize: done.

### C. The remaining release checks

Say "go" for them: the hydration proof against the built bundle and the
Playgama storage path, and CrazyGames / Playgama / Poki arms for
`scripts/portal-qa.mjs`.

- **Why it waits:** deferred work, listed in the plan.

Cover images for every portal (roadmap #1) are being painted.


## Samsung dark mode fix: what to verify on the phone

The fix is built and covered by tests, but only a Samsung phone can show whether it works on the real game. Deploy a
test build (not a portal), then on the Samsung phone with the browser's dark mode ON:

1. Open the build with `?samsungfix=0`. Take full screenshots of each screen below. This is the "before".
2. Open it with no query on a fresh profile (or Options > "Run the colour check again"). Play past the first fight; on
   the map or in the town the card "Quick colour check" appears after about 2.5 seconds. The two squares must look
   different (that is what dark mode does to the right one): tap "No, they look different". If they look the same on
   your phone, dark mode is not recolouring the page and the fix is not needed.
3. Open it with `?samsungfix=1` (forces the fix on and skips the card). Take the same screenshots. This is the "after".
4. Screens to capture, before and after: the hero choice; the opening fight HUD (health, skill bar, goal, top status);
   the pause menu and Options (the "Fix colours (Samsung dark mode)" select is there); the results screen; the world
   map and a place card; the town; a conversation bubble; the shop, the smith (forge), the alchemist, the bag, the
   skills page, the character page, the trainer; a toast; a tooltip (long-press an item).
5. What "after" should look like: identical to the game on a normal phone: cream pages with dark brown text, gold
   rims, blue ribbons, red and green buttons, bars with their real colours, shadows under panels and outlines round
   HUD text, icons and item art at their normal brightness.
6. Report anything still wrong with the screen name. Known gaps to look at first: inline SVG glyphs that follow the
   text colour (a few small icons), text underlines, anything shown in a video, and the colours of items that change
   while an animation runs (they are repainted when the animation ends).
7. Performance: play the opening fight for a minute with the fix on. If the frame rate drops compared with step 1, say
   so; the counter can be switched off in Options at any time.

## Afterplay phase 2 (invasion overlay): defaults chosen, change freely

- Once the afterplay is open, every zone is entered as its invaded version only (the campaign version is gone).
  Invaded zones open in the order of their level bands: Plains and Hollows at once, each next one when the one
  before it is won (flag `invaded:<zone>`). The phase 3 quest chain may replace this rule.
- Random map encounters in the afterplay use the invaded roster and band, and also pay the 2.2× XP.
- Until phases 4/5/7 add them, new enemies and bosses fight as stand-ins (hellhound = wolf, gargoyle = iron golem,
  harpy = wyvern, Chimera = Elder Treant, Elder Dragon = Void Lord, and so on; `STAND_INS` in `data/invasion.ts`).
- The pylon aura (+20 % damage) works on every enemy in an invaded zone, not only on "demons".
- The pylon chest is not a physical chest: when the last pylon falls, its gold (0.6× a finale purse) and one unowned
  tier-5 item spill out where it stood. There is no Demonglass yet (phase 8).
- The Reborn bosses keep their campaign names plus "Reborn" (the Ember Lord is "the Ember Lord Infernal").

## Afterplay phase 3 (story B0–B5 and the fort): defaults chosen, change freely

- B0 (the rift screams) is told on the world map, as a portrait conversation by the intro's storyteller with a
  red flash, right after the Rift is won (and on the next map for a save that beat it before the update). There is
  no in-zone camera cut yet.
- Any afterplay win of a zone counts as purging it once Scout Wren has spoken (flag `purged<Zone>`); phase 2 may
  narrow it to invaded visits. B3/B4/B5 follow the purges (Plains + Hollows; Woods at level 34; Outskirts at 38).
  B5 sets `siegeDue` for the siege (phase 6) to pick up; there is no story siege yet.
- Sunford, Oakhaven and Ironhold are overrun (ruins, two survivors by a fire, nobody to trade with) until both
  zones of their road are purged (Sunford: Plains + Hollows; Oakhaven: Woods + Outskirts; Ironhold: Crags + Mines),
  then rebuilt with shops a tier higher. No wandering demons in overrun towns (towns have no combat).
- Silverbridge's masters stay in Silverbridge (the "stays open" default); they do not move to the fort until B7.
- Rescued Sunford people (Aegis, Pyro, Shadow and Geo teachers, smith, peddler, both gamblers, healer; the
  herbalist at B4) work at the fort AND go home once Sunford is rebuilt, like the masters who teach in two towns.
- If Oakhaven fell, Elder Mara runs the fort (no new character), and the Syndicate's fence trades there.
- The fort's way to the map is the walled town's east gate; the south road stands for the siege gate.
- Scout Wren's bounties (errands) and the Mysterious Wanderer are not built yet (later phases).

## Afterplay phase 4 (the new enemies): defaults chosen, change freely

- Twelve new enemy defs; the thirteenth of §6, the demon pylon, is phase 2's and unchanged. All rank "normal".
- Looks are placeholder recolours of rigs that already pass the coplanar and budget tests: hellhound / frost
  hellhound = the wolf with the howler's back row turned into a glowing mane; gargoyle = a grey stone golem
  (the golem rig, not humanoid as §6 says: it reads as a statue); harpy and drake hatchling = small wyverns;
  corrupted treant = a treant in ash and bruise; sphinx acolyte = a sand-gold beast (cat-like); sea-demon and
  hydra spawn = recoloured naga (one head: the two-headed snake waits for the painted pass); centaur raider,
  cyclops brute, demon miner = humanoid looks (no horse body under the raider, no single eye on the brute yet).
- No enemy descriptions: the game has no bestiary text (only names), so only the 12 names were added, in every locale.
- The Rift's "every new mythic as a lone elite" (§4 note in `data/invasion.ts`) is NOT done: unclear whether it means
  the 12 new kinds or the 7 new bosses, and elite versions would need defs of their own. The Rift roster is unchanged.
- Numbers: the hellhound's leap leaves 3 s of burning ground (frost: slowing ground); the gargoyle wakes at 4 m
  and slams at once, and is not woken by its pack; the harpy flies off from a hero within 2.6 m; the cyclops brute
  reels 1.8 s after its slam and takes +50 %; the sea-demon dives for 2 s every 9 s; the hydra spawn splits once
  into two pieces at 40 % health each that pay no kill reward (like summons).
- Enemy barks for the new kinds: none (optional per the design).

## Afterplay phase 5 (Chimera, Centaur Warchief, Cyclops): defaults chosen, change freely

- Arena props (2 stone pillars, 3 hay wagons, 4 support beams) are raised by each boss's script as solid cells
  round its home when the zone loads (the kit's temporary walls, drawn by `WallRocks`, already standing, no
  quake), not laid by the zone generator. One cell each (1.5 m), always with open ground all round, never on
  or next to a chest. Wagons and beams break when charged into; pillars stand.
- The Wildwood's invaded finale is now a boss (the campaign's was the elite Elder Treant), so its invaded
  layout is laid as a boss arena and no longer matches the campaign's clearings. Outskirts and Mines keep theirs.
- Chimera: each head's glow is a coloured ring at the head's place plus the ground warning; a real glowing
  head on the rig waits for the painted pass. P2 pairs: each head owns a third of the ground round it (lion
  ahead, goat back-left, serpent back-right), two glow, the dark head's third is safe; the safe third never
  repeats twice running. No pairs after the tail is cut (30 %): only the lion and the goat are left.
- Centaur Warchief: a hay wagon stuns it in every phase, not only phase 3 (phase 3 adds the rear-up, 1.4 s,
  and makes it charge from any range instead of only when the hero is within 5 m). "Circles the arena at
  speed" (P2) is done as +30 % move speed with its usual keep-away; there is no scripted circling path.
  The rider is the Goblin King's saddle trick: a humanoid on a horse-coloured wolf body (placeholder).
- Cyclops: "only the eye takes damage" is a guard: every blow is cut to 20 % while the eye is shut. Before
  60 % the eye is also open while the eye beam burns (it fires from the eye); from 60 % only the dazes
  (missed boulder, beam slam) open it. A charge into plain rock staggers it 0.6 s with the eye shut.
  Blind (30 %): any hero movement that is not a dodge roll is noise, standing still is silent; a hero
  within 2.8 m is felt and fought as usual. Cyclops health is 6 × (not 9 ×) the boss base so the fight lands
  at about a minute for the reference player (the 80 % guard makes it tankier than its number says).
- Each boss shouts an intro, a line at each phase change and a death line (12 lines). The death line is
  sent as the boss falls (`combat.ts`, `DEATH_BARKS`).
- Boss unique drops (Chimera Mane, Tri-Fang, Warchief's Longbow-gun, Hoofbreaker greaves, Eye of the Deep,
  Beam-Splitter) are phase 8: no hook was added beyond the boss's normal finale chest.
- Balance finding, not changed: a geared Shadow at the top of an afterplay band kills any afterplay boss
  in about 5 s, the Reborn ones included (Frost Jarl Reborn: 5 s; Chimera 4 s; Cyclops 5 s). The other
  classes take 30-70 s. The phase 5 bot tests use Aegis, Pyro and Blood. Now addressed in part:
  see "Shadow afterplay balance" below.

## Shadow afterplay balance: fixed (boss-only damage cut)

Measured with the bot (geared, top of each afterplay band, seed 7; `tests/game/shadowAfterplay.test.ts`).
It is not an afterplay problem: the bot's gear stops at level-30 items, and the same geared Shadow kills
the campaign's Demon King in 4 s. The burst came from three things that stack:

- Dance of Blades put all eight strikes (Thousand Cuts: sixteen) into a lone boss, 300 % DEX each: about
  half the boss's health in 1.5 s, untouchable. Fixed: a boss takes one strike per dance. Packs are struck
  exactly as before. The tooltip claimed "{dmg}% in total", but the code dealt {dmg}% per strike (as GDD
  §5.2 says), so the tooltip now says "{dmg}% each. A boss takes only one strike." in all 39 locales.
- Attack speed and the crit multiplier had no cap, and #110 doubled the DEX and SKL points behind them.
  A geared Shadow swung 3.6-4.3x as fast for 3.5-4x crits (at the 75 % crit cap). New caps:
  `CAPS.attackSpeed` 1.8 and `CAPS.critMult` 2.5 (`data/attributes.ts`). A levelled-only build at 30 sits
  at 1.8 / 2.4, so the ungeared campaign Shadow is unchanged. These caps also hit the other DEX classes
  (geared Windrunner and Iron Monk were at 2-20 s; now 11-42 s) and trim Aether a little.
- Boss fight in seconds, Shadow, before → after: Chimera 4 → 7, Centaur 5 → 8, Cyclops 5 → 6, Frost Jarl
  Reborn 5 → 12, Sphinx 14 → 15, Leviathan 6 → 19, Void Dragon Reborn 4 → 22, Hydra 13 → 21, Elder
  Dragon 3 → 19, Demon King (campaign, geared 30) 4 → 7. Pyro for comparison: 28-93; Blood 40-87.
- **Decided (owner): a boss-only damage cut.** `SHADOW_BOSS_DAMAGE` 0.34 in `sim/combat.ts`: the hero's
  damage on a `rank: 'boss'` target is cut by the share of her active slots that are Shadowblade or
  Demonhunter skills (a pure Shadow kit deals 0.34x, a half-Shadow mix 0.67x, any other kit 1x). Normal
  enemies, champions and packs take the full blow, so campaign play outside boss fights is unchanged. No
  tooltip text changed. Boss fight in seconds, geared Shadow, capped → now: Chimera 7 → 22, Centaur 8 → 24,
  Cyclops 6 → 54, Frost Jarl Reborn 12 → 38, Sphinx 15 → 23, Leviathan 19 → 60, Void Dragon Reborn 22 → 61,
  Hydra 21 → 32, Elder Dragon 19 → 31 (mean 38 s). Demon King (campaign fortress, geared, top level) 7 → 32
  (Pyro 29, Blood 61, Aegis 68); ungeared, Shadow loses that fight before and after, as do Pyro and Aegis.
  Demonhunter (prestige): Leviathan 60 s, Elder Dragon 36 s (were 8-17), still within 0.75x its parents.
  The regression test now holds every fight at 18-75 s and the mean at 25-60 s. Change the constant to
  retune; 0.38 gave 19-60 s.

## Afterplay phase 6 (the Siege of Bastion): defaults chosen, change freely

- Entry: the fort's commander (Captain Hale, or Elder Mara when Oakhaven fell) has a "Let's man the walls."
  topic once B5 is done; it opens the siege window (tiers, wins, banked Marks, Ring the bell). The bell is a
  banner on the world map's fort node and on its card ("Siege!"), not a prop in the fort town: the town
  generator is untouched. A bell prop stands in the siege's own yard instead.
- The story's siege (B5's `siegeDue`) is fought on Normal and cannot be lost: the gate holds at its last
  splinter and a fallen hero gets up again on the spot. It is "held" either way it ends (`siegeHeld`), and from
  then on the siege is repeatable. The bell rings after every 2 invaded zone wins once the siege is held; a
  siege (won or lost) resets the count. Nothing is forced.
- The siege runs as an encounter (built behind the veil, Continue lands on the map at the fort, Retry fights the
  same siege again) on a colosseum-style visit with its own fixed map: the fort's wall across the top (built
  stone), the gate in its middle, a yard, three lanes joined by a cross way half-way down. A save slot taken
  mid-siege keeps the hero, not the siege (it is fought in one sitting).
- Enemy level: the hero's (never under 38) + 1, + 3 on Hard (and +30 % health), + 6 on Nightmare (+30 %
  health too, and two mythic elite pairs: cyclops brutes in wave 6, centaur raiders in wave 9, at 3× health).
  Nightmare opens with flag `brk10` or `riftAjar` (phase 7 sets them).
- Waves as §8.3; the fifth wave's captain rotates siege by siege: a centaur raider captain (4× health), then
  the Ember Lord Reborn (2.5×). The Siege Lord is the pit lord tinted infernal, named "Siege Lord", 6× health
  and +30 % damage, with two doom knights. Bosses and elites are champion elites (Marks), not boss-rank units:
  their bar is the siege HUD's, not the boss plate. Gargoyles "leap onto the walls" = they land in the yard at
  the wall beside the gate. Harpies go for the ballistas while one stands. Wave 8's sappers run at the
  nearest ballista (else the gate) and blow up (a ballista is destroyed; the gate loses 2.5 %); a sapper
  that blows up pays nothing. The fifth wave's captain, the Siege Lord and the elites come for the hero
  himself when he is within 16 m (a duel, not a race to the gate); everyone else fights whoever of the
  hero's side stands within 6.5 m, and otherwise the gate. Wave sizes are about 1.6× a first guess (17 to
  45 enemies a wave) so a wave lasts about 30-60 s against the reference player.
- Spawning: packets of up to 4 every 3.5 s while fewer than 28 (18 on a low device) are alive, militia counted.
- Numbers: the gate has 400 blows of a normal enemy of the siege's level and shrugs off half of every blow
  (oak and iron; a ram's and a sapper's land whole); the build phase is 15 s (Ready skips it), and there is
  one before wave 1 too; a siege starts with 5 Marks in hand. A ram has 6× a normal enemy's health, walks at
  1.15 m/s and takes 3.5 % of the gate every 3 s at the gate. A ballista bolt hits for
  30 % of a normal enemy's health and pierces 3, every 2 s, 17 m reach. A cauldron's patch burns for 3.5 % of
  a normal enemy's health per half second plus a burn, for the rest of the siege. A barricade is the doc's flat
  400 health or 20 s (enemies pressed against it chew it down). Militia are two of the Sovereign's royal guards
  (the hero's own minion stats), at most four alive.
- Placement: each placed defence goes to the first free lane, the middle one first (no lane picker); three
  ballista platforms and three cauldron stands stand in the field from the start, empty until built.
- Rewards: a win's purse is §11's 4k/6k/9k at level 45, scaled by level like a finale's purse; XP is 1/1.3/1.6
  of a level; one tier 5 (Normal) or tier 6 (Hard, Nightmare) piece not owned yet. "Triple the purse" is not
  offered on a siege (its purse is sized already). No gold is lost on a defeat. Kills pay ×2.2 XP.
- Things that do not exist yet are kept as hooks: Demonglass won is counted in `meta.siege.glass` (phase 8
  adds the material); the milestone items (Bastion Banner, Wallwarden's Plate, Gatebreaker, Crown of the Last
  Bastion) are owed in `meta.siege.owed` and handed over once phase 8 defines them (`claimOwedSiegeItems`,
  not yet called on load); the fifth passive slot is the world flag `fifthPassive` (`fifthPassiveOpen()`),
  but the loadout still has 4 passive slots: wiring the 5th into the skill bar is open; the Demonhunter trial
  key is the flag `demonhunterKey` for phase 10. Banked Marks have nothing to buy yet (fort banner colours,
  Demonglass: a later shop).
- Second wind (rewarded) is offered in a siege when the hero falls (not when the gate falls). No other ad
  placement was added; the interstitial comes on Continue after the result screen as everywhere.
- Music and sounds: the siege plays the colosseum's track; horn, ram, ballista and gate sounds reuse synth
  recipes (`alert`, `bossIntro`, `shootBow`, `hitHeavy`). The siege track and its SFX are P11's.
- Defence icons are glyphs (range, flame, shield, squad, anvil) until the painted set.
- Balance (`tests/game/siegeBalance.test.ts`, the reference bot at level 40, geared, going for rams, buying
  repair under 75 % then ballista, militia, cauldrons, a barricade, and skipping every build phase): Normal is
  won by Aegis, Pyro and Blood in 10 / 6.5 / 8 min with 46 / 80 / 78 % of the gate left; Hard is lost by all
  three (waves 5, 9, 8). With the 15 s build phases a player's Normal siege runs about 9-12.5 min (§8.1 says
  12-15). Whether Hard is too hard for a human is open.

## Afterplay phase 7 (Sphinx, Leviathan, Hydra, Elder Dragon, story B6–B10): defaults chosen, change freely

- Sphinx: the riddle's plates are coloured glowing discs on the floor (sun gold, moon silver, eye violet, wave
  teal), not solid props and not the zone generator's `plates`. Four symbols at 60 %, five at 30 %; 16 s to step
  the sequence (too slow counts as wrong); sand blades sweep every 3.2 s while stepping. No wings on her rig yet
  (a sand-gold lioness with a lapis headdress).
- Leviathan: the flood is a water sheet within 13 m of its home that slows the hero by half (a dodge roll is not
  slowed); the six islands are one-cell rocks (solid: you shelter in their lee, you do not stand on them). It moves
  under the water to the island nearest the hero. The tidal wave comes every 14 s (12 s from 60 %) with one gap
  near the hero. Islands sink every 6 s from 60 %, never the last two. "Mash to break free" is not built: the
  grab simply holds 2 s. The Leviathan Scale's water walk is only the flag `leviathanScale`.
- Hydra: every blow lands on the weakest head (each 6 % of the body's health); any fire blow, a burn tick
  included, sears one stump; a brazier is knocked over by the Hydra's own slam (lure it), leaving a 12 s burning
  patch that sears every stump of a Hydra standing in it. 0 heads: dazed and open 6 s at +50 %; a round never
  takes the body past a phase line (at least three rounds); new heads rise 2.5 s untouchable. Cap 7 heads on
  every device (the sim does not know the low tier, so the doc's 5 on low is not built). Heads are not drawn
  one by one: the rig is the dragon without wings.
- Elder Dragon: four phases (70 / 40 / 15 %). In the air it hovers over its field and breathes down lanes
  (three per flight, then lands dazed 4 s, 13 s on the ground, up again); the three rune stones rise at 70 %. The
  void ring closes from 15 m to 9 m at 40 % and holds to the end. At 15 % it hangs rooted and takes +25 % for
  30 s; if it lives, it heals to 30 % and phase 3 goes on (as often as needed). Recolour plus the dragon's
  horns; no extra horns or flame mane yet.
- Story: B6 Crags+Mines at 42, B7 Tundra+Temple at 46, B8 Citadel at 50, B9 Fortress at 54, B10 Peak+Rift at 57
  (the Elder Dragon is in the Rift, as `data/invasion.ts` has it; Dragonspine Peak only has to be purged). The
  siege is not a gate for B6. Each step is told on the world map as B1 is (two lines by its speaker); B7's
  speaker is the Oracle if `oracleFreed`, else the new Sunken Priest; B9's is the Arch-Demon's ghost if the
  throne was claimed (`endUnbound`), else Madam Ash. The ghost uses the Arch-Demon's own voice, no FX chain.
- Rewards are flags only until their phases: `infernalForge` (B6), `oracleLens` (B7, nothing on the map yet),
  `leviathanScale` (B8), `hydraKey` (B9). B10 sets `brk10` (opens Nightmare); the decision (`quest.seal`, put by
  the Chronicler on the map after the win) sets `riftSealed` or `riftAjar`. "Sealer of the Rift" is a toast
  only (the game has no titles); there are no credits roll and no colosseum demon waves yet. Boss uniques and the
  mythic Heart / Dragonbone Greatsword stay phase 8. The fort's rumour lists still end at the siege.
- Voice core: to stay at the 300-line cap, the four bosses' mid-fight barks, the fort's three "dragon is dead"
  lines and the hero's two seal answers are English-only (excluded in `data/voice-core.json`).
  Changed in phase 10: the owner raised the cap to 320, so these 13 lines are core again (the `exclude` list
  is empty) and were voiced in de, fr, es, ru, ja, pt, zh with phase 10's VO job.
- Balance (bot at the band's top, geared): Sphinx 81 / 60 / 62 s (Aegis / Pyro / Blood), Leviathan
  112 / 60 / 81 s, Hydra 106 / 28 / 87 s, Elder Dragon 101 / 44 / 68 s.

## Afterplay phase 8 (items, materials, capstones): defaults chosen, change freely

- Boss uniques: the 14 named pieces of §5 (two per new boss, a set), tier 6 at the boss's level (37–57), the
  Elder Dragon's pair tier 7 (mythic). Budgets grow past the legendaries' with level. They drop only from the
  invaded finale: the first kill hands over both plus 3 Mythic Ichor (the Chimera also its 600 Demonglass), a
  repeat kill one piece in five and 1 Ichor. Kept out of shops, gamblers, chests and the campaign's finales.
  There is no flail kind: the Many-Headed Flail is drawn as a hammer. "Eye of the Deep: +crit vs dazed" is
  +8 % crit and Crumble (more damage to slowed/knocked-down foes), since the game has no "dazed" for players to read.
- Set bonuses: the game has no skill schools, so "+20 % to one skill school" is each set's element raised
  with a modifier that exists (Chimera spell crit + crit, Centaur pierce + attack speed, Cyclops Crumble,
  Sphinx cooldowns, Leviathan Shatterpoint, Hydra burns, Elder Dragon +15 % damage).
- Mythics: only four are named anywhere (Gatebreaker, Crown of the Last Bastion, Heart of the Elder Dragon,
  Dragonbone Greatsword); the "seven" of §2.4 is short three, not invented. Bastion Banner (an off-hand tome,
  +5 % minion damage/health/speed: there are no "allies" besides minions) and Wallwarden's Plate are tier 6.
- Infernal twins: one for every campaign unique (45 pieces), id `<id>Infernal`, +30 levels, attributes,
  armour and the flat pools ×1.9 but effects (percentages, procs) unchanged, and one of 8 demon affixes taken
  in turn (more damage to demons / mythic beasts / pylons, life from demons, less fire / shadow / demon damage,
  extra Demonglass). Icon: the original's, filtered red-black. Name: "<name> · Infernal", derived per locale by
  the locale loader (no second copy of 45 names in 39 files). They drop in invaded zones (a tenth of the pieces
  that drop, hashed so the fight's dice are unchanged; a Reborn finale drops its zone's boss twins), are sold
  by the fort's tier 4–5 shops after B6 at 3× price, and a smith in any town remakes an owned unique as its
  twin after B6 (1.5k–14k gold by tier + 40 Demonglass). The original goes into the fire; the twin keeps its
  upgrade levels, heroic ranks and slot. The count is kept (`inv.infernalForged`) for the Hexsmith (phase 10).
- Heroic+: the smith's gold levels have had no top since #149, so "+6..+10" became five Heroic ranks on top
  of them (afterplay only, worn pieces, in a town): +6 % attributes/armour each, 8k/14k/21k/30k/40k gold,
  20/35/50/70/100 Demonglass, and 1/2/3 Ichor for the last three.
- Materials: Demonglass and Mythic Ichor live in the ore pouch (cap 9999, never mined, no recipes) and a
  smith buys them (60 / 900 gold). A demon slain in an invaded zone leaves 1 (Glassfinder: a chance of 2), the
  pylons' chest 10, a siege win its 50/80/120 straight into the pouch. Not shown on the result screen yet (the
  bag's Ore tab shows them).
- Marks shop: the siege window trades 5 banked Marks for 25 Demonglass. Fort banner colours are not built
  (the fort has no banner prop to recolour).
- Hooks: on every load the profile hands over what is owed (`claimAfterplayDues`: owed siege pieces, the old
  `meta.siege.glass`, the Leviathan Scale for a save with B8's flag, given once even if sold). The fifth
  passive slot appears in every loadout row (skills page, trainer) once `fifthPassive` is set; a 5th passive
  without the flag is dropped on load. B6 `infernalForge`: Infernal smithing and stock. B7 `oracleLens`: an
  invaded zone's map card names its boss and shows its two pieces. B8 `leviathanScale`: the Scale (body
  armour) is put in the bag; its "water walk" is "the Leviathan's flood does not slow you" (rivers stay solid:
  walking on them would need the grid and the pathing changed). B9 `hydraKey`: the invaded Rift opens only
  with the key ("opens the Rift's heart"), so it now also waits for level 54.
- Capstones: the 16 of §2.3, level 45, 15k, no ranks, each its class's top signature skill run with far larger
  numbers (Bastion Wall = Retribution, Cinder Sun = Cataclysm, …). The Frostwarden's is "Endless Winter": its
  level-28 skill is already called Absolute Zero. "Only at the fort, only by a rescued trainer": the four
  classes whose teachers were rescued (Aegis, Pyromancer, Shadowblade, Geomancer) learn it only at Bastion
  Crossing; the twelve whose teachers were never taken learn it from their own trainer at home. No capstone
  tome token (the Chimera's) is built. Icons: the signature skill's, in a gold ring, until painted.
- Not built: fort shop stock "scaled to hero level" (the fort keeps tiers 4–5), any balance pass on the new
  items with the bot.

## Afterplay phase 9 (fair mini-games): defaults chosen, change freely

- Three games at the fort's fair corner, each with a new barker who appears with the other gamblers
  (`rescuedGamblers`): Pip (Whack-a-Imp), Old Bess (Ring Toss), Hob the Forgemaster's apprentice (Arm-Wrestle).
  The Fishing Derby is not built (no fishing). Rules in `game/fair.ts`, purse in `state/fair.ts`, windows are
  DOM/CSS modals (one rAF loop, transforms only, pointerdown taps, 1–9 / Space keys). No 3D props (barrels,
  wooden hydra, arm table) in the fort yet: the existing gamblers have none either; they belong to the art pass.
- Fee for every game: `20 + 3 × level` gold, rounded to 5 (155 at level 45). A plain win pays the fee doubled.
- Top prize (§11): 600 gold at level 31 rising to 1,200 at 60, a tenth of a level of XP, 10 Demonglass, plus a
  rare (tier 3) trinket not owned yet (Whack-a-Imp, Ring Toss) or 1 Mythic Ichor (Arm-Wrestle; Ichor is taken
  as the "Heroic+ material"). Demonglass and Ichor go straight into the pouch (phase 8's `addOres`).
- Cap (Q9): each game pays its top prize in full 5 times, then the top prize is its gold only until 5 more
  zones are won (any zone win counts, invaded or not). "Full-prize plays" are counted as top prizes, not as
  every round. The Arm-Wrestle discount is also withheld while capped.
- Whack-a-Imp: 3 lives; 3 wins in a row for the top prize. Imps every 0.55 s down to 0.35 s; gold imps 12 %
  (+4 % per win in the row).
- Ring Toss: 5 rings, 3 heads at three distances swaying across the middle; a head takes a ring within ±0.09
  power of its distance and within 30 % of its sway from the middle. Ringed heads in a row score 1, 2, 3…
  (perfect = 15). Score 3+ returns the fee, 6+ pays ×2, 10+ ×4, 15 is the top prize. A perfect round sets
  the flag `ringPerfect` (with the Leviathan: the Tidecaller, phase 10) even when the prize is capped.
- Arm-Wrestle: beat 0.9 s down to 0.6 s by the row; window ±0.08 s, Strength adds up to +0.06 s at 300 total
  Strength. On-beat tap +12 %, off-beat −8 %, a beat let pass −5 %, 30 s limit. Third win in a row: 20 % off the
  smith's upgrades until the cap next reopens (5 zone wins); fifth: the top prize and the flag `armStreak5`
  (the Hexsmith's "streak 5", phase 10).
- Leaving a game mid-round loses it (Ring Toss: untossed rings count as misses).
- Barkers' talk: hello (with the rules), who, the game, a parting line. No hero topic of their own, so no new
  hero lines. Their 24 lines are voiced in English only (not core; the core list stays at its cap).
- SFX reuse existing sounds (hitBlunt, block, swing, coin, lootRare); the doc's "4 mini-game SFX sets" are
  left for the audio pass.

## Afterplay phase 10 (the prestige classes): defaults chosen, change freely

- The four hybrids (Demonhunter, Dragoon, Hexsmith, Tidecaller) are full `ClassId`s (20 in all), but kept out
  of `CLASS_IDS` / `SKILLS` (the sixteen with twelve skills each), like the capstones: `PRESTIGE_IDS`,
  `PRESTIGE_SKILLS`, `ALL_CLASS_IDS`. No capstones for them (the doc defines none).
- Kits (two actives, one passive, hero levels 40/41/43, not cut by the skill level scale):
  Demonhunter: Hunter's Mark (holy bolt, target +20 % damage taken, a demon +40 %), Demon's Bane (passive
  +25 % vs demons, −15 % from them), Silver Volley (line, +50 % to demons and the marked).
  Dragoon: Skyfall Leap (0.8 s out of reach, then lands with a knockdown), Dragon Blood (+12 % boss damage,
  +8 % health, no knockback), Dragon Lance (spear line).
  Hexsmith: Hex Turret (a turret that drains the nearest foe each second, 40 % back as health), Soul Forge
  (passive health, regen, reduction), Hex Bolt (costs 8 % health, heals 30 % of the hit, weakens).
  Tidecaller: Tidal Wave (line, knockback, soak = slow, so Shatterpoint/Seaborn read it), Seaborn
  (passive +15 % vs chilled), Undertow (whirlpool that pulls in).
- Bars: the trial passed AND a skill of each parent known (`learnBlock` 'trial' / 'parents').
- Trials are derived from the save, never stored: `demonhunterKey` (siege); `dragonDeathless` (new flag:
  Elder Dragon killed in a visit with no Second wind taken); Hexsmith = 5 Infernal forgings + `armStreak5`;
  Tidecaller = `leviathanSlain` (new flag, or `brk8` for older saves) + `ringPerfect`. Old saves that
  already did a deed get the class at once (except the deathless dragon, which old saves cannot prove).
- The Mysterious Wanderer stands in the fort (by the inn) once any trial is passed (derived `wandererCame`),
  one NPC teaching all four: the trainer window grows class tabs. A toast announces him after the visit
  that passes a trial (a siege or boss win); trials passed in town (fair, forge) just make him appear.
- The class grid on the skills page hides a prestige class until its trial is passed.
- Icons: each prestige skill reuses a parent skill's drawing in the class colour; the four class emblems
  get their own painter sheet (`sheet-icons-prestige`, blurbs ready, not painted yet).
- His talk: hello, who, trial (what the four deeds are), train, and one line each for the rift sealed /
  ajar. Voiced in English only (not core).
- Balance: the reference player is held to its parents (wins, boss fight < 120 s, no quicker than 0.75 ×
  the faster parent). Boss fights (Leviathan / Elder Dragon): Demonhunter 8 / 17 s, Dragoon 59 / 32 s,
  Hexsmith 23 / 25 s, Tidecaller 62 / 45 s. Note the existing Shadowblade already kills both in 6 / 3 s:
  it sets the quick end, and the Demonhunter follows it (worth a look in a balance pass).

## #153-#155 (dialog truce, tutorial potion stop, boss chevrons and mercy): defaults chosen, change freely

- **#153 What "invincible and untargetable" means.** A conversation sets a
  truce flag on the hero (`sim/truce.ts`): he counts as out of reach (no blow
  lands, no foe picks him, nothing asleep wakes on him) and no status a foe
  casts lands. It is set and lifted only in `ZoneMode.setTalk`, which every
  end of a conversation goes through (goodbye, a decision, travelling away).
  A window a conversation opened (a shop) keeps it until the talk ends.
- **#153 Watchdog.** Every 3 s: a hero under a truce while no conversation and
  no window (`flow.talk`, `flow.modal`) is open has it lifted, with a console
  warning. Plain menus (pause, character) do not make him untouchable.
- **#154 Once a visit.** The potion stop comes the first time the hero drops
  below 35 % with a flask in stock and off cooldown, in the opening fight only.
  It does not come again in that visit (it teaches the flask; it is not a
  pause). While it holds the world is frozen; the pause menu still opens; the
  flask button, a click or Q is the only order taken.
- **#155 "Shield Bash" is Shield Slam** (`shieldSlam`, the starting stun), and
  the "tutorial boss" is the opening fight's finale leader, the Bandit Chief
  (an elite, not a boss rank).
- **#155 Chevrons.** The gold ground chevrons lead along the walked way to the
  Bandit Chief whenever the hero is out of a fight in the opening level, the
  dummy is done and the Chief has not woken. They stop once the fight starts.
- **#155 Struggling**, counted from the moment the Chief wakes: the hero fell
  in the fight, or he has lost a full health bar in it (potions included, so
  what was poured away counts), or after 60 s the Chief still has more than
  half its health. The health and time tests wait 10 s. **Not using Shield
  Slam often**: fewer than one cast per 20 s of fight. Both true: every enemy
  blow in the visit lands 65 % lighter (`sim.foeHitMul`), once, logged to the
  console with the numbers (`[tutorial] the boss shows mercy`).

## #156 (the rescued teachers' camp past the tutorial boss): defaults chosen, change freely

- **Where the camp is.** Up the screen from the Bandit Chief's floor, joined
  to it by a worn way: a round of open ground (radius 5.2 cells, about 45 %
  of the boss floor's area) cut into 18 rows of rock added above the first
  visit's chain. The chain itself, its packs and its edge are exactly as
  before (the opening-fight balance specs are unchanged); later visits to
  the plains have no camp.
- **The big cage** is the place's `cage` chest, three cells wide, its door in
  the middle cell, drawn in wood. The golden key lies two steps in front of
  the door, on the way in. The cage opens only once the boss is down (before
  that a tap on it shows "Locked", like the finale's chest before its fight).
- **Who is in it:** Ser Aldric (Aegis, the speaker, in the middle), Ember Wren
  (Pyromancer) and the Soul Warden master. The roadmap's "Pyromancer from
  Sunford" is `trainerPyro`. Nettle (Shadow) walks from wherever she stands
  to the fire as soon as the boss falls; if she never came into the opening
  (the hero already knew her skill) she steps in at the camp's edge and walks
  over. A walk that is held up longer than 30 s ends with her blinking in.
- **The thanks** is one voiced bark over the knight's head as they step out
  (`dlg.bark.trainerAegis.freed.1`, in the core voice list), not a
  conversation. Left shut, nobody says anything and the three stay behind
  the bars until the hero leaves.
- **"Only teaching dialogs":** a rescued teacher in the camp opens the
  trainer's window straight away (no greeting, no topics). Nettle keeps her
  own short teaching talk. Their Sunford conversations are untouched, so the
  first "hello" in town is still their first meeting there.
- **The free lesson** is the first skill bought from any of the three rescued
  teachers in the camp (price 0, the base struck through), once per save
  (`profile.tips.campGift`). Nettle's own gift (Shadowstep) does not spend it,
  and she does not give the camp's free lesson. Ranks are not covered.
- **Moving to Sunford** needs no state: the four are in Sunford's list
  unconditionally, so leaving the first visit, cage opened or not, finds
  them there. The camp's chest is saved as `plains:camp`, never as
  `plains:cage`, so it frees no peddler.
- **The caravan** is a new set piece (`wagon`, 2 × 3 cells): a heavy bed on
  three wheels, the fourth fallen beside it, a stone under that corner, torn
  canvas, a crate, a barrel, the snapped shaft and a spilled sack.

## Afterplay phase 11 (the integration pass): defaults chosen, change freely

- **Under-levelled danger (GDD pillar 3) came back with an "outmatched" rule.** The balance spec (16 classes at
  level 4 in the Crags, at most 1 may win) had failed since commit 5653cb3: 4–5 classes won. No single change
  caused it (bisected: enemies, items, zone shapes, bot, mana costs and elixirs each moved it by one). New rule in
  `sim/spawn.ts`: a foe more than 4 levels above the hero hits +15 % harder per extra level (`OUTMATCH_FREE`,
  `OUTMATCH_STEP`). Zones near the hero's level are untouched, and every reference-curve spec still passes. Now
  0 of 16 win.
- **A charged blow (#147) on a structure is a plain heavy blow**, not a share of its health. The siege gate
  (and ballistas, the escort caravan) took 40–55 % of their health per elite cone, so the bot's Aegis lost a
  Normal siege in wave 10 (gate 53 % → 0 in 43 s). It holds again (the siege spec passes for Aegis, Pyro and Blood).
- **The Hydra's headless window is 7 s** (was 6). A geared Aegis took 124 s on the Fortress boss (the limit is
  120): with no fire it cannot sear stumps and lives off the open window. The limit was left as it is.
- **White on the blue tone:** `blueContrast.test` wanted white on `--bc-blue` at 4.5:1, while the owner's
  `blueTokens.test` pins the light blue (#3fa4ff, 2.6:1 with white). The owner's blue stands. The test now
  checks what carries the label: its ink outline (white on ink, ink on the base and the lit band at 4.5:1, the low band at 3:1).
- The Poki zip is `dist/battlecross-poki.zip` (the owner's rename); the stale test was updated. Hex colours in
  FTabs, ItemCard and SiegeHud now use theme tokens (FTabs' masks use `black`).
- **Siege HUD on a phone held upright:** the gate bar and the wave and Marks row now sit under the zone card and the
  objective chip (they were behind them).
- **Chevrons (#155) with the camp (#156):** across 30 seeds the Bandit Chief is the only boss group, and the way is
  always found. The path search is 0.01–0.1 ms, every 0.4 s.
- **Voice re-judge is not broken.** The 19 lines still failing really fail (wrong words heard, or too long). The
  earlier "23 would pass" were shipped by the `voice:gen` run between the two passes (36 → 19 failing). Core
  coverage of 314: de 312, fr 305, es 312, ru 312, ja 314, pt 310, zh 314. No GPU retry was run: each of those
  lines already has 2–24 failed takes.
- `levels.test` "visits differ" times out (30 s) under a full parallel run and passes alone (48 s of work on a
  busy machine). Open: raise its timeout or split it.

## #Perf1-#Perf3 (slow PowerVR / Mali phones, fractional pixel ratios): defaults chosen, change freely

- **The resolution stays native on every device.** The fill cost of DPR 1.875-2
  on a PowerVR GE832x is real (an emulated phone drew a frame in ~33 ms at 1×
  and ~66 ms at 1.875×, SwiftShader), but the house rule wins: never below the
  screen's own ratio. The other costs were cut first: a weak GPU now starts on
  the effects ladder's last rung (no scenery outlines, half the particles, no
  motes: -30 % GPU frame time in the emulated tutorial). **Open:** if the next
  Poki playtests still show a GE832x under ~20 fps (the new `perf_sample`
  events say), the remaining choice is a 1.5× cap for that one GPU family
  only, which the sharpness rule forbids today. Say if you want it.
- **The see-through dither stays.** Its `discard` turns off a PowerVR's
  hidden-surface removal for the scenery that uses it (one baked material for
  all of it); measured ~10 % of the emulated frame, likely more on a real
  tile-based GPU. Splitting the bake into "see-through" and "plain" kinds (a few
  more draws per tile) is the next lever, not done blind: wait for playtest
  numbers.
- **Background loads wait while play runs under ~30 fps.** The screens' code,
  town code and early art (~140 loads, ~520 kB of script) no longer run on the
  idle callback's 2.5 s timeout during the first fight; they come in real idle
  periods or when the loop pauses (menu, result, map). A window opened before
  its chunk arrived loads it on open (`idleNow`), as before. Possible cost: a
  first-time slow-phone player may wait a moment on the first map or trade
  window.
- **A weak GPU on a desktop (Intel HD 4600) also starts without scenery
  outlines** and climbs back after 8 s of fast frames. At a ratio below 1×
  (a zoomed-out desktop) it now gets MSAA, since the buffer is small there.
- **Telemetry:** `perf_sample` analytics events (Poki `customEvent`) at 30 s
  and 120 s of play: fps, first steady second, rung, tier, DPR, buffer, CSS
  size, draws, triangles, cores and the GPU name. `?perfhud=1` shows the same
  on screen in any build.

## Glitch banner image (3840x1240) is blurry
The current banner is an upscale of a 1376x444 painting and fails the blur probe (BLURRY 0.052). Options: paint a new wide master at 3:1, at least ~2.5k wide (e.g. Gemini, clash scene) and rerun the cover script, or upload it as is. Portrait covers in store-art/covers/glitch/ are SHARP.

## 44 voice lines fail QA after two retries (2026-10-21)

de 26, fr 7, ru 4, pt 4, es 2, ja 1 (list: the failures in the last `voice:gen --retry 2` run; voice-todo.md shows the counts). They play as silent bubbles. About half fail only because Whisper mishears invented names (Chronoweber, Ägis, Sunford), so the take may be fine; the rest run 1.5× too long or slur. Options: listen and mark good ones `LOOSE`, add respellings in tools/voice/collect.mjs and regenerate, or ship them silent.

## iOS full-version unlock: reviewer shortcut and a device test (2026-10-26)

The demo/unlock is built (`app-store-submission.md`, "In-App Purchase") but was written without a Mac: the Swift plugin is uncompiled and no purchase was ever made. Two things only you can settle. (1) App Review starts a fresh save and has to play to the Goblin King to see the offer; do you want a reviewer shortcut (for example a long-press in Options that sets the Goblin King's flag), or accept the few fights? In effect: no shortcut. (2) Run one TestFlight build through the "How to test" list before the iOS submission.

## Informed playtest round (2026-11-11), items left for the owner

- **"Teleports. Interested?"** (`dlg.sfShadowRoad.hello.1`, voiced in 8 languages): the skill is called Shadowstep everywhere else. Changing the word means all 39 locales and a re-voice; not done.
- **The Sunford-or-Hollows choice** names no level. A "(Lv 3–5)" hint on the `goal.choice` chip would need all 39 locales; the Hollows now soften for a hero short of 4 skills instead (`coach/kitEase.ts`).
- **Hollows cave clutter** (rocks, mushrooms, ~10 miner allies hide the hero and telegraphs): only the Warchief's adds were slowed (every 22 s, first at 10 s); the ally swarm and the cave dressing are untouched and need a look in the browser.
- **Phone**: NPC speech bubbles can cover the goal chip; the Sunford HUD (two chips + minimap) takes ~40% of the left side. Menu buttons were raised to 44 px; the bubble/chip layout was not changed without seeing it.

## #209 the intro fight's music ("The Drake Falls"): defaults chosen, change freely

- **Listen first.** It is code-composed like the rest of the score (no sampled instruments): `node tools/music-render.mjs --out <dir> introFight` writes it as an mp3. Measured: -17.4 LU, peak -2 dB (the boss theme -17.5 LU, the area themes about -18).
- **The "Calm" music style plays the town theme through the intro too**, as it does through a boss fight. Say if the film should keep its cue regardless.
- **After the film, the black and "1 month later…" are silent** until the opening level starts its own theme; before, the tundra's theme ran on under the load. A replay from the options brings the place's theme back from its top, as before.

## #210 the gunslinger on the plains (the opening fight's cameo): defaults chosen, change freely

- **No journal or goal note.** The journal holds errands only and the goal line is the next step of the fight; a free note there would be a new system, so the payoff is the aether master's own first-meeting line in Silverbridge. Say if a journal entry ("A gunslinger hunts the chimera") is wanted.
- **The hunter IS Professor Quint Sprocket** (Silverbridge's aether master): the same face, goggles, white hair and beard, brown coat and teal gun light, here with a pistol in each hand, a crimson cape, pauldrons, gauntlets and greaves (`cameoGunslinger` look). His Silverbridge look is unchanged.
- **Where it plays:** a row near the top edge of the view, a row further in when that one lies beyond the palisades (a phone held upright sees far more ground up and down), else the bottom edge. On a desktop the bottom row passes near the skill bar.
- **The chimera is drawn at 80 % of its boss size**, a glimpse, not a second fight on the screen.
- **The place's theme comes back from its top** after the cue (as after the intro), not from the bar it was stopped in.
- **The chimera fights back (owner's note: "the chimera does nothing while the foreign hero sets up the tower").** On the cue's clock: it roars back at 1.44 s; it rears at 1.93 s and breathes a stream of fire from 2.23 to 3.35 s (a gust every 16th, the boss's own breath held open); his shield closes into the flames at 2.40 s (he slides back a step, the shell flares on the drums' accents at 2.56, 2.79 and 3.13 s); its serpent tail lashes on the 8ths between his blows, at 4.36 s (on the shield, he hops back) and 5.26 s (through it: a green hit-flash, no harm). Fire in the lion's orange, the lash in the serpent's green (the boss's own head colours). Two new quiet sounds, `cameoBreath` and `cameoLash`, trimmed and played at part gain like the other cameo sounds. **Listen to the mix** (`pnpm dev`, a fresh save, the opening fight's pack of four): the breath runs over the turret's hum and the shield's chord; say if it masks them.
- **Fixed on the way: the scene's poses ran twice as fast as written.** The fight's step ticked the cameo actors' poses as well as the scene's own clock, so the landing's crouch, the turret and shield casts finished early. They now run once, on the music's clock (`staged` units), as the script was cut.
- **His shout "Fight me, Chimera!"** (until 2026-12-14 "Fight me, Nightmare!") at 0.31 s, as he rises from the landing (before the violin's pickup; the hero's own line at 6.85 s is far off). His voice is the aether master's card, cloned in all 8 voiced languages, a teal bubble over him. Like every voiced line it ducks the music by 7 dB while it plays; the beast's answering roar (1.44 s) overlaps the end of the longest takes (de 2.05 s long). **Listen** whether the duck under the cue's build is wanted, or whether the shout should duck less.
- **The pause between "Fight me" and the name** is now a QA rule (`pause` in `LINE_DELIVERY`, `tools/voice/pause.mjs`): measured at the line's comma from Whisper's word times, 0.12–0.25 s. Shipped takes: en 0.23 s, de 0.23 s, fr 0.21 s, es 0.21 s, ru 0.14 s, ja 0.15 s, pt 0.12 s, zh 0.17 s. With a plain comma the model ran the two together (0.00–0.09 s); en/de/ru read a dash, fr an exclamation, and zh 梦演 for the rare 魇 (read back as 梦口 before; `SAY` in `tools/voice/collect.mjs`). **Listen** in `pnpm voice:review` (search "fight"): the Spanish take was read back as "Pedea" (QA forgives one word in a short line); if it says "Pedea", reject it there and `voice:gen --rejected` re-voices it.
- **The name in each language** is the language's word for nightmare used as a name (Albtraum, Cauchemar, Pesadilla, Кошмар, 梦魇, vocatives where the language has them: Noční můro, Koszmarze, Košmare, Coșmarule…); Japanese and Korean use the loanword (ナイトメア, 나이트메어), which reads as a name there. Say if he should call it something else.
- **The core voice list grew to 366** (its limit was 365) for the shout in fr/es/ru/ja/pt/zh, as the cameo's first lines did.


### German ElevenLabs voice-over (#219)

All 1,612 German lines are voiced with ElevenLabs. Seven of them (frostDisciple.hello.2, the two class.say lines, windrunner bye, wanderer trial, Silverbridge bridge.2, Aether fight) shipped with the Whisper read-back switched off: it misheard names or wanted a longer pause. Nothing was listened to by ear: please listen to a few German scenes, and to those seven.

### Voice core cap raised to 369 (#EXT-8)

The knight's new line ("Look, a bounty on the Goblin King…", `dlg.bark.trainerAegis.wanted.1`) is a `dlg.bark.` line, so it is on the core list and voiced in all eight languages. That took the core list from 366 to 369; `max` in `data/voice-core.json` was raised to match. Decide whether to keep it or trim another bark.

### Voice core cap raised to 373 (#224)

The hero's two Hollows thoughts (`dlg.bark.hero.king.1`, `dlg.bark.hero.gnomes.1`, hero and heroine twins) are `dlg.bark.` lines, so they join the core list: 369 to 373, and `max` in `data/voice-core.json` follows. Keep it or trim a bark.

### Voice core cap raised to 378 (#EXT-12)

The teachers' five comments in the Undercroft (`trainerAegis.under` / `.won`, `trainerPyro.clean`, `sbMasterSoulwarden.hit`, `sbMasterIronmonk.cart`) are `dlg.bark.` lines, so they are on the core list: 373 to 378, and `max` in `data/voice-core.json` follows. Keep it or trim a bark. German is voiced with ElevenLabs, the other seven with Chatterbox; nothing was listened to by ear.

## #239 / #240 / #243: defaults chosen, change freely

- **#240 the levels are my numbers.** 30, 34, 38, 42, 46, 50 for the six milestones (waves 10 to 40): the first is the campaign's cap, the last is mid-afterplay. The mythics' own item levels (24 to 30) are unchanged, since builds and the wiki use them at level 30. A hero below a milestone's level gets nothing at that wave (no consolation purse); say if the wave should pay gold instead, or if the prizes should drop with the level rather than with the wave.
- **#239 the post-process outline is not built.** The inner ink (normal derivatives in the cel shader) is cheap and gave the missing creases. The textbook full answer is a depth + normal edge pass: render the scene to a multisampled target, then one full-screen Sobel/Roberts pass. It draws a uniform line everywhere, topology-independent, but costs a render target, a second normal pass and the MSAA we only use below 1.5 DPR (`toon-outline.md` rejected it for a portal/mobile budget). Worth doing only as a high-tier option behind the effects ladder; say if you want it.
- **#239 not verified everywhere.** Checked on the plains in headed Chrome only; a town, the woods and a boss fight deserve a look for stray lines on faceted props (the thresholds are `INK_FROM` / `INK_TO` in `cel.ts`).
- **#243 seen on Sunford only, in a desktop window.** The colours read well there (the #244 probe showed the town map at 1100 px and at phone sizes); the 21vmin mobile size of the small map was not measured on a touch device, and the other four towns were not opened.

## #292: the real town map, defaults chosen

- **The picture is taken once a visit, with nobody on it:** no folk, animals or smoke, and every roof on, also over the house the hero stands in. Change: say "open the house he is in" to show its room on the map.
- **The map always shows the whole town, north up.** It neither zooms in on the hero nor turns with him. Change: say "zoom the small map on the hero"; it would show less of where everybody is.
- **The ways out and the goal are marked too** (not asked for in so many words, but "where to go"): two gold chevrons at each way out, and turning gold arcs round the goal's person, or round every way out when the goal lies beyond the town. Change: say "no goal on the map".
- **The small map keeps its area** (your 30 % smaller on phones, #243): a wide town (Silverbridge, Bastion) gets a wider, lower map, with smaller markers where many people live. Its corner button now hangs outside the corner, as it covered the teacher who stands there.
- **It shows in every town**, also where nobody has a trade yet (Bastion at first, a burnt town); it used to be hidden there.

## #244: the fullscreen town map, defaults chosen

- **A tap anywhere on the small map opens it**, as well as its corner icon. That replaces the old behaviour of a tap on the map falling through to the scene (which walked the hero). Say if only the corner icon should open it.
- **The map holds the game still while it is open** (same pause gate as the full screens), and Esc first clears the open card, then closes the map.
- **What a card says is derived, not authored:** a teacher's class and its description, the slots a trader sells, the game a gambler plays, one fixed line for a healer, alchemist and quest giver. A trader with the `smith` job is labelled "Smith". It does not say what a smith forges or whether they buy ore, because that is set per conversation, not per person.
- **"Walk me there" is on every card.** It closes the map and the hero walks to the person by the path a click would take. It stops at the usual auto-walk distance (3 m, the same as a tapped goal), so the Talk prompt is up, but it does not start the conversation itself. Say if arriving should open the talk.
- **Not built:** a list of people under the map for keyboard users, beyond the tab order of the pins.

## Undercroft rework (cart ride, corridor), defaults chosen

- The cart is no longer free-steered. It rides three rail lanes; a lean (left/right) throws the points at the next crossover, one lane per crossover. The dodge key hops the whole train (0.85 s in the air) over a barrel or a gap. Say if you would rather lean be a free sideways slide between the rails.
- The ride is about 14 s (it was about 30 s): six stretches, one or two hazards each, every one passable by lane choice (tested) or by a hop.
- Teachers ride in two cars coupled behind the hero's (two to a car) and hop out at the buffers. They no longer run behind the cart.
- Climbing in is the Ride button (or the interact key) next to the front car, not automatic. It shows within 4.2 m of the car.
- Corridor: three bat flights (screech + wing beats, a small camera shake), a small wooden chest, two Crag Moles (weak: a few blows kill them, their bite is a sliver of a goblin's). Braziers are solid now.
- New sounds are synthesised (`batScreech`, `batFlutter`, `cartClack`, `cartLand`); briefs for a re-make are in `sounds-rework-needed.md`.
- Item cards: a find for an empty slot now shows each stat it gives as a green gain; the opened loot slip no longer repeats icon and name or draws a second frame. German "Abklingzeit −" became "Kürzere Abklingzeit" (same fix in da, nb, nl, sv, which had the same dash).
- Not checked: a real touch device (the Ride button and lean on a joystick), and the mole/bat look at 3x phone zoom.

## #245: Nettle's shadowstep on the dummy, defaults chosen

- The demo starts 1.4 s after she has walked in and stands, only while the hero is within 15 m of both her and the dummy and no foe is awake near her; otherwise it waits (and the dummy stays untouchable). Walking on to the next pack frees the dummy without the demo.
- Her blow takes 30% of the dummy's health; it is left standing for the player (the dummy of the first visit's road beat is separate and unchanged).
- No new spoken or written line: she does not say anything during the demo (a bark would need new voice lines in 8 languages). Say if you want her to call out "Watch this!".
- The dummy's look is the same straw dummy; there is no visual hint that it is locked before the demo.
- Not checked: a phone in portrait (the dummy may sit near the screen edge), and the cast sound (it is the shadow cast of the hero's own skill).

## #247 / #248: the poster and the descent film, defaults chosen

- The Goblin King poster (and his bounty line) now comes after the knight's "the Goblin King must be stopped too" line, not 4.5 s after the cage opens. A hero who leaves the camp before that line is never shown it. Say if the poster should also appear at the camp's very start.
- The poster's name band shows "The Goblin King"; the reward moved to a ribbon under the sheet.
- The descent film has no spoken or written line (a line needs new voice recordings in 8 languages). Say if a teacher should call out ("What was that?") as the ground shakes.
- The film is about 12.8 s and is shown every time the Undercroft is entered (once per save, as the Undercroft itself). Its music is the meadow's own; a dedicated tense cue would need a song.
- The old "The cage's floor gives way: a second trapdoor!" toast is not shown any more (its key is still in the locales).
- Not checked: a phone in portrait (the cracks and pit are wide; the pit is about 8 m across), and the film's loading veil on a slow device.

## #249: boss attack sounds (ElevenLabs)

- 98 attacks of 15 bosses, 3 takes each, are ready in the report (`pnpm boss-sfx:lab`). The three takes differ in direction (natural / heavier with a longer tail / tighter and drier); a rejected attack gets three new ones in other directions, with your note added to the brief. Your picks are saved as you make them.
- Each attack has ONE clip (wind-up into impact, 0.5-2.5 s). If you want a wind-up and an impact as separate layers for the long telegraphs (the charges, the breaths), say so: that is 2 clips per attack.
- The 14 phase-change roars are in the list (one per boss, in that boss's own voice), plus the three mimic bounces.
- First 38 picks are in the game (Tusker and the Goblin King, the Warden, Skyfire, Hellgate, Shatterlake; the script marks each attack's sound on its event, `audio/bossSounds.ts` has the def abilities and the phase roars). The report leaves attacks that are in the game out of its list (a tick box shows them). New picks: `pnpm boss-sfx:install`, then the fight that plays them needs its call site (a `sfx: '<attack id>'` on the event, see `sim/bosses/tusker.ts`); a test names any installed file no fight plays.
- Rejected, still to redo: the Goblin King's bomb throw (`kingBombs`). Its old synthesised sound plays until then.
- ElevenLabs' usage counter did not move while generating, so I could not see what the 294 takes cost; check the plan's credits before asking for many rerolls.

## Undercroft, tutorial and UI polish round (after #249)

- "Rows ~20 % smaller on a phone in landscape": done for the result screen's loot slips (icon, name, buttons at 80 % inside the same row). Other lists (bag, skill rows, journal) were not touched: say which lists you meant and I will shrink those the same way.
- The Fahren button's label stays the game's "Fahren"/"Ride" (the existing `under.ride`); the old `under.skip` text is no longer shown anywhere (the shared skip button uses `intro.skip`).
- The fall film's crack and pit decals are painted procedurally with vertex colours (soft edges, three coats, side cracks), not with the Art Desk; if you want painted textures instead, say so.

## Skill slots by level, the stash thieves, the normal-enemy sound lab

- Skill slots open by hero level: actives 3 at the start, then one each at levels 2, 4, 6, 9, 12 (eight at 12); passives 2 at the start, +1 at levels 5 and 10; the siege's fifth passive still opens by its flag. A save made before this keeps its skills only in the slots its level opens (the others are moved to open empty ones, else taken out of the slots; they stay learned).
- The Undercroft's three-chest stash now sends two bandits and an archer out of the south door once all three chests are open; the goal line says "Thieves!" until they are down. They are ordinary bandits of the level (no loot of their own): say if they should drop something or be sturdier.
- The "pressure plate" in the stash is the false floor in front of the third chest (it cracks after a quarter second of standing on it and drops after a second: 12 % of max health and a knockdown unless you roll or step off), not an unbuilt feature.
- Normal-enemy sounds: `pnpm mob-sfx:lab` (http://127.0.0.1:5192/) is the same report as the boss one for 57 short sounds in 11 creature families (swing/bite, hurt, death, spot-cry, ranged shot, champion/elite stingers). Nothing is generated yet: it costs 171 ElevenLabs takes (`pnpm mob-sfx:gen`, or the page's "Generate missing"). Picked takes install with `pnpm mob-sfx:install` into `public/audio/mob-sfx/`; wiring them into the sim's hit/death/swing events is the step after the picks.
- Elites and a boss share boss sounds where the attack is the same (the Void Drake and the intro film's dragon wear the Void Dragon's breath, stomp and bite; the Wyvern Matriarch's breath; the Goblin Tyrant's spin and bomb throw). Normal mobs and champions were left on the generic sounds on purpose (boss clips are long and loud for something heard forty times a fight).

## The stretched first level's long road, the wolf den, the failing tests, the intro's voices

- The road after the trapdoor is 24 cells long (`ALT_GAP`): three broken wheels (solid, one cell each, two cells clear beside them), a leather purse (50 coins, picked up by walking over it, the coins fly to the badge), and a cart across the road that slides left into a niche (`CART_REACH` 3.6 m, 1.8 s) once the trapdoor's raiders are down; a hero who never sprang the trap can move it at once. Nothing tells the player why the cart will not move while the raiders live: say if you want a hint line (it needs a string in 39 locales).
- The three coins on the trapdoor are decoration only (they vanish with the first crack); a hero who stands on the hatch for them is the lesson.
- The den after the cart: a wolf, the sire (a shade darker, 1.05 scale) and two pups (a third of a wolf's health, 0.6 scale, no pounce). Every wolf in the game now pounces 0.4 s after waking (it was 1.5 s), so the Woods' wolves are a little quicker too: say if the Woods should keep the old timing.
- The sire's name is "Wolf" in every language (no male/female split), the pups' "Wolf Pup".
- The opening skill balance (`openingSkillBalance.test.ts`): after the stretched level the median hero ends the fight with 23 % of the health, not under 20 %; no health multiplier brings it under a fifth and keeps all twelve runs wins. The test now says "under a quarter". Say if you want the fight tuned harder.
- The Hollows' slinger gallery needed the reference player to cut the rope (it did not, so five of sixteen classes stalled); the bot does it now.
- The palisade gate is two cells side by side, chosen where the wall has open ground ahead of and behind both; the fence is flanked by shorter stakes so its cells are filled.
- The travel veil keeps its hex gradient (it mirrors the boot splash gradient for gradient); `themeTokens.test.ts` skips it, as it skips the splash.
- The intro: the hero says "Leave me alone!" at 0.9 s and "Aarghh!" a second before the second fireball lands; the beast caller (Old Rowan's voice, whose lines are "Don't worry, peasant, I will defeat this monster!" and "Be rest assured!") speaks after he lands. Recorded with Chatterbox in the 8 voiced languages (the girl hero has her own takes); the German "Verlass dich drauf!" and the others are my translations.

## Voices still missing (3 lines)

- After the respells, a shorter Russian farmers line and a lower-exaggeration retry, 37 of 40 lines shipped. Chatterbox still cannot make a take Whisper reads back for: fr `elderMara.quest.say__f` and `quest.goblinKing.slay.2__f` (the girl hero's French, with Sunford and the Eldor names), and es `elderMara.quest.say__f`. They stay text-paced (a silent bubble), as a line without a file always is.
- Ways on: one line at a time through ElevenLabs, or an English-sounding respelling of the names for those three only. Say which you want.
- The retry also made new takes for the same lines in the other languages; they passed the read-back and replaced the old ones.

## #Analytics-1: the Poki play stats, defaults chosen

The guide to reading the rows is `docs/poki-play-stats.md`.

- **"Capsules connected %"** and **"deaths from falling below the world's edge"** do not exist in Battlecross: there are no capsules, and no edge to fall off. In their place, the share of the level's main packs beaten when it ended (`level_cleared`) and what killed the hero (`death_cause`: boss / elite / foe / hazard). Change: name what you want counted instead.
- **"Level"** is a scene, not just a map node. The descent film, the Undercroft, the gate assault and the celebration used to be counted in the old `level` funnel as `hollows`: a finished Undercroft showed up as a Hollows *fail*. Each now has its own name, so `level · hollows` in this build's tables cannot be compared with older builds' rows.
- **Hero level vs. place.** "Highest level reached per session" is reported both ways: `quit_peak` gives the furthest story scene, `hero_level` the hero levels gained in the session.
- **Teardown.** The leave is handed to `PokiSDK.measure` during `pagehide` and on the hide that comes before it on phones (checked in a real browser). Whether Poki's SDK sends it before the frame dies is on Poki's side: compare the `quit` rows' Gameplays with the test's player count after the first test.
- **Volume.** About 4–5 measures per scene, 3 per death, 7 per leave: a 10-minute session sends a few dozen. Say so if Poki objects.
- The Playgama / YouTube Playables archive gets a no-op leave hook (aliased like the analytics sink), because Playables forbids the Page Visibility API. Seen on the way, and older than this task: the Playgama archive already carries `visibilitychange` / `pagehide` from `engine/lostInput.ts`, which releases held keys on a hide, and from Playgama's own bridge. If a Playables review flags it, `lostInput` needs the same alias.

## #playtest-weakspots #2, #3, #4, #6: defaults chosen

- **The intro film stays as it is, for now.** The report asked for a 6–8 s playable intro, or skipping the film on a first run. Neither is built. The playable part (the hero against the drake) now ends with the stick hidden as the film takes over, so the stick is never drawn over a scene it cannot steer. Change: say "cut the intro to its playable part" (the drake knocks the hero down, then the opening level loads), or "skip the intro on a first run" (it stays on the menu to watch later). `first_input · intro` and `quit_at · plains` in the next Poki playtest show whether it costs players.
- **The boss retry is a fresh visit at the boss's door.** "Try Boss again" builds the same zone with the same seed, takes every camp but the boss's off the board (counted as beaten, with no loot or XP paid twice), and stands the hero a few steps short of the boss's clearing (in the Hollows, where the cart lets him off). The potion belt is full because the visit is new. Side packs, branch bosses and chests are left as built. It is offered only after a death in a story zone's last fight; Try Again (the whole zone) stays for every other defeat. Change: name what a checkpoint should keep (gold, side camps beaten, chests opened).
- **The hit cap holds only at the zone's level.** A single enemy blow takes at most 20 % of max HP (a telegraphed charge up to 30 %) when the hero is no more than one level under the zone. Under that, or in an invaded zone, blows are not capped, so being under-levelled still shows. Change: name a lower floor.
- **The boss's door has no music cue or film of its own.** The hero simply stands there, the boss asleep in sight. Change: ask for a short "round two" sting.
- **One hint at a time.** When two lessons want the screen, only the most urgent shows; the other waits its turn. This holds everywhere, not only on a phone.
- **The stats key in the bag lightbox is C** (as asked), though the portrait opens the bag page. Both are pages of the same book. Change: say "show I" to name the bag's own key.
- **One boss warning at a time.** A boss (with his mount, the King with Tusker) starts no new telegraphed attack while one of his own is still on the ground: a bomb volley, a ring, a charge lane. Tusker's one-time return waits for the King's lane to land. This holds for every boss in the game, so every boss fight is a little slower and easier. Change: name the bosses that should keep overlapping (a late-game pressure).
- **The Warchief is out of the Hollows chain.** His room now stands well away from the King's hall and never off the last clearing before it.

## #257: the camp knight's nudge to the free lesson, defaults chosen

- **When he speaks.** After his thanks has been said to its end, while the free lesson waits, Ser Aldric says "Go on, learn your free skill from any of us. Then we can move on." after 5 seconds in which nobody speaks, then again after every 10 to 13 such seconds (a different wait each time). Only silent sim time counts: another bubble, a conversation, an open window or a pause holds the clock. He stops for good once a camp teacher's lesson window (or the three cards) has been opened, even if it is closed without learning. Change: say "keep nagging until a skill is learned".
- **"Let's leave this place!"** comes once, after the free skill is learned and after his last words (Mara, the Goblin King) and the bounty line, 1.2 silent seconds after the bounty. Change: say "straight after the lesson" to put it before those lines.
- **His voice: ElevenLabs, recreated voices.** Ser Aldric now has one native ElevenLabs library voice per language, added to the new account as "Ser Aldric <lang> - <name>" and kept in `tools/voice/engines/elevenlabs-cast.mjs` (`LANG_CAST`), so a later re-voice reuses them: English Clyde (British, deep), German Anton (his German voice of #219), French François Louis, Spanish Jaime (Castilian), Russian Nester Surovy, Japanese Takashi, Portuguese Cassio Cruz (Brazilian), Chinese Haoran (Beijing Mandarin). All seven of his lines from the cage to the Undercroft (`freed`, `next`, `wanted`, `learn`, `leave`, `under`, `won`) were re-recorded with them in all eight languages, so he is one man in each language; every take passed the Whisper read-back. Japanese needed kana for five misread words (`collect.mjs` SAY); in the shipped thanks Whisper hears 無情 for 無償, one sound apart. Not re-recorded: his burned-road line (`road`, afterplay: German ElevenLabs, the rest Chatterbox) and his town dialogues, so he sounds different there. Different languages are different actors (each a native speaker), picked from the library by description; nothing was listened to by ear. Change: name a voice to swap per language.
- **The core voice list grew by the two lines** (`max` 384 to 386 in `data/voice-core.json`). Keep it or trim a bark.


## #255: the robbed caravan on the first level, defaults chosen

- **Only on the stretched first level** (the fresh-profile tutorial). The short opening level has no caravan.
- **Where they lie.** The dying guard sits up and to the right of the first chest. Where the clearing ends to the chest's right (mirrored seeds), he sits up and to its left. The guard with the spear lies 3–5 cells from the landing spot, on the side away from the chest. If that side is too narrow, he lies on the chest's side. The third guard lies 2–4 m past the cart, toward the den. Change: name another spot.
- **The wave.** It starts 1.2 s after the hero is on his feet and repeats every 7 s, at most 6 times, only while the hero is within 16 m. It stops for good after his last words. Seen from the game's camera, the arm goes out to his side, not straight up: a chibi arm raised straight up stays hidden behind his head. Change: "wave until he is reached".
- **His last words.** Within 2.3 m, when nobody else is speaking and no window is open. He falls back 4.4 s after his first word. The cage's cries hold their clock while he speaks and for 1.4 s after his fall, so nothing cuts his line. **A speech bubble now stays up as long as its recording plays, for every bark in the game.** Before, a bubble lasted only as long as its text took to read, and a slow recording outlived it.
- **His voice: ElevenLabs Eleven v3 with breath tags** (`[gasping, weak] … [coughs] [whispers] …`; the Chinese take is without the cough, which Whisper heard as words). He has one native library voice per language: English Grizzled Man (British), German Commander Blake, French Michel, Spanish Óscar (Castilian), Russian Arty Grumson, Japanese Shimura, Portuguese Cambero (Brazilian), Chinese Alvinluo. All 8 takes passed the Whisper read-back. Nothing was listened to by ear. The line may run up to 4.2 s in every language; the Japanese take runs 5.0 s, so its last breath ends just after he falls. 402 credits spent. Change: name a voice to swap.
- **The core voice list grew by his line** (`max` 386 to 387).
- **Sitting reads weakly from the high camera.** He faces the landing spot, so his outstretched legs point at the camera and can read as standing. Change: say "turn him side-on" (his wave then has to be tuned again for that view).

## #256: Weapony Landfill in the Goblin Hollows, defaults chosen

- **"Magic" is read as Uncommon** (tier 2, the Diablo blue): the game has no tier named Magic. He sells **the existing Uncommons as they are** (owner's answer): their level asks stay at 6 to 10 while the Hollows are about hero level 3 to 5, so he is a buy-now, wear-soon shop.
- **His shelf, one weapon per stat a blow scales with** (the lowest-level Uncommon main-hand of each, chosen from the item list, so a new Uncommon can change it): Strength Iron Broadsword (L6), Dexterity Vipin's Stiletto (L8), Intelligence Hedgewizard's Wand (L8), Endurance Ironbound Mace (L9), Skill Aether Carbine (L10), Charisma Shepherd's Crook (L7), and the Iron Shield (L7). **The Aether Carbine is a boss's unique drop** and is the only Uncommon Skill weapon, so he sells it too. Change: drop Skill from his shelf, or add a plain Uncommon Skill gun.
- **The 40 % comes on top of the hero's Charisma discount** (price × (1 − Charisma share) × 0.6). The shelf shows the hero's normal price struck through and a red "40% off everything!" ribbon. His greeting, his shop line and his trade line all say it.
- **The hero can still sell to him.** "Only buy weapons and shields" was read as what he sells; the bag side of the trade window works as at every trader. Change: hide selling at his window.
- **Where he stands.** On the first open spot 4 to 10 m from where a Hollows visit begins, beside the trail rather than on its chevrons (45° off the way in first). Only in the Hollows proper: not in the Undercroft, the gate's siege, the films or an invasion.
- **The lightbox.** 2 s after his window and his talk are both closed (a window opened in between restarts the wait), the bag lesson's portrait lightbox comes up with "Put on your new gear: open your bag here!", or "Your new gear fits from level N: open your bag here!" while the hero is under the piece's level. It shows after every purchase (for the last piece bought), stays 9 s or until the bag is opened, and reads "gear", so it fits a weapon and a shield alike.
- **His voice.** ElevenLabs: Wilf (en), Holger (de), Julien (fr), César Barona (es), Alexey (ru), Mitsuwo (ja), Mário (pt), Zicai (zh). He is a road NPC of the first visit, so the voice-core test makes his lines core: all 8 languages, and the hero's "Let me see your wares" (`dlg.hero.trade`) became core too (made with Chatterbox like the hero's other lines). The core list grew from 387 to 395. Japanese needed kana respellings (四割引き, 盾, 値切り). Two Chinese lines pass a loosened QA, because Whisper writes 打六折 back as its homophones. About 2,900 ElevenLabs credits spent.
- **His name is not translated in the Latin-script languages** (a pun on "weaponry" and "landfill"). The Cyrillic, Greek, Arabic, Hindi, Thai and CJK locales spell it out phonetically.

## #254 top 3: the digging under the road, the thumps in the cove, the loot beside the rails, defaults chosen

- **The mounds only lie on the stretched first level** (the one with the robbed caravan), never on a replay of Sunford Plains. Two or three small mounds at 42 %, 60 % and 76 % of the road from the trapdoor to the palisade's gate, on the camp's side where there is room, and the burst one about 4.4 m before the gate. Every seed tested has the burst one and at least two small ones. They are walked over and block nothing.
- **The burst mound shows a curl of bright steel at its rim**, so it reads as a machine digging, not an animal. The story points at the Bore Mole in the cove, though no word says so. Change: say "no steel" for a plain beast's burrow.
- **The ground gives once**, as the hero comes within 3.2 m of the second mound: a puff of soil and clods, a muffled rumble, a light camera nudge. A restored visit remembers that it happened.
- **The thumps in the cove:** two as the hero walks up the corridor, two on the ride (3 m before the 2nd and 5th stretch), each louder than the one before, then a heavy one as the arena opens. None in the stash. On foot they bring dust rolling down the walls, pebbles hop and the camera shakes lightly. On the cart there is no shake, and the dust falls ahead of the train. Every brazier flame dips for a moment.
- **Six loot bays, one per stretch of rails**, west and east in turn, against the cave wall clear of the outer rail: spice crates, cheese wheels, coal, wagon wheels and planks, grain sacks. The last, nearest the stash, holds the caravan from the road above: blue guard cloaks, a dented shield, grain and coal. The bays block their cells (walked around), and they cannot be looted. Change: say "lootable" to turn each bay into a small gold pickup.
- **The open questions in the report** (whether a sign or a line of dialogue should name the digger; whether the steel curl should glint) are left as they are: the story stays wordless.

## #254 suggestions 4–10, #258, #259: your three answers applied, and the defaults I chose

**Your answers, applied:**
- **No steel.** The curl of steel at the burst mound is gone. It is a plain burrow.
- **Lootable bays.** Each bay has a purse at the corner nearest the rails, worth 18 + 5 × the visit's level in gold (33 at level 3).
  - From the cart, you grab it while riding the outer lane on that bay's side.
  - On foot, you grab it within about a metre.
  - A purse you rode past stays there, so you can walk back for it. None can be taken twice, and a restored visit remembers which are gone.
- **No names.** No sign and no line of dialogue names the digger. The teachers call the scratched-out chalk picture only "whatever it is".

**Defaults I chose for 4–10:**
- **Chalk by the braziers (4).** Each of the five braziers lights a chalk picture on the floor beside it, and it fades in over 0.6 s. In order:
  - tally marks (one row in caravan blue);
  - a wagon over a trapdoor with a red X;
  - wagons and coins flowing down a tunnel;
  - a clawed thing scratched out in red;
  - a crown over coins, with an arrow pointing west.

  One teacher reads each picture aloud: Ember Wren, Old Rowan Thistlefoot (the beast caller; Warden Odalys until 2026-12-12), Master Oru, Ser Aldric, then Ember Wren again. A line is read 1.1 s after the brazier catches, but only once nobody has spoken for 3.5 s. It is dropped if the hero has moved on for 7 s or left the corridor. Each line is read once.
- **The smith's mark (5).**
  - An anvil brand is burnt into three crates against the stash walls. The crates block their cells.
  - A winch, rope and drum stand at the arena's exit.
  - Bram, back in Sunford after the Undercroft, says once: "A tunnel under my forge? I thought that knocking was my bellows."
- **One livery (6).**
  - Sunford's sun is stamped on every grain sack.
  - The caravan's blue pennant with the sun flies on the camp's wrecked wagon and beside the cage.
  - A guard's blue cloak lies crumpled by the camp fire.
  - The three dead guards and the turncoat wear the same sun on the chest.
- **The crowned scribble (7).** A signpost on a cairn stands 3.5–11.5 m along the road from the landing. It has three boards:
  - a house under a sun, pointing back;
  - a tent, pointing on;
  - a broken board hanging by one nail, with a red goblin face in a crown daubed over it.

  It has no words and stands on one cell. It is placed where nothing tall stands between it and the camera when the road allows (19 of 22 seeds tested), otherwise on the road's outermost cell, which keeps two of the road's three cells free.
- **The game nobody finished (8).** It sits in the corridor's east side, before the moles:
  - a round card table with cards, a pot of coins, mugs, bread and a lit lantern;
  - one stool kicked over and one upside down;
  - a bored hole in the east wall, with rubble and a smashed crate;
  - nine bootprints running north.
- **The mule (9).** The caravan's mule, still harnessed to its cart and wearing a bandit's hat, grazes at the edge of the clearing before the palisade. It stands as far off the road as that clearing allows and at least 5 m from the gate. A split grain sack lies at its nose.
  - When the hero comes within 5 m, it lifts its head, turns it a little and brays once (a synthesised bray, no recorded file yet). After 2.6 s it goes back to its grass.
  - It never blocks a cell. Nothing fights it.
- **The red hand (10).**
  - Three posts toward the palisade, each a cairn with a pole, the red hand on a board and a red rag. The first is 7 m past the cart; they stand closer together nearer the gate.
  - On the palisade's road side: two caravan helmets hung on nails and the caravan's pennant nailed upside down, on the logs nearest the gate.
  - The red hand is also on a board in every loot bay.
- **#258, the hatch.** Heaps of earth and turf cover about 85 % of the planks, with clods tumbled round the edges. One corner and part of one edge still show wood, and the bait coins stay visible. The cover vanishes the moment the hatch moves.
- **#259, the turncoat.** One of the four bandits with the key in front of the palisade is the fourth caravan guard. He replaces the first bandit of that pack, or its first member if it has none.
  - He wears the guards' blue coat with gold trim and the sun on the chest.
  - He has a bandit's red bandana and carries a sword.
  - He fights as a normal bandit. Only on the stretched first level.

**Voice.** 45 new recordings, all passing the read-back check. The core list grew from 395 to 400.
- The five chalk lines are core, so they are voiced in all 8 languages. Ser Aldric's line uses ElevenLabs in every language. The other teachers use Chatterbox, except German, which uses ElevenLabs.
- Bram's line is voiced in English and German only, like his other lines.
- Two wording changes were needed to pass the read-back check:
  - French, Master Oru: "volent" kept being heard as "veulent", so the line now says "dérobent".
  - Japanese, Ser Aldric: his line is spelled in kana for the voice.

## #260: the wagon chase at the Whispering Woods, defaults chosen

- **When it plays.** On the first entry to the Whispering Woods once the Goblin King has fallen (the same flag the Hollows siege looks at), once ever. It is marked as seen the moment it begins, so a win, a skip, leaving through the pause menu or closing the tab never brings it back. That entry does not count as a woods visit. The cheat menu has a "Woods wagon chase seen" switch, and the play stats name the scene `chase`.
- **The mule is knocked down, not killed.** "The bandits kill the mule" sits badly next to "thanks for saving my mule", so after eight blows the mule goes down (the bray is a recorded take), the wagon stops and the hero fights on foot. After "…later" she is back on her feet. Change: let her die, and cut "and my mule" from the thanks.
- **On foot the hero cannot fall.** His health floor is 30 % and the bandits hit at 60 % of their normal damage. This is a story beat, not a death screen. Change: drop the floor.
- **The skip** appears after the second kill and pays nothing. A skip during the fight on foot goes straight to the fade.
- **No auto-aim after a kill.** Each bandit needs his own tap or click, and a ring over the nearest bandit asks for it. "1 tap is enough to shoot" was read as: one tap starts the volley, and the volley keeps going until that bandit falls. Change: aim the next bandit automatically.
- **The chase's bandits carry nothing.** No kill gold and no drops, so the 106 coins are the whole reward and a skip earns nothing. Kill XP is paid as anywhere else.
- **The core voice list grew by the trader's two lines** (`max` 400 to 402 in `data/voice-core.json`). Keep it or trim a bark.
- **The trader's voice** (ElevenLabs, added to "My voices" as "Woods Trader <lang> - …"): Gerald (en), Gregory Grumble (de), Benoît (fr), Lalo (es, Peruvian), Alexei (ru), Makoto (ja, a Kansai accent, the merchants' own), Manoel Lopes (pt), Martin Li (zh). All 16 takes passed the read-back check. Nobody has listened to them. Whisper heard the Japanese shout as "遠ざくだ。脳霊。", a phonetic near-miss of "とうぞくだ、のれ" on a 1.8 s shout. Re-record with a kana respelling if it sounds wrong.
- **The music**, "Bandit Run", is composed in the game's own synth (E minor, 152 BPM, a galloping string ostinato, a snare that never lets up), plays from the opening until the last bandit falls, and loops without a seam. No recorded file exists for it yet. One could replace it the way `boss.ogg` replaces the boss theme.
- **The mule's bray** (asked for in the same session) is a recorded ElevenLabs take, picked by measurement (`reports/sfx-lab/decisions.json`). Nobody has listened to it. Re-pick it in the sound lab if it sounds wrong.

## #261: the wagon chase's polish, defaults chosen

- **Every bow is a longbow now** (1.05 m, nearly the archer's height), not only the hero's on the wagon. The old bow was a half circle with its string 30 cm behind the grip, out of reach of a chibi arm, so no hand could ever hold it. Enemy archers carry the same bow and the same quiver on the back. Change: give the chase's hero a bigger bow than everyone else.
- **Every bow draw is solved, not keyframed.** For any archer (the hero, bandit and goblin archers), the clip moves the body: the reach over the shoulder, the body turned side-on, the head on the mark. The arms are then placed by IK: the bow arm pushes the grip out along the arrow's line, and the drawing hand takes the string back to the chin. The string follows that hand, the arrow lies on it, and on the loose the string twangs. The flying arrow leaves from where the nocked one was, with a small white flick and a streak behind it.
- **Each arrow is one draw of 0.5 s**, timed so the arrow leaves on the same beat as before: one every 0.7 s, the first a little sooner after a tap. A draw on a bandit who falls before the loose is let down, and no arrow leaves the bow.
- **The trader sits on the bench with the reins in both hands.** The reins run to the mule's collar and follow his hands, so when he waves "hop on!" over his shoulder, the right rein goes up with his hand. He turns in the seat to shout instead of turning the whole body.
- **The hero's feet stood 11 cm into the wagon's bed.** They now stand on its planks.
- **The pulsing wagon** was the idle "breath" every rig gets: a parked wagon swelled and shrank like a chest. Carts and wagons no longer breathe (the caravan's cart and mule on the first level too).
- **The badge** is the zone badge's paper pill, with four gold-rimmed round slots: the three bandits on purple and the Bandit Chief bigger on red, using his "Try Boss again" head. A fallen bandit's head is greyed under a red cross stamped on it. The mule has a green slot and a two-tone bar that turns orange when low and red when down. The bandit and mule heads are new paintings, made in the bosses' hand (`sheet-icons-heads-chase`). On the first try Gemini refused with a "third-party content providers" reply, and the desk's automatic "ask again" then got back an unrelated stock photo. The slicer refused that, and the retry painted the sheet. Nobody has judged the two paintings but me.

## Playtest fixes after #261 (findings 1–6), defaults chosen

- **The level 1 goal ladder** is now: "Knock down the training dummy", then "Find the prisoners" until the hero comes within 16 m of the cage. After that it reads "Rescue the prisoners" (unlock icon). The boss fight keeps "Beat Bandit Chief". After the win it reads "Rescue the prisoners" until the cage is open, and only then "Talk to a trainer".
- **Nettle on the road is never the goal on level 1 while the cage is shut.** She still waits by the road and still teaches when spoken to, but the chevrons no longer lead back to her. On later visits, with no cage, she is the goal as before. Change: let her be the goal right after the first pack.
- **The chevrons lead to the cart when it blocks the road.** After the trapdoor ambush the only way north is through the road's cart, which the hero pushes aside by walking into it. The path finder found no way through the shut cart, so the chevrons fell back to Nettle, behind and south of the hero. That was finding 3; the layout was never the problem.
- **The cage's cries wait** while the hero hits the training dummy or lifts a chest's lid. The first cry comes 1 s after he stops, so the camera cut to the cage no longer breaks either action.
- **The bag lesson in the Hollows waits** while any NPC stands within 7 m of the hero, so Weapony Landfill's first greeting is heard first. Opening a talk while the lesson is up takes the lesson down, and it comes back 3 s after the talk.
- **The hero slides round a lone trunk or rock** when the keys push him square into it. He moves sideways to the side he already leans to. Into a wall he stays put, as before.
- **The learn lesson's hand** points at the right end of the lesson's row, a little above its middle, not at the row's centre (where it sat on the line between two rows).
- **A tap on the hunter or his chimera** (the cameo after the first pack) answers at once with the hero's line "Someone else is hunting that beast." He doesn't walk toward the fight. The scene then skips its own copy of the line.
- **Correction to the report:** clicks during the cage pan did not become move orders. That was my probe's own coordinate error.
- **Not fixed, measured:** on a fresh game the tracker reads "Beat the next enemy camp" for about 0.75 s as the opening scene hands over to level 1, before "Knock down the training dummy". It came before this batch.

## #playtest-weakspots 5, 7, 9, 10, 11, 12: defaults chosen

- **Seen through cover (#5).** The hero shows as a gold silhouette wherever something stands between him and the camera. So do the nearest closed chest within 13 m (gold), the foe he is on, and every awake boss within 24 m (red). This happens only where they are hidden, never in a film. The tint is 55 % opaque. A foe is never tinted over the hero where the hero himself is seen.
- **The view leans toward a boss (#5)**, not the "hero at 55 % of the height" framing from the report. With an awake boss within 16 m (or an elite or champion he is fighting), the view's middle moves a quarter of the way toward it, or 45 % when the boss is below him on screen, on the skill bar's side. The lean is at most 3.2 m, eased in and out, and never during a talk or a lesson's stop. Change: a fixed framing instead.
- **The boss goal pill hides while the boss plate shows (#5).** The set pieces' one-line banners (the Undercroft, the siege hint) fade to 40 % after 2 s, and each new line comes in whole.
- **The pressure plate is a cracked stone slab with a red rune ring (#5)**, seen from the start. It glows red while it gives, then it is a hole.
- **The shield brute's guard (#7):** 4 blows from the front, none more than 3 s apart, break it. Shield Slam breaks it at once. A broken guard staggers the brute for 1.5 s, says "Guard broken!" and leaves it open from the front for 3 s. After the third blocked blow on a brute a one-time tip explains it. The report asked for a 3 s stagger; I split that into 1.5 s stagger plus 3 s open.
- **The mimic (#7):** its bites take at most 15 % of max health. It never springs from a chest within 11 m of a shield brute, an elite, a champion or a boss, so it waits for the next chest. ~~Within 3.2 m, a chest that would bite twitches its lid and breathes.~~ Gone on 2026-12-24, on your word that a mimic must not be detectable.
- **"Just like in town" (#9)** shows only once Sunford has been cleared. Before that the bag hint is just "Open your bag and loadout from your portrait!".
- **Names (#9):** the descent and the Undercroft are badged "The Undercroft". The mole's hoard is "The Smugglers' Hoard". "Choose your first skill" is now "Choose a free lesson", retranslated in all 39 languages.
- **Tusker's rotten pillars (#9)** show an amber ring and falling dust every 1.7 s while Tusker fights.
- **The King's choice in the celebration (#9):** if the King kept his crown, the title reads "The raids are over!" and the gnomes shout "free" instead of "No king!".
- **The siege (#10):** the skip shows only during the opening film, and Space skips every film. The first ram starts closer. Pushing all the way, it takes about 7.5 s from taking the ram to its tower falling (it was 8.6 s), and while the ram rolls its tower shoots at it (harmless). The friendly goblins wear green rings during the siege. **Not done:** keeping levers out of the button cluster on a phone in landscape. Nobody has checked it on a phone.
- **The King's decision (#11)** now comes on the field, after the hoard window and before the Victory panel, as a portrait talk. Only the Goblin King's decision works this way. Other places keep theirs after the results. **Not done:** the camera does not frame the King himself during the decision.
- **The colosseum window (#11):** "Into the Whispering Woods" is the first and green button.
- **The freed gnomes (#12):** 5 in the big pack and 2 in the second (they were 6 and 3). Each now counts for 6/5 and 3/2 of a gnome, so the damage to Tusker and the King's second stage is unchanged. Allies keep at least 1.15 m apart, and melee allies take their own place on a ring round their target, so no two stand in one spot. An ally's blow on another ally does nothing (a confused one still can). The gnomes' blows on one foe add up into one number every 0.9 s, in place of a number per blow.
- **Treants** have a warm amber rim light so they stand out from the woods.
- **Not done:** the camp twists (#12) and keeping spawns out of the button-cluster corner (#5).

## Voice lines, the intro's drag and the chapter cards: defaults chosen

- **"I should check my bags. Maybe there is something better to equip."** is spoken (voiced) when the portrait lights up for the bag hint, and again in the Hollows' bag lesson. Each says it once.
- **"Follow me, if you want revenge!"** is shouted once per gang, as its chains start coming off: once for the big gang and once for the second. **German reads "Mir nach, wenn ihr euch rächen wollt!"**: "Folgt mir, wenn ihr Rache wollt!" slurred in every shouted take (Whisper heard "Freut mir" and "Gache"). The new line is the usual German battle call and keeps the meaning.
- **The core voice list's cap is 406** (was 402) for the two new lines in all 8 voiced languages.
- **The dragon's knock-out:** the two fireballs fly at 0.8 s and 1.8 s, so the hero is down at about 2.65 s (it was 5.25 s). The player's part (`PRE_S`) is 3.8 s (was 6.4 s), so the whole intro is 2.6 s shorter. The film after it is unchanged, so its music still lands on its beats.
- **The drag:** as the dragon falls, a wolf of the pack runs to the hero and takes him by the collar. It backs off with him toward the picture's right edge and a little toward the camera, the way its mistress walks off. It tugs as it goes, and his head is at its jaws. The camera holds still from the drag's start, so he visibly leaves the picture before the screen goes black: he is past the right edge when the black is about a quarter in.
- **The chapter cards:** "Prologue" sits over "A few hours later…" on the intro's last black, twice the size. "Chapter 1" comes as the first level's results close (its first clear). "Chapter 2" comes as the Goblin King's celebration ends. "Chapter 3" comes as the Oakhaven Outskirts' results close (its first clear, the warlord beaten). "Chapter 4" comes before the first entry into the Dread Fortress. Each shows once per save, about 3 s long, and a tap, Space, Enter or Esc ends it after 0.7 s. "A few hours later…" keeps its text (the request said "1 hour later"; overrule if that is wanted).
- **The title's look:** gold leaf letters, bright at the top and deep amber at the foot, inside a 2 px **deep crimson** rim (#9c1f17), with a warm glow. On black a dark rim vanishes and a pale one melts into the gold. A crimson as dark as the gold's shadow stands off both, and red and gold read as a royal title. Change: a dark bronze rim for a quieter look.
- **The chime** is synthesized like the other sounds: a soft low swell, three struck bells climbing D major (the key the intro's music ends in), and a high pair ringing out, about 2 s. The music steps back under it. It plays for the Prologue and every chapter.

## The Undercroft's teachers help in its fights: defaults chosen

- **Their blow is a twentieth of the hero's base weapon damage** (crits round it; at the start about 1 per blow), read again every step, so a new weapon shows in theirs too. Each fights its own way: the Aegis and the iron monk up close, the pyromancer (fire) and the soulwarden (shadow) with a bolt from 6 m. Skills, armour and level of the hero do not count, only his basic blow.
- **They never land the last blow:** a foe they hit is left at 1 health at worst, so the corridor's two moles and the stash's three thieves are always the hero's kills (and every kill pays him, as any kill already did).
- **They join a fight with an awake foe within 9 m of the hero**, leave it if it gets more than 12 m from him, and leave sleeping foes and bosses alone.
- **Nobody aims at them:** a foe they hit does not turn on them. This now holds for every NPC that hits a foe (the camp's teachers, the siege's storming party), which matches the rule written there ("nothing aims at an NPC"); before, such a hit could pull the foe onto the NPC. They keep their 1000 health in any case.
- **The Bore Mole is the hero's alone:** from the moment he steps into its arena the teachers walk back to the north end of the rails' room, about 37–40 m behind him (they used to wait in the stash, watching), and never strike it. They stay there through the 3 s after the win, until the Undercroft ends.

## The top goal badge breathes ("Quest UI is blocking the view"): defaults chosen

- **On every device, not only phones:** the badge at the top of a level is at full strength for 3 s, then at 0.3 for 12 s, round and round (a 0.45 s fade between). Desktop players asked nothing, but the badge covers the same part of the field there. Change: phones and tablets only.
- **It comes back at full strength at once** for a new goal, a goal reached, a count that moves on ("1/3" to "2/3"), and when it reappears after a window, a conversation or an ad; a hover or keyboard focus shows it fully too. A tap on the dimmed badge works as before.
- **Only the badge at the top of a level breathes.** The town's copy above the town map and the world map's stay at full strength, since they cover no fight. The special scenes' own goal lines (the Undercroft's, the siege's, the chase's, the assault's) are unchanged (the Undercroft's already fades after its first seconds); say if they should breathe the same way.

## #268: the way out of a won level, defaults chosen

- **Why the playtester was lost:** on the first visit the Leave button stayed hidden until the free camp lesson was LEARNED, and the chip said "Talk to a trainer". Talking to a teacher and closing the lesson window without learning left no button, no nudge (the knight stops nudging once a lesson window was opened) and a chip asking for what had just been done. **Now** the way out opens as soon as a teacher's lesson window has been opened and closed: the Leave button comes, the knight says his next words, and the chip reads "Leave the area to accompany the teachers to town.". **The lesson stays free** while the hero is still in the camp; leaving without it gives the free lesson up (town trainers still teach, for gold). Change: keep the way out shut until a skill is learned, and instead make the chip say "Learn your free skill".
- **The exit goal is on the chip again** in every won level, reading "Leave the area" (it said "Take your loot and leave" and stepped aside for the Leave button). A tap walks the hero into the light.
- **The light:** a pale blue warp light (a ring on the ground, a translucent column, rising motes), rising once the level may be left (the boss down; on the first visit also the cage open and a lesson window seen). It stands 3.8–6.6 m from where the boss fell, on the side away from the hero first, at least 4 m from the hero, on open ground with a straight line of sight from the body, and reachable. Where no boss fell, it rises the same way from where the hero stands. Not in the scenes that end themselves (the Undercroft, the siege, the wagon chase, the assault) nor in the colosseum.
- **Stepping into it asks "Leave the area?"**, with the count of chests still closed when there are any. Leave is the Leave button; Stay closes, and it does not ask again until the hero has stepped more than 2.2 m out of it. It never asks during a conversation or over another window (it asks as soon as they are gone).
- **A walk by a tap on the goal chip now also works after a win** (it was refused once the level was won); it still stops for a foe close by.

## #263: the hidden training run, defaults chosen

- **Not in the Poki or Playgama releases.** It is dev tooling like the cheat menu: in those two releases both doors are swapped for no-op stubs, so the run is not in the archive at all, and both portals' release gates refuse an archive that contains the word (as they do "cmonc"). Every other build has it (CrazyGames, GamePix, GameMonetize, itch, the web build), as it has the cheat menu, and so does a QA twin. Change: ship it in no release at all, or in the QA twins only.
- **Where it starts:** from wherever the hero is, the first place of the road that has not been won twice in this run: the Sunford Plains, then the Goblin Hollows, the Whispering Woods, the Oakhaven Outskirts and the Ashen Crags. Two boss wins each; after the Crags' second win it stops on the map. "Up to the Ashen Crags" was read as including them. The count starts at zero each time it is switched on (nothing is kept), so a hero who is already further on replays the Plains first. Change: start at the first place not yet cleared on the save.
- **Falls:** after three falls in a row at one place it goes back one place for one more win (the experience it lacks), then tries again. A fall at a boss retries from the boss's door where the game offers it. It never takes a reward ad (no second wind, no tripled purse, no refreshed shelf).
- **The set pieces on the road are skipped**, as a player's Skip does: the besieged gate before the Hollows, the wagon chase before the Woods, the descent film and the Undercroft after the first Plains clear (so their gold, experience, skill and epic piece are not taken), and the Hollows' celebration. The road's own bosses are the run. Change: have it play the gate and the chase.
- **Dexterity only:** every attribute point goes into Dexterity, at each result screen and on the map. After each won run it goes to the nearest open town (Sunford, later Silverbridge) when a trader there sells something it can afford that raises the worn Dexterity in its slot. It buys the biggest gain first, puts it on at once, and goes on while the gold lasts. Only Dexterity counts: a Dexterity piece that is weaker in everything else still replaces a stronger one. It ignores pieces above the hero's level and the rare shelf. The Goblin King's hoard (and the Undercroft's stash, when played) is picked by Dexterity too.
- **Answers:** in a quest's decision it takes the first answer that is open (the noble one in both: the Goblin King slain, Oakhaven defended). Any other conversation is left as soon as it may be. The first visit's free lesson is the first school it can take. The colosseum offer after the King is declined (back to the map).
- **The doors:** "cmpnc" typed anywhere outside a text field (letters at most 2 s apart). Or 30 taps on the mute button in a row: no other tap or key in between, and taps at most 2.5 s apart. Thirty is even, so the sound ends as it was. The same door switches it off. Nothing on screen changes and nothing is written (no storage key, no window property), so a reload or a save load ends it. The cheat menu, if open, is left alone (it waits).
- **Pacing (played as a person would):** it reads a line for about as long as reading it takes (now and then it taps a dull one through). It waits a moment over choices, a result screen (3 to 8 s) and a window. It looks round on arriving and takes a breath between packs. It waits for the map to finish showing, taps the place and lets the hero walk there before pressing its button. Every pause is a little different. Change: faster or slower.
- **In a town (each visit):** it talks to two different townspeople picked at random, walking up to each in turn. One of them is its business there, a trainer or a trader picked at random among those with something for it. At a trainer it learns one to three skills (rolled per visit) that the trainer teaches and it can pay for, picked at random a moment apart; skills are not tied to Dexterity. At a trader it buys a weapon of the hero's level: the biggest Dexterity gain over the one in hand, else a newer Dexterity weapon. Then it buys any Dexterity piece it can afford, and puts each one on at once. With the other person it asks one or two plain topics (no window, nothing paid) and leaves. With no business in town it hears out two people. After 4 minutes in town it leaves by the map, done or not. Change: fewer or more people; learn only Dexterity skills.

## The pressure plate, the bag lesson and the exit light: defaults chosen

- **The Undercroft stash's goal** now reads only "The smugglers' stash." in every language. The warning about the pressure plate is gone, so the trap surprises. Change: a vaguer hint ("Something is off about this floor").
- **The bag lesson** (the portrait's spotlight, "Open your bag and loadout from your portrait!") is the Goblin Hollows' own. It no longer runs in the Undercroft or any set piece staged on the Hollows' node (the siege, the film, the descent, the chase, an invasion). It waits until no lesson, nudge or speech bubble is up. It still shows once per save. Weapony's "put on what you bought" spotlight after a purchase from him is a second, separate hint in the same place, with the same spoken line. Change: drop the hero's line from Weapony's hint so the line is heard only once.
- **The exit light** has no ring on the ground any more: only the soft pool of light under the column, fading to nothing at its rim. Change: a painted rune circle instead.
- **Leaving the Undercroft** brings the hero up at Sunford's smithy (the tunnel's mouth), as the Undercroft's story says, not at the town gate. Change: the gate.

## The Goblin Hollows' cart ride: defaults chosen

- **Length:** the tunnel is four times as long (95 m of rails instead of 24). The run up takes about 15 s. The Hollows' map grew by 48 rows, so the plan fingerprint moved and the pathfinding cap rose from 6600 to 9000 cells. Change: shorter or longer.
- **Both ways:** the cart waits at whichever end it stopped. "Ride" from the top takes him back down to the foot, and he can ride again as often as he likes. The freed gnomes follow only on the way up. A save from before this reads as the cart waiting at the top. Change: going down only after the King falls.
- **Bats:** the Undercroft's own bats (same model, flight and sounds) sweep past twice on every run, at 30 % and 55 % of the way, in the direction he is travelling. Change: on the first run only.
- **The dynamite crate:** on the first run up of every visit, three quarters of the way. "Dynamite on the rails! Jump!" shows 22 m before it. From 13 m (its lit fuse in the picture) the world runs at half speed: about 2.8 real seconds. During that stretch the view draws back a little and the big Jump button (E, Space, or a tap; low on the right like the Undercroft's Hop) pulses. A press any time from the warning on counts: the cart leaps as it reaches the crate, and its back wheels knock the crate tumbling off the rails. Change: a press counts only once it is in sight; a stricter window.
- **Missed:** the crate goes up 1 m in front of the cart. The cart stops there, burnt black, and burns for 14 s, then smokes for good. He is thrown clear beside the rails, about 2.6 m ahead, and loses exactly a tenth of his maximum health (no armour or ward, never the last point). He walks the last quarter. The wreck blocks the rails like a rock and takes no one again on this visit; the next visit has a whole cart and a new crate. Change: the crate only on the very first visit; more or less damage.
- **The bot (#263)** presses Jump once the crate is in sight, so it always clears it.

## #267 Tripo3D models: defaults chosen

- **The five characters whose parts are made:** the male hero, the female hero, Nettle Quickhand, a goblin and a bandit
  (the two foes are the commonest humanoids of the first zones, so the 20-character crowd looks like a real early fight).
- **Their parts:** 5 heads, 5 equipment pieces (the hero's sword, the heroine's helm, Nettle's dagger, the goblin's club, the
  bandit's hood or bow) and ONE shared body (torso, arms with hands, legs with feet), coloured per character by a tint per
  region in code. The goblin wears the shared body too, smaller and green; if that reads wrong, a goblin body is one more part.
- **Split of the 3,500 budget:** head about 1,200, torso about 900, arms and hands about 600, legs and feet about 500, the
  equipment piece about 300.
- **Budget:** 3,500 triangles and 512 px textures for players with a good GPU (your call); the procedural rigs stay for the
  low quality tier and weak devices. 2,500 measured about the same on the weak-GPU stand-in, so it stays the fallback if the
  real files cost more than the stand-ins did.
- **Animation:** the models are skinned to the game's own skeleton, so every existing animation plays unchanged; Tripo's own
  animations are not used.

## #playtest-weakspots round 2: open questions

- **Charges hit for 30 %, not 20 %.** A warned charge or slam is capped at 30 % of the hero's health (`HIT_CAP_CHARGED`), every
  other blow at 20 %. Both round-2 testers took Tusker's charge (−144 of 480, −157 of 522) for a broken cap. Keep 30 % and say
  what a charge costs (the warning ring's label), or bring charges down to 20 % too.
- **The mimic's third bounce takes 17 %.** Its basic bite is capped at 15 %, its third bounce is 17 % by design; one tester lost
  330 → 98 HP in 5 s right before Tusker. Keep, or cap every mimic blow at 15 % and keep mimics out of the last camp before a boss.

## #Event-Analysis: open questions (report: reports/event-analysis-report.html)

- **Which first-minute hooks to build.** Proposed: a dragon flying low over the plains at about 0:20 and 1:15 (shadow, roar,
  a tree set ablaze; the intro's void drake or its mate) with "Grow strong enough to face the dragon" as the goal after the
  level; pack 1 as 6–8 one-hit goblins with level 2 there (about 0:45 instead of 2:00); a first chest whose weapon auto-equips
  and changes the hero's look; Nettle as one "Take Shadowstep" card instead of the full shop; small surprises every 20–30 s
  (a goblin balloon dropping a crate, lightning splitting a tree over a chest, a boar bursting through a fence).
- **Shorten the first level from 5 packs to 3–4?** (the Victory at about 2:30 instead of 4:00 for a blind player)
- **Sunford on the first visit:** a big "On to the Goblin Hollows" button that skips the map, or keep the map?

## #Event-Analysis round 2: open questions (report: reports/event-analysis-report-2.html, the 0.13.2 fit test)

0.13.2 averaged 7:48 in Poki's record (7:17 without one 4.4-hour session), median 2:00. Ranked by what each is worth:

- **A. Sunford → the siege (50 % lost, at minute 6–8).** Mara meets the hero at the tunnel's mouth and her talk ends with one
  "To the Hollows' gate!" button that starts the siege (no map), or the Undercroft's tunnel comes up at the gate during the siege
  and Sunford follows it. Which one?
- **B. After the Bandit Chief (26 % of the winners lost).** On the first visit: the cage opens from the Chief's drop, the three
  cards come at once, and taking one is the exit (the descent plays; no light, no "Leave the area?"). Build it?
- **C. A shorter first level.** The wolves join the raiders' ambush as its second wave, and the palisade key moves into the Chief's
  fight: three fights, the Victory at about 2:00. Build it?
- **D. The first minute (28 % gone).** The drake circling in the far sky from the first second and swooping at about 0:08, landing
  above the cage at the Victory; goblins out of the grass within 5 s of the landing; the first chest on the path; Nettle walking
  up with her card; a target (the cage, or the Chief on a ridge) in view from the start. Which of these?
- **E. The tail's walls.** The Colosseum (1 win in 29 visits) and the Hollows' bosses (36 deaths in 77 visits): soften the first
  attempt?

## #Event-Analysis round 3: open questions (report: reports/event-analysis-report-3.html, the 0.14.0 fit test)

0.14.0 averaged 5:24, median 2:01, between 0.13.2's two tests (7:48 and 4:42): no regression in the first 10 minutes. Ranked by worth:

Answered by the owner on 2026-12-08 (built, see the defaults below): A (a softer first attempt at the Warchief and Tusker, and
Mara's gift), C (all of it), D's one-tap card for Nettle, and F's pan replaced by an opening on the cage. B is declined.

Still open:

- **F. The dodge freeze.** One line and the lit button in the freeze (no speech bubble, no movement hint), or slow motion instead of a
  full stop?

## #Event-Analysis round 5: open questions (report: reports/event-analysis-report-5.html, the two 0.15.0 fit tests)

Answered by the owner on 2026-12-13 and built on 2026-12-14 (see "The owner's build request of 2026-12-13" below): A with the dodge roll, B, C and F (into the wolves' den). D and E are still open.

0.15.0 averaged 5:33 and 5:54 (pooled 5:43; 0.14.2 pooled 4:32), median 2:12, engaged (3 minutes and more) 40 % and 43 %. The gain is
time, not players: per new player the same share beats the Chief (29 %) and enters the Hollows (14 %) as in 0.14.x, about 1.5 to 2
minutes later on the clock. The median player leaves at the trapdoor (the dodge lesson: 50.3 % of new players, at about 2:11). Before
it the first room loses 15 % of the players who picked a hero, the corridor after the first fight 13 %, the raider fight 17 %. Defeats
in the first level rose from 1.2 % to 5.6 % of new players (60 of 65 on phones and tablets). Ranked by worth:

- **A. #279 as "the gorge", at about 1:12 (recommended).** In place of the corridor between the two goblins and the shaman: a rope
  bridge over a gorge, two archers on a ledge across, the cage in sight behind them. First volley in slow motion with the dodge
  button lit, two more at full speed with red lines 0.8 s ahead and two crates as cover, then Nettle's card (unchanged) and
  Shadowstep across the gap behind the archers; level 2 lands there. A miss costs 8 % and a stagger, never the run; a player who
  does not use the skill walks across and up a ramp. Build it?
  - **The verb:** the dodge roll (my recommendation: no new button, and the trapdoor then repeats a move the player has), or a true
    duck (a context button like the cart's Jump, a new pose on every hero look)?
  - **The trapdoor's lesson afterwards:** keep its slow motion and prompt as they are (my default), or shorten it for a player who
    rolled on the bridge?
  - **The archer behind the cart** takes the same red lines (my default), or stays as he is?
- **B. The first chest on the road**, between the dummy and the dying guard: 71 % of the players at the dummy open it now, and 53 %
  of new players have the blade against 77 % in 0.14.2. Move it?
- **C. The roll pays off:** a hero who rolled off the trapdoor in time sees the first raider fall into the pit (two raiders to
  fight, not three; 67 % of these fights last over 20 s). And a row per defeat, `plains:down-<pack>`, since no row says where the 65
  defeats happen. Build both?
- **D. The Hollows, softer on each retry** (round 4's B, still open): 165 enter, 83 win. Worth the most to the average (+23 to +45 s).
- **E. The camp's three cards as one tap each** (round 4's A, still open): 304 see them, 256 take one.
- **F. The rune plates and the ore out of the second room** (29 of 794 solve the plates; it is the room where the most players stop
  after the first win): behind the wolves' den, or into the Undercroft?

What to expect from A, B and C together: a median of about 2:40 to 3:05, 46 to 51 % engaged, an average of about 6:00 to 6:20. 8:00
needs D and E as well, and then still the long tail. One new scene at a time: measure the gorge before building a second.

## #Event-Analysis round 4: open questions (report: reports/event-analysis-report-4.html, the two 0.14.2 fit tests)

0.14.2 averaged 5:06 and 4:06 (pooled 4:36; 0.14.0: 5:24, inside the noise). Per new player the same share beats the raiders and
about the same the Chief; they only get there 10–20 s sooner, so the median fell (2:01 → 1:50 / 1:40). Nettle's one-tap card
(78 % → 96 % take it) and the Hollows ease (40 % → 56 % of entrants win, Woods reached 4.1 % → 6.5 %) clearly worked. Ranked by worth:

- **A. The camp's three cards as one tap each (+0:22).** 22 % close the cards without a skill, as Nettle's card did before it became
  one tap. Three big "Learn <skill>" buttons, no costs, stats or close; the camp and the walk to the way out stay (not round 3's B).
- **B. The Hollows, softer on each retry (+0:29).** 44 % of entrants still don't win. Each defeat by a Hollows boss takes another
  10 % off that boss's health and damage, down to half, until it is beaten; the defeat screen says so.
- **C. The first level's middle: BUILT 2026-12-10** (the owner's pick). Rows for the next test and a timed playthrough; see below.
- **E. The dodge lesson in slow motion: BUILT 2026-12-10** (the owner's pick; the idle walk stays). See below.

Don't shorten the first level further to keep players: it only shortens the sessions.

## Owner notes of 2026-12-14, third and fourth batch (the Undercroft's light, carts, badges, chests, borders; the train's view, numbers, boss warnings, the mole's noise, the ram): what was changed, defaults chosen

**The Undercroft is dark from end to end; the hero's circle is 30 % wider.** The rails' room no longer lights up as a whole. A lit brazier throws its own circle (6 m), and so does every lamp.

- **Lamps in the station, the stash and the arena come on one room after the other** as the hero reaches each, never the whole way at once. Past the arena it is dark to the way out. Say if the arena should be lit in full for the fight.
- **The train carries a lamp**: a second circle 7.5 m up the rails from the hero, so the way ahead is seen while riding.

**Carts, mine carts and wagons have a floor and side boards.** Their beds were boxes cut with so few segments that they read as a diamond from above; they are planked boxes now. The rails' end buffers had the same fault and are a beam on two posts each.

**Barrels on the rails block a hero on foot**, and so do the standing cars; nothing blocks while he rides. He slides round them and never stands inside one.

**Walking to the stash without the train moves the objective on.** The stash is the stash however he got there.

**One objective badge everywhere: the first level's chip** (parchment, a little quieter once it has been read: see 2026-12-15). The Undercroft's dark banners, the siege's banner and the chase's line are gone or follow it.

- **The stash's count is on the chip** ("Open the smugglers' chests. 1/3", the chest icon); "Defeat the Goblin King" shows his portrait; the siege shows a pip per tower.
- **The siege's hint ("Walk up to a glowing catapult lever…") stays, on paper**, under the chip.
- **The wagon chase keeps its bar at the bottom** (the bandits' heads and the mule's health need the room); it opens like the chip, with the gold disc and "Fend off the bandits!". Say if the words should move to the top chip as well.
- **The dimmed chip** was a dark slip with gold words here; the owner turned that down on 2026-12-15 ("not in the usual objective badge design"). It is the same paper chip at 86 % now (see that day).

**Chests.** What comes out is shown on a small parchment badge with its icon ("+283" and a coin, "+1 potion" and a flask), for 2.05 s (two and a half times the old 0.82 s); every chest in the game.

- **Opening takes 0.95 s** with a shaft of light and two rings off the lid, and **the finds come out one after another** (the first 0.3 s after the lid, each further one 0.5 s later), not all in one frame.
- **"Better than usual" is a find above the place's commonest tier** (the lower of two equally common ones). It gets its own fanfare and light. Say if it should be rarer (two tiers above).

**Borders and props.** The plains, the cave and the forest draw from 10 to 12 border shapes and 7 to 8 decor shapes each (were 3 to 4): mossy boulders, slabs, rubble, twin spires, stumps, capped rocks, five mushroom builds in their own colours, moss patches, oaks, bushes in bloom, fallen logs, ferns.

- **The still bake's allowance per spot went from 15 % to 20 %** over its triangle budget: more kinds of scenery, each culled on its own before the bake. The frame rate in the browser is unchanged (60 to 61 fps at 1280 × 720).

**The train's view.** Drawn back to twice the usual distance (was 1.34 times), looking 4.6 m up the rails: the hero's cart sits at 0.76 of the picture's height, just over the skill bar, and about 13 m of rail are in view ahead of him.

- **The haze moves back with the view.** At twice the distance the whole picture lay in the distance haze (black from the train up); it now starts just past the picture's top edge as on foot, and comes home when the ride ends.
- **Barrels stand 3 m past each crossover's end** (were further down), so they are in the picture before the points are thrown.
- **"Barrel ahead!"** (Ser Aldric, all 39 languages, voiced in the eight) is called 15 m before a barrel on the rail being ridden, about 1.4 s at full speed, and only if the rider has not already leaned to a free rail. **It is dropped if it could not be said within 1.8 s** (another line still playing): later the barrel is under the wheels.
- French says "Attention, tonneau droit devant !" and German "Achtung, Fass voraus!": the two-word forms were read back wrong by the voices. The cap on voiced core lines went from 411 to 412.

**Numbers over heads stay 80 % longer** (1.48 s, a critical hit 1.89 s).

**Boss warnings.** Every boss was put against a hero who never stands still, in a test and in the browser (all 25 bosses): every announced heavy blow lands inside a warning that stood still for at least its last 0.25 s. Two did not, both the Bore Mole's:

- **Its drills** were aimed anew at the hero the moment they left. The red cone now turns with him for 0.4 s and **stands for the last 0.5 s**, and the five drills fly where it stands (measured in the browser: inside the cone's 0.42 rad half angle every time, a running hero 0.34 to 0.68 rad off its middle).
- **Its stone cage** rose round wherever the hero had got to. It now rises round **the circle that was shown**, and only if he is still inside it. A hero at the circle's edge may end up outside the ring: say if he should be pulled in.
- **Ordinary swings have no floor warning**, on any boss, as before: they are the wind-up of the arm. Say if the bigger bosses' swings should get one.
- A warning that was called off (the boss stunned mid-aim) no longer turns after the hero while it fades.

**The Bore Mole's own sounds are 25 % quieter** (all eight: the bore, the burrow, the cage, the drills, the rise, the drill's run, jam and wind-up).

**The ram rolls where its wheels point.** It turns into its way (2.2 rad/s, slower while it turns), rolls to a spot 4 m south of where it will stand and from there straight at its tower; the hero rides at its back whichever way it faces. The towers and the rams stand where they stood: say if the towers should still move in toward the gate.

**About the browser checks.** They were run in a browser of my own on the same graphics card: the shared browser's window was covered and drew at 1.5 frames a second. Before that, key presses from your keyboard reached the shared window during a check (the train was boarded by a real "E").

## Owner notes of 2026-12-14, second batch (the knight's line in the Undercroft, the cage's cries, the hunter's shout): what was changed, defaults chosen

**Ser Aldric in the Undercroft** no longer speaks of a lantern-bearer nobody has met. As they land he says "A sinkhole! I guess we have to find a way out of here somehow. Let's move!" (all 39 languages; re-voiced in the eight voiced ones, German by his ElevenLabs cast voice, the rest by Chatterbox).

- **A full stop before "Let's move!"** (the note had a comma): the voice takes a breath there. Say if the comma should come back.
- **"Sinkhole" in German is "Ein Erdloch!"** ("Erdfall" is the exact word, but a rare one for a ten-year-old). Other languages use their everyday word for ground that has fallen in, or say that the ground gave way where there is no such word.

**The cage's cries for help on the first level are heard three times, no longer all level long.** They called every 13 s, then every 20 to 25 s, wherever the hero was. Now:

1. the first round as before (the hero's "Is there somebody screaming for help?", the cut to the cage, each of the three teachers once, 5 s apart);
2. **one** cry once the bridge's two archers are down and the hero is north of the river, 1.5 s after the fight is over ("Help! Anybody!");
3. **one** cry as he walks in on the four before the closed palisade: they have seen him, or he is within 8 m of their middle ("We were kidnapped!").

- **One cry at each of the two moments**, not a round of three. Say if the palisade should have all three teachers calling, since the cage is close there.
- **The first round is kept at three cries.** It can be cut to the one the view cuts to.
- A hero who reaches the palisade before the bridge's cry was made hears only the palisade's. The rule holds for every first visit, not only the stretched level (a level without the bridge has the first round and the palisade's cry).

**The hunter on the plains shouts "Fight me, Chimera!"** (was "Fight me, Nightmare!"), in all 39 languages with each language's own word for the beast, said as a call (Czech "Chiméro", Polish "Chimero", Ukrainian "Химеро"). Re-voiced in the eight voiced languages with the same engines as before, the pause between "Fight me" and the name still measured on every take.

- **Worth a listen: the Russian shout.** Of sixteen takes only one kept the pause in its range, and the checker read its first word back as "Срайзи" for "Сразись" (a shouted word; the two takes it read back cleanly paused 0.4 s and 0.7 s, too long). Say if it sounds wrong and the pause's range is widened for Russian.
- The German shout is voiced with ElevenLabs' own break tag between "mich" and "Chimäre": both are the same sound, and twelve takes without it ran them into one.
- The voice collector now lists, last, every line that is about to be voiced from a spoken override (`SAY` in `tools/voice/collect.mjs`): the shout's overrides still said "Nightmare", and the check lets a three-word line pass with one word wrong, so the first French take said "Cauchemar". It was re-voiced.

## Owner notes of 2026-12-14 (the Goblin King's card, the celebration's shields and mugs): what was changed, defaults chosen

**Mara's Goblin King card shows his portrait.** It asked the icon set for a `crown`, which the set does not have, and `GameIcon` draws the question mark for a name it does not know. The card now shows the Goblin King's painted portrait in a gold ring. A test reads every literal glyph name in the templates against the icon set (the pug templates are not type-checked, so nothing had said so); `crown` was the only one.

**The celebration: the crest is a shield on the goblin's own arm.** It was a loose piece set down beside each goblin (0.42 m from his middle, on whichever side his fist's shadow fell, up to 0.48 m above the fist), 0.68 m across on a goblin 0.94 m tall: so it stood off to one side of a goblin facing the camera, and at the top of the cheer it stood in his head. It is now a child of the rig's shield hand, in his fist through every frame and from every side.

- **The shield is smaller**: 0.48 m across (was 0.68 m). At the old size no hold keeps it out of his head: a goblin's raised fist only reaches his ear.
- **It is raised up and out, its face to the sky**, not straight overhead: the arm in a V, the head tipped away, the shield reaching past the fist to the height of his crown. The pose was searched for the one that clears head and ear and reads from the camera on every side (the emblem is seen at 57 % to 94 % of its full face, whichever way the goblin stands).
- **A goblin whose shield arm is on the camera's side holds it in front of his own body** at the top of the cheer (two of the eight): his face stays in view. That is where a real shield on that arm is seen from; say if those two should turn or change places.
- **The crown on the emblem stays upright on the screen** however the arm turns it.
- **At rest the goblins stand easy with the shield at the hip** (they stood in the boxer's guard, fists up, at their own feast).
- **The dwarfs' mugs are in their left fists** (the right holds the hammer). They floated in front of the chest and rose and sank on a beat of their own while the arms hung; now the mug goes up when the arms do, at the cheer. Between cheers it is held at the hip: say if they should lift it to drink in between.

## The owner's build request of 2026-12-13 (#279, #280; round 5's A, B, C and F; the first level's ground plan; the Hollows): what was built (2026-12-14), defaults chosen, change freely

**The first level's ground plan.** The rooms are laid by hand (`data/altTutorial.ts`, `ALT_ROOMS`) and the road no longer runs one line north: from the landing west along a river's open bank (dead guard, dummy, first chest, dying guard, the dog), into the two goblins' room at its west end, north over a plank bridge under an archers' ledge, on to the shaman, north-east to the trapdoor, north up the cart road, into the wolves' den top-left, south-east to the four with the key, north-east through the palisade to the Chief. Every prop and scripted scene of the old level is kept. What is seen before it is reached: the river from the road; the bridge, the ledge and the guard with the sword from the goblins' room; the four with the key across a pond from the cart road; the camp's caravan across a second pond from the den. At five places the view leans toward what lies ahead and pulls back by 10 to 20 % (`ALT_VISTAS`).

- **Not as proposal A had it: the cage is not in sight from the bridge.** The Chief's camp is at the far end of the map; the cut to the cage that the dog brings shows it as before.
- **A loop was not built** (the Chief's camp on the river's north bank, opposite the landing, so the whole level circles back): its corridors were longer, its way out lay beside the way in, and in landscape only a strip of the camp showed. Say if it should be tried.
- **The four with the key wake only for a hero who can walk to them in 15 m.** Seen across the pond they would wake, run to the water and stand there.
- **The mule finds no place on 3 of 66 seeds** (7 of 66 before the rebuild); the fresh save's seed has it.
- The level is 50 by 87 cells (the old one was 40 wide and taller).

**A. The bridge (#279), with the dodge roll.** Two bandit archers stand on a ledge over the far bank. From the hero's first step onto the planks: a draw after 0.55 s; each archer's red line follows the hero for 0.65 s and stands still for the last 0.3 s; the arrows fly at 21 m/s; a volley every 1.3 s for as long as he is on the bridge or on the way under the ledge. The first volley runs in slow motion with the dodge button lit, once a visit, only for a player who has not learned the dodge. A hit takes 8 % of his health and shoves him a step, one arrow a volley, and never takes him under 30 %. A roll as the arrows fly, or one of the two stacks of crates between him and the bow, saves him.

- **"Two more at full speed" became "as long as he stands there".** After three volleys Nettle walks to him from behind the second stack and her card opens; the bows are still while she walks and while the card is due. After it they shoot again until he is up on the ledge or has walked on.
- **The lines show 0.95 s before the arrows fly**, not 0.8 s (plus the flight, about 0.5 s).
- **The trapdoor's lesson is unchanged** (the default named in round 5): the bridge marks nothing learned, so the trapdoor still slows the world for its roll.
- **The archer behind the cart is unchanged** (the default named in round 5 was the same red lines; left as he is because the owner did not ask for it).
- **Level 2 lands with the second of the ledge's archers.** A player who walks past them gets it with the second raider, as before. They are no part of the win or of level 3.
- **Shadowstep onto the ledge, or the ramp at its north end**: both let the archers go and they fight as archers do. Rows say which (`gorge-step`, `gorge-climb`).
- **It is a river with a plank bridge, not a chasm**: nothing can be fallen into.

**B. The first chest** stands right beside the road between the dummy and the dying guard.

**C. The roll pays off.** A hero who began a roll after the hatch cracked and is off it when it gives way sees the first raider leap onto it (0.42 s) and go down with it (0.6 s): two to fight, and the kill is his. A hero still on the hatch falls onto the spikes and fights three, as before. A defeat on the first level sends `plains:down-<where>`.

**F. The rune plates and the ore** are in the wolves' den (the plates on its west side), and the den is wider (radius 6.6 cells, was about 5).

**#280. The guard with the sword** lies on his back north of the goblins' room, on the way to the bridge, a broken shield beside him. 0.55 s after the last goblin falls the sword tips over, meets the ground and bounces once (two sounds of their own, a little dust); his limbs move for 1.5 s and he is stiff. Once a visit.

**The Goblin Hollows, three soft minutes.** Corrected by the owner on 2026-12-14 (first built as "every blow at 30 % from the first fight", which was not what was meant: "the goblin hollows should not become a cakewalk"). Nothing is eased for a hero who holds his own. Once he has lost more than 30 % of his full health (his health under 70 %), for 180 s or until the visit ends: every enemy blow lands 30 % lighter (70 % of it), and nothing that hardens foes is in force (the adaptive pressure is held at nought and put back afterwards, no damage ramps, no damage floors, no frenzy, no bonus for a foe above the hero's level).

- **Once a visit.** The three minutes begin the first time he is under 70 % and do not begin again after they have run out. Say if a second fall under 70 % should start them anew.
- **The clock runs on from there**, between fights too (not while the game is paused or a window is open).
- **Until then the Hollows are as hard as before this build**: the pressure, the ramps, the floors and the frenzy are all in force above 70 % health.
- **Every visit of the campaign's Hollows has it**, a veteran's too (as asked: "only goblin hollows"). Not the invaded Hollows, the Undercroft or the siege. Should it end once the Goblin King has first fallen?
- **The 30 % comes on top of what already eases a visit** (the kit's ease, the bosses' ease before the King's first fall).
- **Nothing on the screen says so.** A line or a mark would be new text in 39 languages; say if it is wanted.
- **A row says when it began** (`hollows:hollows-soft`), so the next test shows how many visits needed it and how they ended.

**The Hollows' entrance hall and the Windrunner's master.** The way in is a hall nine rows longer than it was. Weapony Landfill stands a few steps in, and past him, on the other side of the way, Sefa Galewing of Silverbridge.

- **Her first lesson is a gift on one card** (my addition, after Nettle's card: 96 % take a one-tap card). "Sefa Galewing teaches you Gale Arrow", one button, whatever its fee and asks. After it she opens her lesson window, where the rest of her school costs and asks what it does in Silverbridge.
- **Meeting her finds her class** (`foundWindrunner`): she teaches in Silverbridge without her test of eight archers and two swiftferns. Say if the test should stay.
- **No new text and no new recordings**: the card's words, her name and her one line after the gift ("Feel the wind on your cheek? …") all exist.
- **The invaded Hollows keep the short way in** (nobody stands there).

## The first level after the owner's notes of 2026-12-12 (0.14.x did not hold players): what was built, defaults chosen, change freely

The order now: start room (dead soldier, dummy, chest north-west of it, the dying guard north of that) → the dog → the corridor and
the cage pan → the two goblins, the ore and the rune plates on the right → Nettle in the corridor → the shaman's room → the trapdoor →
the cart and its archer → the wolves' den and its golden chest → the key's four, the palisade, the Chief, the cage → the gate out.
Gone: the opening shot on the cage, the goblin rush and its lightbox, the chest thief, the idle walk, the mounds under the road, the
tree the drake set alight at 0:08 (its shadow still glides over there, and again as the raiders come out).

- **The cage pan can come before two seconds are up.** You asked for it 2 s after the hero walks into the corridor north. The
  corridor is about 8 m and the goblins see him at 5.5 m, so a hero who runs is in the fight after about one second. *Default:* from
  the moment the dog is met the two goblins do not look up until the pan is over, and the cries begin 2 s after he enters the
  corridor or as soon as he is within 8 m of a goblin, whichever is first. Alternative: a longer corridor (one more room step).
- **A hero who never stops for the dying guard** is among the goblins before the dog reaches him: he meets the dog after that fight
  and the pan follows it. Alternative: hold him for the guard's four seconds (a stop; the fit tests punish stops).
- **The dog.** A brown wolf's body at three quarters of its size, in from 10.5 m up the road. It never fights, nothing targets it,
  the hero walks through it, and left 15 m behind it is simply back at his heel. Past the palisade it runs to the cage and sits.
  **It stays in the first level (your answer of 2026-12-12):** 0.9 s after the cage opens it runs to the camp fire behind the
  teachers and sits on its haunches at the place round the fire farthest from theirs, until the hero leaves. *Defaults:* that
  place (2.2 m from the fire), a soft bark as it sets off, its eyes on the hero while he is within 7 m, else on the flames.
- **The shaman** (`grassShaman`): six blows whatever they deal (a damage-over-time tick is a quarter of a blow at most), fireballs
  from 8 m every 2.3 s at 0.42 of a goblin-level hit, two gnomes 1.6 s in and again every 13 s (two at a time, one blow each, no
  reward). It jumps out when the hero is within 3.6 m of its grass or 45 % up the room. Its bar toast says "Goblin Shaman".
- **The thorn hedges** shut both corridors a quarter second after the jump and wither with the shaman. Anybody standing in one as
  it grows is set on the room's side; the dog left outside is put back at the hero's heel.
- **The two level-ups** (`sim/firstXp.ts`). Kills still pay by the formula, scaled so that the road adds up; the second raider tops
  the bar up to level 2 and the last of the Chief's crew to level 3, and no kill before either fills it. The rune plates' fifth of a
  bar never fills it either. A hero who left a pack or the archer standing ends at level 2. The later siege's "then makes it 3" no
  longer applies.
- **The archer** (your note of 2026-12-12: he attacks from afar). He stands rooted 2.9 m behind the cart, sees the hero as soon as
  the hero is within 8 m of the cart (about when it comes onto a desktop screen) and looses over it, as far as 12.5 m. His arrows
  fly straight at where the hero stood (a walking hero is seldom hit; about 6 damage each at level 2) and only rock stops them.
  Pushing the cart aside is how the hero gets at him. He counts for level 3. Alternatives: harder arrows, or a second archer.
- **No mimic on the first level** (a bug the timed run found: the den's golden chest was the visit's mimic on the first-visit seed).
  Its rune chest and the hat's chest are always what they look like.
- **The training run opens the two gift chests** (the blade, the hat), as players do; the coach's WASD / click hint is hidden
  while a film shot plays (it hung in the middle of the cage pan).
- **The den's hat**, "Hedge Mage's Hat": uncommon, level 1, +8 INT, +4 END, +20 mana, a gift (never in a drop table), put on at once
  on the first level with a "+n mana" toast. **Its icon is painted** (2026-12-12, one generation on the gift sheet: a moss-green
  pointed hat with a bent tip, a leather band and a green leaf); the Sunford Blade, which shared that sheet and had never been
  painted, got its painting in the same pass (a steel blade with a green glowing fuller and a sun pommel). Worn, both take their
  colours from their icons like every painted item (the hat is green on the hero's head now, it was the rig's purple). I added
  only their two lines to `itemPalette.ts`: running `tools/item-palette.mjs` over everything would re-derive 634 existing
  entries with slightly different values (some swap main and accent), which would recolour worn gear across the game.
- **Exit gates.** A way two cells wide and one or two deep into the rim above the boss's room, the gate at its mouth: two big trees
  (plains, woods, farms), a timbered adit (caves, mines), a stone arch (temple, citadel, fortress), two standing stones (ash, snow,
  peak, rift). *It is a nook, not a path to the map's edge:* the first build cut through to the edge and broke the two rules every
  place keeps (a solid rim; nothing unseen stops the hero). 114 of 120 probed layouts have one; the six without (four of them the
  rift) keep the light and the Leave button only. Pale motes rise in it once the place is won. Open: a painted look per place.
- **The gate's question on the first level** uses the light's window with its own sentence ("The teachers are still locked in their
  cage. Leave anyway?" / "Your free lesson is still waiting. Leave anyway?"). Leaving anyway skips the free lesson, as the light does.
- **The raiders** come up on the south side of the hatch in a puff of seven sprites each (no flash, no ring); the roll of the dodge
  lesson goes south, away from the hatch. A hero thrown off the hatch lands clear of its square.
- **The wolves' pounce** waits until he is 3.4 m north of the hatch.
- **Kept in the code but no longer reached in play:** the goblin rush, the chest thief and the digging (the old short first level
  still lays the rush, and nothing starts that level any more). Say the word and they go, with their sounds, strings and set pieces.
- **A visit saved in the middle of the old first level** does not fit the new one: it starts the level again (the flow's own fallback).
- **Voice core cap raised to 409.** The hero's "Where do you come from?" (`dlg.bark.hero.dog.1`, hero and heroine) is a `dlg.bark.`
  line, so it is voiced in all eight languages (German with the cast voices, 36 credits): 407 to 409, `max` in
  `data/voice-core.json` follows. Keep it or trim a bark.
- **Step rows renumbered** `01-dummy` … `20-out` (`docs/poki-play-stats.md`); 0.14.1–0.14.3 rows read `01-opening` … `16-out`.

## The owner's ten notes of 2026-12-12 (second batch): what was built, defaults chosen, change freely

- **The beast caller in the cage (your note).** Old Rowan Thistlefoot takes Warden Odalys's place among the four caged teachers, in
  the Undercroft's party and on the camp's three cards (Flame Bolt, **Call Wolf**, the monk's). My defaults, each one line to undo:
  - **Sunford teaches both** (your note of 2026-12-13: "keep the soul warden teacher in sunford too"): Warden Odalys is back in
    her hall at her old place, and Rowan stands out on the street some 7 m from her door, with no house of his own (seven schools
    in the first town now). Silverbridge is unchanged: Odalys teaches there openly, and Rowan's own corner there still needs its
    secret (`foundBeastcaller`). *Alternative:* a house for him (it would move the other houses of the south row).
  - **Freeing him opens his school.** Opening the first level's cage finds the Beastcaller's class on the spot, as the Goblin
    King's cage does for the Frostwarden. In Sunford (and Silverbridge) he then greets the hero as someone he knows ("Oh, it's
    you. Bramble's been waiting.") and teaches; his test (eight spiders in the Woods, two moonbells) is not asked. A hero who
    left him in the cage finds a stranger with that test in both towns, with no trainer's sign or goal chip till it is passed.
    No line was written or re-voiced for this. *Alternative:* keep the test for everyone and let the camp's Call Wolf be a
    one-off gift.
  - The chalk picture of the wagon over the trapdoor in the Undercroft is read by him too (the line and its eight recordings were
    made with the other two), so nothing of Odalys's is heard on the first level or below it; he stays a man.
  - His three caged lines ("We were kidnapped!", "Ouch! Watch the barrels!", "A trapdoor under a wagon. So that's how they caught
    us.") are voiced in all eight languages (German with his cast voice). Odalys's three recordings of them are no longer used.
  - His companion's dart in the Undercroft is poison-green (hers was shadow).
- **The hop stop on the cart ride** runs out after 3 s as before, but no longer hops for the player: the cart hits the obstacle.
  The tip is only marked done when the hop was pressed, so a player who missed it gets the stop again on the next ride. Step rows:
  `lesson-hop` (pressed) and `lesson-hop-missed`.
- **The false floor** (Undercroft, and the Hollows' one) shows nothing until someone stands on it: then cracks run out under his
  feet, the ground sags, dust rises, the red warning ring shows, and after **1.6 s** (was 1 s) it drops. In the Undercroft it lies
  right in front of the golden chest (its middle 1.9 m south of the chest, 1.7 m radius), so opening the lid from the front or
  either front corner stands on it; a hero who walks off after the lid is up is out in time. The painted slab with the rune ring
  is gone, and the goal line no longer says "Mind the pressure plate!" (all 39 languages).
- **The mule and its cart** block two cells (3 m × 1.5 m), squared to the grid, so they can stand at one of four headings only
  (it was any angle). The sack it eats from lies in front of its nose.
- **The mage hat:** any hat that gives Intelligence is the new pointed hat (Hedge Mage's Hat, Apprentice's Pointed Cap, Cinder
  Wizard's Hat, Hat of the Starweaver): felt in the icon's colour, the band in its accent, a lit leaf in the tier's colour, a
  buckle, a patch, the point folded over backward and swinging. Hats without Intelligence (Minstrel's Hat, Herald's Cap) keep the
  traveller's hat. The enemies' and townsfolk's plain wizard hat is unchanged.
- **The way out of every fighting place** (your notes of 2026-12-12 and -13): nothing of the border stands behind the way's end
  any more. A lane four cells wide runs on through the trees, rocks or walls out of the picture, and a low gate across the way's
  end is shut until the place is won, then swings open (wooden pales behind the two trees, the adit and the standing stones; iron
  bars under the stone arch). The two trees' crowns stand outward so the gap shows. The map's rim there is still solid: he leaves
  0.6 m into the way, long before it. On the first level, a player who answers "stay" at the gate's question can walk up to the
  open gate and no further.
  - **The peak is the exception:** its summit is ringed by the place's own path, so no lane can reach the map's edge. There the
    lane is one row long and ends in the dark mouth of a tunnel into the rock (a lintel and two jambs of the peak's stone), the
    wooden gate in front of it. *Alternative:* move the peak's gate to a side of the summit; every side has the path behind it.
  - A place whose rim behind the way is neither free to the edge nor three rows of plain rock keeps the old nook (none in the
    seeds tested; the peak always has the three rows). Places with no gate at all (the rift in about 4 seeds of 10, the plains in
    1 of 10) still have only the Leave button and the light, as before.
- **The drake's fire** is tongues of flame now (a new sprite shape), red at the edge to yellow at the heart, with sparks and dark
  smoke; its breath is a jet of the same from the sky, splashing where it lands. On the wolves it burns 5 s and shrinks evenly to
  nothing. The tree of its first pass burns on for 28 s as before, with the new flames; so does a tree struck by lightning.
- **Nettle's card** is the game's own window (parchment, purple) with the skill as its title and one green "Take Shadowstep" button;
  it still cannot be closed, and Space or Enter take the skill.
- **Before a cut** (the cage, the drake's strafe) the hero and everyone else stop and stand: no running on the spot.
- **The smith's winch** in the Undercroft's cove blocks its cell.

## #Event-Analysis round 4: what was built (2026-12-10), defaults chosen, change freely

- **The Nettle wedge (a bug the timed run found).** After her card Nettle stood 1.7 m beside the hero, on his way on, often in the one
  gap out of the trapdoor's clearing; a hero walking up into it was pushed straight back with a wagon on the other side and could not
  pass (4 of 8 timed runs stuck for good, in the raiders → strafe stretch that loses 13 %). Now the hero walks through her (`passable`,
  a shadow), and a hero pressed into anyone else who stands fast slides round them on the open side. After: 7 of 7 runs went through.
  *Default:* walking through her. Alternative: she steps aside or vanishes in a puff once her card is answered.
- **E: the dodge lesson in slow motion.** The world eases to 10 % speed in 0.25 s, holds there while the prompt is up, and eases back
  up over 0.3 s after the roll. Nobody rolling: the hatch gives way about 8 s later (30 % damage, set on the rim, as before) and the
  next charge teaches the roll; row `dodge-missed`. *Defaults:* the 10 % floor (≈8 s to roll) and only the roll taken during it.
- **C: rows for the next fit test** (`docs/poki-play-stats.md`): `fight-<pack>`, `long-<pack>` (20 s of play), `walk-wolves` /
  `walk-key` / `walk-chief` (6 m set off), `idle10-<last pack>` (10 s, no input, no fight, nothing open, raiders to Chief).
- **C: the timed playthrough** (`scripts/first-level-timing.mjs`, the training run on a first-visit save; it now takes Nettle's card
  as players do): about 104 s from the pick to the way out; after the rush each fight 9–14 s, each walk 4–9 s (≤ 25 m). Real players
  are 4–5× slower over the same ground, so the next test's rows decide what to change in the middle; nothing else was changed there.

## #Event-Analysis round 3: what was built (2026-12-08), defaults chosen, change freely

- **The softer first attempt at the Hollows' bosses.** The Warchief, the Tusker and the Goblin King have 75 % of their health and hit
  for 70 % (their damage floor too) until the King is beaten for the first time. Only in the Hollows proper: not the gate's siege, the
  Undercroft, an invaded visit or the films. Default chosen: "until the King is beaten" (a save that shopped first gets it too; the
  report asked for "a save that has not shopped", which is harder to read and would punish a careful player).
- **Mara's gift.** Going straight to the Hollows on Mara's call gives the Band of Swiftness (+4 Dexterity, an existing ring) and the
  Masterwork Silver Buckler · DEX (+4 Dexterity, +2 Endurance, an existing smith piece), both put on at once; the call's window shows
  them. Once per save. No book with Dexterity exists, so it is the buckler; a hero with a tome in the off hand keeps the tome and finds
  the buckler in the bag. Until the Woods the auto-equip only swaps a gift for a piece of the same tier or higher (it could otherwise
  put the Wooden Buckler back on a strength build).
- **The first level opens on the cage.** At the start of a new save's first level the camera is on the caged teachers while the first
  cry for help is heard (behind the hero pick, so it is seen when the pick closes), holds 3 s, then flies to the hero, who says his
  line. Once per save; a later visit or a replay starts on the hero, with the cries as before. The cut to the cage at the trapdoor is
  gone. Its step row is `01-opening`; the rows are renumbered (docs/poki-play-stats.md).
- **The chest thief.** A goblin crouches behind the first chest (unseen until the rush is beaten, he cannot be hit). As the rush is
  beaten (the Shield Slam or the last one felled) he grabs the chest, holds it over his head and runs up the road toward the trapdoor
  at 80 % of the hero's pace. The goal chip reads "Catch the thief!" and the chevrons follow him. He stops 7 m short of the trapdoor
  (never on the hatch), darts away from the hero at most twice, and one blow fells him: the chest drops where he fell and bursts open,
  its blade going on at once. He pays no experience or gold (the chest is the reward). Defaults chosen: a plain goblin (no new look),
  the pace and the two darts.
- **The road to the trapdoor.** Its clearing is about 20 m from the landing (was 36): the two steps up to it are 6 cells each (were
  11), and their sideways wobble a third of the road's. No training dummy and no ore rock on the stretched first level. The robbed
  caravan's spill before the trapdoor is one coal and one or two sacks now (was two coal and more sacks).
- **The hero walks on by himself.** On the stretched first level, after the rush is beaten, 4 s without input (no talk, no window, no
  fight on him): he goes after the thief and strikes him, or else walks the goal chip's way to the next objective. Any input stops it.
  Row `idle-walk`, outside the numbered funnel.
- **Nettle's card is one tap.** No window, no shop: her line, the skill's icon and description, and one button "Take Shadowstep"
  (Space or Enter too). The whole card is the button; it cannot be closed without taking the skill.

## #playtest-weakspots round 2 fixes (1–9, 11, 12): defaults chosen

The owner asked for weak spots 1–9, 11 and 12, the step rows and heartbeat in the play stats, Tusker's first charge 25 % shorter,
the boss hall won when the boss falls, a shake and a refusal sound for a skill with no target, auto-equip until the Woods, and the
video icon only on ad-provider builds. These are the values picked where the request left one open; each is in effect until changed.

- **The hall's rout.** When a finale group's boss is down, every member still standing flees at once and is gone after 1.2 s
  (`ROUT_S`); the hall counts as cleared and the Leave button and the way out work. A toast says "The rest of them flee!".
- **Tusker's first charge** starts at 10.5 m instead of 14 m (`FIRST_CHARGE_RANGE`) and runs 25 % less far; later charges are
  as before. At his second phase the King steps down and a health potion drops by the hero.
- **The refused skill.** Every refused press of a slot shakes it (0.3 s) and plays the refusal sound, now pitched for phone
  speakers (520 → 400 Hz and 390 → 290 Hz; the old 110–180 Hz could not be heard on a phone). Reduced motion: no shake.
- **Auto-equip until the Whispering Woods.** At a visit's end (and at the King's hoard) every piece in the bag that is better
  for the build than the worn one by more than half a point of the bag's own score goes on by itself, and the result screen
  marks it "Equipped". "Better" weighs the attributes the build has put points into most (a dexterity build takes the dexterity
  piece). A weapon is only swapped for one of the same style (melee, ranged, magic) whose attribute the build weighs at least
  as much. It stops the first time the hero enters the Woods (`tips.woodsReached`), for good. No separate toast.
- **The worn piece's stats** show what it gives, in green, instead of what taking it off costs, in red.
- **The bag lesson** fires only when the bag holds a better unworn piece; Weapony's "put it on" only when the piece bought is
  not worn and is better. No more "fits from level N": everything the hero owns can be worn.
- **The belt.** When a visit starts with a different number of health potions than the last one ended with, a toast says
  "Potion belt refilled: N".
- **Sunford's smith step.** After the trainer and the points: "Visit Bram the Smith for better gear", with chevrons to him,
  until the hero has talked to Bram once; never once the Hollows are won.
- **The siege.** The ram is taken from any side within 1.2 m of its box (`RAM_SIDE_REACH`); a spent ram is no longer solid;
  the gold ring marks only the ram in use; the catapults stand at (8, 22) and (25, 22); the hint sits under the goal.
- **The boss hall.** The hero's silhouette under a boss is at 0.78 opacity; toasts come one at a time (2.8 s, 1.5 s when a queue
  waits, at most 4 waiting; boss news first) and a boss's bark steps back while one is up; the hard-crowd-control badge over
  the skill bar shows the status's own icon; the barrage hits one unit at most twice a volley (`BARRAGE_HITS_MAX`).
- **The rails.** The ride's reach is 3.2 m (`RIDE_R`); foes count against it only within 7 m, in sight and reachable.
- **Text over the action.** Set pieces' lines fade out completely after their two seconds; NPC pins and the Mine prompt hide
  while a foe is within 8 m.
- **The Bore Mole.** The view's lean toward a boss never takes the hero out of the middle 60 % of the height (or the middle half
  of the width), and it does not lean toward the mole while it is under the floor. Where it will come up, a gold ring pulses
  every 0.3 s and "It's here!" shows once. At 5 % health or less it comes up for the kill: dazed for 3.5 s, then it only throws
  its drills and never digs again.
- **The target lesson on touch** is a finger tapping the foe; the drawn line from the hero (read as "swipe") is gone.
- **Words.** After the ransom, the film's title is "The King's treasure is yours!" (the pact keeps "The raids are over!"). The
  slain King speaks his last line before the storyteller says he falls. The result screen's "Bosses 1/3" adds "2 more on the
  side paths". Bram, met first as the hero climbs out of the tunnel under his forge, greets him for that. The hero's line at the
  chain gang is now "Gnomes in chains? Maybe I can set some of them free." An item's "found in …" line shows only for a place
  the hero knows. The modal after the King is titled "Two roads lie open!", and its line names both ways.
- **The video icon** was already shown only on builds with an ad provider (`rewardIsVideo`); the playtest build had none. The
  shop's restock button now follows the same rule (it always showed the icon).

### Still open from round 2

- **The status icons sheet was repainted for the new stun icon.** Only the stun icon was taken; the other eleven of that sheet
  came back weaker (the snowflake of "frozen" turned into a star) and the shipped ones were kept. The painting on file
  (`art-sheets/painted/sheet-icons-status-1.jpg`) is the new one: re-slicing that sheet would install its eleven too. Keep it
  this way, or re-roll the sheet until all twelve are as good?
- **Item text naming far places** is now hidden until the place is known. If item descriptions themselves (not the source
  line) name places, they are unchanged.

## #269–#272: the King's hall, the second dummy and the intro's first seconds, defaults chosen

- **#269, who and where:** the Frostwarden master and the Aether-Tech master (Silverbridge's own `sbMasterFrostwarden`, `sbMasterAether`) sit in an iron cage 4.5–8.5 m from Tusker's home, never on the side the hero comes in from, with room in front of it. It is laid on every Hollows visit until they are freed (not in the afterplay's invaded Hollows); a hall without the room has no cage that visit.
- **#269, the key:** a big golden key falls where the Goblin King falls (on foot, after Tusker leaves), arcs down and is picked up by walking over it ("The Goblin King's golden key! It opens his prisoners' cage."). Without it the cage says "Locked. The Goblin King carries its key." The chevrons lead to the key, then the cage, and the goal chip reads "Rescue the prisoners" (a tap walks there) until it is open; Leave stays open all the while, so nobody has to.
- **#269, once out:** they step out one by one, stand side by side in front of the cage and stay for the rest of the visit, facing the hero when he is near. Talking to them opens only their lesson window, no small talk (their Silverbridge lines would not fit the hall; owner, after #269). The cage is laid only while the Goblin King lives: they teach in Silverbridge too, so a visit after his fall never holds them again. Opening the cage finds the Frostwarden's class at once (`foundFrostwarden`, saved on the spot, no master's test) so his skills can be learned right there; the cage also holds a small purse (half a secret chest's gold). In town they are where they always were.
- **#270, the throne:** a crude goblin throne (a stolen wagon seat on a heap of stolen gold, a red cushion, a plank back crowned with a boar's skull and tusks) stands 3.5–6 m behind Tusker's home, facing the camera, raised with the pillars. Tusker's charge smashes it like a pillar but no roof falls: splinters and gold fly, the hall shakes, the King howls "My throne! Tusker, you great hairy oaf!" (voiced in all 8 voiced languages; German says "Mein Königssitz! Tusker, du Trampeltier!" because the read-back never heard "Thron"), and the boar stands dazed 4.5 s (rock 3.5 s, a pillar 5 s).
- **#270, its lore:** a toast, once, the first time the hero comes within 6 m with no boss awake: "The Goblin King's throne: a stolen wagon seat on a heap of stolen gold, crowned with the skull of Tusker's grandmother." Smashed, it reads "Splinters and coins: all that is left of the Goblin King's throne." Not voiced.
- **#271:** the second dummy stands a little up and to the right of the puzzle stone (22 of the 26 test layouts; where plates, rock or her own spot leave no room there it falls back to below the stone, as before), can be hit from the start, never fights back and pays the first dummy's coins when knocked apart. Nettle comes in 0.3 s after the first pack falls (was 1.1 s) and shadowsteps as soon as it is within 16 m of her (was 10.2 m), so she usually gets there first; if the player has already knocked it apart she simply walks to her place.
- **#272:** the loader now stays up until the film's first frames are drawn and settled (the film's buttons, bubbles and stick are painted once, out of sight, and the far scenery is uploaded first), capped at 3 s more. Measured at 4× CPU: the stall after the hero pick fell from about 0.67 s to about 0.19 s, and the loader shows about 0.5 s longer (PERF-LEDGER.md).

## The result screen, and #273: the road from Sunford to the King, defaults chosen

- **The result screen (owner):** no place name and no "First clear!" line any more (the siege's tier line stays). The numbers row (experience, gold, foes, chests, mastery, time) is folded under a small "Details" toggle with a chevron and opens on a tap; it starts shut every time. "First clear" still decides the "Next:" line behind the scenes.
- **#273, the rune puzzle:** gone from the first level, in both layouts. Its place is still found and kept, so the second dummy (#271) and Brann's ore rock (#195) stand where they stood, and the rest of the level is laid exactly as before. The other places' puzzles are untouched.
- **#273, the King goal (who gets it):** a hero who beat the Bore Mole (came up into Sunford through the Undercroft), while the Goblin King lives and the Hollows are not won. Order in Sunford: a trainer (if one can teach now) → points to spend → "Visit Bram" → the chip leads to Elder Mara ("Elder Mara knows the road ahead", the coach's path to her) until her Goblin King topic has been heard → "Defeat the Goblin King". The map shows the same goal. Change: put the King before the points or before Bram.
- **#273, its look:** the chip's very small hop is 2 px every 3.5 s (after the usual new-goal bounce). The map button jumps 38 % of its height and again 20 %, with a squash, every 2.2 s, with a gold glow behind it, for as long as the King is the goal. Both still under reduced motion.
- **#273, its tap:** the chip (in town or on the map) goes straight to the Hollows without the map walk: the siege first while it is still to come, else the Hollows proper.
- **#273, the bag lesson:** the Hollows' lightbox now only comes within 20 m of where the hero comes in (it still waits for Weapony's greeting and for any fight; walk on past that and it waits for the next visit). The town's and the map's bag pointers (the equip lesson's "open your bag" and the bag button's hop) wait until that lightbox has been shown, or the Hollows are won: they fired on the first steps into Sunford with the Undercroft's finds. A bag the player opens himself is still helped. The level-7 misfire in the playtest report was already fixed earlier (#playtest-weakspots round 2 #9).
- **#273, the stop before the King:** once per save, out of the cart at the top of the King's tunnel (or thrown clear of the burnt cart), with no foe awake within 16 m, and only if there is something to do (points to spend, or a better piece in the bag; otherwise it waits for a later visit). The world stops, the portrait lightbox and its painted arrow say "The Goblin King is near! Spend your stat points and put on your best gear.", and "Tap to continue" ("Click to continue" with a mouse) blinks slowly in white 12 px above the skills row (2.4 s a blink). A tap on the portrait opens the book; anywhere else goes on.
- **#273, the first Whispering Woods visit:** every foe has 20 % less health and deals 20 % less damage, on that first visit only (not the wagon chase before it, not an invaded visit, never once the Woods are won). It stacks with the place's other multipliers.

## #277: the first minute of the first level, defaults chosen

- **Something big crosses the sky:** the intro's drake, drawn 2.2 times its size, crosses the plains twice (at 0:20 and 1:15 of play, frozen lessons and windows not counted), 7.5 m up at 14 m/s, its shadow on the ground, a roar, and a fireball into a tree at the edge that burns for 28 s. A view-only set piece: nothing in the fight changes.
- **A power moment at the first pack:** the first pack is seven goblins crouching in tall grass round the far rim of its clearing (the old pair where the clearing has no room for four). Each falls to one blow and hits at 0.3 of an opening goblin. Once three are on the hero and one swings, the shield-bash lesson stops the world (the woven-in tutorial), and the first Shield Slam among them fells every one within 8 m at once, with a shockwave, a heavy shake and a hit-stop. Beating the pack is level 2 on the spot (the intro's banked level-ups stay banked for the rest; the boss still gives a full-health breather when it wakes). Their coins are the old pair's, split seven ways; their experience is the level-up.
- **Balance after it:** the boss falls at about level 2.8 (was 2.5). The road teacher's price on the foes is 2.0x their health (was 2.1x: one slow player of twelve lost the reference fight with the rush in front; at 2.0 all twelve win, the median at 24 % of health left).
- **A visible upgrade at the first chest:** the Sunford Blade (tier 2, level 1, +13 Strength, +4 Dexterity, +4 % damage) comes out of the first chest, goes on at once and shows "+6 damage" (19.8 → 25.9 for the default hero, measured in the game; gear Strength counts at 0.4 and is rounded, so Strength alone gives +5 or +7). The held sword is drawn longer and wider with a glowing green line down its fuller. Never sold in shops or dropped elsewhere; its icon is the drawn sword until `sheet-items-gift` is painted.
- **A lighter Nettle:** talking to her opens one card (her skill, "Take it"), not the trainer window; once taken she only says goodbye.
- **Nettle's arrival:** 3.5 s of quiet after the first pack's last goblin is down (no foe awake within 18 m, none about to see the hero; was 0.3 s, and the owner saw her "mid-fight with the goblins"). When the cut to the cages is owed or about to be (the cage's first cry is due) she lets it go first and comes a second after the view is back (she waits for it at most 8 s).
- **No film over the first action:** the cage's monologue, first cry and the cut to it wait until the first chest is open and the dummy is down, or the hero has walked 1.5 m past the signpost by the landing (the "wayfinder pillar").
- **No cut-away over a fight (owner):** the cut to the cages also waits while a foe is awake within 18 m of the hero or he is within 4 m of a sleeping foe's waking reach, and then 3 s more ("give the player 3 seconds to breathe"). It is queued, never dropped, and it does not start while the drake crosses the sky.
- **One surprise every 20–30 seconds:** after 24 s of play with nothing surprising (no fight, no trap), a goblin balloon drops a crate of coins 6.5 m ahead (12 + 3 per level), or lightning strikes a tree at the edge and bares a small chest (20 + 3 per level), in turn, at most three per visit, never before 0:12. The wild boar of the report is left out.
- **Without the intro:** the hero is picked before the level starts, and the hero stands from the first frame (the knock-down only follows the intro's film).
- **Virtual Dexterity:** points left unspent when the Goblin King wakes (in the Hollows, not invaded) fight as Dexterity until the King's fight is over; spending any point ends the virtual bonus at once.
- **The speared guard (owner):** he lies where the rune stone stood (all 39 seeded layouts with a stone place: on it, or within 2 m where something stands right on it). The goblin rush's grass keeps 3.2 m clear of that place so he is seen, not hidden.
- **The mouse in the lessons (owner):** the painted `mouse-left` / `mouse-right` stand in for the drawn mouse. A click is a small lift, then a press that tips the mouse toward the lit button and squashes it, with the ripple and the click marks on the same beat (1.2 s; 2.4 s where a card only names the button). A hold presses it and keeps it down inside the ring. Reduced motion stills it.

## Owner notes of 2026-12-05 (after #277): defaults chosen

- **Lines queue (owner):** the knight's and every NPC's or boss's spoken lines wait for each other. There is one queue: at most 6 waiting, a line older than 15 s is dropped, and the same line is never queued twice. A line ends only when its words are read AND its recording has ended. Overheard chatter waits while a line is up. A click or tap on the bubble says the line is heard: its recording stops and the next one comes.
- **Intro off:** `VITE_INTRO_ENABLED=false` in `.env` and `.env.example`. The portal env files no longer set it.
- **Result screen:** the "New on the map: …" line is gone. The `results.unlocked` key stays in the locales, unused.
- **The King after Mara (owner):** once Mara has told of him, "Defeat the Goblin King" is the goal before spending points or visiting the smith (trainer → Mara → King → points → smith → leave). The way there is the bouncing map button (#273); chevrons in town only lead to people.
- **No rotten pillars:** Tusker's hall has none any more; his charge only stops at walls. The pillar-hit daze stays in the code for a saved visit that still has one.
- **The Goblin Hollows longer again (owner):**
  - Six clearings before the cart (were four). Two or three side pockets hold a goblin warchief mini-boss each, for the levels.
  - The big gang (5 chained gnomes) is at the first camp, with its overseer. Where that camp has no plain goblin, he is one more foe in it, so its section trick (the cook, the bombers, the brutes) stays. The small gang (2 gnomes) is at the last camp before the cart ride, at least 9 m from the first.
  - Their stampedes and help work as before.
  - The cart ride stays the last way to the King. The yellow chevrons lead to the uncleared camp or pocket boss farthest from the King's hall first (so they sweep toward him). They point to the cart only when every camp and pocket boss is down.
  - The pathfinder's budget is 12000 cells (the Hollows are about 10700 now).
- **One warning at a time, also for a volley:** the King's six bombs count as one warning from the first to the last, and so does his wind-up to them. Tusker's comeback charge waits for all of them.
- **The goblins' cheer (owner):** a crest-bearer raises his shield to the sky in his own left fist (a new `hail` pose: the arm straight up, the other fist pumping, the chest out). The shield is carried by his hand bone, so it can no longer hang behind him.
- **The chase's hint (owner):** the objective chip's paper pill (a gold disc with a target, then the words), not the big dark card. It sits 46 px to the right of the hero's chest, or to his left where the screen has less than 230 px on his right. With the hero off screen, it sits under the top badge.
- **The trader is heard out (owner):** the chase's fade to the Whispering Woods waits while his thanks (or any line) is still up or queued. Clicking his bubble away also lets it go on.
- **The way out's light (owner):** it rises 2.2–4.2 m from where the place's own boss fell (was 3.8–6.6 m), never within 2.8 m of the hero (was 4 m). A side pocket's mini-boss no longer moves it. Where nothing in sight of the body is open, it goes to open ground 2.8 m from the hero, away from the body.
- **Finds in the bag at once (owner):** every item found goes into the bag the moment it is picked up, marked new, and can be put on in the bag window during the visit. Closing that window also changes the hero's look. Where the game puts better gear on by itself (until the Woods), it does so at once too. The visit's end does not give these again, and the result screen still lists them.
  - A visit reloaded after a find keeps that find. The same chest found again pays its sale price, as any second copy does.
- **German voices (owner):** every German line is said by its speaker's ElevenLabs voice (Bram is "Konrad"). Twenty German lines first voiced with Chatterbox on 2026-12-04 were re-voiced with their speaker's cast voice: Bram's two lines on leaving the Undercroft, hero and heroine lines, the freed farmers, the Beastcaller and the Goblin King.
- **Settled (owner): one engine per language.** English stays all Chatterbox: the 22 English lines once voiced with ElevenLabs (Aegis barks, the intro chronicler, Landfill, the trader, the guard) were re-voiced with Chatterbox. French and Spanish are Chatterbox too, but each speaker now speaks from one of ten native voices per language (France French, Castilian Spanish; `tools/voice/ref-cast.mjs`): a short ElevenLabs clip per voice, voiced once for 810 credits, cloned for every line. ElevenLabs lines for French were too expensive. Default chosen: the speakers' grouping into the ten voices (boy, girl, young woman, woman, old woman, man, gruff, old man, deep, goblin) and the voices themselves are my picks from the library by age and manner; a different voice is one line in ref-cast.mjs and `pnpm voice:native-refs --force`. The same 17 ElevenLabs lines in ru, ja, pt and zh (Aegis, Landfill, the guard, the trader) were re-voiced with Chatterbox too. The 5 lines that first kept their old take are re-voiced too (2026-12-05): the read-back check now spells numbers past 99 in French, Spanish, Portuguese and Russian, and knows Whisper's spellings of Oakhaven and of "Вепони"; the Sovereign is told to say "Toi… C'est toi…" (he doubled the "C'est"), and the miner "Ah, du minerai ?" (his gruff voice garbled the line's start without a word before it). Default chosen: the miner's added "Ah," stays in his French line.

## #276: the gnomes' deeps, a plan (not built yet; owner's choices wanted)

What #276 asks for is a new region: a cave system and a crypt under the map, reached by turning lifts, the gnomes' home with special items and mini-games, and a big cave demon. That is several batches, each needing its own art, foes, voice lines and 39 languages. Proposed order, one batch and one commit each:

1. **The lift and the first cave level.** A round stone platform on a huge screw: the hero steps on, it turns and sinks (the camera follows it down, the place below is built behind it), and it turns back up the same way. One reusable set piece, used by every way down. Below: a cave level with its own theme (glowing mushrooms, crystal veins, water) and two or three new foes. This also answers #Alt-2 (a screw lift down from the Ashen Crags, a short level there).
2. **The gnomes' town underground.** A town node of its own, reached only by the lift: a gnome smith and a gnome trader with items found nowhere else (tinker trinkets, lamps, crystal weapons), a healer, a lesson-giver.
3. **Mini-games in the gnome town**, two to start (proposal: a mine-cart time trial on the Undercroft's rails, and a crystal-tuning memory game for a prize).
4. **The crypt.** A level of old tombs under the caves, with undead and a new kind of puzzle (light beams turned by mirrors), as #Alt-2 asks for puzzles other than plates and rams.
5. **The cave demon.** A huge horned shape of smoke and embers with a fire whip, fought on a narrow stone bridge over a chasm that breaks up as the fight goes on. It has its own name and design: an original creature with the same feeling as the one in the books, not a copy of it.

Open choices for the owner:

- Where the lift is: the Ashen Crags (as #Alt-2 has it), the Mines by Ironhold, or the Goblin Hollows (the gnome rebels freed there could be the ones who show the way down).
- Where in the story: its level band, and whether the deeps are optional (a side region) or on the road to the end.
- Which two mini-games go first.
- The demon's name (a proposal: "the Cinder Warden").

## Owner notes of 2026-12-13 (flowers, the Undercroft's light, the unvoiced beast caller): defaults chosen

**Flowers that call to be picked.** Every herb on the Sunford Plains (the first level is a visit to them) stands in a pool of its own light with a soft shaft of it rising behind the bloom; both breathe, quicker and brighter as the hero comes within 8 m; motes rise through the shaft and a ring runs out over the grass every 1.7 s. Defaults I chose:

- **Only the plains** (as asked). The woods, the outskirts and every later zone keep the plain herb with its small glint. One word in `HERB_BECKON_ZONES` (`data/plants.ts`) widens it.
- **The treasure map's scraps do not glow** like this; they keep their own seal.
- The light is the bloom's own colour warmed towards sunlight, so a green fern glows gold-green and not grass-green.

**The first flower's thought.** "I could make potions from it, if I find a teacher!" is said by the hero (hero and heroine recordings, all eight voiced languages; the text in all 39) once a save, in the line queue like every monologue. Defaults I chose:

- **It waits for the "Picked: …" toast to go** (about 2.5 s). A bubble steps back under a toast, so said at once the line was heard and not read.
- **A save that already carries herbs hears nothing**: its first flower was picked long ago.
- **The voice core cap went from 409 to 411** (`data/voice-core.json`): the line and its heroine twin are core lines like every `dlg.bark.*`.

**The Undercroft's light.** The hall is dark from the first picture; nothing waits for the Bore Mole any more. One pool of daylight (5 m lit in full, soft past it) lies under the hole and holds both the landing spot and the place the mole dives, 4.5 m in front of the group. It is drawn in the world too: a warm pool on the floor, a soft shaft standing in the dust, motes drifting down. Default I chose: the mole's break out of the east wall (10 m from the landing) is in the half dark at the pool's edge, seen as a shape with its dust burst; its hop and its dive are in the light. A wider pool would light most of the hall again.

**The beast caller's lines were voiced; the dev server did not know it.** Checked: all 1658 lines have a recording in German (ElevenLabs) and in English, the core 411 in the six other voiced languages, none failed its listening check, none is stale, and every line key the code speaks is in the manifest. The silence in the dev game came from the dev server: it lists the voice folder once at its start and kept that list, so a server started before `voice:gen` ran played none of the new lines (the owner's had been up since 2026-12-12 20:02; the recordings were made at 22:58). Now every page load reads the folder again and drops the kept list when it has changed: a reload is enough. The Poki build 0.14.4 lists the folder at build time and has the recordings.

## Owner notes of 2026-12-15 (eleven notes): what was built, defaults chosen, change freely

**The click hint stays on the training dummy only.** The hero strikes whoever is in reach by himself, so the mouse glyph over a foe or a boss said something untrue. The dummy never wakes and is the one thing that has to be picked, so it keeps the glyph.

**A boss turns to its blow during the wind-up** instead of snapping round when it starts. The body turns at up to 5.2 rad/s and faces the blow by 55 % of the wind-up, so the turn is part of the warning. Only the drawn body turns: where the blow lands, and when, are as before. Measured on the Goblin King, the Warlord and the Frost Jarl: the largest step in one frame was 0.31 rad.

**The Undercroft's train has a clear view.**
- While he is in the cart: the skill bar, the roll, both flasks, Help and the speaker are hidden. Pause, the stick (it leans the cart on a touch screen) and the Hop button stay.
- The objective chip says its piece for 4.5 s, then leaves the picture until the train stops.
- **The riders' shouts stand beside the cart**, not over the speaker's head. Over a head, a bubble lay on the hero's own cart or on the rails just ahead of him. Kept on the screen in a phone's landscape.
- **The hop lesson's stop grows the Hop button where it always is** (bottom right), with its line above it. It used to stand in the middle of the picture, over the cart and the barrel.
- Checked on desktop, a phone in landscape and in portrait: hero, cart and the next obstacle in view the whole ride.

**The dimmed objective chip is the usual paper chip at 86 %.** It is full strength again on hover, and a click no longer leaves a focus ring on it.

**The Bore Mole's cage is shown as a square frame.** It covers the cells that rise (5 × 5 around his cell); the inside is clear.
- Only the band strikes: he is shut in unhurt in the middle, and the rising stone hits him if he stands on the band.
- The cage rises only if he stands inside the shown square. Rolled out of it, he is free, as before.

**The siege's end: he walks into the cave by himself.**
- Once the second tower is down, he walks to the cave mouth. The stick and the keys do nothing, and the coach is hidden.
- The siege ends when he touches the mouth (2.6 m), at least 1.6 s after the wall falls. A hero who cannot get there goes in anyway after 16 s.
- **The black card "Ready to defeat the Goblin King?"** comes at that touch. The Wanted sheet stands right of the line, on every screen. The card holds while the Hollows load (3.2 s at least), and a skipped siege gets no card.
- The Wanted picture was re-cut from its painting at 512 px: the shipped one was 256 px and drawn larger than that on the card.
- The sharpness probe still calls the card SOFT. The cause is the title's glow and the parchment painting, not the scale. Say if the glow should be thinner there.

**The equipment screen's hero** was raised or sunk by the terrain height of the level that was loaded, so he could slip out of his frame behind the stats. He stands on his plinth again.
- Checked through the Chrome MCP on desktop, a tablet and a phone, both ways round. Taking the sword or the shield off shows on him.
- On upright screens a selected item's card still takes the hero's place (as before).

**A skill never used bounces.**
- A slotted skill that has never once been cast gathers time in places where there is fighting (a level, an encounter, the arena). A town, a film, the train or the siege's ram does not count.
- After 2 minutes, with a foe within 11 m and the skill ready, its button hops (3 s cycle) until it is used.
- One button at a time, the first such slot. "Used once" is kept in the save; the 2 minutes are per session.

**"No enemies nearby!"** rises up and to the right of the hero when a skill is pressed with nobody to cast it at, besides the deny sound and the wiggle. It shows at most once every 1.2 s, and is slower than the damage numbers so it can be read.

**Herbs and ore have painted icons in the bag.** Two new icon sheets were painted on the Art Desk, one Gemini generation each: eight herbs; six ores, demonglass and the mythic ichor. The ores came back as one stone shape in eight colours. Say if they should differ more in shape (a nugget, a crystal, a shard).

**After the Goblin King.**
- The window says "Mara will probably send me to the Whispering Woods next." over its buttons.
- "Return to Mara in Sunford" is first and lit; "Into the Whispering Woods" is second.
- Back in Sunford he lands 5.5 m from Mara, she walks up, and speaks her line about his answer to the King. "Where should I go next?" is asked for him, and she names the Woods.
- Then the existing Woods window ("Into the Whispering Woods" / "Stay in Town"). No gifts this time.
- **Mara never walked before.** On the first day too, she spoke from where she stood when her 4.6 s ran out (nothing moved a townsperson the scene had called). She walks now, both times.

## Roadmap #281, #282, #284 and #287 (2026-12-15): what was built, defaults chosen, change freely

**#281: the hero's sentence before the dragon.**
- After the hero pick the screen stays black, and the hero says one sentence in their own voice, the heroine's take for the girl hero. The words are on screen while it plays: "I was a recruit on my first errand, crossing the frozen fields alone… when something huge came at me out of the sky."
- The film starts when the line ends (about 7 s), with the scene and its music held until then. Skip (or Space) ends only this part, not the film.
- The film is shot on frozen fields, so the line says "frozen fields" and not the playtester's "woods".
- All 39 languages have the line. A feminine version exists wherever the grammar needs one ("Rekrutin", "Я была"…).

**#282: no running on the spot after the cage pan.** Every figure's stride is let go the moment the view cuts away. Before, a hero caught mid-step kept the stride while the view was away and ran on the spot for a moment when it came back.

**#284: cries and flinch when a blow lands.**
- There are three short cries for an ordinary blow ("Ow!", "Ouch!", "Oof!") and three for a hard one ("Aaargh!", "Gaaah!", "Aaaah!"). They are heard, never written.
- "Agh!" and "Uaaagh!" were dropped in English: the voice model invented words after "Agh!" and turned "Uaaagh" into "Wow". German keeps "Au!", "Aua!", "Agh!".
- A blow is hard when it is a boss's heavy attack, or more than 10 % of health in one blow.
- The cry is picked at random, never the same one three times running.
- Only one cry plays at a time, none is queued, and none starts within 0.5 s of the last one ending. A cry never cuts a spoken line and is dropped while one plays.
- The chest is thrown back harder the harder the blow (a scratch about half the old throw, a hard blow 1.5×).
- The voice core list grew by these 14 lines, so its cap went from 412 to 426.

**#287: icons, ornaments, bar frames.**
- **Item icons.** Every item had a file, but 15 sheets came back from Gemini as the reference neatly redrawn: flat traced shapes, the "drawn icons". These were the smith iron to aetherite sets; the end build silver, mithril, adamant and aetherite; the dex build silver, mithril, adamant and aetherite; and the Dexterity boots and trinkets. They were painted again with four shipped icons attached as the finish to match (a sword, a cuirass, a helm, a greave) and the "flat is the wrong answer" clause. The other sheets were already painted with volume and were kept.
- **Finished 2026-12-16:** the last four (dex adamant, dex aetherite, the Dexterity boots and trinkets, the rule and crest) were painted
  with volume like the rest, so no item sheet is left unpainted (`PAINT-STATUS.md`: 175 sliced, 0 outstanding; the 2 stale entries are
  world-map pieces, not #287). The desk had stopped on a Gemini tools menu that stayed open after "Create image" was picked and covered
  the prompt box; it now closes it with Escape.
- **(Before that) Gemini's image limit ran out twice.** In: the ornaments, end-adamant, and the smith iron, silver, gold, mithril, adamant and aetherite sets. Waiting (9): end silver, mithril and aetherite; dex silver, mithril, adamant and aetherite; the Dexterity boots; the rule and crest. Their flat paintings are parked in `art-sheets/painted/stale/`, and the old icons keep shipping until the new ones come, so nothing is missing in the game. Queue them on the Art Desk once the limit resets (they are listed under To paint).
- **Ornaments.** All six were repainted as gilded metalwork with bevels, engraved grooves and a ruby gem, using the painted boss and champion frames as the finish, so the fittings and the frames are one set. The corner, scroll and rule keep their shape and size, so the CSS that mirrors them is unchanged.
- **Bar frames, no re-roll needed.** The three paintings were whole and exactly right: 4:1, with the well where the bar expects it. The slicer cut the wings off, because it left out paint near the panel's edge. It now keeps a frame's whole paint, and the three were cut again.
- **The code wings.** The bar used to draw vector wings behind the painted elite and boss frames to hide the cut. The boss painting has its own gold-feather wings, never seen until now. Those code wings are gone, and the window script no longer trims or fades the ends.
- **The champion frame.** It was cut with `--stale-ok`: its reference drawing changed after it was painted, but the painting measures exactly right and is the one that already shipped. Say if it should be repainted from the new drawing. No HUD bar uses the champion frame today.
- Checked in the game (Chrome MCP) on desktop and on a phone in portrait and landscape: the fill sits in the window, the wings are whole, SHARP.

## Ores with their own shapes, the champion frame repainted, #286's questions (2026-12-15)

- **Ores (owner: "the ore icons should differ in shape").** They came back as one stone because the drawing they were painted from was one stone in eight colours. Each now has its own drawing and blurb, which is also what the bag shows until the painting is in: iron, an angular rock with rust specks; silver, two round pebbles; gold, a blobby nugget; mithril, a hexagonal prism; adamant, a cut octahedron; aetherite, three crystal spikes; demonglass, a jagged shard; ichor, a resin drop. The old painting and its eight icons are parked in `art-sheets/painted/stale/`.
- **The champion frame** was repainted from its current drawing (the old painting is parked); its well sits at 12–88 % across, as the others' do.
- **#286, the Bandit Chief's offer:** four questions at the end of the sketch in `roadmap.md` (two or three choices, the price, whether the sold teachers come back, and the knight). Answered and built the same day; see below.

## #286 built: the Bandit Chief's offer (2026-12-15)

Built to the owner's answers: two choices, 750 gold, all four sold (the knight too), none of them in Sunford again, the beast caller back in Silverbridge behind his test errand, and the blood mage's first skill free on Nettle's card. Choices I made that the owner may want to change:

- **Which blood mage.** Doctor Sangrel (`trainerBlood`, the blood class's teacher, who otherwise waits in Oakhaven's chapel after Oakhaven falls), not Vesper (Silverbridge's blood master). He gives Sanguine Flask, the class's first skill. Finding the blood class this way also opens Vesper's school in Silverbridge from the start, because the game unlocks a school's master when its class is found.
- **When he speaks.** The chief is beaten as before (no kneel), and the offer comes before his key drops. The answer is a decision on the field, as Nettle's and the King's are.
- **The Undercroft on the deal.** It is skipped, and the deal pays its 45 % of a level so a hero who sold the teachers is not a level behind in Sunford. The Undercroft's purse, epic piece and Fireball gift are not paid; the 750 gold stands in for them.
- **The iron monk** teaches in Silverbridge with no test (only the beast caller holds a grudge, as asked). The Sunford pyromancer and the knight are only gone from Sunford, since their schools are also taught in Silverbridge.
- **Left as they are:** the siege's ring of Sunford's teachers, the fort rumour about the teachers on the Sunford road, and the afterplay's cages. With the deal they may name teachers this hero never met.
- **Not built from the sketch:** the Syndicate contract offered on the spot, the knight's "Don't listen to him!", buying the teachers back or rescuing them later, the plains toll rumours. Say if any of them is wanted.
- **Voice casting:** Sangrel reads with the "deep" native voice in French and Spanish (the thriller narrator), next to the dragons. The core voice list grew from 426 to 438 lines.

## Owner notes of 2026-12-15 (the first level: the dog that leads, the rat, the camp, the river's boat, the skill book): what was built, defaults chosen, change freely

**The skill book on the archers' ledge.**
- **Default:** "Don't need that" leaves the book gone for good, like a map piece that was picked up. The card names the bard school as found only if the skill is learned.
- **Alternative:** put the book back on the ground, so a player who changes their mind can walk over it again.

**The boat on the river.**
- It sets off once the hero walks west past x 49.5 m (just past the first chest), 7 m upstream of him.
- It keeps beside him: 1.7 m/s near him, up to 4.9 m/s when it falls more than 4 m behind (he walks about 4.4 m/s), and 0.45 m/s when it is more than 6 m ahead.
- It breaks on the bridge's east side. Its 14 coins and 1 health potion lie on the bank east of the bridge's south end.

**The wolves' cries in the intro.** Each wolf the dragon's fire lands on cries once, 0.4 s apart. In the film that is 3 cries, all from the third fireball.

**"Accompany teachers" on a phone** wraps onto two lines (under 520 px wide), so the button never pushes the pause row off the screen.

## #294 (2026-12-16): the gnomes' pocket across the river north of the dummy: what was built, defaults chosen, change freely

**Where and what.** A plank bridge from the bank north of the training dummy leads into a pocket on the north bank, walled off from the bear's den. Three gnomes stand at three ore rocks (iron, silver, iron) and swing their picks. A goblin overseer stands at the head of the bridge. From the bank at the bridge's foot the view leans over the water (and draws back to 1.6) so that the three, the overseer and the hero are all in the picture.

**Defaults chosen:**
- **Five blows** kill the overseer, whatever each blow deals (the roadmap said 4-5). His name in every language is the Goblin Overseer's.
- **He wakes only** for a hero on the bridge or past it. From the bank he is only seen, unless the hero hits him from there.
- **The gnomes** use the rebel gnomes' look and voice. They cheer for 1.5 s, take a step toward the hero, and then run south over the bridge and out of the picture. The nearest gnome says "Thank you, we're free!", but only once the hero is within 11 m, so the bubble is not lost across the river. The line is voiced in all eight voiced languages, and the core voice list grew from 438 to 439.
- **What they leave:** 3 iron and 3 silver ore lie in two heaps by the bridge's head; walking over a heap picks it up ("Found: 3 × Iron Ore"). The **plains' first map piece** moved here from where it lay before on the first level, so it now drops when the overseer falls. A save that already holds it gets no second piece.
- **Their three rocks** become spent when the overseer falls. The hero cannot mine them, before or after, so there is no ore on top of the heaps.
- **Alternatives:** a new map piece here and the old one left where it was; the rocks left mineable after the rescue; a 4-blow overseer.

## The dog that leads (owner, 2026-12-16: "at least 5 meters ahead … right now it sits around the player a lot"; "only wait and turn to the player if the player is more than 6 meters away"): defaults chosen, change freely

- **How far ahead:** it keeps 8.5 m ahead of the hero along the way to the next goal (the bridge, the cart, the palisade, the cage). Measured in the browser on a walk from the dying guard to the cart, it ran a median of 6.0 m ahead in a straight line, and was under 5 m in about 2 % of the samples. It never left the screen, on desktop or on an upright phone.
- **Caps so it stays in the picture:** at most 6.2 m to either side (the road west runs across an upright phone's narrow width), 7 m up the screen (higher on desktop and it would sit under the objective badge), 5 m down.
- **Pace:** at least 1.5 times the hero's own pace, a sprint (1.4 times more) when it is over 3.5 m from its spot, and the hero's own pace (0.9 to 1.2 of it) when it is close to its spot, so it runs on smoothly instead of stopping and starting.
- **Looking back:** it turns round only when the hero is more than 6 m from it. Nearer than that, it stands looking on along the way.
- **Unchanged:** it comes to heel for fights (a foe awake within 18 m, or about to wake) and while a scene plays or the dying guard speaks.

## The bear's way, the bandit chase and the Bandit Chief's face (owner, 2026-12-17): defaults chosen, change freely

**The Bandit Chief's portrait** is painted now. Gemini painted it on a sheet of its own from his drawn bust: horned helmet, dark beard and grin, rust-red jerkin, iron shoulders, dark red cape. It shows in his offer on the first level and in his barks. A re-roll is one queue job on the Art Desk (`sheet-portraits-people-7`).

**The way down to the bear:**
- **Four more of the dead**, sparse and the whole length of the corridor: a wolf, a goblin, a wolf and a goblin, 7 to 10 m apart. The last lies about 6 m short of the den. The three at the mouth are unchanged.
- **Three rats** gnaw at a wolf and two goblins. While they sleep they bite at their dead about every 1.2 to 1.6 s. They are side packs of one, like the stray on the road west: they wake for a hero who walks up (6 m) and fall like it does. The bear sleeps on through their fight.
- **The flower** is a sunpetal, between the first rat and the second.
- **The ore rock** is iron, in a niche carved into the corridor's east wall so it never narrows the way. The hero can mine it.
- **The crossroads signpost** stands where the corridor leaves the key's room. It is the branch signpost with the **skull** on its arm (the sign for "a boss waits down it"), pointing down the corridor. Alternative: the plain one with a lantern.

**The bandit chase:**
- **The bandits run 30 % faster**: 4.55 m/s, and 4.23 m/s for the leader (3.5 and 3.25 before).
- **The mule takes 10 blows** (8 before). With the faster bandits and 8 blows it fell only 1.7 s after a perfect shooter's last kill; 10 blows make that 3 s.
- **Measured in Chrome** (chase clock, from the chase's start; the leap aboard is at 5.5 s):
  - a perfect shooter (taps the nearest bandit the moment the bow is free) brings the last one down at **16.3 s**;
  - unhindered, the gang beats the mule down at **19.3 s**, **2.95 s later**. Before the change these were 16.3 s and 28.2 s, 12 s apart.
- **Slower shooters:**
  - one who starts 4 s late still wins (the mule at 5 of 10 blows);
  - one who starts 8 s late loses the mule with one bandit down and fights the rest on foot.
- **Unchanged:** the fight on foot is as before (foes at 60 %, the hero never below 30 %), and so is the 106-coin reward.
- **Alternatives:** keep 8 blows (a 1.7 s gap, harder), or slow the mule's strikes instead of adding blows.

## 2026-12-17 first-level round (defaults taken, change if wanted)

- **Sunford blade**: the first chest is gone, so the blade now lies in the glyph-puzzle chest (silver, the first ordinary chest on the way). The alternative was the den's gold chest.
- **Ore icon**: the toast already prefers the painted file, but `ore-silver.webp` came back from Gemini as two plain blobs (a copy of the drawing). It needs a repaint with a better prompt; the drawn icon stays the fallback.
- **Intro film**: the score keeps all six blows (so the music still hits them), and the film plays three slaps at natural speed. Leaps, walks, fireballs and the wolf's drag are no longer sped up.
- **Dog**: the cap on turning toward the hero is now 4 % of its time.

## #297 (2026-12-21): the cage cut that says why: defaults chosen, change freely

- **The cage cut (#297):** at least 5.5 s on the cage, up to 16 s while the three cries and the roar are said; the Bandit Chief
  on the grass before the cage, right of it; his roar is the generic `roar` (he has no recorded one).

## #300 (2026-12-23): the sculpt kit, first round: defaults chosen, change freely

*(The kit of low-poly parts was removed on 2026-12-24; what is still open from it stands here.)*

- **Answered 2026-12-24: the low-poly sculpts are in the game**, on every device and in every level, behind `VITE_APP_HD_MODELS` (on).
- **Answered 2026-12-24: parts, put together in the game.** Every humanoid without a sculpt of its own is assembled from one kit.
  The figures sculpted whole stay whole. The game loads the low-poly parts; of the high-poly ones only the hero's, for close-ups.
- **Answered 2026-12-24: gear still recolours the hero.** A sculpt's vertex paint is stored by role (cloth, armour, leather, …), and the look's
  colours are painted over it.

## #300 (2026-12-24): the sculpt kit, second round in the new style: defaults chosen, change freely

- **Answered 2026-12-24: a toon outline half as wide as the drawn cast's, never on the face.** It draws most triangles a second time.
- **Answered 2026-12-24: every sculpt stands exactly as tall as the drawn figure, on the same rig.** The whole figure is scaled, so
  the hands reach about a tenth to a quarter further than the drawn ones; hit ranges are the sim's and do not change.
- **The hero's hands stay bare**, though his sheet shows gloves: gloves are an item he finds, and they get their own part.
- **The hero keeps his blue eyes** (the sheet has brown ones), as in the drawn game.
- **Default leather is lighter** than the drawn rig's (`#7d4c2a`, was `#4a3528`): creases are painted into it. An item's own leather
  colour is untouched.
- **A fist turns with what it holds** on a bone of its own. Guns, bows and slings cross the fist, so their hands come with those
  weapons' parts.

### Third round (2026-12-24): the high-poly sculpts

- **Answered 2026-12-24: low poly on every device, the high-poly hero for close-ups only** (the hero page).
- **An attack on the run keeps the run's legs** (the hero moving while he swings): the new step is for a blow struck standing.
- **The kit's high-poly people have up to 18,500 triangles**, over the 15,000 of the figures sculpted whole: a rich person wears up to
  fifteen parts. Only the lab shows them.
- **Some people changed their face for the kit's**: which face, hat and coat each look gets is my pick (`PICKS` in `recipes.ts`), and children
  are grown people made smaller, as in the drawn game. Name anyone who looks wrong in `/lab`.
- **The rebel gnome holds the gnome's dagger now**, not a hammer: he is the gnome in other clothes.
- **The Void Drake lost its own horns**: it shares the dragons' model. The Hydra keeps its own.
- **The naga's trident is left as it was**: its prongs lie across the arm, which is right for a thrust.
- **Bare-handed townsfolk stand at ease now**, in the game too; they stood in a boxer's guard. Only the Iron Monk keeps it.
- **The new swings are the game's as well**: the second attack of every weapon, the scythe's first, the staff's casts. Timing and hits are
  unchanged.
- **Open: the drawn figures' big heads still touch long weapons** (a scythe and a greatsword at rest, staffs and blades in some casts), as
  they did before. The sculpts, with smaller heads, are clear. **Recommended:** leave it; it goes when the sculpts replace them.
- **Decided (owner, 2026-12-24): the Centaur Warchief is a true centaur**, a warrior's torso on a horse's body. Done 2026-12-25, drawn and
  sculpted: he runs on the horse's gait and shoots with the archers' own arms.
- **Decided (owner, 2026-12-24), done 2026-12-25: the Void Warden's painted head is repainted** in the steel, brass and violet light of his new figure.
- **Decided (owner, 2026-12-24): a mimic cannot be told from a chest.** All treasure chests and the mimic are one new model now, and the lid's
  twitch (the only warning) is gone. What stays fair: the mimic's bites are capped, and it keeps away from bosses, elites and brutes.
  **To watch in the next playtest:** whether players stop opening chests.
- **Decided (owner, 2026-12-24), painted 2026-12-25: the mimic's own new reference sheet.** Its mouth is sculpted again
  after it, and stays inside the chest's lip while the lid is shut.
- **Decided (owner, 2026-12-24): the light on the finale's chest is weaker** (30 % of what it was), so the chest keeps its colours.
- **Open: the woods are just over their triangle guard** (`stillBake.test.ts`, found 2026-12-24, already so in the last commit, not from the chests).
  With full scenery the worst view draws 109,740 triangles after the bake, 107,768 before (+1.8 %; the guard allows none). It went unseen because
  the test takes the weak device's scenery whenever it runs with 2 workers, and passes there.
  **Recommended:** test both sceneries on purpose, and thin the woods a little at that spot rather than loosen the guard.

### Fourth round (2026-12-25): every monster sculpted, the sculpts in the game

- **Decided (owner, 2026-12-25), done: the chests and the mimic are the sculpts in the game**, swapped in one step.
- **Decided (owner, 2026-12-25), done: the mule is sculpted; the carts and wagons stay drawn.** Chosen by default, say if you want it otherwise:
  one mule for all three carts, grey-brown as on its sheet (the drawn one was brown), and the escort's mule moves its legs now.
- **The Centaur Warchief's bow, helmet and coat are the kit's parts**, so his human half matches the bandits he leads.
- **Animals that are one model in other colours stay one sculpt**, as in the drawn game: spider and broodling, Brood Mother and her spiders, both
  hellhounds, Corrupted Treant and Grove Shaman, the Chimera's snake and the Hydra's spawn. Name any that should look different.
- **The load is a little longer:** 2.2 MB more to fetch once, and on a CPU slowed four times about 0.7 s more before the first level (figures in
  `PERF-LEDGER.md`). The hero page fetches 0.7 MB more when it is opened. **Watch** the first-load time in the next Poki playtest.

### The new UI (2026-12-27, #307, #309)

- **Decided (owner, 2026-12-27), done: C, Guild Enamel**, with the owner's own picture as one badge for avatar, life, mana and coins, behind
  `VITE_APP_GUILD_ENAMEL_UI`. Off, a build carries none of it. **To revert:** set the flag to `false`.
- **Decided (owner), done: one frame for the hero's, an enemy's and a boss's bar.** An elite adds a horned skull, a champion a winged stone, a boss scrollwork over the middle and at the ends.

Chosen by default, say if you want any of it otherwise:

- **Decided (owner, 2026-12-27): the font stays** as it was redrawn on 2026-12-26.
- **Decided (owner, 2026-12-27), done: experience is ivory white** round the avatar, running from the level's shield.
- **Parchment windows are navy now**, in a timber frame with gold corners; ivory is kept for cards and rows that hold much text.
- **Green, orange and teal plates are deeper than painted**, so that light words reach 4.5 to 1 on them.
- **Items, skills, statuses and emblems are painted anew**, each after its old picture, so nobody has to learn them again.

Second round (2026-12-27), chosen by default, say if you want any of it otherwise:

- **Nothing is written in capitals any more in the new look.** The letters were the Battlecross font before too (checked view by view); in
  capitals they looked like another one.
- **The level-up's message stands on the ribbon under the shield** ("Level 13! +3 attribute points"), no longer in a toast of its own.
- **Life and mana wait about a second at a level-up on screen**, until the lights reach the bars; in the fight they are full at once.
- **The chapter cards lie on paintings** (the town, the forest, the castle town, the fortress, the goblin cave, the wagon at night); the old look keeps
  the black.
- **Decided (owner, 2026-12-27), done: a small picture over the opening words** (the recruit alone in the snow), no longer one behind them.
- **Every portrait is painted after its sculpt**, the bosses' heads too. The mysterious wanderer keeps a black hood with only the eyes in it, though the sculpt
  has a face: it would give the secret away.
- **The hero's level-up, the tapping hands, the red mule bar, the place pictures on buttons and the brew button changed in the old look too.**

### The sculpted towns (2026-12-26, #310)

Chosen by default, say if you want any of it otherwise:

- **The hay cart in the towns is sculpted.** "Don't sculpt the wagon" was taken to mean the mule's carts and wagons, which stay drawn.
- **Done with #311:** the grass tufts, flowers, dead trees and boulders. The cobbles stay drawn: they are flat stones in the ground.
- **The mountain town's trees are pines now**, not round leafy ones.
- **Four things are richer than the drawn ones**, which were next to nothing: the grindstone, the mountain town's gate, Bastion's wall and the hedges.
- **Open: a town takes a little longer to build on a slow device**, about 0.2 s more on a CPU slowed four times (`PERF-LEDGER.md`).
  **Recommended:** accept it, and watch the towns in the next Poki playtest.

### The round of 2026-12-26 (animals, outlines, #311 to #313, the font)

Chosen by default, say if you want any of it otherwise:

- **After the teachers are sold, the Soul Warden teaches only in Silverbridge.** Doctor Sangrel has the hall in Sunford and also stands by the plains'
  way in; for such a hero Sangrel no longer hides in the Citadel (#313).
- **Still drawn in the fight locations:** carts, wagons and the chariot, the herbs, the pressure plates. Everything that stands about is sculpted.
- **The town's dog is the stray's sculpt in four coats**, not a model of its own.
- **The dot of ż, ċ and İ is round, not a petal** like the i's: a slanted petal would read as the accent of ź, ć and Í.
- **Open: the Chinese and Japanese font files grew by about a third** through the round corners (300 to 480 KB each; loaded only in that language).
  **Recommended:** accept it.

### A 3D mini-game in the loading screen (2026-12-28)

- **Decided by the owner:** real 3D with a small WebGL drawer of our own, hero and monsters only (no ground, no shadows); weak devices and devices
  without a graphics chip get logo and bar, nothing else. Built. The page is about 37 KB compressed (was 17).
- **Open: two monsters instead of nine.** Goblin and treant take turns; each further one adds 7 to 10 KB to the first page.
  **Recommended:** leave it at two.

### The beaten bosses and the start (2026-12-29)

Chosen by default, say if you want any of it otherwise:

- **Who gets up after the answer (#321):** Bandit Chief, Goblin King (unless killed), Warlord and the Oracle (unless killed) run out by the exit gate; the
  dragon flies off after the pact. The Arch-Demon always dies; the Colossus breaks when destroyed and stays on its knee when studied or sold.
- **The King's way-on card** comes about 10 calm seconds after his decision only when no freed teachers wait in the cave. With teachers there it waits
  until both were talked to, or until the hero leaves by the gate or the marker.
- **Without a graphics chip** the world map's clouds, birds and badges stand still (one moving thing cost 180 ms a picture, all still 26).
- **Open: #315-6**, the start on a real weak phone, needs a Poki playtest of a version with these changes.

### The attack effects (#322, 2026-12-29)

Judge them in `/#/vfx-lab` (dev server): old and new side by side, a verdict and a note for each, "Copy change requests" collects them.

- **WebGPU was not used:** three.js' WebGPU renderer cannot run the shaders the game is made of; the whole renderer would have to be rewritten first. Reasons and
  figures in `PERF-LEDGER.md`. **Recommended:** stay on WebGL 2.
- **The hit count ("×5")** shows from two struck on, for the hero's skills only, not for plain blows. Say if you want it from three, or not at all.
- **The old effects** (`src/game/gfx/vfxBefore`, dev only) go once you have judged the new ones.

## Attack effects, dragons and the Hydra (#322, 2026-12-29): two questions open

- Should the effects that still look drawn (dust clouds, earth cracks, holy clouds and pillars) get the same realistic treatment? Default: they stay.
- May the old effects (`src/game/gfx/vfxBefore`, only for the comparison in `/vfx-lab`) be deleted once they are judged? Default: they stay.
