#!/usr/bin/env node
// ─── #307: the parts of the Guild Enamel interface ───────────────────────────
//
// node tools/art-desk/ui-307.mjs [--only id,id…] [--list]
//
// Paints blank, separate interface parts on the Art Desk's own Gemini window (its profile, usage ledger and spacing) into
// art-sheets/guild/<id>.png. The two sheets the owner chose (reports/ui-concepts-308/guild-kit.png and -frames.png) go along as the
// style. `tools/guild-ui/cut.py` cuts the parts out into src/assets/guild/. Delete a sheet to have it painted again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadConfig } from './config.mjs'
import { Gemini } from './gemini.mjs'
import { ledger } from './usage.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const args = process.argv.slice(2)
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v }
const only = flag('--only')?.split(',')
const OUT = join(ROOT, 'art-sheets/guild'), C = join(ROOT, 'reports/ui-concepts-308')
mkdirSync(OUT, { recursive: true })
const KIT = join(C, 'guild-kit.png'), FRAMES = join(C, 'guild-frames.png'), HERO = join(C, 'now/hero.png')

const STYLE = `STYLE: exactly the hand-painted "Guild Enamel" style of the attached component sheets: warm sculpted gold rims with bevelled planes and
real thickness, faceted enamel plates in royal blue, crimson, sunny gold and green, deep navy, cream ivory; light from above, warm brown
shadow edges, matte. Angular cut corners, never pills, no thick black cartoon outline, no gloss, no glow unless asked.`
const PARTS = `Each part is a game texture that will be cut out and stretched, so: seen exactly front on, perfectly straight, level and symmetric, edges
even and plain along their length, one part never touching or overlapping another, wide even gaps, nothing cut off by the picture's edge.
Completely BLANK parts: no letters, no numbers, no icons, no captions, no drop shadow, no scene. The background is one flat, pure
magenta (#FF00FF) everywhere, also wherever a part is described as hollow or open; no magenta or pink inside the parts themselves.`
const p = (t, refs, extra = PARTS) => ({ refs, prompt: `${t.replace(/\s*\n\s*/g, ' ')}\n\n${extra.replace(/\s*\n\s*/g, ' ')}\n\n${STYLE.replace(/\s*\n\s*/g, ' ')}\n\nOne 16:9 landscape image, no watermark.` })
const ART = `The picture has no letters, no numbers, no captions and no interface elements.`

// The buttons carry the frame already: a symbol with a plate of its own would sit in two.
const BARE = PARTS.replace(/Completely BLANK parts: no letters, no numbers, no icons, no captions,/, 'No words, no captions,') + ` VERY IMPORTANT: paint only the bare
symbols themselves, like loose cut-out figures lying directly on the magenta. NO button, NO tile, NO plate, NO square, NO gold frame and NO enamel ground behind or around any symbol; magenta touches
the outline of every symbol on all sides. Each symbol is big and fills most of its cell.`

