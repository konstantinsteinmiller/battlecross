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
- [ ] **The picture behind the opening words** (`chapter-0`: the recruit in the snow, the elder dragon over them). Gemini refused it twice on 2026-12-27
  ("interests of third-party content providers") and sent an unrelated photo; not asked again. Until it is painted the words lie on black, as before.
- [ ] **The status icons** (41) and **class emblems** (20).
- [ ] **The skill and item icons**.
- [ ] **The world map's painting and its landmarks**: the new frames and plates lie on the old map.
- [ ] **The loading screen's two fighters** and the logo.
- [ ] **The fair games' props**: the hydra of the ring toss, the imps and the memory cards are still drawn in code. (The arm-wrestle and the imps' barrels are painted.)
