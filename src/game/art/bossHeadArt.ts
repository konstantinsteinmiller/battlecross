/**
 * ─── The bosses' heads (#playtest-weakspots #2) ───────────────────────────────
 *
 * One painted head per final boss fight, for the "Try Boss again" button of the result window (`assets/bossHeads.ts` reads
 * `images/icons/boss-<kind>.webp`). Keyed by the finale leader's kind, as the fight remembers it: the Hollows' fight is Tusker's,
 * and its head is the Goblin King on his boar. The list is every zone's finale leader, the invaded zones' included.
 *
 * Each panel's reference is a plain bust in the boss's own colours (`bustSvg`): it says where the head goes and how big it is,
 * and its hues. The words say who it is (no lore nouns: the painter reads "fiend", "wyrm", "shadow"); the painted boss portraits
 * that exist go along as the finish to match.
 */

export type BustTop = 'crown' | 'horns' | 'helm' | 'leaves' | 'flame' | 'fin' | 'bandana' | 'ears' | 'none'

export interface BossHeadLook {
  kind: string
  label: string
  /** The main colour (the panel's line names it, the bust is filled with it). */
  tint: string
  tintName: string
  /** What sits on the head in the reference bust, and its colour. */
  top: BustTop
  topColor: string
  /** The shoulders' colour in the reference bust. */
  body: string
  eye: string
  /** A beast's muzzle in the reference (boars, lions, dragons). */
  snout?: boolean
  blurb: string
}

const H = 'the head and shoulders of '

