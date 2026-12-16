# Showing the skill system in the first ten minutes (#289)

_2026-12-15, for roadmap #289._

The goal, in the owner's words: a player should think "Oh wow, I can learn so many different skills… wait, I can combine that minion buff with that summoning skill… I can become an AoE god with that combo", and be astonished by the depth without having to read it.

Ten suggestions follow, each tied to a minute of the real first-level journey (the clocks are 0.15.0's, from Event-Analysis round 5) and to systems the game already has. Then a build order, what to measure, and what not to do.

## What the first ten minutes look like today

- **Who is still here.** Half of new players leave by 2:11 (the trapdoor). 57 % take Shadowstep at 1:50, 42 % beat the raiders at 2:52, 29 % beat the Chief at 4:41, 14 % reach the Goblin Hollows at 10:11. The camp's three cards (about 5:00) are seen by fewer than a third. **Anything that is to astonish the median player has to happen before 2:11.**
- **What the hero has by then.** Shield Slam (the knight's, from the start) and Shadowstep (Nettle's card, 1:50). Level 2 comes with the raiders (2:52). Three active slots and two passive slots are open from level 1. The passive slots sit empty in the first ten minutes.
- **The depth that exists.** 16 schools, 192 skills, 8 active and 4 (+1) passive slots, 4 prestige hybrids (Demon Hunter, Dragoon, Hexsmith, Tidecaller). The cross-school combos already work in the sim, through shared states: _burn_ (Fireball, Wildfire), _slow / frozen / knocked down_ (Shatterpoint, Crumble, Winter's Bite), _companions_ (wolves, archers, champion, homunculus, spirits, with Pack Tactics and Loyal Hearts), _stun_ (Shield Slam). Nothing tells the player. Element reactions (Melt, Steam, Shatter, Overload) exist but only inside the Elementalist's own kit.
- **What is already taught.** The dummy, Nettle's demo of Shadowstep on a dummy, the dodge lesson in slow motion, the skill-button bounce for a slot never used (`coach/skillNudge.ts`), the menus revealed one by one (`coach/reveal.ts`), the camp's three cards with a pose of each, the gift card (Nettle, Sefa, Sangrel).

## The ten suggestions

### 1. The first combo is Nettle's lesson, not the first skill

**When:** 1:41–1:50, Nettle's card (57 % of new players)

**What the player sees.** Nettle does not step behind a dummy alone. She calls the hero's slam first: the hero's Shield Slam button glows, he slams the dummy (stunned, stars over it), she steps in behind the stunned dummy and her backstab lands as a huge gold crit with one word over it: **AMBUSH!** Then her card: "Take Shadowstep". The first time the player himself casts Shadowstep on a stunned foe, the same word and the same gold crit come back.

**Why it works.** The player learns in one picture that skills from two different teachers do more together than apart. It is a reward, not a rule: no text, and the payoff is a number three times the usual size. It lands in the corridor after the first fight, the stretch that "pays nothing" and loses 12 % (1:12–1:41).

**How to build it here.** `coach/shadowDemo.ts` already walks Nettle to the dummy; insert the hero's slam (the lesson layer's button glow) before her step. In the sim: Shadowstep on a stunned target is a guaranteed crit with a bonus (a new `ambush` term in `heroSkills.ts`, the same place `react` multiplies). The word is a combat-text style of its own (big, gold, 0.6 s).

**Cost:** Small (one day). One new combat-text style, one rule, one demo beat. **Risk:** Adds about 3 s to the demo. Keep the hero's slam optional: if the player does not press within 2 s, Nettle stuns it herself.

**Measure:** `step plains:07-nettle` → `08-shaman` drop; share of sessions with a first Ambush before 2:11 (new step row `plains:07b-ambush`).

### 2. Combo sparks: every cross-school combo has a name, a sound and a big word

**When:** From 1:50 on, everywhere

**What the player sees.** Whenever two skills from different schools meet on one foe, a named spark pops over it with its own sound: **Ambush** (Shadowstep on a stunned foe), **Burning Pounce** (a wolf bites a burning foe), **Shatter** (a heavy hit on a frozen foe), **Pinball** (Palm Strike knocks one foe into another), **Wildfire** (a burning foe falls and its neighbours catch), **Rally** (Pack Tactics with four companions). The first time each spark happens, it is added to a "Combos found: 3 / 40" counter in the skills window, with the 37 others shown as dark silhouettes.

**Why it works.** Players do not read tooltips; they notice what flashes. A named spark turns an invisible multiplier into a discovery, and the counter with dark silhouettes says "there are 37 more" without a word of explanation. It is the "wait, I can combine that…" moment, given to the player as something they found.

**How to build it here.** Most sparks are already sim rules (Wildfire, Shatterpoint, Crumble, Pack Tactics, Loyal Hearts); they get an event (`t: 'spark'`, an id) where the rule fires. A few early ones are new, small rules (Ambush, Burning Pounce, Pinball) so the first level has three within reach. A table `data/sparks.ts`: id, the two states or schools, the bonus, the sound, the icon. Counter in the save (`profile.tips` style).

**Cost:** Medium (3–5 days for the system and the first 12 sparks; more sparks later, one line each). **Risk:** Too many pops in a crowded fight: one spark word per 1.5 s, the rest as a small chip.

**Measure:** Sparks found per session; retention past 2:11 for sessions with ≥ 1 spark vs none.

### 3. The raiders fight is the first combo the player does himself

**When:** 2:11–2:52, the trapdoor and the three raiders (the biggest loss of the level: −17 %)

**What the player sees.** The dodge lesson already slows the world to a tenth. Once the first raider is stunned by Shield Slam, the world slows again for a moment, the Shadowstep button glows and an arrow from the stunned raider to the button shows the pair. One press: AMBUSH, the raider falls. It happens once; after that the player is on his own.

**Why it works.** This is the deadliest stretch, where the median player gives up. A guided combo there makes the fight easier (the Ambush crit kills a raider) and teaches the core idea at the moment it saves the player. It reuses a language the player has just learned (slow motion = do this now).

**How to build it here.** `coach/` lesson like the dodge's (`lesson-dodge`): trigger on the first stun the hero lands on a raider while Shadowstep is learned and ready; the time scale and button glow already exist. A hero without Shadowstep (card skipped) gets nothing.

**Cost:** Small (one to two days). **Risk:** Two lessons in one minute. The dodge lesson comes first; the combo one only after the trapdoor is over and only if the hero is above half health.

**Measure:** `10-raiders` reach and defeats there, before and after.

### 4. Level 2 gives a free passive, and the next hit shows what it did

**When:** 2:52, level 2 with the second raider

**What the player sees.** At level 2 the empty passive slot opens with a gift card: Nettle's school's passive, **Lethality** (+crit chance, +crit damage), "yours, free". The very next crit shows its number twice: the old value struck through and the new one in gold ("48 → 71"). The passive slot on the bar glows until the skills window is opened.

**Why it works.** Passives are the half of the system that never shows itself: they change rules silently. One before/after number teaches what a passive is better than any text: "it makes my other skills stronger, all the time". It also pays for the level-up, which today is a sound and a number.

**How to build it here.** The gift card exists (`coach/giftCard.ts`, `MentorCard.vue`, `whatever` flag). The before/after number is a combat-text variant on the first hit after the passive is slotted (compute the hit without the passive's mods, show both). The passive slots are open from level 1 (`PASSIVE_SLOT_LEVELS`).

**Cost:** Small to medium (two days). **Risk:** A free skill lowers the trainer's first sale. Lethality costs little and is one of twelve shadow skills.

**Measure:** Share of heroes with a passive slotted at 5:00 (today near zero); crits per minute.

### 5. Skill glyphs: what a skill does to a foe, as a small icon, everywhere

**When:** From the first skill window and every card, 1:50 on

**What the player sees.** Each skill carries one to three small glyphs for what it does or wants: a flame (burns), a snowflake (slows or freezes), stars (stuns), a fist (knocks down or back), a paw (a companion), a crosshair (marks), a step (behind the foe). The same glyphs sit on the spark silhouettes. When a skill on a card shares a glyph with a skill the hero owns, both glyphs pulse and a thin line joins them: "this goes with what you have".

**Why it works.** Pattern matching is faster than reading and works in 39 languages. Non-RPG players see "two flames" and understand the pair. It is the depth made visible at a glance: 192 skills become a handful of families.

**How to build it here.** A `tags` field on `SkillDef` (derived where it can be: `fire: true`, `p.stun`, `p.slow`, summons); a `SkillGlyphs` atom shown on `SkillCard`, the camp's cards, the trainer's list and the bar's long-press tooltip. The pulse/link only in card views.

**Cost:** Medium (two to three days, plus one icon sheet of seven glyphs through the Art Desk). **Risk:** Icon soup. At most three glyphs per skill, one colour each, no text.

**Measure:** Taps on cards with a linked glyph vs without; second skill learned per session.

### 6. The camp's cards show where each school leads

**When:** About 5:00, the camp's three cards (and Sangrel's on the deal path)

**What the player sees.** Each card keeps its pose and its style line, and gains a strip "becomes…" with the school's signature at level 20 as a 2-second loop: the Wild Hunt's stampede for the beast caller, Cataclysm's rain of fire for the pyromancer, Hundred Fists for the iron monk. Under it, the spark this school makes with what the hero already has: "with your Shadowstep: Ambush, Burning Pounce…" as glyph pairs.

**Why it works.** A first skill alone is small (one fireball). The destination is the hook: the player picks a fantasy, not a number. The spark line says the choice is not exclusive, it combines.

**How to build it here.** `CampPick.vue` already has a stage (`HeroTurntable`) and per-class style lines. The loop is a short clip from the gameplay-video recorder, or the turntable casting the capstone's pose with its VFX. The spark line reads `data/sparks.ts` (idea 2).

**Cost:** Medium (clips for 16 schools over time; the camp needs 3 now, plus Sangrel's). **Risk:** Weight on phones: keep clips under 300 KB each, loaded with the camp.

**Measure:** `plains:19-learn` share of `18-victory`; how many of the three cards are learned.

### 7. The skills window opens on the whole sky

**When:** The first time the skills menu is revealed (`coach/reveal.ts` 'skills')

**What the player sees.** The window opens zoomed on the hero's two or three lit skills as stars, joined by the lines of the sparks between them. Over two seconds it pulls back: sixteen coloured constellations, 192 stars, nearly all dark, a few glowing where a teacher is near. A small counter: "3 / 192". Then the normal skills page.

**Why it works.** This is the "so many skills" moment in one picture, with no text to read. Dark stars are a promise, the lit lines between schools are the combine idea, and the scale does the astonishing.

**How to build it here.** One canvas or SVG view drawn from `SKILLS` (positions by school and level, deterministic), shown once per save before `SkillsView` (a tip flag). Tap to skip.

**Cost:** Medium (three days with the art pass). **Risk:** A full-screen moment interrupts play: it only runs when the player opens the window himself, never on its own.

**Measure:** Skills window opens per session; time spent in it; learns within 60 s after.

### 8. Companions finish the combo the hero starts

**When:** 1:10 on (the stray dog), then every teacher who walks with the hero

**What the player sees.** The stray dog that keeps at the hero's heel stops being only company: when the hero stuns a foe, the dog runs in and bites it (Pounce, a small spark). Later, Nettle in the Hollows and the beast caller's wolves do the same with their own moves. The player sees that his skills are the start of something others can finish.

**Why it works.** It teaches the companion family (summons, minion buffs, Pack Tactics) before the player owns a summon, and it turns the dog, already liked, into the first "minion build" without a menu.

**How to build it here.** `sim/dog.ts` today never fights; give it one reaction (bite a stunned foe within 6 m, small damage, back to heel). It stays untargetable. The teachers' AI in `party.ts` gets the same hook.

**Cost:** Small for the dog (one day). **Risk:** The owner set "it never fights" on purpose (it should not change the level's balance). Its bite is small and only on stunned foes.

**Measure:** Shield Slam casts per minute before 2:11.

### 9. Try a skill before buying it

**When:** The camp (about 5:00) and every trainer in Sunford (9:00 on)

**What the player sees.** A skill on a trainer's card has a "Try" button next to "Learn". The skill goes into a dotted slot on the bar for the next fight (or 60 seconds), the spark it makes with the hero's skills fires as in play, and at the end a small card asks "Keep Call Wolf?" with the price.

**Why it works.** Doing beats reading. A player who saw his own wolf pounce on a burning goblin buys the skill for the feeling, and learns the combo on the way. It also lowers the fear of a wrong pick, which keeps non-RPG players from opening menus at all.

**How to build it here.** A `trial` field on the hero (skill id, seconds left), a dotted variant of the bar slot, the card at the end (the gift card's layout). `learnSkill` unchanged.

**Cost:** Medium (two to three days). **Risk:** Trial abuse (try all, buy none): one trial per skill per save.

**Measure:** Trials started, trials converted to a learn; skills learned by 10:00.

### 10. The hero's build gets a name, and the names are collectible

**When:** 1:50 (the second school learned) and every time the mix changes

**What the player sees.** Under the portrait, a title for the mix of schools the hero uses: Shield Slam + Shadowstep is a **Shadow Knight**; with Call Wolf, a **Wolf Knight**; Fireball and wolves, an **Ember Hunter**. A new title appears with a short flourish. In the skills window, a page of titles found, with the other ~120 pairs as dark silhouettes, and the four prestige hybrids at the end as golden locks.

**Why it works.** Identity is what non-RPG players care about ("I am a Wolf Knight"), not stat lines. A name for every pair shows the size of the space (120 pairs) and invites the next mix. The prestige hybrids already exist and become the visible end goal.

**How to build it here.** A table of 120 pair names (16 schools choose 2) plus one per pure school, in all 39 languages; the title is the two schools with the most slotted skills. `HeroPortrait` shows it; the reveal is a toast-sized flourish.

**Cost:** Medium (one day of code; the 136 names × 39 languages is the bulk). **Risk:** Names can sound silly in translation; keep them two words, from a fixed list of nouns and adjectives per school.

**Measure:** Titles found per session; second-school learns.

## Build order

- **Now (before the next Poki test):** Ideas 1, 3 and 4. They land before 2:11 and at 2:52, where half of the players still are, they are small, and they reuse the demo, slow motion and the gift card. Ambush is the one spark all three need.
- **Next:** Idea 2 (the spark system, with the first dozen sparks) and idea 5 (the glyphs). Together they are the language every later idea speaks.
- **Then:** Ideas 6, 7 and 10, the "astonish" layer for the third of players who reach the camp and beyond; idea 9 for Sunford's trainers; idea 8 if the owner wants the dog to bite.

## How to tell whether it worked

Add the step rows `plains:07b-ambush` (the first Ambush) and `plains:10b-passive` (a passive slotted), and two counters to the play stats: sparks found and skills learned per session. Compare `09-dodge` → `10-raiders` and `10-raiders` → `13-wolves` with the current build; that is where these ideas should show first.

## What not to do

- No skill-tree text wall, no "Combos" tutorial page, no glossary popup. Every idea here is a picture, a number or a word over a foe.
- No lesson that blocks play before 2:11 beyond what the dodge lesson already does. Each guided moment can be ignored.
- Nothing that removes or auto-picks the hero pick (owner's rule).
- No new resource or currency to explain. Sparks, glyphs and titles cost nothing and are never spent.
- Not a borrowed-power prologue (a god-mode build before the hero pick): it would lengthen the 0:00–0:41 stretch that already loses 15 % before anyone plays.