const JOBS = {
  buttons: p(`Paint a texture sheet of exactly four big wide game buttons in a grid of two by two, all the same size and shape: the long bar with a
pointed end left and right and a thick gold rim, as "OPTIONS", "LEAVE" and "PLAY" on the first sheet. Top left filled with sunny gold enamel,
top right royal blue, bottom left crimson, bottom right emerald green. Each about three times as wide as high.`, [KIT, FRAMES]),
  squares: p(`Paint a texture sheet of exactly six square game parts in a grid of three by two, all the same size, with cut corners and a thick gold rim:
top row: an icon button filled with royal blue enamel; an icon button filled with crimson enamel; an item slot, its inside a flat, very dark navy brown.
Bottom row: the same item slot selected, its rim bright gold with a small pointed gold cap on each corner; a round potion slot with a
twelve-sided gold rim and the same flat dark inside; an icon button filled with sunny gold enamel.`, [KIT, FRAMES]),
  window: p(`Paint one single, large, wide, empty window frame that fills most of the picture, as "PAUSED" on the second sheet but without its title
plate: a slim dark wooden frame between two thin gold lines, a riveted gold cap on each of the four corners, all four caps the same, and inside one
flat, calm, deep navy blue surface with nothing on it.`, [FRAMES, KIT]),
  panels: p(`Paint a texture sheet of exactly four wide empty panels in a grid of two by two, all the same size, about twice as wide as high, with small
cut corners. Top left: a cream ivory card with a thin gold rim and a fine darker line just inside. Top right: a deep royal navy blue panel with a gold rim and a
small pointed gold cap on each corner. Bottom left: a plain cream ivory row with a very thin bronze edge. Bottom right: a dark navy tooltip
plate with a thin gold rim. Every surface flat and calm, nothing on it.`, [KIT, FRAMES]),
  titles: p(`Paint a texture sheet of exactly five separate parts in three rows. Top row: one wide title plate of crimson enamel with a gold rim whose ends are
double pointed chevrons, as the plate behind "PAUSED"; beside it the same plate in royal blue enamel. Middle row: one wide crimson cloth ribbon banner with
folded swallow tails, as behind "VICTORY" but straight and level. Bottom row: a folder tab with cut upper corners of cream ivory with a gold rim, open at
its foot; beside it the same tab in deep navy enamel with a gold rim.`, [FRAMES, KIT]),
  bars: p(`Paint a texture sheet of exactly four long, slim, EMPTY health bar frames, one under the other, each spanning most of the picture's width, each with a
gold rim, pointed ends and a flat very dark brown inside with no filling. First: a plain slim bar, as the bars at the top of the second sheet.
Second: the same with a horned bone skull in a round gold frame at its left end. Third: the same with a small blue gem shield at
its middle on the upper rim and a small gold wing at each side of it. Fourth, the grandest: a boss's bar with carved gold scrolls on its upper rim and a big
curled gold end left and right, no name cloth on it.`, [FRAMES, KIT]),
  badges: p(`Paint a texture sheet of exactly eight separate parts in two rows of four. Top row: a heraldic shield of deep navy enamel with a thick gold rim, as
the one left of "Find the camp"; a level shield of steel blue enamel with a gold rim and small gold wings left and right, as the one that shows "12"; a
diamond of crimson enamel; an eight-sided medallion of deep navy enamel with a gold rim. Bottom row: a gold coin, seen front on, with a plain star on it; a cut
blue mana crystal; a red heart; a riveted gold corner bracket for the upper left corner of a panel.`, [KIT, FRAMES]),
  strips: p(`Paint a texture sheet of exactly three long, slim parts, one under the other, each spanning most of the picture's width. First: a label plate of deep navy enamel with
a gold rim, its left end cut straight, its right end a point, as the plate behind "Find the camp" without its shield. Second: a drop-down box of royal blue enamel
with a gold rim and cut corners, without the arrow. Third: a slider's empty track with a gold rim, pointed ends and a flat dark inside.`, [KIT, FRAMES]),
  controls: p(`Paint a texture sheet of exactly eight separate small control parts in two rows of four. Top row: an upright, long six-sided gold slider knob; a switch's track in
green enamel with a gold rim and cut corners, without its knob; the same track in dark slate blue; an eight-sided gold switch knob. Bottom row: a square keyboard
key cap of cream ivory with a gold rim and a darker lower edge; a round joystick knob of gold and royal blue enamel; a round map pin of royal blue enamel with a gold rim and a
point below; a round wax seal of crimson.`, [KIT, FRAMES]),
  avatar: p(`Paint one single, large, square portrait frame in the middle of the picture, exactly the frame round the boy at the top left of the second sheet, with nobody in it: a sculpted
gold frame with strong cut corner pieces, a line of royal blue enamel between its outer and inner gold rim, and a small blue gem in a gold diamond in the middle
of its top, its left and its right side. Its big square opening is hollow, so pure magenta shows through it. No bars, no level shield, no portrait.`, [FRAMES, KIT]),
  // The owner's own picture (#307): avatar, life, mana and coins as ONE badge in one gold rim.
  statbadge: p(`Repaint the status badge of the FIRST attached picture as a game texture, very large, spanning most of the picture's width. Copy its construction EXACTLY: ONE single connected object. On the left the square sculpted gold portrait
frame with a line of royal blue enamel between its outer and inner rim, a small blue gem in a gold diamond in the middle of its top, left and right side, and the winged blue shield on its lower edge. Out of the frame's right side, joined to it by the same small stepped gold ledges, grow the
bars, all inside one continuous gold rim: the long health bar with its pointed right end, its left cell dark red with a red heart in it, divided by a chevron from the bar's inside; directly under it, sharing the rim between them, the shorter mana bar with its pointed right end, its left cell dark blue with a
blue crystal in it. NEW: directly under the mana bar, again sharing the rim, a third and still shorter bar for coins with the same pointed right end, its left cell dark navy with one round gold coin with a star in it. The third bar ends level with the lower edge of the portrait frame. CHANGES: nobody is in the portrait frame,
its square opening is hollow and shows pure magenta. All three bars are EMPTY: no red filling and no blue filling, their insides from the chevron to the pointed end are one flat, very dark navy brown. The shield has no number.`,
    [join(OUT, 'ref-badge.png'), FRAMES], `Seen exactly front on, perfectly straight and level. No letters, no numbers, no drop shadow, no scene. Nothing cut off by the picture's edge. The background is one flat, pure magenta (#FF00FF) everywhere; no magenta or pink inside the gold rim itself.`),
  ornaments: p(`Paint a texture sheet of exactly five separate gold ornaments: a scrolled corner piece for the upper left corner of a panel; a long, slim, straight divider line with a small
shield in its middle and a small point at each end; a small crest: a crimson shield with gold wings; an upright gold arrow head pointing right; a round joystick base:
a wide gold ring with four small points, hollow in the middle.`, [FRAMES, KIT]),
  glyphs1: p(`Paint an icon sheet of exactly twenty game interface icons in a strict grid of five columns and four rows, each centred in its own equal cell, all the same optical size, loose symbols without any
button behind them: chunky, sculpted, bevelled planes, a thin dark brown edge. Row 1: pause, two cream bars; a play triangle in cream; a cream X; a cream question mark; a cream letter i for
information. Row 2: a cream loudspeaker with sound waves; a cream loudspeaker with a small red X; a cream arrow to the left; a cream arrow to the right; a cream circular replay arrow. Row 3: a cream cog wheel;
a cream triangle with a bar at its right for skipping; a green check mark; a green plus sign; a cream double-headed arrow between two posts. Row 4: a golden padlock; a golden star; a golden trophy cup; three steps of a
winners' podium in gold, silver and bronze; a cream speech bubble.`, [KIT, FRAMES], BARE),
  glyphs2: p(`Paint an icon sheet of exactly twenty game interface icons in a strict grid of five columns and four rows, each centred in its own equal cell, all the same optical size, loose symbols without any
button behind them: chunky, sculpted, bevelled planes, a thin dark brown edge. Row 1: a brown leather bag with a gold buckle; a folded parchment map with a red trail; an open book; a knight's short sword; a blue and gold
shield. Row 2: a steel breastplate; a leather boot; a red potion flask; a blue mana flask; a treasure chest. Row 3: a gold coin with a star; a blue cut gem; a crimson gift box with a gold ribbon; an anvil; a small house
with a red roof. Row 4: a yellow lightning bolt; a bone skull with horns; a red heart; a blue mana crystal; a gold and navy compass.`, [KIT, FRAMES], BARE),
  glyphs3: p(`Paint an icon sheet of exactly twenty game interface symbols in a strict grid of five columns and four rows, each centred in its own equal cell, all the same optical size, loose symbols without any
button behind them: chunky, sculpted, bevelled planes, a thin dark brown edge. Row 1: a cream computer mouse seen from above, upright, without a cable, its LEFT button bright gold; the same cream computer mouse, its RIGHT button bright turquoise; a long
gold arrow pointing right, slightly curved; a wooden cup with two iron bands standing upside down; a cream heart. Row 2: a cream mouse pointer arrow pointing to the upper left; a gold exclamation mark; a gold map pin; a helmet of pale grey stone; a short
sword of pale grey stone. Row 3, all of the same pale grey stone: a glove; a boot; a shield; a breastplate; a finger ring. Row 4: a cream ship's steering wheel; two cream triangles pointing right for fast forward; a cream rolled scroll with lines;
a gold warning triangle with an exclamation mark; a pickaxe with a steel head.`, [KIT, FRAMES], BARE),
  portrait: p(`Paint one single head and shoulders portrait of the boy hero shown on the FIRST attached picture, large, in the middle, looking slightly to the side, brave and friendly. He is a chunky
hand-painted 3D miniature: keep exactly his sculpted face, his tousled brown hair in bold angular locks, his thick brows, the red cape round his shoulders, the brown leather shoulder guards and strap, the blue tunic with its cream collar. Painted as the boy in the hero frame of the second
attached picture: bold angular planes, light from above, soft brown shadow edges, no black outline. He is cut off by a straight line at the chest. The background is one flat, pure magenta (#FF00FF).`, [HERO, FRAMES], ART),
  'bg-inventory': p(`Paint a calm, full-screen background for a hero's equipment screen: the inside of a guild's armoury, seen straight on. Dark warm timber beams with sculpted gold caps along the picture's four edges, a wall of large dark navy stone
blocks behind; at the far left a rack with a sword and an axe, at the far right an armour stand with breastplate and a crimson and blue guild banner. The wide middle is empty, calm and dark, because panels lie over it.`, [KIT, join(C, 'guild-window.png')], ART),
  'bg-skills': p(`Paint a calm, full-screen background for a skill screen: a guild's star chamber, seen straight on. Dark warm timber beams with sculpted gold caps along the picture's four edges, a deep royal blue enamel wall with faint thin golden constellations of a sword, a shield and
a flame near the left and right side only. The wide middle is empty, calm and dark, because panels lie over it.`, [KIT, join(C, 'guild-window.png')], ART),
  'bg-trade': p(`Paint a calm, full-screen background for a merchant's trading screen: a guild merchant's counter, seen from straight above: broad dark warm timber planks with a royal blue cloth with a gold hem running down the middle; at the far left a brass lantern and an open ledger, at the far
right brass scales and a purse with coins. The wide middle is empty and calm, because panels lie over it.`, [KIT, join(C, 'guild-window.png')], ART),
  'bg-forge': p(`Paint a calm, full-screen background for a smith's screen: a guild forge, seen straight on: a wall of dark navy stone blocks, a big arched forge with a warm fire at the far left, an anvil with a hammer on a block and hanging tongs at the far right, a gold trimmed timber
beam along the top. The wide middle is empty, calm and dark, because panels lie over it.`, [KIT, join(C, 'guild-window.png')], ART),
  'bg-alchemy': p(`Paint a calm, full-screen background for an alchemist's screen: a guild alchemist's room, seen straight on: a wall of dark green-blue timber panels with thin gold lines, shelves of coloured angular bottles at the far left, an iron cauldron with green steam and hanging herbs at
the far right. The wide middle is empty, calm and dark, because panels lie over it.`, [KIT, join(C, 'guild-window.png')], ART),
  'bg-ore': p(`Paint a calm, full-screen background for an ore dealer's screen: a guild counting house in a mine, seen straight on: a wall of dark navy brown stone between heavy timber posts with gold caps, a mine cart full of cut ore at the far left, a counter with brass scales and gold bars at the far right, a
lantern. The wide middle is empty, calm and dark, because panels lie over it.`, [KIT, join(C, 'guild-window.png')], ART)
}
for (const o of ['leather', 'plate', 'robe']) JOBS[`portrait-${o}`] = p(`Repaint the portrait on the FIRST attached picture: the same boy, the same face, hair, pose, size, cut line and flat pure magenta (#FF00FF) background, the same red cape, but instead of the blue tunic he now wears
${{ leather: 'a brown laced leather jerkin over a cream shirt', plate: 'polished steel plate armour with round sculpted shoulder plates and a gold trimmed collar', robe: 'a royal blue mage\'s robe with a high collar and green trim with gold stitches' }[o]}. No leather shoulder guards.`, [join(OUT, 'portrait.png'), FRAMES], ART)