export const BOSS_HEADS: readonly BossHeadLook[] = [
  { kind: 'banditChief', label: 'The Bandit Chief', tint: '#a03a2c', tintName: 'bandit red', top: 'horns', topColor: '#e8e2cf', body: '#5a1f1a', eye: '#ffffff',
    blurb: `${H}the Bandit Chief: a burly human outlaw with a tanned, scarred face, a bushy dark-brown beard, a horned leather helmet with bone-white horns, red leather and dark-brown leather pauldrons, and a dark red cape at the collar` },
  { kind: 'tusker', label: 'The Goblin King on Tusker', tint: '#6fae3c', tintName: 'goblin green', top: 'crown', topColor: '#ffd24a', body: '#7a4a2a', eye: '#ffe07a', snout: true,
    blurb: 'the Goblin King riding his war boar Tusker, seen from the front: the King\'s broad green face with a heavy scowling brow, yellow eyes, big pointed ears and a jagged gold crown with one red ruby, rising over the huge brown bristly head of the boar, which fills the lower half with two big curved ivory tusks, small angry eyes and a dark snout' },
  { kind: 'elderTreant', label: 'The Elder Treant', tint: '#5a4632', tintName: 'bark brown', top: 'leaves', topColor: '#3a7f36', body: '#5a4632', eye: '#ffe07a',
    blurb: `${H}the Elder Treant: an ancient tree giant whose face is deeply grooved dark-brown bark, with a heavy brow of knots, glowing yellow eyes, a mossy beard of twigs, and a wide crown of green leaves on top` },
  { kind: 'warlord', label: 'The Warlord', tint: '#8a1f1a', tintName: 'war red', top: 'helm', topColor: '#b9c4d6', body: '#5a1f1a', eye: '#ffb04a',
    blurb: `${H}the Warlord: a human war chief in a closed steel great helm with a narrow dark eye slit and a red horsehair crest, broad steel plate pauldrons edged in red, and a dark red cape` },
  { kind: 'emberLord', label: 'The Ember Lord', tint: '#ff5a1a', tintName: 'lava orange', top: 'flame', topColor: '#ffb03a', body: '#3a1a12', eye: '#fff4c0',
    blurb: `${H}the Ember Lord: a living fire elemental whose head and shoulders are dark molten rock split by glowing orange lava cracks, with a crown of roaring flames for hair and white-hot eyes` },
  { kind: 'ironColossus', label: 'The Iron Colossus', tint: '#aab8cf', tintName: 'stone blue-grey', top: 'none', topColor: '#4a5878', body: '#4a5878', eye: '#7ff4ff',
    blurb: `${H}the Iron Colossus: a towering golem built of pale blue-grey stone blocks bolted together with dark blue steel plates, a single glowing cyan eye-light in a slit, and cyan light shining from the cracks between the stones` },
  { kind: 'frostJarl', label: 'The Frost Jarl', tint: '#8fc8ee', tintName: 'ice blue', top: 'crown', topColor: '#bfe6ff', body: '#34506e', eye: '#ffffff',
    blurb: `${H}the Frost Jarl: a giant frost king with pale ice-blue skin, a long white beard and white hair, a jagged crown of ice, steel plate pauldrons rimmed with frost and a white fur cape` },
  { kind: 'nagaOracle', label: 'The Naga Oracle', tint: '#26c8b0', tintName: 'sea teal', top: 'fin', topColor: '#6a4fe0', body: '#26c8b0', eye: '#e8d0ff',
    blurb: `${H}the Naga Oracle: a serpent-woman seer with teal-green scales, a pale cream face, a violet fin crest fanned out behind her head like a hood, glowing pale lilac eyes, and a thin gold circlet with a jewel on her brow` },
  { kind: 'voidWarden', label: 'The Void Warden', tint: '#5b6678', tintName: 'blackened steel', top: 'helm', topColor: '#77839a', body: '#434c5e', eye: '#d28bff',
    blurb: `${H}the Shadow Warden: a grim jailer knight in blackened blue-grey steel plate with worn brass borders, a closed great helm with a brass brow band, three dark steel spikes on its crown and glowing violet eyes in its eye slit, spiked pauldrons, an iron chain slanting across the chest and a round violet crystal set in the breastplate with thin glowing cracks running out from it` },
  { kind: 'voidDragon', label: 'The Void Dragon', tint: '#3e2474', tintName: 'deep indigo', top: 'horns', topColor: '#efe6f8', body: '#22113e', eye: '#c87aff', snout: true,
    blurb: 'the head and long neck of the great indigo wyrm, seen from the front: deep indigo-purple scales, a pale lavender jaw, two long swept-back ivory horns, glowing violet eyes and violet light inside its open fanged mouth' },
  { kind: 'archDemon', label: 'The Arch Demon', tint: '#c8283a', tintName: 'demon red', top: 'horns', topColor: '#2a1018', body: '#2a1018', eye: '#ffe07a',
    blurb: `${H}the Arch Fiend: a towering crimson-skinned fiend with big black curled horns, glowing yellow eyes, a fanged snarl, black plate pauldrons edged in molten gold, and the tops of dark red bat wings behind the shoulders` },
  { kind: 'voidLord', label: 'The Void Lord', tint: '#c44aff', tintName: 'void purple', top: 'crown', topColor: '#c44aff', body: '#1a0a2a', eye: '#f0d0ff',
    blurb: `${H}the Shadow Lord: a towering hooded shadow being, its face a dark empty shadow under the hood with two blazing violet-white eyes, a floating crown of jagged purple crystal shards above the hood, and wisps of purple shadow rising from its robed shoulders` },
  { kind: 'centaurWarchief', label: 'The Centaur Warchief', tint: '#8a5a34', tintName: 'chestnut brown', top: 'horns', topColor: '#c9a24a', body: '#7a2a1c', eye: '#ffb04a',
    blurb: `${H}the Centaur Warchief: a fierce weathered warrior with tanned skin, a braided black beard, a horned bronze war helm, glowing amber eyes, a red leather war harness with bronze studs, and the top of a bow over one shoulder` },
  { kind: 'chimera', label: 'The Chimera', tint: '#c88a3a', tintName: 'lion gold', top: 'horns', topColor: '#e8e0c0', body: '#8a5420', eye: '#ffd24a', snout: true,
    blurb: 'the Chimera, head and shoulders from the front: a snarling golden lion\'s head with a thick shaggy mane, glowing yellow eyes and bared fangs, a curved goat horn on one side of its head and a hissing snake\'s head rising beside the mane on the other' },
  { kind: 'cyclops', label: 'The Cyclops', tint: '#b8906a', tintName: 'sandstone tan', top: 'none', topColor: '#5a4a3a', body: '#5a4a3a', eye: '#ffb04a',
    blurb: `${H}the Cyclops: a hulking giant of tan sandstone with one huge glowing amber eye in the middle of its forehead, a heavy brow, a wide stone jaw, and dark brown stone plates on its shoulders` },
  { kind: 'elderDragon', label: 'The Elder Dragon', tint: '#8a2a1a', tintName: 'ember crimson', top: 'horns', topColor: '#f4ead8', body: '#5a1a12', eye: '#ffb03a', snout: true,
    blurb: 'the head and neck of the Elder Wyrm, seen from the front: an ancient crimson wyrm with dark red scales, a pale peach jaw, a crown of long ivory horns, glowing orange eyes and orange fire light inside its fanged mouth' },
  { kind: 'highDemon', label: 'The High Demon', tint: '#d8404a', tintName: 'scarlet', top: 'horns', topColor: '#2a141c', body: '#3a1c24', eye: '#ffd84a',
    blurb: `${H}the Scarlet Fiend: a muscular scarlet-skinned fiend with short black horns, glowing yellow eyes, a fanged grin, bare shoulders and the tops of dark red bat wings behind them` },
  { kind: 'hydra', label: 'The Hydra', tint: '#4a8a3a', tintName: 'swamp green', top: 'horns', topColor: '#e8e0c0', body: '#2a5a24', eye: '#b8ff5a', snout: true,
    blurb: 'the Hydra, from the front: three green horned serpent heads on long necks rising from one body, the middle head larger, all with pale yellow-green jaws, small ivory horns, glowing lime eyes and fanged open mouths' },
  { kind: 'leviathan', label: 'The Leviathan', tint: '#1e4a7a', tintName: 'deep sea blue', top: 'fin', topColor: '#e05a4a', body: '#1e4a7a', eye: '#ffe07a', snout: true,
    blurb: 'the head of the Leviathan rising from the water, seen from the front: a huge deep-blue sea serpent with a pale blue jaw, a crest of red-orange fins, glowing yellow eyes and rows of white fangs, water foam at the bottom edge' },
  { kind: 'sphinx', label: 'The Sphinx', tint: '#e0b868', tintName: 'desert gold', top: 'crown', topColor: '#2a5ab8', body: '#a8823a', eye: '#7fe8d0', snout: true,
    blurb: `${H}the Sphinx: a golden lion-bodied guardian with a calm proud lion-like face, a royal headdress striped gold and lapis blue falling to its shoulders, and glowing turquoise eyes` }
]

