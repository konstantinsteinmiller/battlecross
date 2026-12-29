# UI and art to-do

Pictures still to be painted that are not in the game's own sheets (those are in [`painting-todo.md`](./painting-todo.md) and
[`art-todo.md`](./art-todo.md)). Kept by hand; tick a row when its picture is in place.

- [x] **The Mimic's new reference sheet** (`enemy-mimic`), painted 2026-12-25: the new treasure chest shut, and open from the front and the side, with the
  mouth only inside. The old sheet is kept as `art-3d/sculpt/concepts/enemy-mimic-old.png`.
- [x] **The Mimic's mouth sculpted again after that sheet**, done 2026-12-25, and in the game since the same day, together with the chests. Compared before: the sheet has thick ivory fangs close together, dark red gums all round
  both rims, a wide soft tongue and the eyes deep in the throat; the sculpt (and the drawn model) has a few thin white teeth, no gums to be seen on the lid
  and a hard-edged tongue. `mimic_figure` in `tools/sculpt/blender/critters.py`; the chest itself must stay the same as the game's chests.
- [x] **The Void Warden's portrait** (`public/images/icons/boss-voidWarden.webp`), painted 2026-12-25: steel, brass, violet only as light. The other eleven
  heads on his sheet are as they were.

## Guild Enamel (#307): still in the old painting style

The new frames hold them, so nothing is missing on screen; these pictures would only match the frames better. Paint with
`tools/art-desk/ui-307.mjs` (a new job each), cut with `tools/guild-ui/cut.py`.

- [x] **All portraits**, after their sculpts, as the hero's was (2026-12-27): townspeople, traders, trainers, enemies who speak, the girl hero's four outfits and the
  20 boss heads. How: `tools/guild-ui/face-refs.mjs` photographs the sculpts, `face-sheets.py` lays the sheets, `ui-307.mjs` paints `sculpts-1` to `sculpts-19`.
- [x] **The opening's picture** (2026-12-27): small, 400 px wide at most and the whole width on a phone held upright, over the opening words (the recruit
  alone in the snow, `opening` in `ui-307.mjs`). The full-screen one with the elder dragon was refused twice and is dropped.
- [x] **The status icons, class emblems, herbs, ores, skills and items** (2026-12-27: 1,100 on 40 sheets, `icons-1` to `icons-40`). How:
  `tools/guild-ui/icon-sheets.py` lays the sheets from the old paintings and their descriptions, `ui-307.mjs` paints them, `cut.py icons` cuts them. A new
  item or skill: `icon-sheets.py --new`, paint, cut.
- [x] **The world map's painting and its landmarks**: the map over its own lines (`map`), the 21 places, burned ones too (`landmarks-1` to `-3`).
  The new map is a tracing: water, roads and bridges lie where the old one had them, so the baked ways hold (compared 2026-12-28).
- [x] **The loading screen's logo** (`wordmark`).
- [x] **The loading screen's mini-game** (2026-12-28): not painted but real 3D, the game's own hero, goblin and treant
  (`src/utils/loadingClicker`; the figures come out of the game with `tools/loader-figures`). Weak devices see logo and bar only.
- [x] **The loading bar's marker** (2026-12-28): a winged blue jewel (`loader-gem`, six designs on the sheet); it is written into the page itself, beside `splash.css`.

### The journey's screen and the ends of the story (owner, 2026-12-29: #fix-10, #fix-13)

Paint with `tools/art-desk/ui-307.mjs --only place-…,ending-…`, cut with `tools/guild-ui/cut.py`; the game shows the old blue screen (or the plain window)
for one that is missing.

- [x] `place-sunford`
- [x] `place-oakhaven`
- [x] `place-ironhold`
- [x] `place-silverbridge`
- [x] `place-bastion`
- [x] `place-arena`
- [x] `place-plains`
- [x] `place-hollows`
- [x] `place-woods`
- [x] `place-outskirts`
- [x] `place-crags`
- [x] `place-mines`
- [x] `place-tundra`
- [x] `place-temple`
- [x] `place-citadel`
- [x] `place-peak`
- [x] `place-fortress`
- [x] `place-rift`
- [x] `ending-order`
- [x] `ending-syndicate`
- [x] `ending-circle`
- [x] `ending-free`
- [x] `ending-unbound`

### The town's games (owner, 2026-12-28: "go through the other mini-games and paint art for it")

- [x] **The arm wrestle** (2026-12-27): the forge, five stages of the bout.
- [x] **The ring toss**: the stall (`ring-stall`), the wooden hydra's head awake and beaten (`ring-heads`), the rope ring in a front and a back half, the target plates on the
  lane (`fair-parts`), the upright power bar (`fair-gauges`).
- [x] **The imps**: red and golden, each cheeky and hit (`whack-imps`), the three steps the barrels stand on (`whack-yard`), the mallet and the hit star (`fair-parts`).
- [x] **The memory stand**: the card's back and face (`cards`), the velvet table (`memory-table`), the sand timer (`fair-gauges`).
- [x] **The cup stand**: its counter (`cups-counter`), the gem (`fair-parts`); the barrels are painted already.
- [x] **The item battle**: the gambler's table (`battle-table`).
- [x] **The smith's three strikes**: the anvil (`forge-anvil`), the bar (`fair-gauges`), the hammer (`fair-parts`).

### Skills (owner, 2026-12-29)

- [x] **The firecracker** (`icon-firecracker`): a bundle of powder sticks with its fuse nearly burnt down, for both looks (`guild/skills`, `skills`).