// ── Round 2 (owner, 2026-12-27): every face, the poster, the arm wrestle, the chapters, the edges ──
// Six faces to a sheet (`tools/guild-ui/faces.json`), each after the figure's SCULPT (owner, 2026-12-27): `tools/guild-ui/face-refs.mjs`
// photographs the sculpts, `face-sheets.py` lays out the reference. Who is who is said here too, as the figures in the game have it.
const FACES = JSON.parse(readFileSync(join(ROOT, 'tools/guild-ui/faces.json'), 'utf8'))
const WHO = {
  lightDisciple: 'a young woman, a sister of the light', elder: 'a kind, wise OLD WOMAN with long white hair and NO beard, in a violet robe (not a man)', smith: 'a strong bald bearded smith', healer: 'a gentle young woman healer', peddler: 'a cheerful young WOMAN trader with auburn hair under her cap',
  villager: 'a friendly village man', goblinKing: 'the grim Goblin King with his gold crown', trainerAegis: 'a noble knight, a man', trainerPyro: 'a fiery young WOMAN in a red hood, red hair', sfShadow: 'a sly young WOMAN in a dark hood', sfGeo: 'an old bald man with a white beard', windDisciple: 'a young man, an archer',
  villagerF: 'a friendly village woman', townGuard: 'a town guard, a man', farmer: 'a farmer, a man', merchantF: 'a woman merchant', child: 'a boy of eight', childF: 'a girl of eight', squire: 'a boyish young squire', captain: 'a stern captain of the bandits, a man', freedPeddler: 'an old jolly pedlar, a man', freedHerbalist: 'a woman herbalist',
  freedFarmers: 'a farmer, a man', frostDisciple: 'a warrior of the ice, a man', sunfordGambler: 'a cheeky gambler, a man', sunfordCups: 'a nimble young woman', fairBess: 'a kind old woman', fairHob: 'a huge bald smith\'s apprentice with a black beard', fairPip: 'a cheerful youth', scoutWren: 'a young woman scout', dragon: 'the head and neck of a proud old violet DRAGON with pale horns and glowing eyes',
  ironHealer: 'a woman healer with pink hair', ironWeapons: 'a fierce smith WOMAN with wild black hair and NO beard', ironOrderArmor: 'a quartermaster with a trimmed black beard', mayorBrenna: 'a mayor, a woman', mysteriousWanderer: 'a hooded wanderer whose face lies in black shadow, only two pale eyes glow', oakWeapons: 'a young WOMAN with a red bandana',
  oracle: 'the oracle of the nagas: a turquoise snake woman with a cobra hood, a tall gold crown and gold neck ring', sbAlchemist: 'a woman alchemist', sbArmorer: 'a strong woman smith', sbFence: 'a woman in a teal hood', sbGambler: 'an elegant WOMAN with a black hat', sbMasterAegis: 'a WOMAN knight in a raised visor helmet', sbMasterBlood: 'a pale elegant woman, long black hair', sbMasterElementalist: 'a young woman mage',
  sbMasterGeo: 'an old grandmother', sbMasterLightbringer: 'a woman priest of the light', sbMasterShadow: 'a WOMAN in a dark teal hood', sbMasterSoulwarden: 'a woman in a violet hood with long silver hair', sbMasterWindrunner: 'a woman archer in a green hood', syndicateBoss: 'a cunning WOMAN crime boss with a dark hat', trainerBlood: 'a pale man with pointed ears and long crimson hair',
  trainerChrono: 'a blue-skinned keeper of time, a man', trainerShadow: 'a mysterious WOMAN in a dark hood', weaponyLandfill: 'a stout weapon seller, a man with a dark brown beard',
  'hero-f-tunic': 'the girl hero in her blue tunic, as sculpted', 'hero-f-leather': 'the same girl hero in a brown laced leather jerkin over a cream shirt', 'hero-f-plate': 'the same girl hero in polished steel plate armour with a gold trimmed collar', 'hero-f-robe': 'the same girl hero in a royal blue mage\'s robe with a high collar and green trim',
  'boss-centaurWarchief': 'the war chief of the centaurs, his human upper body', 'boss-chimera': 'a chimera: a roaring lion\'s head, beside it a goat\'s head, behind them a green snake', 'boss-cyclops': 'a huge cyclops with ONE eye', 'boss-elderTreant': 'an ancient walking tree with a face, a beard of leaves and a crown of green and golden leaves',
  'boss-emberLord': 'a lord of fire: black rock and flames, a flaming beard', 'boss-hydra': 'a green hydra with THREE heads on long necks', 'boss-ironColossus': 'a giant of steel plates with glowing blue eye slits', 'boss-leviathan': 'a blue sea serpent with coral red fins', 'boss-sphinx': 'a sphinx with a blue and gold royal headcloth',
  'boss-tusker': 'a huge angry wild boar with tusks', 'boss-voidLord': 'the lord of the void: a violet horned demon with glowing eyes', 'boss-voidWarden': 'a warden in a dark steel great helm, violet light in the eye slit', 'boss-elderDragon': 'the head and neck of an ancient RED dragon with white horns', 'boss-highDemon': 'a red demon with long black horns and fangs, bare chested',
  'boss-frostJarl': 'the king of the frost: blue skin, white beard, a gold crown with a red gem, ice blue armour'
}
const SPOT = ['top left', 'top middle', 'top right', 'bottom left', 'bottom middle', 'bottom right']
FACES.forEach((names, i) => {
  JOBS[`sculpts-${i + 1}`] = p(`The FIRST attached picture shows ${names.length} sculpted 3D figures of a game, in a grid of three columns and two rows. Paint the portrait of each one, in the same grid, each in the same cell. A player must know the figure again at once: keep the shape of its head, face, nose and brows, its hair or beard,
its headgear, skin and clothes with ALL their colours exactly as sculpted, and the chunky, faceted build with clear flat planes. Paint them in EXACTLY the style of the SECOND attached picture (the boy with the red cape, who was painted after his own sculpt in the same way): bold angular planes of light and shadow, visible brush strokes,
expressive eyes with white, iris and glint, thick shaped brows, angular locks of hair, a thin soft dark brown edge, warm light from above. No round baby faces, no thick black outlines, no plastic 3D render. Each one: head and shoulders, turned slightly to the right, in character, large, filling the cell's height, cut off by a STRAIGHT horizontal line at the chest;
no hands, no weapons, no tools. They are: ${names.map((n, k) => `${SPOT[k]}: ${WHO[n] ?? 'a man, as sculpted'}`).join('; ')}.
Wide gaps, nobody touches a neighbour or the picture's edge. The background is one flat, pure magenta (#FF00FF) everywhere, no frames, no words.`, [join(OUT, `sculpts-${i + 1}-ref.jpg`), join(OUT, 'portrait.png')], ART)
})
const DUTCH = 'Deep, rich, muted colours, strong light and shadow, bold angular painted planes and visible brush strokes, a storybook mood, no black outlines.'
const scene = (what, refs = [FRAMES]) => p(`Paint one wide atmospheric story picture for a fantasy game's chapter card, in the painting style of the attached sheet's boy hero and gold work. ${DUTCH} ${what} The picture's edges fall off into near darkness, and the middle of the picture's lower half is calm and dark, because a title is written there.`, refs, ART)
// The journey's screen: the place itself behind its name (#fix-10). Its landmark of the map goes along, so it is the same place.
const PLACES = {
  sunford: 'a small peaceful village with a clock tower, red roofs, a market square and blue guild banners on a sunny morning', oakhaven: 'a walled trade town with blue and orange roofs, a stone wall with square battlements and a river quay in warm afternoon light',
  ironhold: 'a dwarven fort of grey stone and iron at the foot of a snow-capped mountain, forge fires glowing, blue banners, evening', silverbridge: 'a rich, elegant town built on a wide white stone bridge over a broad river, silver-blue roofs, lanterns, colourful tents of masters of magic, golden light',
  bastion: 'a squat old border fort of two square stone towers with lit windows and a palisade, under a stormy evening sky', arena: 'a round sandstone colosseum with red flags and full stands in the bright midday sun', plains: 'a sunny green meadow road with a broken bandit barricade, a wooden cage and a red bandit flag, low hills behind',
  hollows: 'the inside of a huge goblin cave: wooden walkways, mine cart rails, torches, green glowing mushrooms and a crude golden throne far in the back', woods: 'an ancient whispering forest, huge twisted trees with faint glowing eyes, mist, blue lantern flowers, a narrow path', outskirts: 'golden wheat fields and burning farmsteads outside a walled town, a siege camp with centaur banners, smoke',
  crags: 'black volcanic crags with rivers of orange lava, ash in the air, obsidian spires', mines: 'a deep dwarven mine hall with giant gears, blue crystals, rails and a huge sleeping iron statue', tundra: 'a wide frozen tundra with pale blue glaciers, snow-covered pines and an ice king\'s dark hall, northern lights',
  temple: 'a sunken turquoise temple of snake people, broken columns, glowing green water, statues of serpents', citadel: 'a citadel of violet dark stone with pale blue wall tops floating in a starry void, glowing purple crystals', peak: 'the bare windswept summit of a dragon mountain at sunset, giant bones, a dragon\'s nest of rocks, clouds below',
  fortress: 'a gigantic dark red and black demon fortress with round gate towers, crimson banners with a brazen sigil, lava light', rift: 'a black crack through the sky and the land, violet and pink lightning, floating rocks, an eye of light far inside'
}
for (const [id, what] of Object.entries(PLACES)) JOBS[`place-${id}`] = p(`Paint one wide atmospheric view of a place in a fantasy game, shown full screen while the player travels there, in the painting style of the attached sheet's gold work and boy hero. ${DUTCH} The place: ${what}. No people in the foreground. Its landmark on the world map is the SECOND attached picture: the same buildings, colours and shapes, now seen large and from the ground. The big motif stands in the upper two thirds; the lowest third is calm and dark, because words are written there. The painting fills the whole image to its edges, no frame, no border.`, [FRAMES, join(ROOT, `public/images/guild/landmarks/${id}.webp`)], ART)
// The five ends of the first story arc (#fix-13).
const END = (what) => p(`Paint one grand, wide final picture for a fantasy game's story, shown full screen at its end, in EXACTLY the painting style of the second attached picture (the hero's portrait): bold angular planes of light and shadow, visible brush strokes. ${DUTCH} ${what} VERY IMPORTANT, the hero: he is the figure of the FIRST attached picture, his turnaround sheet from the front, the side and the back. Copy him exactly: a STOCKY, chunky young man with a big square head on a short thick neck, a broad flat face with a strong square jaw, thick dark angular brows and brown eyes, spiky brown hair in big angular tufts, one big octagonal brown leather shoulder guard on his right shoulder with a strap across the chest, a blue tunic with a gold V collar and short sleeves, a wide brown belt with a big square gold buckle, HUGE brown leather gauntlets, wide turned-down brown boots, a short red hooded cape. His body is about three and a half heads tall. NOT a slender boy, NOT realistic proportions, no child's face, no long limbs. Every other person in the picture has the same chunky, broad, big-headed, faceted build as he has. The right half of the picture's lower part is calmer and darker, because words are written there. The painting fills the whole image to its edges, no frame, no border.`, [join(ROOT, 'art-3d/sculpt/concepts/hero-m.png'), join(OUT, 'portrait.png'), FRAMES], ART)
Object.assign(JOBS, {
  'ending-order': END(`The conquered dark fortress at sunrise: on its throne steps the young hero, seen from the front, small, hands the keys of the fortress to a captain in shining silver armour; rows of knights in blue and white kneel, big blue and gold banners roll down the black walls, white doves, warm light breaks through the smoke.`),
  'ending-syndicate': END(`The throne hall of the conquered dark fortress by candlelight: the young hero and a cunning woman crime boss in a dark hat shake hands over a table heaped with gold, maps and contracts, hooded figures in violet cloaks grin in the shadows, violet and gold banners hang over the empty throne.`),
  'ending-circle': END(`The conquered dark fortress at blue dusk, its red fires gone out: the young hero stands before the empty throne with mages in turquoise robes who float in a circle and seal the hall with rings of light and golden runes, books and crystals hover around them, turquoise and gold banners.`),
  'ending-free': END(`Bright morning before the open, broken gate of the conquered dark fortress: the young hero stands on the rubble with raised arm, farmers, dwarves, smiths and children cheer around him, the black throne lies smashed on the ground, flowers and coloured ribbons, no ruler's banners, wide blue sky over green land.`),
  'ending-unbound': END(`Night in the throne hall of the conquered dark fortress: the young hero himself sits on the huge black throne, his chin on his fist, his sword leaning beside him, his red cape spread over the steps; red and gold light, long shadows, demons and knights kneel far below, his own red banners with a golden sword hang from the walls.`)
})
const EDGE = `The picture is laid over a running game as a light: pure black (#000000) means nothing is there. So everything but the effect is PURE BLACK, the whole big middle of the picture (at least 80 percent of its width and 72 percent of its height) is completely empty pure black, and the effect fades softly into the black toward the middle. No letters, no objects, no frame lines.`
Object.assign(JOBS, {
  wanted: p(`Paint one single old wanted poster, upright, large, spanning almost the picture's full height, in the middle: a real sheet of thick, hand-made, yellowed parchment, seen front on, its edges irregularly torn and slightly burnt and curled, faint folds, stains and paper fibres, held by two hammered iron nails at the top. In its middle,
printed directly ON the paper without any box or frame round it, the portrait of the Goblin King from the first attached picture: head and shoulders, grim, big pointed ears, gold crown with a red gem, purple cloak, painted like a fine old woodcut and ink drawing with thin brown hatching and faded watercolour washes in green, gold and purple, so it
belongs to the paper. The upper fifth and the lowest quarter of the sheet are blank parchment for lettering, divided from the portrait only by a thin, worn, printed brown line. NO black outline round the sheet, no letters, no numbers, no boxes.`, [join(ROOT, 'public/images/portraits/goblinKing.webp'), FRAMES], `The background is one flat, pure magenta (#FF00FF) everywhere, no drop shadow.`),
  'arm-3': p(`Paint one wide scene for an arm wrestling game: at a heavy oak table in a guild's forge, seen straight from the front at table height. On the LEFT sits the boy hero of the first attached picture (brown tousled hair, red cape, blue tunic, brown leather shoulder guard), on the RIGHT a huge bald smith's apprentice with a black beard, bare strong arms
and a brown leather apron. Both have one elbow on a blue leather pad with gold rivets in the middle of the table, their hands clasped exactly in the picture's middle, forearms straight up: the bout stands even. Both strain and grin. Behind them, dim and blurred, the glow of the forge and blue guild banners. The front of the table fills the picture's lowest quarter and is
calm and empty. Bold angular painted planes, warm forge light, no black outlines.`, [join(OUT, 'portrait.png'), FRAMES], ART),
  opening: p(`Paint one landscape story picture for a fantasy game's opening, shown small, so one big clear motif and few details: a young recruit in a red hooded travelling cloak, a leather messenger's satchel at the side, seen from behind and a little from the left, large in the picture's left third, walks alone through knee-deep snow over wide, empty,
frozen fields at blue dusk; a line of footprints behind, a bare crooked tree and a leaning wooden signpost at the right, far away the tiny warm lights of a village; in the sky a wall of dark storm clouds with a cold pale light breaking through. ${DUTCH} The picture fills the whole image to its edges, no frame.`, [FRAMES], ART),
  'chapter-1': scene(`Early golden morning: the young hero with his red cape, small, seen from behind, stands on a grassy hill and looks down a winding road to a little walled town with red roofs, a church tower and blue guild banners; green plains, a river, mist.`),
  'chapter-2': scene(`Evening: the young hero with his red cape, small, seen from behind, at the edge of a dark, ancient forest whose huge trees have faint glowing eyes and lanterns between them; far behind the trees smoke rises from a burning farm.`),
  'chapter-3': scene(`Sunset over a wide land: the young hero with his red cape, small, seen from behind, on a rock; before him a castle town with blue and orange roofs, behind it a smoking volcano on the one side and pale ice peaks on the other, storm clouds.`),
  'chapter-4': scene(`Night: the young hero with his red cape, small, seen from behind, on a long stone bridge that leads to a gigantic black and crimson fortress with pointed towers, glowing red windows and a gate like a burning maw; lava below, embers in the air.`),
  'chapter-hollows': scene(`The mouth of a dark goblin cave seen from outside, sharp wooden stakes and torches left and right of it, two rows of yellow eyes glow in the blackness, a crude goblin crown is carved into the rock above it.`),
  'chapter-deal': scene(`Night on a country road: a covered wagon with an iron cage rolls away into the fog, a lantern swings at its back, two hooded riders in dark violet cloaks beside it; bare trees.`),
  'edge-danger': p(`Paint a warning frame along the four edges of the picture: deep crimson and ember red smoke in broad painted brush strokes that press in from the edges, thickest and brightest in the four corners, with a few fine glowing cracks in it like hot enamel. ${EDGE}`, [FRAMES], ''),
  'edge-frost': p(`Paint a frost frame along the four edges of the picture: pale blue and white angular ice crystals and frost ferns growing in from the edges in painted planes, thickest in the four corners. ${EDGE}`, [FRAMES], ''),
  'edge-venom': p(`Paint a poison frame along the four edges of the picture: toxic green vapour in broad painted brush strokes pressing in from the edges with a few round bubbles, thickest in the four corners. ${EDGE}`, [FRAMES], ''),
  'edge-fire': p(`Paint a fire frame along the four edges of the picture: orange and golden flames in bold angular painted planes licking in from the edges, thickest at the lower edge and in the corners, a few sparks. ${EDGE}`, [FRAMES], '')
})
const ARM = (what) => p(`Repaint the first attached picture as the same scene a moment later: the same camera, the same two people, clothes, table, pad, light and background at exactly the same places and sizes. Change ONLY the wrestling arms and the two faces: ${what} The elbows stay where they are.`, [join(OUT, 'arm-3.png')], ART)
JOBS['arm-1'] = ARM(`the smith's apprentice is almost winning: the clasped hands are pressed far down to the LEFT, a hand's breadth over the table, on the boy's side; the boy grits his teeth and leans over, the big man laughs.`)
JOBS['arm-2'] = ARM(`the smith's apprentice is ahead: the clasped hands lean halfway to the LEFT, to the boy's side; the boy strains, the big man grins.`)
JOBS['arm-4'] = ARM(`the boy is ahead: the clasped hands lean halfway to the RIGHT, to the big man's side; the boy grins, the big man looks surprised.`)
JOBS['arm-5'] = ARM(`the boy is almost winning: the clasped hands are pressed far down to the RIGHT, a hand's breadth over the table, on the big man's side; the boy shouts with joy, the big man gapes.`)

