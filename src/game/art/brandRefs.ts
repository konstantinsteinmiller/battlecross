import { ORNAMENT_REFS } from './ornamentRefs'
import { BAR_FRAME_REFS } from './barFrameRefs'
import { BOSS_HEADS, CHASE_HEADS, LESSON_ARROW_SVG, bustSvg } from './bossHeadArt'
import { POUCH_REFS } from './pouchRefs'

/**
 * ─── The brand's reference drawings ──────────────────────────────────────────
 *
 * What the painter is shown for the logo emblem and the loader's mascot
 * (roadmap #65). Pure strings, so the art manifest stays importable from Node
 * and the bench (`views/ArtSheets.vue`) draws them like any other panel.
 *
 * The EMBLEM is the generated lockup's own badge — two swords crossed behind
 * a shield — cut from `store-art/brand/logo-lockup.svg` (the art pipeline
 * test holds the two together), without the BATTLE / CROSS letters. Those stay
 * code-drawn: an image model cannot be trusted to spell, and a misspelt title
 * on a store page is worse than no painting at all.
 *
 * The MASCOT reference is notation: a chibi hero in the pose the painting
 * should take (sword raised, free hand waving), in his colours. His face comes
 * from the painted hero portraits, attached as identity references.
 */

/** The lockup's badge as drawn today, letters left out. Byte for byte from the lockup. */
export const EMBLEM_BODY = '<g stroke-linejoin="round"><g transform="rotate(-42 150 80)"><path d="M150 -20l9 13v82h-18V-7z" fill="#e6ebf5" stroke="#141a33" stroke-width="6"/><path d="M150 -6v76" stroke="#aeb9cf" stroke-width="3" stroke-linecap="round"/><path d="M128 75h44v10h-44z" fill="#ffd24a" stroke="#141a33" stroke-width="6"/><path d="M144 86h12v36h-12z" fill="#a8733f" stroke="#141a33" stroke-width="6"/><circle cx="150" cy="128" r="7" fill="#ffd24a" stroke="#141a33" stroke-width="6"/></g><g transform="rotate(42 150 80)"><path d="M150 -20l9 13v82h-18V-7z" fill="#e6ebf5" stroke="#141a33" stroke-width="6"/><path d="M150 -6v76" stroke="#aeb9cf" stroke-width="3" stroke-linecap="round"/><path d="M128 75h44v10h-44z" fill="#ffd24a" stroke="#141a33" stroke-width="6"/><path d="M144 86h12v36h-12z" fill="#a8733f" stroke="#141a33" stroke-width="6"/><circle cx="150" cy="128" r="7" fill="#ffd24a" stroke="#141a33" stroke-width="6"/></g><path d="M150 24l40 13v32c0 27-16 45-40 56c-24-11-40-29-40-56V37z" fill="#3f7fd6" stroke="#141a33" stroke-width="8"/><path d="M150 34l31 10v25c0 21-12 36-31 45z" fill="#2f63b8"/><path d="M150 34l31 10v25c0 21-12 36-31 45c-19-9-31-24-31-45V44z" fill="none" stroke="#ffd24a" stroke-width="3.4"/><path d="M150 48l6.5 15 15 6.5-15 6.5-6.5 15-6.5-15-15-6.5 15-6.5z" fill="#fff" stroke="#141a33" stroke-width="4"/>'

/** The badge on its own, in a box that holds the crossed swords' tips. */
export const EMBLEM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 -45 240 200">${EMBLEM_BODY}</g></svg>`

const OUT = 'stroke="#141a33" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'

