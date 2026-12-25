# Battlecross art prompts — UI icons, statuses, class emblems and marks

Generated from `src/game/art/artSheet.ts` by `pnpm art:prompts` (and by the
bench at `/#/art-sheets` on export). Do not edit by hand: change the manifest.

Each block is one generation. The heading names the reference image to attach
and where the sliced result lands; it stays OUTSIDE the fence, so copy the
fenced text only (a markdown preview gives it a copy button). Save the return
as `art-sheets/painted/<reference name>.png`, then `pnpm art:slice`.

A block with an "Attach, in this order" line goes out with finished paintings
as well: attach those FIRST and the reference LAST (the model takes the grid
from the last image). `pnpm art:desk` does this by itself.

## Icons: class emblems (1 of 2)  (sheet-icons-classes.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 9 SEPARATE OBJECTS, NOT ONE PICTURE.
One square image, 768 x 768 pixels (1:1), holding 9 separate small drawings laid out 3 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 9 panels. Not 1, not 6, not 12. Exactly 3 rows of 3 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.
· 1 panel is BLANK in the reference. Leave it flat magenta: do not invent anything for it.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a crest: a gold-rimmed shield tilted forward with a six-pointed impact burst at its upper right edge. Main colour: gold (about #ffd84a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 2 (row 1, column 2): a crest: a violet crescent curving to the right, with three short speed lines trailing on its left. Main colour: violet (about #9c7bff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 3 (row 1, column 3): a crest: a teardrop-shaped ball of flame with a yellow core, flying up and to the right, with three short streaks behind it. Main colour: orange (about #ff7a3a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 4 (row 2, column 1): a crest: a steel knight's helmet with a face opening, topped with a short rounded plume. Main colour: amber (about #ffb04a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 5 (row 2, column 2): a crest: an hourglass with gold end plates, set in the middle of a solid disc. Main colour: cyan (about #5fd8ff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 6 (row 2, column 3): a crest: a conical glass laboratory flask with a cork, one third full of red liquid with two small bubbles in it. Main colour: crimson (about #ff4a6a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 7 (row 3, column 1): a crest: a steel pistol pointing right with a small four-pointed spark at its muzzle. Main colour: teal (about #4ff0c8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 8 (row 3, column 2): a crest: one tall sharp rock spike rising from a flat ground line, with a small spike on each side of it. Main colour: sand (about #c79a5a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 9 (row 3, column 3): BLANK — flat magenta and nothing else.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 8 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 3 panels across, 3 down, 9 in all.
· The canvas is square, 1:1.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 768 x 768 pixels (1:1, square), or the same shape larger. If your tool has an aspect-ratio control, set it to 1:1 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: class emblems (2 of 2)  (sheet-icons-crests.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 9 SEPARATE OBJECTS, NOT ONE PICTURE.
One square image, 768 x 768 pixels (1:1), holding 9 separate small drawings laid out 3 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 9 panels. Not 1, not 6, not 12. Exactly 3 rows of 3 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.
· 1 panel is BLANK in the reference. Leave it flat magenta: do not invent anything for it.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a crest: a lime-green arrow flying to the right with three curling wind streaks behind it. Main colour: lime (about #c4f05a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 2 (row 1, column 2): a crest: a pale blue sword pointing up with a six-pointed ice crystal at its hilt. Main colour: ice blue (about #a8d8ff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 3 (row 1, column 3): a crest: a rose-gold sun disc with short rays and a small white heart in its middle. Main colour: rose (about #ffa8c8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 4 (row 2, column 1): a crest: a green wolf head seen from the front, ears up, with a small paw print below it. Main colour: leaf green (about #4fb85a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 5 (row 2, column 2): a crest: four small orbs in a ring, red, blue, yellow and brown, round a magenta star. Main colour: magenta (about #e86bff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 6 (row 2, column 3): a crest: a friendly glowing periwinkle wisp with two dot eyes rising from an open lantern. Main colour: periwinkle (about #7f9cff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 7 (row 3, column 1): a crest: a jade-green closed fist seen from the front, with a short motion arc above it. Main colour: jade (about #5fd08a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 8 (row 3, column 2): a crest: a pink lute seen from the front, with two small music notes floating above it. Main colour: pink (about #ff8ad8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 9 (row 3, column 3): BLANK — flat magenta and nothing else.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 8 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 83% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 3 panels across, 3 down, 9 in all.
· The canvas is square, 1:1.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 768 x 768 pixels (1:1, square), or the same shape larger. If your tool has an aspect-ratio control, set it to 1:1 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: prestige class emblems  (sheet-icons-prestige.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 9 SEPARATE OBJECTS, NOT ONE PICTURE.
One square image, 768 x 768 pixels (1:1), holding 9 separate small drawings laid out 3 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 9 panels. Not 1, not 6, not 12. Exactly 3 rows of 3 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.
· 5 panels are BLANK in the reference. Leave them flat magenta: do not invent anything for them.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a crest: a silver crossbow bolt pointing down through a small pale lilac horned mask, with a tiny gold sun behind it. Main colour: pale lilac (about #d8c8ff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 2 (row 1, column 2): a crest: a sky blue spear pointing down out of a pair of spread leathery wings, with a short gold impact burst at its tip. Main colour: sky blue (about #5fb8ff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 3 (row 1, column 3): a crest: a squat rust-red iron turret on three legs with a single red drop of liquid on its front and a small gold rune above it. Main colour: rust (about #b85a3a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 4 (row 2, column 1): a crest: one big curling sea teal wave breaking to the right, with a small white snowflake in its curl. Main colour: sea teal (about #3ad8c8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 5 (row 2, column 2): BLANK — flat magenta and nothing else.
Panel 6 (row 2, column 3): BLANK — flat magenta and nothing else.
Panel 7 (row 3, column 1): BLANK — flat magenta and nothing else.
Panel 8 (row 3, column 2): BLANK — flat magenta and nothing else.
Panel 9 (row 3, column 3): BLANK — flat magenta and nothing else.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 4 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 3 panels across, 3 down, 9 in all.
· The canvas is square, 1:1.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 768 x 768 pixels (1:1, square), or the same shape larger. If your tool has an aspect-ratio control, set it to 1:1 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: status effects (1 of 4)  (sheet-icons-status-1.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE OBJECTS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): DIZZY: three small golden stars circling on a tilted white orbit ring above the round top of a head, the cartoon daze after a knock on the head; the stars clearly separate, the ring clearly an orbit. Main colour: gold (about #ffd24a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 2 (row 1, column 2): a thick white arrow pointing up, above a short ground line. Main colour: gold (about #ffd24a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 3 (row 1, column 3): a thick white arrow pointing down, below a short line. Main colour: gold (about #ffd24a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 4 (row 1, column 4): an hourglass with gold end plates, set in the middle of a solid pale disc. Main colour: sky blue (about #7fd8ff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 5 (row 2, column 1): a chunky grey rock with one crack across it. Main colour: orange (about #b9a58a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 6 (row 2, column 2): a six-pointed ice crystal with a white middle. Main colour: sky blue (about #9fdcff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 7 (row 2, column 3): a white cartoon skull seen from the front. Main colour: violet (about #c08aff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 8 (row 2, column 4): a small snail on a ground line: a domed shell and a green head with two short stalks. Main colour: sky blue (about #9fdcff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 9 (row 3, column 1): one thick white spiral. Main colour: violet (about #c08aff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 10 (row 3, column 2): a horn-shaped megaphone pointing right, with one curved sound arc in front of it. Main colour: red (about #ff6b5a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 11 (row 3, column 3): a steel shield with a jagged crack running down it. Main colour: red (about #ff6b5a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 12 (row 3, column 4): a thick arrow pointing down. Main colour: red (about #ff6b5a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 12 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: status effects (2 of 4)  (sheet-icons-status-2.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE OBJECTS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a round target of three rings. Main colour: red (about #ff6b5a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 2 (row 1, column 2): a flame with a yellow core. Main colour: orange (about #ff8a2a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 3 (row 1, column 3): a fat green droplet with one small white bubble in it. Main colour: green (about #8dff5a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 4 (row 1, column 4): a fat red droplet with one white glint. Main colour: red (about #ff4a6a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 5 (row 2, column 1): a white round clock face with two hands. Main colour: sky blue (about #7fd8ff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 6 (row 2, column 2): two thick arrowheads pointing right, one just behind the other. Main colour: green (about #67e08a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 7 (row 2, column 3): a steel dagger pointing up and to the right, with two short speed lines behind it. Main colour: green (about #67e08a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 8 (row 2, column 4): a steel sword pointing up and to the right, with a small gold arrow pointing up beside it. Main colour: orange (about #ffb04a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 9 (row 3, column 1): a shield with a white arrow pointing up on its face. Main colour: sky blue (about #50aaff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 10 (row 3, column 2): a green playing-card heart with a white plus sign on it. Main colour: green (about #67e08a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 11 (row 3, column 3): a red playing-card heart with a white arrow pointing up on it. Main colour: red (about #ff4a6a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 12 (row 3, column 4): a white shield set in the middle of a solid gold disc. Main colour: gold (about #ffe9a8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 12 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: status effects (3 of 4)  (sheet-icons-status-3.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE OBJECTS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a white cartoon skull with one thick bar struck diagonally across it. Main colour: gold (about #ffe9a8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 2 (row 1, column 2): a wide almond-shaped eye with a dark pupil, struck through by one thick diagonal bar. Main colour: violet (about #9c7bff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 3 (row 1, column 3): a shield with a short arrow bouncing off its upper right corner. Main colour: sky blue (about #50aaff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 4 (row 1, column 4): a steel dagger pointing up and to the right, with one fat green droplet falling from its blade. Main colour: green (about #8dff5a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 5 (row 2, column 1): a six-sided steel armour shell seen from the front, with one wide visor slot across it. Main colour: teal (about #4ff0c8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 6 (row 2, column 2): a round target of three rings. Main colour: gold (about #ffd24a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 7 (row 2, column 3): a white round clock face with two small fast-forward triangles at its lower right. Main colour: sky blue (about #7fd8ff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 8 (row 2, column 4): a glass thermometer full of red liquid. Main colour: orange (about #ff7a2a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 9 (row 3, column 1): a round red cartoon face with angry slanted brows and two dot eyes. Main colour: red (about #ff6b5a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 10 (row 3, column 2): a white cartoon skull seen from the front. Main colour: violet (about #c08aff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 11 (row 3, column 3): a round jade-green bead with a white swirl dividing it into two halves, each with a small dot. Main colour: green (about #5fd08a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 12 (row 3, column 4): a round glass flask of glowing orange-red liquid with a small white sword on the glass. Main colour: red (about #ff6a3a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 12 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: status effects (4 of 4)  (sheet-icons-status-4.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE OBJECTS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.
· 7 panels are BLANK in the reference. Leave them flat magenta: do not invent anything for them.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a round glass flask of silver-grey liquid with a small white shield on the glass. Main colour: sky blue (about #a8b8c8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 2 (row 1, column 2): a round glass flask of bright green liquid with two small white arrowheads pointing right on the glass. Main colour: green (about #9ef06a). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 3 (row 1, column 3): a round glass flask of pale blue liquid with a small white clock face on the glass. Main colour: sky blue (about #7fb8ff). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 4 (row 1, column 4): a round glass flask of pink liquid with a small white heart on the glass. Main colour: pink (about #ff7aa8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 5 (row 2, column 1): a round glass flask of violet liquid with a small white droplet on the glass. Main colour: violet (about #a85ad8). Keep this one compact, well away from its panel's four corners (the game crops it to a circle). Do NOT draw a circle, ring, disc or badge around or behind it.
Panel 6 (row 2, column 2): BLANK — flat magenta and nothing else.
Panel 7 (row 2, column 3): BLANK — flat magenta and nothing else.
Panel 8 (row 2, column 4): BLANK — flat magenta and nothing else.
Panel 9 (row 3, column 1): BLANK — flat magenta and nothing else.
Panel 10 (row 3, column 2): BLANK — flat magenta and nothing else.
Panel 11 (row 3, column 3): BLANK — flat magenta and nothing else.
Panel 12 (row 3, column 4): BLANK — flat magenta and nothing else.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 5 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 62% of its panel or taller than about 80%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: HUD and menu buttons  (sheet-icons-ui-1.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE OBJECTS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): two thick, rounded upright bars side by side, cream-white enamel with a thin gold rim. Main colour: cream white (about #f4ecd8).
Panel 2 (row 1, column 2): a chunky steel cog wheel with eight square teeth and a round hole in its middle. Main colour: steel grey (about #c9d3e4).
Panel 3 (row 1, column 3): a round cream-white token with a bold dark-blue question mark on its face. Main colour: cream white (about #f4ecd8).
Panel 4 (row 1, column 4): a folded parchment map seen from the front, three panels folded like a fan, with a green patch of land and a red dotted route on it. Main colour: parchment tan (about #e8d29a).
Panel 5 (row 2, column 1): a small head-and-shoulders bust of a young adventurer: round head with short brown hair and a blue tunic. Main colour: blue (about #4a7fd6).
Panel 6 (row 2, column 2): a small head-and-shoulders bust of a young adventurer girl: round head with auburn hair in a high ponytail tied with a red ribbon, a blue tunic and a red cape collar. Main colour: blue (about #4a7fd6).
Panel 7 (row 2, column 3): an open book seen from the front: two cream pages spread wide over a red leather cover. Main colour: red (about #c9483a).
Panel 8 (row 2, column 4): a sturdy brown leather satchel with a rounded flap, a gold buckle and a short carrying handle on top. Main colour: brown (about #8a5f3a).
Panel 9 (row 3, column 1): a thick diagonal X (a saltire, like the letter X, NOT an upright plus) made of two rounded cream-white bars crossing at 45 degrees. Main colour: cream white (about #f4ecd8).
Panel 10 (row 3, column 2): a thick, bright green tick mark with rounded ends. Main colour: bright green (about #5fd068).
Panel 11 (row 3, column 3): a gold padlock with a rounded steel shackle and a dark keyhole. Main colour: gold (about #ffd24a).
Panel 12 (row 3, column 4): a thick plus sign with rounded ends, bright green. Main colour: bright green (about #5fd068).

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 12 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: screen buttons  (sheet-icons-ui-2.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE OBJECTS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a small closed wooden treasure chest seen from the front, with gold bands and a gold lock plate. Main colour: wood brown (about #a8733f).
Panel 2 (row 1, column 2): a cream-white loudspeaker cone pointing right, with two curved sound arcs in front of it. Main colour: cream white (about #f4ecd8).
Panel 3 (row 1, column 3): the same cream-white loudspeaker cone pointing right, with a bold red X in front of it instead of sound arcs: two thick red strokes crossing diagonally at 45 degrees, like a close or cancel mark. NOT an upright plus, NOT a medical cross, NOT a cross with vertical and horizontal arms. Main colour: cream white (about #f4ecd8).
Panel 4 (row 1, column 4): a thick, rounded triangle pointing right, cream-white enamel with a thin gold rim. Main colour: cream white (about #f4ecd8).
Panel 5 (row 2, column 1): a thick circular arrow of cream-white enamel curling almost all the way round, its arrowhead at the top. Main colour: cream white (about #f4ecd8).
Panel 6 (row 2, column 2): a thick triangle pointing right followed by an upright bar, both cream-white enamel. Main colour: cream white (about #f4ecd8).
Panel 7 (row 2, column 3): a thick arrow pointing right, cream-white enamel. Main colour: cream white (about #f4ecd8).
Panel 8 (row 2, column 4): a thick arrow pointing left, cream-white enamel. Main colour: cream white (about #f4ecd8).
Panel 9 (row 3, column 1): a small cottage seen from the front: a red pitched roof over cream walls and a dark wooden door. Main colour: red (about #c9483a).
Panel 10 (row 3, column 2): a short steel sword pointing up and to the right, with a gold crossguard and a brown grip. Main colour: steel (about #d8dde8).
Panel 11 (row 3, column 3): a conical glass laboratory flask with a cork, half full of bright red liquid. Main colour: red (about #ff5a6a).
Panel 12 (row 3, column 4): a cream-white speech bubble with a short pointed tail at its lower left. Main colour: cream white (about #f4ecd8).

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 12 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: badges, pins and help  (sheet-icons-ui-3.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE OBJECTS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a bone-white cartoon skull seen from the front, with round dark eye holes and a small dark nose. Main colour: bone white (about #f4ecd8).
Panel 2 (row 1, column 2): a dark steel blacksmith's anvil seen from the side, with a small gold chevron pointing up above it. Main colour: dark steel (about #8a8fa0).
Panel 3 (row 1, column 3): a faceted cut gemstone, bright blue, with flat facets and one white glint. Main colour: blue (about #50aaff).
Panel 4 (row 1, column 4): a red gift box seen from the front, tied with a gold ribbon and a gold bow on top. Main colour: red (about #c9483a).
Panel 5 (row 2, column 1): a round cream-white token with a bold dark-blue lowercase letter i on its face. Main colour: cream white (about #f4ecd8).
Panel 6 (row 2, column 2): a heater shield seen from the front: a blue face and a gold rim. Main colour: blue (about #4a7fd6).
Panel 7 (row 2, column 3): a plump five-pointed gold star. Main colour: gold (about #ffd24a).
Panel 8 (row 2, column 4): a thick round gold coin seen flat from the front, with a raised rim. Main colour: gold (about #ffd24a).
Panel 9 (row 3, column 1): a gold cup trophy with two curled handles on a short dark base. Main colour: gold (about #ffd24a).
Panel 10 (row 3, column 2): three upright blocks of different heights side by side like a winners' podium: the tallest gold in the middle, silver on the left, bronze on the right. Main colour: gold (about #ffd24a).
Panel 11 (row 3, column 3): a single brown leather boot seen from the side, its toe pointing right. Main colour: brown (about #8a5f3a).
Panel 12 (row 3, column 4): a bright yellow lightning bolt. Main colour: yellow (about #ffd24a).

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 12 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: equipment slots and marks  (sheet-icons-misc.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE OBJECTS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): two short upright posts with a double-headed arrow standing upright between them, cream-white. Main colour: cream white (about #f4ecd8).
Panel 2 (row 1, column 2): a steel breastplate seen from the front, with rounded shoulders. Main colour: steel (about #c9d3e4).
Panel 3 (row 1, column 3): an empty-slot marker: a sword shape carved in pale grey stone. Main colour: pale stone grey (about #b8b2c8).
Panel 4 (row 1, column 4): an empty-slot marker: a shield shape carved in pale grey stone. Main colour: pale stone grey (about #b8b2c8).
Panel 5 (row 2, column 1): an empty-slot marker: a helmet shape carved in pale grey stone. Main colour: pale stone grey (about #b8b2c8).
Panel 6 (row 2, column 2): an empty-slot marker: a breastplate shape carved in pale grey stone. Main colour: pale stone grey (about #b8b2c8).
Panel 7 (row 2, column 3): an empty-slot marker: a glove shape carved in pale grey stone. Main colour: pale stone grey (about #b8b2c8).
Panel 8 (row 2, column 4): an empty-slot marker: a boot shape carved in pale grey stone. Main colour: pale stone grey (about #b8b2c8).
Panel 9 (row 3, column 1): an empty-slot marker: a finger ring shape carved in pale grey stone. Main colour: pale stone grey (about #b8b2c8).
Panel 10 (row 3, column 2): a glossy red playing-card heart. Main colour: red (about #ff5a6a).
Panel 11 (row 3, column 3): a glossy blue droplet. Main colour: blue (about #5fb8ff).
Panel 12 (row 3, column 4): a bold gold exclamation mark: a thick tapering bar above a round dot. Main colour: gold (about #ffd24a).

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 12 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: equipment slots and marks (2)  (sheet-icons-misc-2.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE OBJECTS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.
· 10 panels are BLANK in the reference. Leave them flat magenta: do not invent anything for them.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a chunky painted quest marker seen from the front, pointing DOWN: a plump gold map-pin / teardrop with its point at the bottom, a round cream-white jewel set in its middle, a thick dark outline and a bright glint on its upper left. It hovers on its own: nothing under it. Main colour: gold (about #ffd24a).
Panel 2 (row 1, column 2): a white mouse pointer arrow, tip at the upper left, with a dark outline. Main colour: white (about #f4ecd8).
Panel 3 (row 1, column 3): BLANK — flat magenta and nothing else.
Panel 4 (row 1, column 4): BLANK — flat magenta and nothing else.
Panel 5 (row 2, column 1): BLANK — flat magenta and nothing else.
Panel 6 (row 2, column 2): BLANK — flat magenta and nothing else.
Panel 7 (row 2, column 3): BLANK — flat magenta and nothing else.
Panel 8 (row 2, column 4): BLANK — flat magenta and nothing else.
Panel 9 (row 3, column 1): BLANK — flat magenta and nothing else.
Panel 10 (row 3, column 2): BLANK — flat magenta and nothing else.
Panel 11 (row 3, column 3): BLANK — flat magenta and nothing else.
Panel 12 (row 3, column 4): BLANK — flat magenta and nothing else.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 2 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 62% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: herbs  (sheet-icons-herbs.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 9 SEPARATE OBJECTS, NOT ONE PICTURE.
One square image, 768 x 768 pixels (1:1), holding 9 separate small drawings laid out 3 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 9 panels. Not 1, not 6, not 12. Exactly 3 rows of 3 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.
· 1 panel is BLANK in the reference. Leave it flat magenta: do not invent anything for it.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): a healing herb, freshly picked: one flower with eight plump golden-yellow petals round an orange-brown centre, on a short green stem with two pointed green leaves. Main colour: gold (about #ffd23a).
Panel 2 (row 1, column 2): a cave mushroom that glows: three mushrooms of different heights growing together on pale cream stems, their domed caps bright cyan with a few pale glowing spots. Main colour: teal (about #5fe8ff).
Panel 3 (row 1, column 3): a sprig of fern: five slim fronds fanning up and out from one point at the bottom, alternating bright lime green and deeper green. Main colour: green (about #9ef06a).
Panel 4 (row 2, column 1): a clump of grey-green moss growing over a rounded grey stone, with two small pale sage-green buds on top of it. Main colour: grey (about #a8b8a0).
Panel 5 (row 2, column 2): a fire flower: one closed bloom shaped like a candle flame, orange-red outside with a glowing yellow heart, on a short dark red-brown stem. Main colour: orange (about #ff6a2a).
Panel 6 (row 2, column 3): a sprig of frosted mint: two broad cool-blue leaves below and one pale ice-blue leaf standing upright between them, with a small white frost sparkle at its tip. Main colour: sky blue (about #bfe8ff).
Panel 7 (row 3, column 1): a night flower: a slim stem bowed over like a shepherd's crook, with two pale violet bell-shaped blossoms hanging from it. Main colour: violet (about #c8a8ff).
Panel 8 (row 3, column 2): a dark thorn sprig: five sharp near-black purple thorns standing up like a crown, with one closed deep-purple bud in their middle. Main colour: violet (about #8a3aa8).
Panel 9 (row 3, column 3): BLANK — flat magenta and nothing else.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 8 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 3 panels across, 3 down, 9 in all.
· The canvas is square, 1:1.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 768 x 768 pixels (1:1, square), or the same shape larger. If your tool has an aspect-ratio control, set it to 1:1 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: ores and materials  (sheet-icons-ores.png → images/icons/)

Attach, in this order: `public/images/items/ironBroadsword.webp`, `public/images/items/dragonSmasher.webp`, `public/images/items/voidCannon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 9 SEPARATE OBJECTS, NOT ONE PICTURE.
One square image, 768 x 768 pixels (1:1), holding 9 separate small drawings laid out 3 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 9 panels. Not 1, not 6, not 12. Exactly 3 rows of 3 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.
· 1 panel is BLANK in the reference. Leave it flat magenta: do not invent anything for it.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE CHUNKY PAINTED OBJECT OR SIGN — NOT A FLAT SYMBOL, AND NOT A SCENE.
· Paint ONLY what the reference shows in that panel. No hand, no character, no ground, no shadow, no sparkle cloud, no scenery.
· The game puts each one on its own button, badge or frame. Nothing here sits on a tile, badge, ring, disc or button of its own.
· Where a panel is a SIGN rather than a thing (an arrow, a tick, a cross, a plus, a question mark, a triangle), paint it as a thick, solid, enamelled token shape with the same volume, outline and glint as everything else — never as a flat letter from a font.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): raw iron ore: a rough, angular chunk of dull grey-brown rock with rusty orange-brown specks and one pale chipped facet; the only ore that is plain rock. Main colour: grey (about #8a7a70).
Panel 2 (row 1, column 2): raw silver: two smooth, rounded pebbles of pale silver-white metal, a small one behind a big one, soft bright highlights; round, no facets. Main colour: grey (about #c8d4e0).
Panel 3 (row 1, column 3): a gold nugget: one soft, blobby, lumpy nugget of rich yellow gold with little dimples and a curved shine; rounded like poured metal, no facets. Main colour: gold (about #e8b830).
Panel 4 (row 2, column 1): mithril: one upright six-sided prism of bright cyan-teal metal with a pointed cap, standing tall, a cool pale shine down one face. Main colour: teal (about #6ad8e8).
Panel 5 (row 2, column 2): adamant: one hard cut gem of deep crimson-pink metal, an octahedron (two pyramids base to base), wide at the middle, sharp at top and bottom. Main colour: pink (about #b8406e).
Panel 6 (row 2, column 3): aetherite: a cluster of three violet crystal spikes rising from one base, the middle one tallest, a faint lilac glow around them. Main colour: violet (about #9468f0).
Panel 7 (row 3, column 1): demonglass: one jagged splinter of dark crimson glass, tall and broken-edged, its top edge glowing orange-red like an ember. Main colour: red (about #8a1a2a).
Panel 8 (row 3, column 2): mythic ichor: one teardrop of amber-gold resin that glows from inside, a small bubble caught in it. Main colour: gold (about #c8a020).
Panel 9 (row 3, column 3): BLANK — flat magenta and nothing else.

COLOUR — each panel's line names its main colour, and the reference shows it. Keep it: the game shows these on coloured buttons and dark frames, and the colour is how a player finds the right one. Take the HUE, not the flatness.

THE VIEW — flat and front-on, the way the reference shows it, at the same tilt. No three-quarter view, no perspective, no foreshortening.

ONE HAND — all 8 are painted by the same artist in the same sitting: the same line weight, the same two-step shading, the same light from the upper left. A sheet where one panel has volume and the next is flat is not one set.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 3 panels across, 3 down, 9 in all.
· The canvas is square, 1:1.
· Each panel holds exactly one thing and nothing else, and no ring, disc, button or badge sits around or behind it.
· Every shape has a lit side and a shadow side: not one of them is a single flat colour.
· Every panel would still be recognised 24 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 768 x 768 pixels (1:1, square), or the same shape larger. If your tool has an aspect-ratio control, set it to 1:1 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: the bosses' heads (1 of 2)  (sheet-icons-boss-1.png → images/icons/)

Attach, in this order: `public/images/portraits/goblinKing.webp`, `public/images/portraits/archDemon.webp`, `public/images/portraits/dragon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 12 SEPARATE HEADS, NOT ONE PICTURE.
One landscape image, 1024 x 768 pixels (4:3), holding 12 separate small drawings laid out 4 across and 3 down, on the same grid as the attached reference, read left to right along the top row first.
· 12 panels. Not 1, not 8, not 16. Exactly 3 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE BOSS'S HEAD AND SHOULDERS — A CHARACTER, PAINTED, FACING THE VIEWER.
· The attached finished portraits of this game (the Goblin King, a horned crimson fiend, a winged wyrm) show the finish and the hand: the bold dark outline, the hard-edged two-step cel shading, the warm light from the upper left, the chunky friendly-menacing proportions. Paint every head in exactly that hand. They are NOT the layout: the last image is.
· In the layout reference each panel holds a plain coloured bust: it marks ONLY where the head sits, how big it is and its main hues. Replace it with the boss the panel's line describes; never copy the plain bust's flat shapes.
· The game shows each head small, on a button beside the words "Try Boss again": a big readable face, the boss's one most recognisable feature large (a crown, horns, tusks, one eye, a crest of flames), little fine detail.
· Nothing here sits on a tile, badge, ring, disc, frame or background of its own; no name, no letters.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): the head and shoulders of the Bandit Chief: a burly human outlaw with a tanned, scarred face, a bushy dark-brown beard, a horned leather helmet with bone-white horns, red leather and dark-brown leather pauldrons, and a dark red cape at the collar. Main colour: bandit red (about #a03a2c).
Panel 2 (row 1, column 2): the Goblin King riding his war boar Tusker, seen from the front: the King's broad green face with a heavy scowling brow, yellow eyes, big pointed ears and a jagged gold crown with one red ruby, rising over the huge brown bristly head of the boar, which fills the lower half with two big curved ivory tusks, small angry eyes and a dark snout. Main colour: goblin green (about #6fae3c).
Panel 3 (row 1, column 3): the head and shoulders of the Elder Treant: an ancient tree giant whose face is deeply grooved dark-brown bark, with a heavy brow of knots, glowing yellow eyes, a mossy beard of twigs, and a wide crown of green leaves on top. Main colour: bark brown (about #5a4632).
Panel 4 (row 1, column 4): the head and shoulders of the Warlord: a human war chief in a closed steel great helm with a narrow dark eye slit and a red horsehair crest, broad steel plate pauldrons edged in red, and a dark red cape. Main colour: war red (about #8a1f1a).
Panel 5 (row 2, column 1): the head and shoulders of the Ember Lord: a living fire elemental whose head and shoulders are dark molten rock split by glowing orange lava cracks, with a crown of roaring flames for hair and white-hot eyes. Main colour: lava orange (about #ff5a1a).
Panel 6 (row 2, column 2): the head and shoulders of the Iron Colossus: a towering golem built of pale blue-grey stone blocks bolted together with dark blue steel plates, a single glowing cyan eye-light in a slit, and cyan light shining from the cracks between the stones. Main colour: stone blue-grey (about #aab8cf).
Panel 7 (row 2, column 3): the head and shoulders of the Frost Jarl: a giant frost king with pale ice-blue skin, a long white beard and white hair, a jagged crown of ice, steel plate pauldrons rimmed with frost and a white fur cape. Main colour: ice blue (about #8fc8ee).
Panel 8 (row 2, column 4): the head and shoulders of the Naga Oracle: a serpent-woman seer with teal-green scales, a pale cream face, a violet fin crest fanned out behind her head like a hood, glowing pale lilac eyes, and a thin gold circlet with a jewel on her brow. Main colour: sea teal (about #26c8b0).
Panel 9 (row 3, column 1): the head and shoulders of the Shadow Warden: a grim jailer knight in blackened blue-grey steel plate with worn brass borders, a closed great helm with a brass brow band, three dark steel spikes on its crown and glowing violet eyes in its eye slit, spiked pauldrons, an iron chain slanting across the chest and a round violet crystal set in the breastplate with thin glowing cracks running out from it. Main colour: blackened steel (about #5b6678).
Panel 10 (row 3, column 2): the head and long neck of the great indigo wyrm, seen from the front: deep indigo-purple scales, a pale lavender jaw, two long swept-back ivory horns, glowing violet eyes and violet light inside its open fanged mouth. Main colour: deep indigo (about #3e2474).
Panel 11 (row 3, column 3): the head and shoulders of the Arch Fiend: a towering crimson-skinned fiend with big black curled horns, glowing yellow eyes, a fanged snarl, black plate pauldrons edged in molten gold, and the tops of dark red bat wings behind the shoulders. Main colour: demon red (about #c8283a).
Panel 12 (row 3, column 4): the head and shoulders of the Shadow Lord: a towering hooded shadow being, its face a dark empty shadow under the hood with two blazing violet-white eyes, a floating crown of jagged purple crystal shards above the hood, and wisps of purple shadow rising from its robed shoulders. Main colour: void purple (about #c44aff).

COLOUR — each panel's line names its main colour, and the reference bust shows it. Keep it: it is how a player tells one boss from another.

THE VIEW — from the front or a slight three-quarter turn, the face clearly visible, cut at the shoulders by the bottom of the panel like the reference bust.

ONE HAND — all 12 are painted by the same artist in the same sitting: the same line weight, the same shading, the same light.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 3 down, 12 in all.
· The canvas is landscape, 4:3.
· Each panel holds exactly one boss's head and shoulders and nothing else: no frame, ring, disc or badge around it, no letters.
· Every head has a lit side and a shadow side, in the hand of the attached portraits.
· Every boss would still be recognised 40 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 768 pixels (4:3, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 4:3 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: the bosses' heads (2 of 2)  (sheet-icons-boss-2.png → images/icons/)

Attach, in this order: `public/images/portraits/goblinKing.webp`, `public/images/portraits/archDemon.webp`, `public/images/portraits/dragon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 8 SEPARATE HEADS, NOT ONE PICTURE.
One landscape image, 1024 x 512 pixels (2:1), holding 8 separate small drawings laid out 4 across and 2 down, on the same grid as the attached reference, read left to right along the top row first.
· 8 panels. Not 1, not 4, not 12. Exactly 2 rows of 4 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE BOSS'S HEAD AND SHOULDERS — A CHARACTER, PAINTED, FACING THE VIEWER.
· The attached finished portraits of this game (the Goblin King, a horned crimson fiend, a winged wyrm) show the finish and the hand: the bold dark outline, the hard-edged two-step cel shading, the warm light from the upper left, the chunky friendly-menacing proportions. Paint every head in exactly that hand. They are NOT the layout: the last image is.
· In the layout reference each panel holds a plain coloured bust: it marks ONLY where the head sits, how big it is and its main hues. Replace it with the boss the panel's line describes; never copy the plain bust's flat shapes.
· The game shows each head small, on a button beside the words "Try Boss again": a big readable face, the boss's one most recognisable feature large (a crown, horns, tusks, one eye, a crest of flames), little fine detail.
· Nothing here sits on a tile, badge, ring, disc, frame or background of its own; no name, no letters.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): the head and shoulders of the Centaur Warchief: a fierce weathered warrior with tanned skin, a braided black beard, a horned bronze war helm, glowing amber eyes, a red leather war harness with bronze studs, and the top of a bow over one shoulder. Main colour: chestnut brown (about #8a5a34).
Panel 2 (row 1, column 2): the Chimera, head and shoulders from the front: a snarling golden lion's head with a thick shaggy mane, glowing yellow eyes and bared fangs, a curved goat horn on one side of its head and a hissing snake's head rising beside the mane on the other. Main colour: lion gold (about #c88a3a).
Panel 3 (row 1, column 3): the head and shoulders of the Cyclops: a hulking giant of tan sandstone with one huge glowing amber eye in the middle of its forehead, a heavy brow, a wide stone jaw, and dark brown stone plates on its shoulders. Main colour: sandstone tan (about #b8906a).
Panel 4 (row 1, column 4): the head and neck of the Elder Wyrm, seen from the front: an ancient crimson wyrm with dark red scales, a pale peach jaw, a crown of long ivory horns, glowing orange eyes and orange fire light inside its fanged mouth. Main colour: ember crimson (about #8a2a1a).
Panel 5 (row 2, column 1): the head and shoulders of the Scarlet Fiend: a muscular scarlet-skinned fiend with short black horns, glowing yellow eyes, a fanged grin, bare shoulders and the tops of dark red bat wings behind them. Main colour: scarlet (about #d8404a).
Panel 6 (row 2, column 2): the Hydra, from the front: three green horned serpent heads on long necks rising from one body, the middle head larger, all with pale yellow-green jaws, small ivory horns, glowing lime eyes and fanged open mouths. Main colour: swamp green (about #4a8a3a).
Panel 7 (row 2, column 3): the head of the Leviathan rising from the water, seen from the front: a huge deep-blue sea serpent with a pale blue jaw, a crest of red-orange fins, glowing yellow eyes and rows of white fangs, water foam at the bottom edge. Main colour: deep sea blue (about #1e4a7a).
Panel 8 (row 2, column 4): the head and shoulders of the Sphinx: a golden lion-bodied guardian with a calm proud lion-like face, a royal headdress striped gold and lapis blue falling to its shoulders, and glowing turquoise eyes. Main colour: desert gold (about #e0b868).

COLOUR — each panel's line names its main colour, and the reference bust shows it. Keep it: it is how a player tells one boss from another.

THE VIEW — from the front or a slight three-quarter turn, the face clearly visible, cut at the shoulders by the bottom of the panel like the reference bust.

ONE HAND — all 8 are painted by the same artist in the same sitting: the same line weight, the same shading, the same light.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 4 panels across, 2 down, 8 in all.
· The canvas is landscape, 2:1.
· Each panel holds exactly one boss's head and shoulders and nothing else: no frame, ring, disc or badge around it, no letters.
· Every head has a lit side and a shadow side, in the hand of the attached portraits.
· Every boss would still be recognised 40 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 1024 x 512 pixels (2:1, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 2:1 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```

## Icons: the wagon chase's heads  (sheet-icons-heads-chase.png → images/icons/)

Attach, in this order: `public/images/portraits/goblinKing.webp`, `public/images/portraits/archDemon.webp`, `public/images/portraits/dragon.webp`, then the reference named in the heading.

```text
WHAT COMES BACK IS A SHEET OF 2 SEPARATE HEADS, NOT ONE PICTURE.
One landscape image, 512 x 256 pixels (2:1), holding 2 separate small drawings laid out 2 across and 1 down, on the same grid as the attached reference, read left to right along the top row first.
· 2 panels. Not 1, not 0, not 4. Exactly 1 rows of 2 — do not add a row and do not drop one.
· ONE big illustration filling the canvas is the wrong answer however well it is painted, and so is a canvas of any other shape.
· Do NOT draw the panel edges: no boxes, borders, gutters, guides or numbers, in any colour, magenta included. The panels are found by measuring.
· That rule covers every SHADE of the ground too. An earlier attempt came back with a thin, lighter pink line around each panel, and it could not be used. The magenta is ONE unbroken field from one edge of the canvas to the other: where one panel ends and the next begins there is no lighter line, no darker line, no tint and no seam. Looking at the finished image, nobody should be able to tell where the panels are except by where the drawings sit.

ATTACHED IMAGES — there are 4, and they do two different jobs.
· The first 3 are FINISH references: finished paintings from this same game. Take the FINISH from them and nothing else — how thick the outline is, how the lit side and the shadow side meet along a hard edge, where the highlights sit. They are never subjects: nothing they show may appear in any panel unless the layout reference shows it there.
· The LAST image is the LAYOUT reference: the grid, and the shape, size and place of each panel. Wherever this text says "the reference", it means that last image.

EACH PANEL IS ONE HEAD (AND SHOULDERS) — A CHARACTER OR AN ANIMAL, PAINTED, FACING THE VIEWER.
· The attached finished portraits of this game (the Goblin King, a horned crimson fiend, a winged wyrm) show the finish and the hand: the bold dark outline, the hard-edged two-step cel shading, the warm light from the upper left, the chunky friendly-menacing proportions. Paint every head in exactly that hand. They are NOT the layout: the last image is.
· In the layout reference each panel holds a plain coloured bust: it marks ONLY where the head sits, how big it is and its main hues. Replace it with the character the panel's line describes; never copy the plain bust's flat shapes.
· The game shows each head small, in a round slot of a badge over the play, one beside the other: a big readable face, the one most recognisable feature large (a red bandana, two long ears), little fine detail.
· Nothing here sits on a tile, badge, ring, disc, frame or background of its own; no name, no letters.

WHAT EACH PANEL IS:
Panel 1 (row 1, column 1): the head and shoulders of a road bandit: a young human outlaw with a tanned, stubbly face and a mean squint, a bright red bandana tied tight over his head with its knot and two short tails at one side, and a rust-red leather jerkin with a dark-brown strap at the shoulders. Main colour: tanned skin (about #e2b08a).
Panel 2 (row 1, column 2): the head of a sturdy, good-natured brown pack mule seen from the front: two very long upright ears, a pale cream muzzle with dark nostrils, gentle dark eyes, a short bristly dark mane between the ears, and a worn brown leather harness collar at its neck. Main colour: mule brown (about #8a6a4e).

COLOUR — each panel's line names its main colour, and the reference bust shows it. Keep it: it is how a player tells one character from another.

THE VIEW — from the front or a slight three-quarter turn, the face clearly visible, cut at the shoulders by the bottom of the panel like the reference bust.

ONE HAND — all 2 are painted by the same artist in the same sitting: the same line weight, the same shading, the same light.

PAINTED VOLUME — this is what the sheet is judged on.
· Every shape is a chunky, solid, three-dimensional thing lit from the upper left: a LIT side and a SHADOW side that meet along a hard edge (two-tone cel shading), a thin rim light on the shadow side, and a few crisp white highlights.
· Fire, light and energy are solid things too: a bright, almost white inner core, the accent colour around it, and a deeper shade of that colour at the rim, in hard steps.
· A thick dark outline around every shape: the charcoal-violet line on a solid object, a DARK SHADE OF THE SHAPE'S OWN COLOUR on fire, light and energy.
· A shape filled with ONE flat colour is the wrong answer. So is the look of an icon font, a sticker, a logo or a road sign. An earlier attempt came back as flat single-colour shapes with an outline, just like the reference, and it could not be used.
· The other wrong answer is a glossy 3D render: a plastic, vinyl, clay or rubber-toy look, soft airbrushed gradients, shiny specular blobs all over. That came back too and could not be used. This is a HAND-PAINTED 2D game icon, painted by the same hand as the attached weapons: hard-stepped cel shading, thick outline, a few crisp highlights.
· The silhouette is the reference's, unchanged. Put the volume INSIDE the outline; do not add parts around it.
· The accent colour stays the dominant colour of every panel.

STYLE — the same hand as every other picture in this game.
· Chunky, rounded, toy-like forms. Simplify: few large shapes, no fine detail that vanishes at thumbnail size.
· ONE dark outline around every shape, in deep charcoal-violet (about #0F0C19, never pure black), brush-pen weight: at its heaviest about 2.5% of the panel's shorter side. Hold the picture at thumbnail size; if the outline has thinned to a hairline it is several times too thin.
· Cel shading in hard steps, no blending: a base tone, ONE shadow step (the base darkened by about a third and pushed toward blue-violet) and ONE lighter step. No airbrush, no smooth gradients, no photographic texture, no noise.
· Bright, saturated candy colours (saturation 60-85%, brightness 75-100%). Nothing muddy, grey or desaturated.
· One small, hard-edged white glint on anything metal, glass, gem or liquid.
· Light and energy are painted as SOLID shapes: a white-hot core, the colour, a darker edge. Nothing is ever see-through, hazy or ghostly.
· People are squat chibi: the head is nearly half the figure, large oval eyes with one white glint, tiny nose or none, mitten hands, no fingers.
· AN OBJECT WITH NO FACE IS NOT AN EXCEPTION TO ANY OF THIS. A sword, a ring, a flask or a rock gets the same outline, the same two-step shading and the same glint as a character.
· The attached reference is a flat stand-in. Follow its SHAPE, its SIZE in the panel and its POSITION; take nothing else from it — not its line weight, flat fills or lack of shading. Its plain shapes are notation, and a sheet that comes back as the same flat shapes neatly repainted is unusable.
AVOID: three-quarter or perspective views, realism, pixel art, thin technical line, soft glow around a shape, drop shadows, text, numbers, frames, badges or cards behind the object.
· Each object floats in its own panel at the size the reference shows. It does NOT fill its panel; do not invent anything for a panel that is blank in the reference — flat magenta and nothing else.
· The reference's flat bands, stripes, dashes, dotted rings and hard single-colour shapes are NOTATION for where things go — never a look to copy. A sheet that comes back as the same flat bands, neatly repainted, is a trace of the placeholder, and it is unusable. So is a plain white block arrow (↓ →) in a reference panel: it marks which way something moves and is NEVER painted as an object (an archer's arrow that the panel's description names is an object, and is painted).

READABLE AT 24 PIXELS — each of these is shown between 24 and 40 pixels wide in the game, and it has to be recognised at a glance.
· Bold, chunky shapes and a thick outline. Few parts, each one large.
· No thin lines, no hairline detail, no fine texture, no small engraving: anything thinner than the outline disappears at that size. At 24 pixels a shape has room for one idea: keep only the silhouette and its one or two biggest colour areas.
· Where a description above names a small detail, paint it as one or two large, simple marks, or leave it out.
· The game shows it on a DARK ground (deep violet-navy). Its big areas are light or bright: a thing painted dark grey, navy or black disappears there, so give a dark thing a lighter body colour, bright accents and a clear rim light.
· Hold each panel at thumbnail size: if it is not instantly recognisable as a silhouette with two or three big areas of colour, simplify it.

SIZE AND PLACE — measure against the PANEL, not against the paper.
· In the reference no drawing is wider than about 84% of its panel or taller than about 84%, and every panel keeps a clear magenta margin on all four sides.
· Paint each one as LARGE as the reference shows it: it takes up most of its panel, with a narrow, even margin of magenta around it. A small drawing in the middle of a big empty panel is the wrong answer.
· Keep each one at the size and in the spot its own panel shows. If yours reaches a panel edge it is too big, and it will be cut in half by the slice.
· Where a drawing sits in its panel is not a composition choice: do not re-centre, do not even out the spacing, do not let one lean into the next panel.

BACKGROUND — this matters more than the style.
Fill every pixel that is not an object with solid, flat, pure magenta #FF00FF. Treat it as a green-screen: one flat chroma-key colour, edge to edge.
· EXACTLY #FF00FF — red 255, green 0, blue 255. Not pink, not rose, not mauve, not a soft or tinted version of it. Only the true colour can be cut away cleanly.
· NOT transparent. Transparency gets exported as a grey-and-white CHECKERBOARD and then baked into the artwork as though the squares were paint.
· NOT white, cream, parchment, paper, or any tinted or textured ground.
· Nothing sits on a card, panel, tile, badge, frame, ring or rectangle of any kind. The magenta must touch the outline of each object on every side.
· No drop shadow onto the background, and no vignette.
· No object contains magenta or hot pink.
· The candy palette above is for the OBJECTS. The ground is not part of the painting: it stays a vivid, eye-hurting #FF00FF.

KEEP ANY GLOW TIGHT. A halo, aura or bloom spreading out into the background is measured as part of the object when the return is fitted back onto the reference, so a wide aura comes back as a tiny object inside a huge smear. It also cannot be keyed: soft light over magenta turns pink rather than transparent. Any glow belongs inside the shape's own outline.

NOTHING IS EVER SEE-THROUGH. Every piece that is present is painted at full, solid colour; light is painted as solid shapes (hard-edged rays, solid rim bands), never as a soft bloom around a shape and never half-transparent or ghostly.

BEFORE YOU CALL IT FINISHED, count and check:
· 2 panels across, 1 down, 2 in all.
· The canvas is landscape, 2:1.
· Each panel holds exactly one character's head and shoulders and nothing else: no frame, ring, disc or badge around it, no letters.
· Every head has a lit side and a shadow side, in the hand of the attached portraits.
· Every character would still be recognised 40 pixels wide.
· Nothing in any panel reaches its panel's edge.
· No line of any kind, in any shade, runs between the panels or around the canvas: the ground is one flat field.
· Every pixel that is not an object is flat, vivid #FF00FF — hold it against a pure magenta swatch, not against your memory of one.

OUTPUT: one image, 512 x 256 pixels (2:1, landscape), or the same shape larger. If your tool has an aspect-ratio control, set it to 2:1 — any other shape crushes the grid and cannot be cut. PNG. No labels, captions, numbers or watermarks.
```
