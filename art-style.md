# Art style: chunky painted miniatures

The style the sculpted characters aim for (roadmap #300, second round, 2026-12-24), derived from the six screenshots the owner
picked. It is the reference for the Art Desk (concept sheets) and for sculpting in Blender. The [prompt block](#prompt-block)
is read by `tools/art-desk/sculpt-300.mjs` word for word: change it here and the next painting follows.

**A style, not a cast.** The proportions, the shapes and the way light is painted are what we take. The characters stay
Battlecross's own: our boy hero, our goblins with their long sideways ears, our clothes, colours and weapons. No prompt names
another game, and none of the screenshots is attached to a prompt.

## In one sentence

A hand-painted tabletop miniature seen from above: a small blocky head on a stocky body whose hands, forearms and boots are
far too big, cut in a few bold angular planes and painted in soft light and shadow.

## Proportions

| | Rule | On our rig (metres, `humanoid.ts` bones unchanged) |
|---|---|---|
| Height | about 3 heads, never 2 | chin 0.83, crown 1.29 (the drawn head is 0.62 tall, this one 0.46) |
| Head | small, blocky, wider at the jaw than at the crown; sits low between the shoulders, almost no neck | half width 0.19, centre 1.05 |
| Shoulders | the widest line of the upper body; pads and sleeves push it out further | ±0.30 |
| Upper arm | thin and short: it only joins the shoulder to the bracer | radius 0.06 |
| Forearm, bracer | flares toward the wrist, the widest part of the arm | radius 0.09 at the elbow's cuff, 0.10 at the wrist |
| Hand | a mitt as big as the face's lower half: a block, four thick fingers and a thumb, closed round a grip along the grip bone's Z (`grips.ts`) | 0.13 each way |
| Waist | nipped by a belt far too wide and thick | belt 0.07 tall, 0.37 wide |
| Legs | short, set apart, trousers wide at the knee | |
| Boots | huge, wider at the top cuff than at the ankle, blunt toes; they carry the whole figure | 0.13 wide, 0.24 long |
| Weapon | oversized and thick: a sword as long as the hero's body from chin to foot, a blade as wide as his hand | |

The silhouette test: filled black at 60 pixels tall, the hands, the boots, the hair or ears and the weapon must each still be
told apart. **If a triangle does not change the silhouette or carry a painted edge, it is not worth having.**

## Shapes

- **Planes, not balls.** Build each form as a 6 to 8 sided block with its corners leaning, then let smooth shading round it.
  A sphere with more segments is the mistake of the first round: twice the triangles, the same picture.
- **Taper everything.** Nothing is a straight tube: sleeves, trousers, bracers, boots and blades are wider at one end.
- **Layer with real steps.** Belt over tunic, cuff over bracer, bracer over sleeve, pad over shoulder: each stands 1 to 3 cm
  proud, so it throws a painted shadow on what is beneath it.
- **Break the symmetry once**: one shoulder pad, one strap, one torn hem, a notch in an ear.
- **Hair and fur are slabs**: one full mass with a jagged rim, and 15 to 20 thick pointed wedges growing out of it, all blown the
  same way round; never strands, never a smooth cap, never a tuft set on top.
- **Cloth hangs in 3 to 5 big folds** with a jagged or slanted hem.

## Faces

Small, simple, readable by the brow. A heavy brow ridge or thick dark brows, small eyes set under it in shadow, a wedge of a
nose, a short dark line for a mouth. No large anime eyes, no blush, no round highlights. Monsters: an underbite or a wide jaw
with two or three big blunt teeth outside the lip.

## Light and colour

- **No hard two-tone ramp, no ink inside the figure and never any on the face.** A toon outline half as wide as the drawn cast's
  runs round the basic head and the body (owner, 2026-12-24; painted sheets stay without one).
  Inside it forms part by value: a dark crease where two parts meet, a light edge where a plane turns up.
- **The light is painted in**, from above: every part goes from light at its top to dark at its bottom, by about 1.2 to 0.55
  of its colour.
- **Creases are nearly black-brown** (under the belt, inside the hood, between the legs, under the chin), and the shadow side
  keeps its hue: shadows get darker AND more saturated, never grey. Lights lean warm.
- **Edges catch light**: the rim of a cuff, the ridge of a blade, the top of a pad is a thin light line.
- **Few colours, all saturated**: one big colour per character (the hero's blue, the goblin's green), one accent (his red
  cape, its rust sash), and dark leather brown for everything that is worn. Leather is the glue of the whole cast.
- **Metal** is painted grey-blue with one hard near-white streak; gold is deep orange with a yellow streak.
- Matte. No glossy reflections, no texture noise, no pattern finer than a finger.

## What our vertex painting does with it

There are no textures: colour lives in the vertices, as the drawn rigs' does. So a painted edge needs an edge loop, and:

- a part's vertices carry a **role** (which colour of the look) and a **shade**; the kit tool paints the shade in three passes
  (`tools/sculpt/blender/paint.py`): the gradient from above, the shadow other parts throw (ambient occlusion, traced against
  the whole dressed figure) and the light on convex edges;
- every edge sharper than 24° is split (`harden`), so planes stay planes, and each plane is a touch off its neighbours' value;
- hues bend with the shade when a figure is assembled (warm lights, saturated darks);
- the figure is lit by a **soft** version of the game's shader, without its inner ink. The outline is a hull that draws
  most triangles a second time (all but the face's): count it in a budget.

## Never

Big round chibi heads · balloon limbs of one width · thick black outlines · flat single-colour parts · realistic anatomy, pores or
cloth weave · thin weapons · more segments on a round form in place of a new shape.

## High-poly figures

`tools/sculpt/fine.py` sculpts a whole figure from its sheet (the hero 15,000 triangles, the goblin 10,000). What made them match:

- Read positions off the sheet and put sheet and render side by side **at the same scale**, the face first: the jaw's corners, the
  eye's width, where the brow starts, where each lock of hair ends.
- Forms are solids that melt into each other (`solid.py`), gathered into flat planes 2–5 cm wide, then thinned. A cloth fold is a
  wide shallow press, not a cut. Rims, hems and hands stay without planes or lose their lines.
- The sheet's own colours (`src/game/gfx/sculpt/fine.json`); light and shadow painted in on top.
- **A human face is soft** (owner, 2026-12-24): one rounded form from ear to ear with a jaw that climbs to the ear, smooth-shaded and
  painted without planes, the line from cheekbone to jaw straight (no cheeks modelled on it: they puff out as soon as he turns); brows, mouth and lashes are laid on it. Planes are for hair, cloth, leather and goblins.
- Check a head from the front, three quarters and the side (`--zoom` renders all three): a face that fits from the front alone can
  have no jaw at all.
- What the drawn figure wears keeps its length, whatever the sheet shows: a cape reaches the heels (owner, 2026-12-24).
- It stands as tall as the drawn figure and rides the same bones; weapons are held guard and edge along the forearm.

## Low-poly figures from high-poly ones

`tools/sculpt/blender/low.py` thins a finished high-poly figure to about the drawn one's triangles. What kept the detail:

- Thin each piece on its own, with its own number of triangles: face, hair and hands first, and nothing for rivets and lacing.
- Read the painted light back from the high surface, leaving out what lies hidden inside another piece, after mirroring.
- Bands (belt, bracers, gauntlets) are measured anew as clean rings; thinned as they are, they crumple.
- A head is made even first and thinned alike on both sides; mouth, brows and eyes move with the thinner face.

## Prompt block

<!-- art-desk:begin -->
Art style: a chunky hand-painted low-poly miniature for a fantasy role-playing game seen from above.
PROPORTIONS: about three heads tall and very stocky. A small blocky head set low between the shoulders with almost no neck;
broad shoulders; thin upper arms that flare into huge forearms and big mitten-like hands; a wide thick belt; short legs set
apart; huge heavy boots that are wider at the cuff than at the ankle.
SHAPES: bold, simple, angular planes with tapering forms, like a carved wooden figure with a few hundred polygons; hair as a
handful of thick pointed wedges; clothing in clear layers that stand proud of each other; three to five big cloth folds.
FACE: small and simple, heavy brows, small eyes in the brow's shadow, a wedge nose.
SHADING: soft light and shadow painted into the colours, light from above: each part is lighter at its top and darker at its
bottom, dark rich creases where parts meet, thin light edges on rims. Saturated colours, lots of dark brown leather, matte.
No outlines, no cel shading, no texture noise, no glossy reflections.
<!-- art-desk:end -->

## Making a character in this style

The steps, commands and every past mistake are in [sculpt-3d-models.md](sculpt-3d-models.md): sheet, high-poly sculpt, low-poly version
thinned from it, compared in `/lab`. Hold each to the silhouette test above.