// ── The town's games, the logo and the world map (owner, 2026-12-28) ──
// A game's place lies behind its pieces, so its middle is calm; `tools/guild-ui/cut.py` measures nothing on these but their size.
const ref = (id) => join(OUT, `${id}-ref.jpg`)
const PLACE = `It fills the whole image to its edges, no frame. Nobody is in it. Bold angular painted planes, visible brush strokes, warm light, rich but calm, in EXACTLY the style of the attached picture of the arm wrestlers, no black outlines.`
const place = (what) => p(`Paint one wide, empty place for a small game at a fantasy town's fair. ${what} ${PLACE}`, [join(OUT, 'arm-3.png'), FRAMES], ART)
const LOOSE = `Like loose cut-out figures lying directly on the magenta: no tiles, no plates, no frames and no ground behind them, no drop shadow, wide gaps, nothing touches a neighbour or the picture's edge. No letters, no numbers, no captions.
The background is one flat, pure magenta (#FF00FF) everywhere, also inside open rings; no magenta or hot pink inside the parts themselves.`
const SCULPTED = `as chunky, faceted, hand-painted 3D miniatures: clear flat planes of light and shadow, visible brush strokes, light from above, a thin soft dark brown edge, no thick black outline, no plastic render`
Object.assign(JOBS, {
  'ring-stall': place(`A ring toss booth, seen by the thrower who stands before it and looks a little down: a long lane of broad worn planks starts at the picture's lower edge as wide as two thirds of the picture and runs straight away from us, getting narrower, up to the upper fifth of the picture, where the booth's back wall of dark boards with royal blue and crimson
cloth stands. Exactly in the picture's middle a thin line of inlaid gold runs along the lane from front to back. Left and right of the lane low wooden rails, lanterns, small barrels and hanging prize shields in the shade. Dusk behind the booth. The lane itself is empty.`),
  'whack-yard': place(`Three broad wooden steps, like a staircase of three stage boards one above the other, seen straight from the front and a little from above: each step runs level and straight across the whole width of the picture, each is a third of the picture high: its flat top of worn planks lit, its front in shadow with small gold nail heads. The steps are EMPTY,
no barrels on them. Only at the far left and right edge some fairground cloth in royal blue and crimson and a lantern.`),
  'cups-counter': place(`A gambler's cup stand seen straight from the front: the lower half of the picture is its broad, thick, polished wooden counter top with a royal blue cloth runner with a gold hem laid across it, completely empty. Behind it, dim and blurred, the stand's back with crimson curtains, a gold cord and two hanging lanterns at the far left and right.`),
  'memory-table': place(`A fortune teller's card table seen from straight above: the whole picture is a table cloth of deep violet velvet with a wide embroidered golden border of stars, moons and leaves close to the picture's four edges. In the four corners, partly cut off by the picture's edge, a brass hourglass, a candle, a small pouch of herbs and a crystal. The big middle is plain, calm, dark velvet.`),
  'battle-table': place(`A gambler's trading table seen from straight above: heavy oak planks with riveted gold corners, on it a cloth whose left half is deep crimson and whose right half is deep royal blue, divided exactly in the picture's middle by an upright braided golden cord; small gold stitching along the cloth's edges. At the picture's outer edges a few coins, a pair of brass scales and a dagger. The two halves
of the cloth are plain, calm and empty.`),
  'forge-anvil': place(`A smith's workplace close up, seen straight from the front: in the picture's middle a big heavy anvil on an oak block, a red-hot glowing blade lies level across its top, a big smith's hammer leans at its right; behind, dim and blurred, the arched forge with a warm fire on the left, hanging tongs and dark navy stone on the right, some sparks. The picture's lowest quarter is dark and calm.`),
  'ring-heads': p(`The FIRST attached picture shows the hydra of a game. Paint a fairground toy after it: ONE head and long upright neck of a WOODEN hydra, carved from wood and painted, ${SCULPTED}, in green with a pale belly side, pale horns and small red fins, visible wood grain, carving marks and a little worn paint on the edges, seen straight from the front. Paint it twice, side by side, exactly the same size and in the same place in its half: upright, straight and
symmetric, the head above, the straight slim neck below it running down to a round turned wooden base. LEFT: awake and cheeky, yellow eyes open, mouth a little open with small wooden teeth. RIGHT: the very same head, but beaten: both eyes squeezed shut like two curved lines, tongue out, a silly dizzy grin. The neck's middle third is plain and slim, because a ring will hang there. No ring in the picture.`, [ref('ring-heads'), join(OUT, 'glyphs2.png')], LOOSE),
  'fair-parts': p(`Paint a sheet of exactly eight separate fairground game parts in a strict grid of four columns and two rows, each centred in its own equal cell and filling most of it, in the style of the second attached sheet: rich painted objects with bevelled planes and real materials. Top row: a throwing ring of thick twisted rope bound with three gold bands, lying flat and seen from the front and above, so it is a wide, flat, OPEN ellipse three
times as wide as high; a round target plate of inlaid gold and royal blue enamel lying flat, seen in the same way as a flat ellipse three times as wide as high; a small upright gold pointer, an arrow head that points to the left, with a blue gem; a large cut gem in raspberry red with many facets in a small gold setting. Bottom row: a fairground mallet, a big round wooden head with iron bands on a long wooden handle, leaning to the
left as if about to strike; an ivory and gold comic hit star with eight jagged points; a brass hourglass with golden sand; a smith's hammer with a steel head, leaning to the left.`, [KIT, join(OUT, 'glyphs2.png')], LOOSE),
  'fair-gauges': p(`Paint a texture sheet of exactly three separate EMPTY gauge frames. On the left, spanning the picture's height, one tall, slim, UPRIGHT gauge: a sculpted gold rim with a small pointed ornament at its top and at its foot, inside one flat, very dark navy brown well, seven times as high as wide. To the right of it, one under the other, two long, level gauges, each spanning most of the remaining width, nine times as wide as high: the upper one a
sand timer's bar with a gold rim, a small winged gold ornament at each end, inside flat and very dark; the lower one a smith's bar of dark riveted steel with a thin gold line and a small steel horn at each end, inside flat and very dark. All wells are one flat dark colour with nothing in them.`, [KIT, FRAMES]),
  'loader-gem': p(`Paint a sheet of exactly six separate small jewels in a strict grid of three columns and two rows, all the same size, each centred in its own equal cell with a clear gap: six different designs for the ONE marker that rides along a game's golden loading bar and shows how far it is. Each is an upright, exactly symmetrical jewel, one and a half times as high as wide, simple and bold because it is shown very small: a big cut gem with few,
large, clear facets, bright and full of light, held by a slim sculpted warm gold setting with bevelled planes. NO black, navy or dark outline round any of them: the gold rim itself is the edge, light above and deep bronze below. Top row: a long diamond in royal blue with a slim gold rim and a tiny gold point above and below; the same in glowing amber; a turquoise crystal of six sides held by four gold claws. Bottom row: a royal blue diamond between two small
swept gold wings; an amber sunstone in a gold eight-pointed star that is higher than wide; a pale ice-white diamond with a gold rim and four small blue stones at its points.`, [KIT, join(OUT, 'avatar.png')], LOOSE),
  'whack-imps': p(`Paint a sheet of exactly four separate figures in a grid of two by two, all the same size: small mischievous IMPS as they pop up out of a barrel, seen from the front, head, shoulders and hands, cut off below by a STRAIGHT horizontal line at the belly, ${SCULPTED}, in the style of the second attached picture. Each has a big round head, two short curved dark horns, pointed ears, big yellow eyes, a wide mouth with two small fangs. Top left: a crimson red imp, cheeky, tongue
out, both small hands raised beside his face. Top right: the same red imp just hit on the head: squashed a little, eyes turned to spirals, a bump between the horns, mouth wide open. Bottom left: the same imp in shining GOLD ARMOUR: a round golden helmet with the horns coming through, golden breastplate and shoulder plates, arms crossed, smug, so he is clearly gold all over at first sight. Bottom right: the same golden imp furious, helmet dented,
teeth bared, both fists raised.`, [FRAMES, join(OUT, 'sculpts-2.png')], LOOSE),
  'cards': p(`Paint a sheet of exactly two separate, large, exactly square playing cards side by side, seen exactly front on, perfectly straight, the same size, with small cut corners. LEFT, the card's back: deep violet enamel with a slim sculpted gold rim, in its middle a symmetrical golden sun and moon emblem with an eye like a fortune teller's, small gold stars in the corners, everything symmetric. RIGHT, the card's empty face: warm cream ivory
parchment with the same slim gold rim, a very faint darker line inside it, and otherwise completely plain and empty.`, [KIT, FRAMES]),
  wordmark: p(`Repaint the logo of the FIRST attached picture as one large emblem, with exactly the same design, layout and proportions: a blue kite shield with a gold rim, behind it crossed a steel sword with a gold guard and a wizard's staff whose golden crescent head holds a turquoise crystal, and across the shield's middle the one word BATTLECROSS in big capital letters, spelled exactly B-A-T-T-L-E-C-R-O-S-S. New is only the finish, as in the second and third attached sheets: warm sculpted gold rims with bevelled planes and real thickness,
faceted royal blue enamel on the shield, worn polished steel, carved wood, a cut crystal; the letters are thick, sculpted, bevelled cream ivory with a gold edge and a deep navy outline, very easy to read. No other words, no ribbon, no extra ornaments.`, [ref('wordmark'), KIT, FRAMES], `One single emblem, seen exactly front on, square in shape, centred, as large as the picture's height allows, nothing cut off. The background is one flat, pure magenta (#FF00FF) everywhere, also between the crossed weapons; no magenta inside the emblem, no glow, no drop shadow.`),
  map: p(`Repaint the world map of the FIRST attached picture. It is a TRACING JOB: every coast line, river, lake, road, clearing, bridge, field, mountain, tree and rock stays at EXACTLY the same place with the same size and shape, because the game lays its places and paths on it; laid over each other the two pictures match line for line. Nothing is added, moved or left out. Every region keeps its own ground colour, a little deeper: turquoise sea with pale shallows, green meadow, olive hills, light brown mountains, white snow,
grey ash land with orange lava, violet crystal land, dark red burnt land, golden fields, sage marsh, the black rift with its violet-pink edge. New is only the hand: a rich gouache painting like an old master's fantasy map in the style of the second attached picture: bold angular planes of light and shadow on mountains, trees and rocks, visible brush strokes, soft brown edges instead of black outlines, light from the upper left. The empty beige clearings and roads stay plain and empty.
No letters, no names, no compass, no towns, no frame.`, [ref('map'), join(OUT, 'chapter-1.png')], `The picture fills the whole image to its edges.`)
})
const LAND = {
  'landmarks-1': ['four columns and two rows', 'top row: the village Sunford with its clock tower; the same village burning, the same houses in the same places; the walled town Oakhaven with blue and orange roofs; the same town burning with a broken gate; bottom row: the dwarven fort Ironhold before its mountain with a glowing gate; the same fort burning; the silver-roofed town on a stone bridge over water; the twin-towered bastion with a beacon fire'],
  'landmarks-2': ['four columns and two rows (the last cell stays empty)', 'as the reference shows them'],
  'landmarks-3': ['three columns and two rows', 'as the reference shows them']
}
for (const [id, [grid, what]] of Object.entries(LAND)) JOBS[id] = p(`Repaint the little landmarks of a game's world map. The FIRST attached picture is the old sheet, a grid of ${grid}. Paint the SAME landmarks again, each in its own same cell, the same size, standing on the same foot line, with the same silhouette, the same buildings and parts and the same main colours, so a player knows each place again at once: ${what}. New is only the hand, as in the second attached picture: rich gouache painting, bold angular planes of light and shadow,
light from the upper left, roofs with rows of tiles, walls with courses of stone, faceted rock, warm windows, seen from the front and a little from above, a thin dark brown edge that holds each one apart from the map. Keep them simple and bold, they are shown small. No ground plate, no grass and no shadow under them.`, [ref(id), join(OUT, 'chapter-1.png')], LOOSE)

