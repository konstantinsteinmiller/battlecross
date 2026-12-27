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
- [ ] **The world map's painting and its landmarks**: the new frames and plates lie on the old map.
- [ ] **The loading screen's two fighters** and the logo.
- [ ] **The ring toss** (`RingTossGame.vue`, asked for by the owner 2026-12-27): the whole game is still drawn in code: green blobs on sticks before a
  flat green and brown fade. To paint, in the look of the arm-wrestle's table:
  - the stall behind it (a fairground booth in the open, boards and cloth, room for three heads one behind the other)
  - the wooden hydra's head and neck, carved and painted, one picture used at three sizes; if possible a second one for "ringed" (eyes shut or a
    grin), as the heads sway and a ringed one shows it
  - the ring (rope or wood), as it lies in the hand, flies and hangs round a neck: front half and back half apart, so the neck stands inside it
  - the power bar's frame and its three marks, and the stake in the middle where a head takes the ring
- [ ] **The other fair games' props**: the imps and the memory cards are still drawn in code. (The arm-wrestle and the imps' barrels are painted.)