/**
 * The wagon chase's badge (#261): the head of each man after the wagon (the Bandit Chief's is his boss head above) and the mule's,
 * for its strength. Painted in the bosses' hand, in their own set (`sheet-icons-heads-chase`); `images/icons/head-<kind>.webp`.
 * The bandit's colours are his rig's (`rigs/looks.ts`: `bandit`).
 */
export const CHASE_HEADS: readonly BossHeadLook[] = [
  { kind: 'chaseBandit', label: 'A road bandit', tint: '#e2b08a', tintName: 'tanned skin', top: 'bandana', topColor: '#c9483a', body: '#8c4a3a', eye: '#ffffff',
    blurb: 'the head and shoulders of a road bandit: a young human outlaw with a tanned, stubbly face and a mean squint, a bright red bandana tied tight over his head with its knot and two short tails at one side, and a rust-red leather jerkin with a dark-brown strap at the shoulders' },
  { kind: 'chaseMule', label: 'The trader\'s mule', tint: '#8a6a4e', tintName: 'mule brown', top: 'ears', topColor: '#8a6a4e', body: '#5a3e28', eye: '#3e2c1e', snout: true,
    blurb: 'the head of a sturdy, good-natured brown pack mule seen from the front: two very long upright ears, a pale cream muzzle with dark nostrils, gentle dark eyes, a short bristly dark mane between the ears, and a worn brown leather harness collar at its neck' }
]