// Every status, class emblem, herb, ore, skill and item (tools/guild-ui/icon-sheets.py lays the sheets and writes what each cell is).
for (let i = 1; existsSync(join(OUT, `icons-${i}-ref.txt`)); i++) {
  const what = readFileSync(join(OUT, `icons-${i}-ref.txt`), 'utf8').trim().split('\n')
  JOBS[`icons-${i}`] = p(`Repaint an icon sheet. The FIRST attached picture is the old sheet: exactly ${what.length} separate icons of a fantasy game in a strict grid of seven columns and four rows${what.length < 28 ? ' (the last cells are empty and stay empty)' : ''}. Paint the SAME ${what.length} icons again, every one in its own same cell, none left out, none added, none moved,
each with the same motif, the same direction, the same pose and the same colours, so a player knows it again at once. Where a cell names small accents, that colour stays on the same small parts as in the old sheet (a gem, a cross, a cuff, a crest, a cord) and never fills the whole thing: the metal, leather or cloth keeps its own colour, so dark iron, bright white silver, yellow gold, pale mithril, black adamant and violet aetherite pieces are told apart at a glance, also as masterworks. But paint them in EXACTLY the style of the SECOND attached picture: rich hand-painted fantasy objects with real materials (worn steel, leather, wood, warm sculpted gold, faceted gems and enamel), clear bevelled planes of light and shadow, light from above, a thin soft dark brown edge.
NOT the flat cartoon look of the old sheet: no thick black outlines, no flat colours, no white stickers. Simple signs (arrows, hearts, skulls, notes, clocks, rings) become little sculpted things of ivory, enamel, gold or stone in their own colour. Keep every icon simple, bold and readable very small, all the same optical size, each filling most of its cell, with a clear gap to its neighbours.
Flames, ice, light, smoke and drops are solid painted shapes with a clear edge, never a soft glow. The cells, row by row:\n@@CELLS@@`, [join(OUT, `icons-${i}-ref.jpg`), join(OUT, 'glyphs2.png')], `No letters, no numbers, no captions, no tiles, no plates or frames behind the icons, no grid lines, no drop shadow. The background is one flat, pure magenta (#FF00FF) everywhere, also inside open rings; no magenta or hot pink inside the icons.`)
  JOBS[`icons-${i}`].prompt = JOBS[`icons-${i}`].prompt.replace('@@CELLS@@', () => `\n${what.join('\n')}`)
}