/** The hero, full figure, in the pose the loader's mascot should strike. */
export const MASCOT_POSE_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">',
  // The cape, behind him.
  `<path d="M44 56c-8 14-10 30-6 46l22-8 22 8c4-16 2-32-6-46z" fill="#c9483a" ${OUT}/>`,
  // Legs and boots.
  `<path d="M50 88h8v14h-10c-3 0-4-3-2-5z" fill="#8a5f3a" ${OUT}/>`,
  `<path d="M62 88h8l4 9c2 2 1 5-2 5H62z" fill="#8a5f3a" ${OUT}/>`,
  // The blue tunic and a brown belt.
  `<path d="M46 60c0-6 6-9 14-9s14 3 14 9v30H46z" fill="#3f7fd6" ${OUT}/>`,
  `<path d="M46 78h28v6H46z" fill="#8a5f3a" ${OUT}/>`,
  // One arm raised with the sword.
  '<path d="M48 62l-12-14" fill="none" stroke="#141a33" stroke-width="10" stroke-linecap="round"/>',
  '<path d="M48 62l-12-14" fill="none" stroke="#3f7fd6" stroke-width="5" stroke-linecap="round"/>',
  `<path d="M30 44l-14-30 4-2 15 28z" fill="#e6ebf5" ${OUT}/>`,
  '<path d="M28 46l12-7" fill="none" stroke="#ffd24a" stroke-width="5" stroke-linecap="round"/>',
  `<circle cx="35" cy="46" r="5" fill="#f2c8a0" ${OUT}/>`,
  // The other arm up in a wave.
  '<path d="M72 62l12-12" fill="none" stroke="#141a33" stroke-width="10" stroke-linecap="round"/>',
  '<path d="M72 62l12-12" fill="none" stroke="#3f7fd6" stroke-width="5" stroke-linecap="round"/>',
  `<circle cx="86" cy="47" r="5.5" fill="#f2c8a0" ${OUT}/>`,
  // The head: nearly half of him.
  `<circle cx="60" cy="34" r="21" fill="#f2c8a0" ${OUT}/>`,
  `<path d="M39 32c0-14 10-22 21-22s21 8 21 22c-4-6-9-8-14-8-3 3-10 5-17 4-5 0-8 2-11 4z" fill="#7a4a2a" ${OUT}/>`,
  '<ellipse cx="52" cy="37" rx="3" ry="4" fill="#241a2e"/><ellipse cx="68" cy="37" rx="3" ry="4" fill="#241a2e"/>',
  '<path d="M55 45q5 4 10 0" fill="none" stroke="#141a33" stroke-width="2" stroke-linecap="round"/>',
  '</svg>'
].join('')

// ─── The painted title (roadmap #76): candidates for the owner to pick ────
//
// Unlike the badge, these carry the LETTERS: the owner asked for a painted
// logo with a cool toon wordmark. The game is called Battlecross — ONE word,
// so every candidate sets it on one line. The reference sets every letter in
// place (a plain heavy face, notation only) and the prompt spells it out; a
// take that misspells is thrown away, never shipped. The owner liked the
// white, navy-outlined, sky-blue-shaded letters of the first round's B; the
// staff crossed with the sword is a glowing mage's staff, not a plain stick.

const WORD = 'font-family="Arial Black, Arial, sans-serif" font-weight="900" text-anchor="middle" paint-order="stroke" stroke="#141a33" stroke-linejoin="round"'
/** The title, one line, white letters (the colour is the prompt's). */
const TITLE = (y: number, size: number, extra = ''): string => `<text x="100" y="${y}" font-size="${size}" fill="#ffffff" stroke-width="5" textLength="186" lengthAdjust="spacingAndGlyphs" ${WORD} ${extra}>BATTLECROSS</text>`
/** A steel sword along (x1, y1) → (x2, y2), the hilt at the start. */
const SWORD = (x1: number, y1: number, x2: number, y2: number): string =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#141a33" stroke-width="11" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#e6ebf5" stroke-width="6" stroke-linecap="round"/>`
/** A mage's staff along (x1, y1) → (x2, y2), its glowing crystal head at the end. */
const STAFF = (x1: number, y1: number, x2: number, y2: number): string =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#141a33" stroke-width="10" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#6a3a8a" stroke-width="5" stroke-linecap="round"/>` +
  `<circle cx="${x2}" cy="${y2}" r="13" fill="#8ef0ff" stroke="#141a33" stroke-width="3"/><path d="M${x2 - 15} ${y2 + 6}q15 10 30 0" fill="none" stroke="#ffd24a" stroke-width="4" stroke-linecap="round"/>`

