import { PLANT_BY_ID, PLANTS, type PlantId } from '../data/plants'
import { MAT_LOOK, ORE_LOOK, POUCH_IDS, isMat, isOre } from '../data/ores'

/**
 * ─── The herbs and the ores, as they are drawn ───────────────────────────────
 *
 * Each herb's and each nugget's drawing as one SVG string: what `PlantIcon` and `OreIcon` show while no painted file exists
 * (`images/icons/herb-<id>.webp`, `images/icons/ore-<id>.webp`), and the reference the art bench exports for the painter
 * (`art/artSheet.ts`, `sheet-icons-herbs` and `sheet-icons-ores`). One drawing for both, so the painting is registered against
 * exactly what the game showed before it (owner, 2026-12-15: the bag's herbs and ores had no painted pictures).
 */

const INK = '#1b1626'
const VIEW = 'viewBox="0 0 48 48" aria-hidden="true" focusable="false"'

/** The painted file's name (in `images/icons`) of a herb or of a nugget. */
export const herbArtId = (id: string): string => `herb-${id}`
export const oreArtId = (id: string): string => `ore-${id}`

const rot = (angles: readonly number[], f: (a: number) => string): string => angles.map(f).join('')

const HERB: Readonly<Record<PlantId, (bloom: string, leaf: string) => string>> = {
  // Sunpetal: a sun of petals on a stem.
  sunpetal: (bloom, leaf) =>
    `<path d="M24 44 V26" fill="none" stroke="${leaf}" stroke-width="4"/><path d="M24 44 V26" fill="none"/>`
    + `<ellipse cx="15" cy="38" rx="7" ry="3.5" fill="${leaf}" transform="rotate(-25 15 38)"/><ellipse cx="33" cy="38" rx="7" ry="3.5" fill="${leaf}" transform="rotate(25 33 38)"/>`
    + rot([0, 45, 90, 135, 180, 225, 270, 315], a => `<ellipse cx="24" cy="10" rx="4.2" ry="7" fill="${bloom}" transform="rotate(${a} 24 18)"/>`)
    + `<circle cx="24" cy="18" r="5.5" fill="#c8761a"/>`,
  // Glowcap: three glowing caps.
  glowcap: (bloom, leaf) =>
    `<path d="M14 44 V30 M30 44 V24 M38 44 V34" fill="none" stroke="${leaf}" stroke-width="5"/>`
    + `<path d="M5 31 Q14 16 23 31 Z" fill="${bloom}"/><path d="M18 25 Q30 6 42 25 Z" fill="${bloom}"/><path d="M31 35 Q38 26 45 35 Z" fill="${bloom}"/>`
    + `<circle cx="27" cy="17" r="2.4" fill="#e8ffff" stroke="none"/><circle cx="34" cy="20" r="1.8" fill="#e8ffff" stroke="none"/><circle cx="12" cy="26" r="1.8" fill="#e8ffff" stroke="none"/>`,
  // Swiftfern: a fan of fronds.
  swiftfern: (bloom, leaf) =>
    rot([-50, -25, 0, 25, 50], a => `<path d="M24 44 Q22 24 24 6" fill="none" stroke="${a % 50 ? bloom : leaf}" stroke-width="5" transform="rotate(${a} 24 44)"/>`)
    + rot([-50, -25, 0, 25, 50], a => `<path d="M24 44 Q22 24 24 6" fill="none" stroke-width="1.2" transform="rotate(${a} 24 44)"/>`),
  // Ironmoss: moss on a stone.
  ironmoss: (bloom, leaf) =>
    `<path d="M6 42 Q4 28 16 24 Q30 18 40 26 Q46 34 42 42 Z" fill="#8a8e94"/><path d="M10 28 Q16 16 26 20 Q36 14 40 26 Q30 22 22 28 Q16 26 10 28 Z" fill="${leaf}"/>`
    + `<circle cx="18" cy="16" r="3" fill="${bloom}"/><circle cx="30" cy="12" r="3" fill="${bloom}"/>`,
  // Emberbloom: a flame of petals.
  emberbloom: (bloom, leaf) =>
    `<path d="M24 44 V30" fill="none" stroke="${leaf}" stroke-width="4"/><path d="M24 4 Q34 14 32 24 Q30 32 24 32 Q18 32 16 24 Q14 14 24 4 Z" fill="${bloom}"/>`
    + `<path d="M24 12 Q29 19 28 25 Q26 29 24 29 Q22 29 20 25 Q19 19 24 12 Z" fill="#ffd23a"/><circle cx="24" cy="25" r="2.6" fill="#fff4b0" stroke="none"/>`,
  // Frostmint: frosted leaves.
  frostmint: (bloom, leaf) =>
    `<ellipse cx="16" cy="32" rx="9" ry="6" fill="${leaf}" transform="rotate(-30 16 32)"/><ellipse cx="32" cy="32" rx="9" ry="6" fill="${leaf}" transform="rotate(30 32 32)"/>`
    + `<ellipse cx="24" cy="20" rx="7" ry="10" fill="${bloom}"/><path d="M24 4 V12 M18 8 L24 12 L30 8" fill="none" stroke="#f0faff" stroke-width="2.4"/>`,
  // Moonbell: bells hanging from a bowed stem.
  moonbell: (bloom, leaf) =>
    `<path d="M10 44 Q8 10 30 8 Q40 8 40 18" fill="none" stroke="${leaf}" stroke-width="4"/><path d="M10 44 Q8 10 30 8 Q40 8 40 18" fill="none" stroke-width="1.2"/>`
    + `<path d="M34 18 Q40 14 46 18 L46 26 Q40 30 34 26 Z" fill="${bloom}"/><path d="M18 16 Q23 12 28 16 L28 23 Q23 26 18 23 Z" fill="${bloom}"/><circle cx="40" cy="28" r="1.8" fill="#f4ecff" stroke="none"/>`,
  // Shadowthorn: a dark thorn bush and its bud.
  shadowthorn: (bloom, leaf) =>
    `<path d="M8 44 L16 20 L20 36 L24 8 L28 36 L32 20 L40 44 Z" fill="${leaf}"/><ellipse cx="24" cy="24" rx="5" ry="7" fill="${bloom}"/><circle cx="24" cy="21" r="2" fill="#e8a8ff" stroke="none"/>`
}