// The firecracker again (owner, 2026-12-29: 'looks like a cheap drawing'), as the bundle that is stuck to an enemy in the fight. Four to choose from.
JOBS['icon-firecracker'] = p(`Paint four different versions of ONE skill icon of a fantasy game, in a strict grid of two by two, each big and filling most of its cell, wide gaps between them.
The first attached picture shows three icons of the same set (firecracker, fireball, smoke bomb); the new ones must be of exactly that hand and finish, only richer. The icon: a powder charge about to
go off, a chunky bundle of three fat sticks wrapped in worn, creased crimson waxed paper with dull gold foil ends, tied tight with two turns of rough cord, tilted to the right. One thick braided fuse curls out of the top and has burnt down
almost to the sticks; at its end a fierce white-hot spark throws a crown of long golden needles of sparks. The red paper has begun to swell and split: thin cracks with bright orange fire behind them run down from the top. It must feel
like the last second before a big explosion. Real materials, clear bevelled planes of light and shadow, light from above, a thin dark brown edge, bold and readable very small.
Sparks and fire are solid painted shapes with a clear edge, never a soft glow. The four differ in how far the fuse has burnt, in the tilt and in how wide the cracks are.`, [join(OUT, 'icon-firecracker-ref.jpg'), join(OUT, 'glyphs2.png')], `No letters, no numbers, no captions, no tiles, no plates or frames behind the icons, no grid lines, no smoke, no drop shadow. The background is one flat, pure magenta (#FF00FF) everywhere; no magenta or hot pink inside the icons.`)

