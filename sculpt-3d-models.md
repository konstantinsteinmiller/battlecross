# Sculpting 3D models (#300)

How a character, an animal or a monster gets its sculpted model, and everything learned on the way. **Read this before starting a
model**, and add to [What went wrong](#what-went-wrong-and-the-rule-it-left) whenever the owner sends one back. The look itself is
[art-style.md](art-style.md); who is done and who is left is [sculpt-todo.md](sculpt-todo.md).

## The process (owner, 2026-12-24)

1. **Paint** a sheet (front, side, back) on the Art Desk.
2. **Sculpt high**: about 15,000 triangles, as close to the sheet as the drawn rig allows.
3. **Thin it to low**: about as many triangles as the drawn figure. This is the version for weak devices.
4. **Compare** drawn, low and high side by side in `/lab`, in motion.
5. **Check** with the tests, write the todo list, show the owner.
6. **Pack** it for the game (below, step 6), or the levels keep the old one.

Never sculpt a low-poly figure by hand. The first round did (a kit of low-poly parts, 2026-12-23), the owner found it no better than
the drawn figures, and it was removed on 2026-12-24.

| Version | Triangles | File | For |
|---|---|---|---|
| Drawn | 1,500 to 3,400 | code (`rigs/humanoid.ts`, `rigs/creatures.ts`) | where a model has no sculpt, or `VITE_APP_HD_MODELS` is off |
| Low poly | as the drawn figure, at most 1.25 times | `art-3d/sculpt/low/<id>.glb` | **every level, on every device** (owner, 2026-12-25) |
| High poly | up to 15,000 (a monster 10,000, a boss 15,000) | `art-3d/sculpt/fine/<id>.glb` | the lab, and the hero on the hero screen |

The outline hull draws most triangles a second time: count it when judging cost.

## Commands

```bash
# 1. A picture of the drawn figure goes to art-3d/sculpt/looks/, a description into CHARACTERS of this file, then:
node tools/art-desk/sculpt-300.mjs --only look-miner            # art-3d/sculpt/concepts/look-miner.png (2-3 minutes each)

# 2. The drawn rig as data for Blender (bones, look, colours)
node tools/sculpt/export-ref.mjs look:miner                     # art-3d/sculpt/ref/look-miner.json

# 3. Blender without a window. B="/c/Program Files/Blender Foundation/Blender 5.1/blender.exe"
"$B" --background --factory-startup --python tools/sculpt/fine.py -- look:miner --only head,brow --zoom 0,0.97,0.36 --render head.png
"$B" --background --factory-startup --python tools/sculpt/fine.py -- look:miner --render whole.png        # writes the high-poly model
"$B" --background --factory-startup --python tools/sculpt/fine.py -- look:miner --low --render low.png    # writes the low-poly model

# 4. The lab, on a dev server of your own (stop it afterwards)
npx vite --port 5893 --strictPort --host 127.0.0.1              # http://127.0.0.1:5893/#/lab?c=look:miner&a=idle
CHARS=look:miner ANIMS=idle,run,attack:0 OUT=<dir> node scripts/sculpt-lab-probe.mjs

# 5. Tests and the list
npx vitest run tests/ui/sculptFine.test.ts tests/ui/sculptGrip.test.ts tests/ui/weaponHold.test.ts
SCULPT_TODO_WRITE=1 npx vitest run tests/ui/sculptTodo.test.ts

# 6. The game's own files: public/models/{film,land,gnomes,first}.bin (whom the film and the first level show, in that order, low poly), cast.bin (all the others) and hero.bin (the hero's parts, high poly)
SCULPT_PACK_WRITE=1 npx vitest run tests/ui/sculptPack.test.ts   # then once more without the variable
```

`--both` instead of `--low` builds the high and the low version in one run, without sculpting twice.

## In the game

`VITE_APP_HD_MODELS=true` (`src/game/gfx/sculpt/flag.ts`; on a dev server `?sculpt=0` or `?sculpt=1` for one visit) puts the low-poly cast
into every level (read them with `readPack.ts` only: some hosts, Poki among them, unpack the gzip themselves). `live.ts` fetches them all while the ground is built (a new
player's film starts with `film.bin` alone and the first level with `land.bin` too; as he lands come `gnomes.bin`, `first.bin`, then `cast.bin`, all before sounds and songs; a new figure there goes on its step's list in `firstCast.ts`) and dresses each rig as it is made (`setRigDresser`). If the file
does not come, the whole level stays drawn, never half of it. Gear recolours a sculpt through its colour roles, as it does the drawn hero.
The chests and the mimic change together: the dresser that sculpts the mimic also hands `gfx/chest.ts` the chest, cut out of that same mimic
(`sculptedChest` in `live.ts`), in the level's colours. So one can never be sculpted while the other is drawn.
The mule is a figure of its own (`buildMule`), harnessed to the escort's cart, the robbed caravan and the chase wagon, so it is dressed like
any other. The carts and wagons stay drawn (owner, 2026-12-25).

### Capes as cloth (#302)

`VITE_APP_USE_CAPE_PHYSICS=true` (`src/game/gfx/cloth/flag.ts`; on a dev server `?cape=0` or `?cape=1` for one visit) hangs every sculpted
cape as cloth, in the levels, on the hero page and in `/lab`. Never on a weak device (`sceneQuality() === 'low'`): there, and with the flag
off, the cape stays on the rig's two cape bones.

- **Nothing to do for a new sculpt.** Weight its cape to `cape` and `cape2` as before. `capeGeo.ts` lays a net of 5 × 7 points over it and
  rebinds it to them; `bodyFit.ts` measures the figure's own body for what the cloth must keep off; `capeSim.ts` moves it.
- **Rigs are drawn mirrored.** A bone made by hand has to keep that (`nodeFrame`, `hand`), or the cape is inside out.
- **The test** is `tests/ui/sculptCape.test.ts`: closed, right side out, out of the body, off walls, furniture and people.


## The towns (#310)

Houses, furniture and street props are sculpted too, but as **parts**: 229 things, each with a high-poly model (at most 20,000 triangles) and a
low-poly one of about the drawn size. A house is still put together by `houses.ts`; it stamps sculpted stones, shutters and shingles where it drew
boxes, so every size, style and ruin of a house comes from the same parts.

```bash
"$B" --background --factory-startup --python tools/sculpt/town.py -- barrel well     # or street, houses, rooms, all; --part 1/3 for a third
SCULPT_PACK_WRITE=1 npx vitest run tests/ui/townSculpts.test.ts                      # writes public/models/town.bin; then once more without it
node scripts/town-lab-probe.mjs <dev url> <out.png> barrel,well                      # drawn, low and high side by side; live at #/town-lab
node scripts/town-shots.mjs <dev url> <out dir> silverbridge phone 1 --rooms 1       # the town in the game
```

- **A new part:** `@thing('id', budget)` in `tools/sculpt/blender/town/`, a `stamp(k, 'id', …)` where the drawn one is built, an entry in
  `townCatalogue.ts`. `stamp` returns false when there are no sculpts, and the drawn code after it runs.
- **Colours are roles** (`a`, `b`), so one shutter serves every town's palette.
- **Leave out faces nobody sees** (`skip`), but check which: a wall seen from the back, or an end face turned inwards, is a hole.
- **Parts laid in a row** need their ends pulled in a little and their tops at different heights, or they z-fight on level ground.
- **The tests:** `townSculpts` (budget, size, whole town at most 1.2 times the drawn cost), `zfightTown` and `zfightTownSculpted`, `pokeThrough`.

## The fight locations (#311)

The same method, 163 parts more: scenery (trees, rocks, crystals, mushrooms, ruins), set pieces (camps, gates, the siege, the assault, the
Undercroft, the wagon chase) and the arena's crowd. Sources: `wilds.py`, `pieces.py`, `props.py` in `tools/sculpt/blender/town/`.

```bash
"$B" --background --factory-startup --python tools/sculpt/town.py -- --wilds boulder caveArch
SCULPT_PACK_WRITE=1 npx vitest run tests/ui/wildSculpts.test.ts                      # writes public/models/wildsFilm.bin, wildsLand.bin and wilds.bin (`wildSteps.ts`); then once more without it
node scripts/wild-shots.mjs <dev url> <out dir> plains,arena,undercroft --heavy 3    # the places in the game, at their heaviest spots
```

- **In the lab:** `/town-lab`, group "Places". Entries: `wildCatalogue.ts`.
- **Scenery is instanced, set pieces are merged.** What stands still goes into one mesh a material and a tile of 12 m, so the camera's view cuts it.
  What breaks (a tower, a gate, the breach) is drawn as one piece until it does, then loosened (`whole`, `loosen` in `assaultProps.ts`).
- **Never `frustumCulled = false` on something long.** Split it by tile instead; that alone took the Undercroft from 150,000 to about 50,000 triangles.
- **Two faces in a plane** is the usual fault of masonry: courses at slightly different depths, copings only where none lies within half a metre.
- **The tests:** `wildSculpts`, `zfightWildsSculpted` (every part, and every zone as built, plain and invaded), `pokeThrough`.

### The town's animals

Cat, squirrel and hen are sculpted (`tools/sculpt/blender/pets.py`); the dog is the stray's sculpt in other coats. Their movements are in
`rigs/petPose.ts`: they sniff, scratch, groom, crouch, leap and trot with their own joints.

## Where a new model is entered

- `tools/art-desk/sculpt-300.mjs`: `CHARACTERS` (who it is, in words; `beast: true` for an animal).
- A monster: `creature('enemy:<id>', '<file>.py', <function>, cap, low)` at the end of its file. `cap` is the owner's most for the high poly:
  what is over it is thinned evenly. `low` does the same for the weak version.
- `tools/sculpt/blender/people.py` (teachers), `rogues.py` (bandits, goblins, gnome, guards, miner) or `beasts.py` (animals): a function
  that adds its pieces, and its line in `FIGURES`, `HELD_FINE` (what it holds) and `PAINT`. The hero and the goblin are in `fine.py`.
- `LOW` in the same file: triangles per piece of the low version (`low.py` thins them).
- `src/game/gfx/sculpt/fine.json`: the sheet's colours, and where the face's pivots sit on its head.
- `src/game/gfx/sculpt/fine.ts`: `FINE_BUDGET`, `LOW_BUDGET`.

The tests and the lab pick it up from `FINE_BUDGET`; nothing else has to be registered. A figure that wears another's model or was
painted on another's sheet is named in `fine.ts` (`modelOf`, `sheetOf`).

## Shared parts

Look here before modelling anything: most of a new figure exists already.

| File | What it has |
|---|---|
| `parts.py` | head and face, beard, hood (with `tuck` for the hair under it), cape, jerkin, belt, gauntlets, hands (open or fist), boots |
| `rogues.py` | quiver, shoulder cape, strap, wizard hat, round cap, masks, leather cap, short sleeves, bare arms, arm bands, trousers and boots (`legs`) |
| `held.py` | staff, sabre, axe, hammer, bow with string and arrow, shield |
| `shields.py` | the hero's 20 shield forms, each after its icon; which item has which form and colours: `src/game/gfx/rigs/shields.ts` |
| `beasts.py` | the wolf's body, mane, head and legs, with numbers for the pup; the bears |
| `critters.py` | the treasure chest with the Mimic in it, the Crag Mole, the Stray Rat |
| `monsters.py` | what monsters are made of: `spike`, `boulder`, `web` (fins, wing skin), `studs`, `scutes`, `cracks`, `plates_gap` with `plates_low` (stone with light in its joints), `monster_fist`, `Made` (a low piece laid out corner by corner) |
| `mule.py` | the mule with its harness, and with the raiders' hat |
| `hounds.py`, `bigbeasts.py` | hounds, the stalker, the Frost Howler; the chimera, both sphinxes, Tusker, the Bore Mole, the centaur's horse |
| `drakes.py` | dragons, the hydra, the wyvern: `Spine` (a body along a line, with its belly, plates and crest), wings, heads, feet. The Hydra's file holds ONE neck and head on the middle socket; `repeatHeads` (`rigs/hydraRig.ts`) sets it on the other six, so every triangle there counts seven times |
| `serpents.py`, `spiders.py`, `golems.py`, `trees.py`, `spirits.py`, `machines.py` | nagas and sea serpents; spiders; golems, the gargoyle, the cyclops; treants; elementals, voidlings, the Void Lord; turrets |
| `townsfolk.py` | shirts, dresses, robes, aprons, straw and felt hats, crown, goggles, plate armour, closed helmet, demon, skeleton, rags, the Void Warden's plate, chain and keys |

- **`inlay=(piece, form)`**: a trim or strap that is only a colour in the low version is painted onto the piece under it there.
- **Broad figures** (`bulk` in the look): end with `broad(F, bulk)`, because the rig's arm, leg and cape bones stand that much further out.
- **Beasts** have no look, no roles for clothes and no grips; their size and pose come from the ref file alone.
- **Archers are the one rig the game does not mirror**: their +X is their LEFT side. The bow is on the weapon bone (left hand), the arrow
  in the other fist, the quiver at -X. The Blender render shows them the wrong way round; judge them in the lab.

- **The Centaur Warchief is two figures**: a horse without a head (`enemy:centaurWarchief`) and a man from the kit (`look:centaurWarchief`)
  growing out of its `waist` bone. The man has a rig view of his own (`RigView.man`), so he shoots with the archers' clips.
- **One model, several names**: creatures that are the same animal in another colour or size are one mesh and one rig, drawn and sculpted.
  `FINE_SHARED` in `fine.ts` and `CREATURE_MODEL` beside it name them: the den bear, its cub and the pack bear; the pack wolf; the
  gnomes; the bandit archer and the archer companion; the Void Dragon, Elder Dragon, dragon ally and the intro's drake; the Wyvern
  Matriarch, wyvern, harpy, hatchling and pack hawk. `tests/game/sharedModels.test.ts` holds them to it.

## The kit: a new person without a new model (owner, 2026-12-24)

Every humanoid that has no sculpt of its own is put together out of one box of parts, loaded once (`art-3d/sculpt/kit/high.glb`, `low.glb`).

**A new person** needs a look in `looks.ts` and nothing else: rules pick the parts from the look's head, outfit, beard, weapon and cape.
If the rules pick badly, add a line to `PICKS` in `src/game/gfx/sculpt/recipes.ts` (which face, hat, body, colours). Look at them in `/lab`
("kit" tag, the parts are listed), then run the tests.

**A new part** is a piece of a figure:

1. Add the figure, or a bare carrier with only that piece (`_hairs`), to `townsfolk.py`, with its `LOW` budget.
2. Name the part in `KIT` in `assembly.py`: which figure, which pieces, which roles change.
3. Cut that figure, then join:

```bash
"$B" --background --factory-startup --python tools/sculpt/kit.py -- <scratch folder> cut kit:smith
"$B" --background --factory-startup --python tools/sculpt/kit.py -- <scratch folder> join
npx vitest run tests/ui/sculptKit.test.ts tests/ui/sculptKitMotion1.test.ts tests/ui/sculptKitMotion2.test.ts
```

`join` needs every figure cut into the folder once (`list` names them). `KIT_THIN` and `KIT_OWN` say how much thinner a part gets in the
kit than on its own figure, so that a person of many rich parts stays under 1.25 times the drawn one.

- `kit.ts` fits the parts to the look: broad bodies widen, a goblin's skull is bigger (`SKULL`), held things sit in the weapon bone's space.
- Colours come from the look, toned down as a painter mixes them (`paints` in `recipes.ts`). Brass and glowing iron keep their colour.

## How a figure is built

- **Space.** +Y up, +Z the front, the "R" bones at +X (the figure's own right, the picture's left). The game mirrors the rig.
- **A figure is a list of closed pieces** (`F.add(name, form, triangles, bones, role, …)`): head, hair, tunic, belt, boot. A piece
  goes under the next one with a real step between them, so there are no seams to match and a piece can be used on another figure.
- **Forms are distance fields** (`solid.py`): `ball`, `cone`, `block`, `turned` (rings by height), `chain`, `plate`; melted with `U(…, k)`,
  carved with `cut`, `groove` and `crease`, wrapped with `shell`. `plane` gathers a surface into flat planes that size.
- **`mirror=True`** builds the right side and copies it: one glove, one boot, one ear.
- **Colours are roles** (`roles.ts`) times a painted shade; `paint.py` lays light from above, creases and bright edges on top.
- **Bones** are weights by position (`w_trunk`, `w_arm`, `w_hem` …). Reuse those: they are measured to fold without tearing.
- **Fists ride a grip bone** that turns with the weapon; the wrist under it rides the hand.

## Reading the sheet

1. Measure the figure's height on the sheet in pixels. One scale turns every pixel into metres (the hero: 650 px = 1.18 m).
2. Write down heights first: chin, brow, shoulder, belt, hem, knee, cuff. Then widths at those heights, front and side.
3. Put render and sheet side by side **at the same scale**, the face first. Never judge from memory.
4. What the drawn figure wears keeps its length even where the sheet differs (a cape reaches the heels).
5. The rig's joints do not move: hips 0.37, neck 0.805, head 0.84, shoulders ±0.225 at 0.745, elbows 0.61, wrists 0.485, knees ±0.095 at
   0.205, ankles 0.055. The sheet's shape goes round them.

## Working fast

A whole high-poly figure takes 25 to 45 seconds to build. Most checks do not need it.

- **Build only what you are changing**: `--only head,hair --zoom x,y,size` takes a few seconds, writes nothing, and shows the spot
  from the front, three quarters and the side, lit as in the game.
- **Whole-figure drafts**: `fine.py -- <id> --draft --render x.png` skips the painting's rays and writes no model. Draft a whole group,
  put every sheet over its render in one picture, list all faults, fix them in one go, draft again. Full builds only at the end.
- **Order**: body masses and silhouette first, whole; then the head; then hands and gear; then folds. Do not polish a face on a body whose
  proportions are still wrong.
- **Start from a finished figure.** Copy the pieces of the nearest one (boots, belt, gloves, trousers, hands) and change their numbers.
  A piece used a second time becomes a function with parameters.
- **Make all the sheets first**, in the background: a painting takes 2 to 3 minutes with its pause, and other work goes on meanwhile.
- **Look at the sheet before sculpting from it.** Gemini sometimes returns another picture, or a weapon in the hands.
- **Several figures at once**: three Blender runs side by side is the limit.
- **The low version is cheap**: the painted high figure is kept in the temp folder, so changing `LOW` costs seconds.
- **Measure instead of looking** where a number can say it: triangles, height, how deep an arm sinks into the shirt (`armsSunk`), stretch.
- **Tests in parts, side by side**: `sculptFine` alone takes 80 seconds; run it next to the others, or one character with `-t "look:miner"`.
- Render once for the whole figure, once for the head. More renders per change cost more time than they save.

## Before showing it

- [ ] Front, three quarters, side **and back**, the whole figure and the head, next to the sheet (`__sculptLab.turn(a)` in the lab).
- [ ] No `MISS` line in the build's output, and `sculptFine`'s "no piece hangs loose" is green.
- [ ] Headgear against the sheet: how far down the brow, how wide against the shoulders, and its outline from the side.
- [ ] `/lab` in the **idle stance**, running, and every basic attack: the clips turn weapons and bend arms in ways the bind pose hides.
- [ ] Arms against the body: no glove or cuff in the shirt in idle, walk and run.
- [ ] The weapon in the fist, guard and edge along the forearm.
- [ ] Exactly as tall as the drawn figure.
- [ ] Game camera: still readable small and from above.
- [ ] Low poly next to high poly: same face, same silhouette, same light.
- [ ] No outline on the face.
- [ ] `blur-probe.mjs image` on every screenshot; server and browser stopped.

## What went wrong, and the rule it left

| What happened | Rule |
|---|---|
| The first goblin had twice the triangles of the drawn one and looked the same | A triangle must change the silhouette or carry a painted edge. Never just more segments |
| Weapons did not sit in the hands in idle, though they did in the bind pose | Judge in the idle stance. A fist rides the grip bone |
| The sword's guard lay across the arm | Guard and edge lie in the plane of the forearm (the weapon bone's Y), drawn and sculpted alike |
| The hero's face was blocky | A human face is one soft form, smooth-shaded, without planes. Planes are for hair, cloth, leather and goblins |
| His cheeks looked puffed | Model no cheeks. The line from cheekbone to jaw is straight. Check it lit, turned three quarters |
| His face fitted from the front and had no jaw from the side | Every head is checked from three sides |
| Outline on nose and eyes | Ink runs round the head and the body only, half the drawn cast's width |
| The cape ended at the belt, as on the sheet | Clothes keep the drawn figure's length |
| Sculpts were a little taller than the drawn figure | The game scales a sculpt to the drawn height; the rig is never changed |
| The glove's wide cuff went into the shirt (15 mm in idle, 12 cm in some moves) | Cuffs stay close to the arm: at most 6.5 cm from its middle at the elbow, the rim below the joint. The sheet's arms are spread, the game's hang |
| Two surfaces in one plane flickered (a pouch's lid level with its pouch, too) | Layers stand 1 to 3 cm apart, a lid goes 4 mm over what it closes. `sculptFine` looks for coplanar faces |
| The wolf's eyes hung in the air before its head; from the front it looked right | `touch` missed the skull and placed them by its fallback. It prints `MISS` now, a test looks for loose pieces, and every model is looked at from at least three sides |
| Hoods stood too high and too wide on the head | Size headgear from the sheet: cloth lies about 1 cm over the skull. Cut the hair to the inside of the cloth (`tuck`), do not widen the cloth to hold it |
| The hood grew a beak over the brow | A ridge stays inside the hood's side outline. Check a hood from the side |
| Staffs were held like a sword, slanted in the fist | At rest a staff stands upright beside the body, foot on the ground, the fist at chest height, clear of head and hat brim. In an attack it slides up through the fist, so its foot stays out of the ground |
| A bow lay crosswise with its arrow already on the string | Left hand: the bow, its limbs up and down, its aim on from the forearm. Right hand: the arrow. It goes on the string first, then bow and hand rise and the string is drawn, then the hand fetches the next from the quiver |
| Wolves, bears and rats attacked with their feet, the mouth shut | Whatever bites gets a lower jaw on its own `jaw` bone, with a dark mouth, a tongue and lower fangs, on the drawn rig and the sculpt; its hinge goes into `pivots` of `fine.json`. `tests/ui/beastBite.test.ts` |
| The bow's resting string ran through the arm | Undrawn it lies against the inside of the left lower arm (`lieString` in `anim.ts`); the test holds it 6 to 10 cm from the arm's middle |
| A shoulder plate came through the shield | A shield stands off the fist on its strap; look from the shield's side too |
| Skin came through short sleeves | An arm under a sleeve starts below the sleeve's hem or is thinner than it |
| The chin came through a cloth mask | A mask is its own thickness over the skull (12 mm), without creases cut into it |
| The hero's gloves were too big and went into the shirt | Gloves are the hand plus 1 cm, no more |
| Legs came through a robe | A robe gets its own weights (`w_hem`), and casters glide instead of stepping |
| The herbalist held the bottle by its belly | A hand closes round a throat, a hilt or a shaft: the thin part runs through the fist, the bulk stands clear of it |
| Shoulders came through the hood's cape | The cape covers the sleeve's form and rides the same bones with their full weights |
| Fur in layers left gaps and loose tufts | Layered fur is one piece with the trunk; only its hems are jagged |
| Trousers came through a dress at the hips | Under a long skirt there are boots and nothing else |
| Two trims cut along the same line ended in one plane | A trim reaches 4 to 6 mm past the edge it borders; a flat top or bottom inside a body counts too |

The kit:

| What happened | Rule |
|---|---|
| A bald head was grey: it was cut from a figure with long hair, and had that hair's shadow on it | Cut a part from a figure that wears nothing over it. Bare carriers exist for that (`kit:bald`, `kit:long`, …) |
| Bare hands looked grey next to the face | Hands are raised in half the clips, so the light painted from above is halved on them (`_SOFT`) |
| A dark square on the back of round heads | Round low-poly pieces get a softer crease angle: `(triangles, 60)` in `KIT_OWN` |
| An edit to the crown was never built | The cache now also follows functions handed to a maker. If a changed piece reports `0 s`, distrust it |
| The lights in a closed helmet had no bone | That rig has no face bones; `kit.ts` hangs them on the head |
| Faults showed only from the side and the back | Photograph all of them from the front, the side and the back, on contact sheets. `/lab?…&checks=0` skips the checks and is several times faster |

Putting parts together, and moving them (owner's look-over, 2026-12-24):

| What happened | Rule |
|---|---|
| Foreheads came through goblins' caps and helmets | Parts that cover others are fitted when they are put together (`fit.ts`): look out from the middle of the skull and widen the hat where the head reaches further. Its rim goes outward, never up |
| A cape came through the shoulder pads, a back plate through the cape | Same way: the cape is drawn in under the pads first, then spread over the back. The other way round undoes it |
| A bald strip between hat and long hair | Hair under a hat is cut above the lowest hat's rim (1.036), not at it. Print the rims' heights, do not guess |
| Hair came through the back of a cap | Under a turned-up rim the hair ends behind that rim |
| A dark patch on the back of the hats | A crease that runs over the edge of a form leaves a notch there: end it before the edge |
| A shirt came through the thinned plate | Thinned layers cross. What lies under a plate is drawn in below it (`UNDER` in `low.py`) |
| Broken triangles along a stole | A border cut exactly through a corner was left uncut (`_cut`). Look at the low poly as large as the high one |
| Armour in the colour of a glove or salmon pink | Plate has its own role, `armor`, set apart from `metal` (buckles, weapons), and its borders their own colour |
| Orbs and books hung beside the head | They lie over the open palm: +X of the off hand's space. The arm is steadied in every clip (`steadyPalm`) |
| A book lay with its spine to the right | Spine on the holder's left, so it opens for reading from left to right |
| Second attacks cut through the body | `tests/ui/weaponClip.test.ts` measures how much of the weapon is inside the body, every 1/48 s (a wind-up lasts 0.15 s; 1/30 misses it). Tune on the bulkiest bearer of a weapon, not on the slimmest |
| The measure showed the same numbers for both attacks | A new attack has to start a new round (`roundAction`); warm up in idle, without starting one |
| Boots came through the Necromancer's robe | A robe keeps its feet together whatever weapon is carried (`clipSet(…, robe)`) |
| Scalp through thinned hair, an elbow through a sleeve | Hair is fitted over the skull as hats are; an arm inside a long sleeve is slimmed (`SLEEVED`), not left out: it carries the hand |
| A test run "passed" that had been cut off by its own time limit | Read `Tests N passed (M)`: N must be M. Give long suites a live log (`--reporter=verbose`) and room |
| Broken wrists on bare arms | The bare forearm runs down to the wrist joint, inside the hand; it does not end at the sleeve's old edge |
| Pistols hung too low in the hand | The grip lies in the fist, not the gun's body. Look at every bearer of a held piece after moving it |
| A dark sliver on the Necromancer's forehead | A skull under a hood gets no ink on its front (`covered` in `assemble.ts`) |
| Villagers and children stood like boxers | Bare-handed townsfolk have a style of their own (`folk`); only the monk keeps his guard |

Low poly:

| What happened | Rule |
|---|---|
| Spikes along a robe's stripe, a gold strip that sank into the cloth | Borders are cut INTO the cloth's own surface (`_let_in`), never laid over it as a second surface. The build stops when more than 800 mm2 of a piece lie across a border |
| Triangles without an area after the cut | Three corners in one line: `_no_lines` turns the edge with the neighbour. Checked in single precision, as the file is stored |
| Hip plates turned into a sponge | A gap finer than the thinning's grid does not survive: keep plates apart by 5 mm, with a closed lid under the belt |
| A brooch, a buckle, a keyhole vanished or flickered | What is worn on the front stands clear of what lies under it (`PROUD`, `_clear_of`): 3.8 mm, as the z-fight check wants more than 3 |
| A chain became a lump | Chain links are built anew (`Links`), eight triangles each |
| The low creature did not change after an edit | The cache covers every creature file now; a new one has to be added to the hash in `low.py` |
| The head would not get thinner | A weight of 0 locks a corner in Blender's decimate: never below 0.1 |
| The head came out crooked | Make it even first, then thin both sides alike |
| Belts and cuffs crumpled | Rebuild bands as clean rings (`Tube`) measured on the high surface |
| Dark sleeves | Mirror a piece before painting it; leave surfaces hidden under another piece out of the light |
| A red blotch on the nose | A corner is blush only if 80 % of its surface is |
| Buckles, keys and knives floated once the shirt under them was thinner | `_settle` moves small loose pieces back onto the cloth and says so (`settled …`) |
| A thin trim filled a whole chest panel | A strip narrower than a triangle is cut with extra corners now; an `inlay` form must be the strip itself (`abs(line) - width`), not everything above it |
| A hole where two painted borders cross | Cut the mesh along every border first, then hand out the strips. `OPEN` in the output names the piece |
| Two triangles back to back floated in the air | `no_slivers` drops every shell under four triangles |
| Rivets and lacing ate the budget | Pieces too small to see get no triangles; the paint keeps their trace |
| The mule's back pad came out as a box standing off the back | A pad or strap is a thin shell of the body (2 cm), cut to its outline; a thick shell takes the shape of the cut |
| The wagon's reins crossed over the mule's back | A person's rig is mirrored, a wagon's is not: match left and right by where the hand is, never by the bone's name |

Tools:

| What happened | Rule |
|---|---|
| `node -e` and heredocs broke on quotes in Git Bash | Write a script file and run it |
| `/tmp/…` paths did not exist for Blender and Python | Use `C:/…` paths |
| The dev server was thought stopped and was not | Windows is German here: a listening port reads `ABHÖREN`, so look for `0.0.0.0:0`, never for `LISTEN` |
| Clicks vanished in the lab after an edit | Restart Vite after changing `src/`, before a browser check |
| The rebuilt model did not show | "Reload models" in the lab, or reload the page |
| A bow's string came out as thick as the bow | Thin light things (string, cord) go in the `flat` material: it has no outline |
| Tests on one figure at a time found one fault at a time | Build the whole group, run `sculptFine` in three or four `-t "(id\|id)[:,]"` parts side by side, collect every fault, fix, rebuild once |
| Refactoring the tools could have changed the models | Rebuild and compare the `.glb` files byte for byte: the build is repeatable |
- **A disguise is one model, not two that look alike.** The chest is the mimic's file without the bones `maw`, `fangs` and `tongue`; the drawn
  one is built from the same list of parts (`gfx/chest.ts`). A test looks at the shut mimic from 26 directions and wants no tooth to show: it
  found a slit between box and lid that no photo had shown (a wooden collar inside the rim closes it).
- **A line round a rivet is all thorns.** Small and inner parts (rivets, rings, keyholes, gems) get no ink of their own (`bare`).
- **What is only seen open is baked open.** The light is traced with the lid shut, so fangs and gums came out black: lift their `tone`.
- **Look from where the game looks.** The mimic's eyes hung under the lid, where the game's camera never sees them; they sit in the throat now.
- **Hidden faces count too**: planks, posts and frames of a built thing meet at the corners in one plane. Give every layer its own depth, 5 mm
  or more before scaling, and let the z-fight check list them all at once.
- **A keyhole stands 4 mm out of its lock**, no more: from the side anything thicker is a peg.

### The last monsters (2026-12-25)

| What happened | Rule |
|---|---|
| Arms, shoulders and dragon necks tore in wide poses | A weight must change over 10 cm or more, and never jump at a line (`if y > 0.7`). Blend by one number that runs on round the corner: `x + max(0, y0 - y)` |
| Blender stopped with a division by zero | An `inside` test that can never be below zero leaves an empty piece. Add only limits that some of the form meets |
| Glowing cracks stuck out as long spikes | A ray that misses has no point: drop it before the offset is added |
| Thinned stone plates and a striped headdress broke up | Many thin borders do not survive thinning. Lay the low piece out along them (`Made`), light and stone on the same corners, and close it at the back |
| The light in a golem's arm did not meet its plates | `SIZE` in `low.py` slims people's arms. Creatures are left out of it (`CREATURES`) |
| Eyes sank into an uneven rock head on one side | Mirrored eyes need an even head: `even(form)` |
| Rust-red dragons came to 25,000 triangles | `cap` in `creature` holds every monster to its budget |
| "Drawn" in the lab was a sculpt | The game's own dresser is on once a level has loaded. Whatever measures the drawn rig passes `null` as the dresser |
| The animation check took a minute a monster | It moved every corner of the mesh. Now only those at joints, 30 times faster, same numbers |

### Story arc 2 (#324, 2026-12-29)

New files: `invaders.py` (harpy, Elder Dragon, Leviathan, gargoyle, cobra, hydra spawn, drake hatchling, each a sculpt of its own) and
`giants.py` (Frost Giant, Frost Jarl, Cyclops Brute, Pit Lord, High Demon, Demon Miner: a few new kit parts each, `Body` and `Face` in `recipes.ts`).

| What happened | Rule |
|---|---|
| The Elder Dragon's belly plates hung in rags in the air, 40 cm before its breast | A form answers at most `FAR` (6 cm) and a soft `U(..., k)` lowers that to about 2.3 cm. Whatever is pushed out of it (`plates`, `grown`, `bent`) stays under 2 cm: grow + depth |
| A photo from the front did not show it | Look at every big creature from the side as well, before the tests |
| A tooth of a necklace flew off | `touch` looks 40 cm ahead and no further: start the ray that close |
| Veins floated off the breast when the neck moved | What lies on a skin gets that skin's own weight function, not a bone |
| Older kit figures failed on a rebuild | All files share one namespace (`run.py`), the last one wins. Grep a helper's name before giving it one |
| A grey slab floated under the Frost Giant's club | `buckle` is a name the low version builds a prong for. A clasp of another shape gets another name |
| Low figures came out too heavy | The kit's low version may cost 1.23 times the drawn figure (`LOW_OVER_DRAWN`), a whole sculpt 1.25 times: count before painting details |
| A chest groove came out as two pits | A groove needs about nine points along the form, not its two ends |
| A mirrored brow fought with itself in the middle | Mirrored halves begin at x = 0 exactly, they do not overlap |
| A thinned wing skin folded over itself (0.1 mm) | Change the grid (`h`) a little and rebuild. Changing the triangles moves every other piece's share too |
| Signs on demons | A burning eye. No pentagrams, no crosses |