const INK = '#1e1626'

/** The plain bust a panel's reference shows: shoulders, a head, what sits on it, two eyes. Placement, size and hues only. */
export const bustSvg = (b: BossHeadLook): string => {
  const top = b.top === 'crown'
    ? `<path d="M33 30L36 14L43 24L50 10L57 24L64 14L67 30Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/>`
    : b.top === 'horns'
      ? `<path d="M34 34Q20 22 24 8Q30 22 40 28Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/><path d="M66 34Q80 22 76 8Q70 22 60 28Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/>`
      : b.top === 'helm'
        ? `<path d="M30 46Q30 16 50 16Q70 16 70 46L70 58L30 58Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/><rect x="36" y="38" width="28" height="5" rx="2" fill="${INK}"/>`
        : b.top === 'leaves'
          ? `<path d="M24 36Q22 14 40 14Q46 4 58 10Q76 8 78 30Q80 40 72 38L28 38Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/>`
          : b.top === 'flame'
            ? `<path d="M32 34Q28 18 38 8Q38 20 44 20Q44 6 54 2Q52 16 60 18Q64 8 70 14Q72 26 68 34Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/>`
            : b.top === 'fin'
              ? `<path d="M28 50Q14 24 30 14Q40 6 50 12Q60 6 70 14Q86 24 72 50Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/>`
              : b.top === 'bandana'
                ? `<path d="M30 40Q30 20 50 20Q70 20 70 40Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/><path d="M69 34L84 28L80 36L86 42L70 40Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/>`
                : b.top === 'ears'
                  ? `<path d="M38 30L30 2L46 24Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/><path d="M62 30L70 2L54 24Z" fill="${b.topColor}" stroke="${INK}" stroke-width="2.5"/>`
                  : ''
  const eyes = b.top === 'helm' ? `<circle cx="43" cy="40.5" r="2.2" fill="${b.eye}"/><circle cx="57" cy="40.5" r="2.2" fill="${b.eye}"/>` : `<circle cx="42" cy="42" r="3.6" fill="${b.eye}" stroke="${INK}" stroke-width="1.4"/><circle cx="58" cy="42" r="3.6" fill="${b.eye}" stroke="${INK}" stroke-width="1.4"/>`
  const snout = b.snout ? `<ellipse cx="50" cy="58" rx="13" ry="9" fill="${b.body}" stroke="${INK}" stroke-width="2.5"/><circle cx="45" cy="58" r="1.8" fill="${INK}"/><circle cx="55" cy="58" r="1.8" fill="${INK}"/>` : ''
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linejoin="round">',
    // The shoulders, cut by the panel's foot.
    `<path d="M10 96Q12 70 34 66L66 66Q88 70 90 96Z" fill="${b.body}" stroke="${INK}" stroke-width="3"/>`,
    b.top === 'fin' ? top : '',
    // The head.
    `<ellipse cx="50" cy="44" rx="20" ry="22" fill="${b.tint}" stroke="${INK}" stroke-width="3"/>`,
    b.top === 'fin' ? '' : top,
    eyes,
    snout,
    '</svg>'
  ].join('')
}

/** The lesson arrow (the bag lightbox's, #playtest-weakspots): a chunky arrow lying left to right, tail at the left edge. */
export const LESSON_ARROW_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 40" stroke-linejoin="round">',
  `<path d="M4 26C34 30 66 30 92 22L90 34L116 17L84 4L88 15C62 22 34 21 6 16Z" fill="#ffd24a" stroke="${INK}" stroke-width="3"/>`,
  '<path d="M10 20C36 24 62 23 86 17" stroke="#fff1b0" stroke-width="2" stroke-linecap="round" fill="none"/>',
  '</svg>'
].join('')