if (args.includes('--list')) { for (const k of Object.keys(JOBS)) console.log(existsSync(join(OUT, `${k}.png`)) ? '✔' : ' ', k); process.exit(0) }
const cfg = loadConfig(ROOT), g = cfg.gemini, count = ledger(g.usageFile)
let refused = false
const gemini = new Gemini({ root: ROOT, ...g, log: (l, lvl) => { if (/replied in words/.test(l)) refused = true; console.log(`  [gemini${lvl ? ' ' + lvl : ''}] ${l}`) } })
const todo = Object.entries(JOBS).filter(([k]) => !only || only.includes(k)).filter(([k]) => !existsSync(join(OUT, `${k}.png`)))
if (only) todo.sort((a, b) => only.indexOf(a[0]) - only.indexOf(b[0]))
console.log(`${todo.length} paintings; used today on this profile: ${count.usedToday()} of ${g.dailyCap}`)
let first = true
for (const [id, j] of todo) {
  if (j.refs.some(r => !existsSync(r))) { console.log(`- ${id}: a picture it needs is missing`); continue }
  if (count.usedToday() >= g.dailyCap) { console.log('daily cap reached: stop'); break }
  if (!first) await new Promise(r => setTimeout(r, (g.gapSeconds + Math.random() * (g.jitterSeconds ?? 0)) * 1000))
  first = false
  console.log(`▶ ${id} ${new Date().toLocaleTimeString('en-GB')}`)
  for (let attempt = 0; attempt <= (g.retries ?? 1); attempt++) {
    refused = false
    try {
      const { bytes } = await gemini.paint({ refFile: j.refs[0], styleFiles: j.refs.slice(1), prompt: j.prompt, timeoutMs: g.timeoutSeconds * 1000 })
      count.countGeneration()
      writeFileSync(join(OUT, `${id}.png`), bytes)
      console.log(`✔ ${id} (${(bytes.length / 1024).toFixed(0)} kB)${refused ? ' ⚠ refused first, LOOK AT THIS PICTURE' : ''}`)
      break
    } catch (e) {
      if (e.counted) count.countGeneration()
      console.log(`✘ ${id} [${e.code}] ${String(e.message).replace(/\s+/g, ' ').slice(0, 400)}`)
      if (['SIGNED_OUT', 'CONSENT', 'QUOTA'].includes(e.code)) process.exit(2)
      if (attempt < (g.retries ?? 1)) await new Promise(r => setTimeout(r, 30000))
    }
  }
}
console.log('ALLDONE')
process.exit(0)