/** A herb's drawing: the same silhouette and colours as the herb in the world. An unknown id draws the thorn bush in white and green. */
export const plantSvg = (id: string): string => {
  const p = PLANT_BY_ID[id as PlantId]
  const body = (HERB[id as PlantId] ?? HERB.shadowthorn)(p?.bloom ?? '#ffffff', p?.leaf ?? '#4fae4a')
  return `<svg ${VIEW}><g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`
}

/**
 * Each ore's own shape (owner, 2026-12-15: the painted ores came back as one stone in eight colours, because the drawing
 * they were painted from WAS one stone in eight colours). The shape tells them apart in the bag before the colour does.
 * (vein, glint) → the body inside the ink outline.
 */
const NUGGET: Readonly<Record<string, (v: string, g: string) => string>> = {
  // A rough angular chunk of rock, rust specks on it.
  iron: (v, g) => `<path d="M7 34 L10 20 L20 11 L33 12 L42 21 L41 35 L29 42 L14 41 Z" fill="${v}"/>`
    + `<path d="M20 11 L24 22 L10 20 Z" fill="${g}" stroke-width="1.6"/>`
    + `<circle cx="30" cy="28" r="2.2" fill="#a0522d" stroke="none"/><circle cx="18" cy="32" r="1.6" fill="#a0522d" stroke="none"/><circle cx="35" cy="20" r="1.3" fill="#a0522d" stroke="none"/>`,
  // Two smooth rounded pebbles, the smaller one behind.
  silver: (v, g) => `<ellipse cx="32" cy="22" rx="9" ry="8" fill="${v}"/><ellipse cx="20" cy="31" rx="13" ry="10" fill="${v}"/>`
    + `<ellipse cx="16" cy="27" rx="5" ry="3" fill="${g}" stroke="none"/><ellipse cx="30" cy="19" rx="3.5" ry="2" fill="${g}" stroke="none"/>`,
  // A soft blobby nugget, dimpled.
  gold: (v, g) => `<path d="M9 30 C6 21 13 13 21 15 C25 8 36 10 38 18 C45 22 43 34 35 37 C30 43 18 43 14 38 C10 37 9 34 9 30 Z" fill="${v}"/>`
    + `<path d="M15 24 C17 19 22 18 25 20" fill="none" stroke="${g}" stroke-width="3" stroke-linecap="round"/>`
    + `<circle cx="30" cy="29" r="2" fill="none" stroke-width="1.4" opacity="0.5"/><circle cx="22" cy="33" r="1.5" fill="none" stroke-width="1.4" opacity="0.5"/>`,
  // One upright six-sided prism with a pointed cap.
  mithril: (v, g) => `<path d="M13 16 L24 6 L35 16 L35 37 L24 43 L13 37 Z" fill="${v}"/>`
    + `<path d="M13 16 L24 6 L24 43 L13 37 Z" fill="${g}" stroke-width="1.6" opacity="0.8"/><path d="M13 16 L24 21 L35 16" fill="none" stroke-width="1.6"/><path d="M24 21 L24 43" fill="none" stroke-width="1.6"/>`,
  // A hard cut gem: an octahedron, wide at the girdle.
  adamant: (v, g) => `<path d="M24 6 L41 22 L24 43 L7 22 Z" fill="${v}"/>`
    + `<path d="M24 6 L7 22 L24 24 Z" fill="${g}" stroke-width="1.6"/><path d="M7 22 L41 22" fill="none" stroke-width="1.6"/><path d="M24 24 L24 43" fill="none" stroke-width="1.4" opacity="0.5"/>`,
  // Three crystal spikes rising out of one base, glowing.
  aetherite: (v, g) => `<path d="M8 40 L10 22 L15 16 L18 40 Z" fill="${v}"/><path d="M30 40 L34 18 L39 13 L40 40 Z" fill="${v}"/><path d="M16 41 L20 12 L25 5 L31 41 Z" fill="${v}"/>`
    + `<path d="M20 12 L25 5 L24 41 L16 41 Z" fill="${g}" stroke-width="1.6" opacity="0.8"/>`,
  // A jagged splinter of dark glass, its edge glowing like an ember.
  demonglass: (v, g) => `<path d="M14 43 L10 30 L19 21 L17 12 L31 4 L28 17 L38 24 L30 34 L33 43 Z" fill="${v}"/>`
    + `<path d="M31 4 L28 17 L38 24" fill="none" stroke="${g}" stroke-width="2.4"/><path d="M19 21 L24 30 L30 34" fill="none" stroke-width="1.4" opacity="0.6"/>`,
  // A drop of resin glowing from inside, a bubble caught in it.
  ichor: (v, g) => `<path d="M24 5 C30 15 39 23 39 31 C39 39 32 44 24 44 C16 44 9 39 9 31 C9 23 18 15 24 5 Z" fill="${v}"/>`
    + `<ellipse cx="24" cy="33" rx="9" ry="7" fill="${g}" stroke="none" opacity="0.55"/><circle cx="18" cy="26" r="2.6" fill="#ffffff" stroke-width="1.2" opacity="0.85"/>`,
}

/** A nugget's drawing: each ore its own shape (`NUGGET`), in the metal's colours. An unknown id is iron. */
export const oreSvg = (id: string): string => {
  const look = isOre(id) ? ORE_LOOK[id] : isMat(id) ? MAT_LOOK[id] : ORE_LOOK.iron
  const body = (NUGGET[id] ?? NUGGET.iron)!(look.vein, look.glint)
  return `<svg ${VIEW}><g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">${body}</g></svg>`
}

/** Every drawing here, by the id the manifest names in a panel's `glyph` (the painted file's name). */
export const POUCH_REFS: Readonly<Record<string, string>> = {
  ...Object.fromEntries(PLANTS.map(p => [herbArtId(p.id), plantSvg(p.id)])),
  ...Object.fromEntries(POUCH_IDS.map(id => [oreArtId(id), oreSvg(id)]))
}