/** D: the hero's shield — BATTLECROSS across the front of the game's blue shield, sword and staff crossed behind it. */
export const LOGO_D_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">',
  SWORD(54, 160, 146, 40),
  STAFF(150, 162, 52, 42),
  '<path d="M100 44l44 14v34c0 30-18 50-44 62c-26-12-44-32-44-62V58z" fill="#3f7fd6" stroke="#141a33" stroke-width="4"/>',
  '<path d="M100 54l34 11v27c0 23-13 39-34 49c-21-10-34-26-34-49V65z" fill="none" stroke="#ffd24a" stroke-width="3"/>',
  TITLE(110, 30),
  '</svg>'
].join('')

// ─── The shell-game cup (the cup stand) ───────────────────────────────────
//
// A wooden beaker stood UPSIDE DOWN on the table, as in the shell game: the flat
// closed base on top, the open rim at the table, wider than the base. Vertical
// staves, two iron hoops, a lighter turned base. The number the player taps is
// written over the plain middle in code, so the painting leaves it blank. It is
// also the drawing the stand shows until `images/ui/cup.webp` is painted.

const CUP_INK = '#3a2010'
/** The stave seams: from the base's width at the top to the rim's at the foot. */
const CUP_STAVES = [1, 2, 3, 4, 5].map(k => `<path d="M${22 + (56 * k) / 6} 15L${8 + (84 * k) / 6} 93" stroke="#7a4420" stroke-width="1.6" fill="none"/>`).join('')
const CUP_GRAIN = [
  'M30 24q2 5 0 10', 'M44 22q-2 6 0 12', 'M60 24q2 5 0 9', 'M72 22q-1 6 1 11',
  'M22 50q2 4 0 9', 'M40 52q-2 5 0 10', 'M56 50q2 6 0 11', 'M76 52q-1 5 1 9',
  'M18 66q2 3 0 6', 'M64 64q-2 4 0 7', 'M84 66q1 3 0 6'
].map(d => `<path d="${d}" stroke="#8a5428" stroke-width="1.4" stroke-linecap="round" fill="none"/>`).join('')

export const CUP_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linejoin="round">',
  // The body: a tapered tumbler, wider at the rim.
  `<path d="M22 14L8.500 88Q8 96 16 96H84Q92 96 91.500 88L78 14Z" fill="#c07f3e" stroke="${CUP_INK}" stroke-width="3.500"/>`,
  // The shaded right flank and the lit left edge.
  '<path d="M64 14L78 14L91.500 88Q92 96 84 96H76Z" fill="#9a5f2c"/>',
  '<path d="M24 16L12 84" stroke="#e0a45a" stroke-width="3" stroke-linecap="round" fill="none"/>',
  CUP_STAVES, CUP_GRAIN,
  // The open rim's dark lip at the table.
  `<path d="M8.700 86Q8 96 16 96H84Q92 96 91.300 86Q50 93 8.700 86Z" fill="#6e3d1c" stroke="${CUP_INK}" stroke-width="3"/>`,
  // Two iron hoops.
  `<path d="M19.300 31L18 41Q50 46 82 41L80.700 31Q50 36 19.300 31Z" fill="#8f98a8" stroke="${CUP_INK}" stroke-width="2.800"/>`,
  '<path d="M21 34Q50 39 79 34" stroke="#d3dae6" stroke-width="1.600" stroke-linecap="round" fill="none"/>',
  `<path d="M11.700 73L10.400 83Q50 89 89.600 83L88.300 73Q50 79 11.700 73Z" fill="#8f98a8" stroke="${CUP_INK}" stroke-width="2.800"/>`,
  '<path d="M13 76Q50 82 87 76" stroke="#d3dae6" stroke-width="1.600" stroke-linecap="round" fill="none"/>',
  // The closed base on top: a lighter turned disc.
  `<ellipse cx="50" cy="14" rx="28" ry="7" fill="#dcA668" stroke="${CUP_INK}" stroke-width="3.500"/>`,
  '<ellipse cx="50" cy="14" rx="18" ry="3.800" fill="none" stroke="#a8692f" stroke-width="1.600"/>',
  '</svg>'
].join('')

// ─── The wanted poster (#EXT-8) ───────────────────────────────────────────
//
// The Goblin King's bounty, pinned up in the teachers' camp: a tall sheet of parchment, a nail at each top corner, two
// empty bands (the title above and the reward below, written over it in code, so the painting leaves them blank) and, in a
// frame between them, the King's grinning green face under a jagged gold crown, a boar's tusks curling up beside him.
// It is also the drawing the camp's card shows until `images/ui/wanted.webp` is painted.

const WANTED_INK = '#2a1a0c'
export const WANTED_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round">',
  // The sheet, a little torn along the foot.
  `<path d="M19 6H81L83 20L81 36L83 52L81 68L83 84L80 96L70 92L60 97L50 92L40 97L30 92L20 96L17 84L19 68L17 52L19 36L17 20Z" fill="#ead6a2" stroke="${WANTED_INK}" stroke-width="3"/>`,
  '<path d="M23 10H77" stroke="#c9ad6e" stroke-width="1.2" fill="none"/>',
  // Two nails.
  `<circle cx="25" cy="12" r="2.6" fill="#8f98a8" stroke="${WANTED_INK}" stroke-width="1.6"/><circle cx="75" cy="12" r="2.6" fill="#8f98a8" stroke="${WANTED_INK}" stroke-width="1.6"/>`,
  // The title's band (blank) and the reward's band (blank).
  `<rect x="27" y="17" width="46" height="11" rx="2" fill="#d9bd82" stroke="${WANTED_INK}" stroke-width="1.6"/>`,
  `<rect x="27" y="77" width="46" height="11" rx="2" fill="#d9bd82" stroke="${WANTED_INK}" stroke-width="1.6"/>`,
  // The picture's frame, and its dusty ground.
  `<rect x="27" y="31" width="46" height="43" rx="2" fill="#f4e6bd" stroke="${WANTED_INK}" stroke-width="2.2"/>`,
  // The King: a broad green head with a heavy brow, two yellow eyes, a wide grin of teeth.
  `<path d="M50 38C61 38 66 46 65 55C64 64 58 70 50 70C42 70 36 64 35 55C34 46 39 38 50 38Z" fill="#6fae3c" stroke="${WANTED_INK}" stroke-width="2.4"/>`,
  `<path d="M38 46Q44 42 49 47M62 46Q56 42 51 47" stroke="${WANTED_INK}" stroke-width="2.2" fill="none"/>`,
  `<circle cx="44" cy="50" r="2.6" fill="#ffd84a" stroke="${WANTED_INK}" stroke-width="1.2"/><circle cx="56" cy="50" r="2.6" fill="#ffd84a" stroke="${WANTED_INK}" stroke-width="1.2"/>`,
  `<path d="M40 60Q50 68 60 60" fill="#fff6dc" stroke="${WANTED_INK}" stroke-width="2"/>`,
  '<path d="M44 62L45 65M48 63.500L48.500 66.500M52 63.500L51.500 66.500M56 62L55 65" stroke="#2a1a0c" stroke-width="1.2" fill="none"/>',
  // The jagged gold crown.
  `<path d="M38 40L40 31L45 37L50 29L55 37L60 31L62 40Z" fill="#ffd84a" stroke="${WANTED_INK}" stroke-width="2.2"/>`,
  '<circle cx="50" cy="35" r="1.800" fill="#d6452a"/>',
  // The boar's tusks, one each side of the King.
  `<path d="M31 70Q27 60 33 54Q31 62 36 68Z" fill="#fff6dc" stroke="${WANTED_INK}" stroke-width="1.800"/><path d="M69 70Q73 60 67 54Q69 62 64 68Z" fill="#fff6dc" stroke="${WANTED_INK}" stroke-width="1.800"/>`,
  '</svg>'
].join('')

/** By the id the manifest names in a panel's `glyph`. */
export const BRAND_REFS: Readonly<Record<string, string>> = { ...POUCH_REFS, emblem: EMBLEM_SVG, mascot: MASCOT_POSE_SVG, 'logo-d': LOGO_D_SVG, cup: CUP_SVG, wanted: WANTED_SVG, ...ORNAMENT_REFS, ...BAR_FRAME_REFS,
  // The bosses' heads (#playtest-weakspots #2): a plain bust per boss, and the bag lesson's arrow.
  ...Object.fromEntries(BOSS_HEADS.map(b => [`boss-${b.kind}`, bustSvg(b)])),
  ...Object.fromEntries(CHASE_HEADS.map(b => [`head-${b.kind}`, bustSvg(b)])), 'lesson-arrow': LESSON_ARROW_SVG }
