import type { GearKind, Look } from '../rigs/humanoid'
import { mixHex, tone } from '../kit'

/**
 * ─── Colour roles of the sculpts (#300) ───────────────────────────────────
 *
 * A sculpted part is worn by many figures, so its vertices are not painted a colour but a ROLE (skin, the top's
 * cloth, the trim, the boot's leather…) and a SHADE (how much darker or lighter than the role's colour: the cloth's fold, the
 * hair's highlight). A look turns every role into its colour here, exactly as the drawn rig picks them (`buildHumanoid`), and
 * the vertex becomes `tone(colour, shade)`. Role 0 keeps the colour the part was painted in (a buckle's gold, an eye's white).
 *
 * The order is the file format: Blender writes the index (`_role`), so a role is only ever added at the end.
 */
export const ROLES = [
  'fixed', 'skin', 'hair', 'top', 'bottom', 'trim', 'legs', 'shin', 'boot', 'bootTrim', 'upper', 'fore', 'hand', 'gloveTrim',
  'metal', 'glow', 'iris', 'lid', 'brow', 'cape', 'headCol', 'headTrim', 'beard', 'eyeGlow', 'ribbon', 'blush', 'mouth', 'belt',
  'gold', 'wood', 'leather', 'dark', 'skinLo', 'eyeDark', 'irisLit', 'wing', 'tailSkin', 'armor',
  'shFace', 'shRim', 'shMark', 'shGem'
] as const

export type Role = typeof ROLES[number]

// The drawn rig's own constants (`humanoid.ts`), but for the leather.
const DARK = '#1b1626'
const DRAWN_LEATHER = '#4a3528'
/** The painted cast's leather (`art-style.md`): the drawn one's is nearly black once a crease is painted into it. */
const LEATHER = '#7d4c2a'
const GOLD = '#d8ae4a'
const WOOD = '#8a5a34'
const RIBBON = '#e0505e'

/** An item's own leather keeps its colour, but for the drawn rig's default brown. */
const leather = (own?: string): string => !own || own.toLowerCase() === DRAWN_LEATHER ? LEATHER : own

const isHair = (h: Look['head']): boolean => h === 'short' || h === 'long' || h === 'spiky' || h === 'bun' || h === 'ponytail'

/** A creature has no look of its own: its colours are its sheet's (`fine.json`), and this stands in for whatever it does not name. */
export const PLAIN_LOOK: Look = {
  skin: '#c9a58a', hair: '#58627a', top: '#8e98ac', bottom: '#58627a', trim: '#e4e8f0', outfit: 'bare', head: 'bald', held: 'none', off: 'none', ears: 'none'
} as Look

/** Every role's colour for a look (sRGB hex), as `buildHumanoid` colours the same pieces. */
export const roleColors = (l: Look): Record<Role, string> => {
  const bare = l.outfit === 'bare'
  const robe = l.outfit === 'robe'
  const plate = l.outfit === 'plate'
  const skeletal = l.head === 'skull'
  const unshod = bare || l.outfit === 'rags'
  const boots: GearKind | 'bare' = l.boots ?? (unshod ? 'bare' : plate ? 'plate' : robe ? 'cloth' : 'leather')
  const bootTrim = l.bootTrim ?? l.trim
  const legCol = unshod ? l.skin : l.bottom
  const shinCol = boots === 'plate' ? tone(bootTrim, 0.92) : boots === 'cloth' ? tone(l.bottom, 0.72) : boots === 'leather' ? tone(leather(l.bootCol), 1.12) : legCol
  const bootCol = boots === 'bare' ? l.skin : boots === 'plate' ? bootTrim : boots === 'cloth' ? tone(l.bottom, 0.6) : boots === 'leather' ? (leather(l.bootCol)) : '#3a2c2a'
  const gloves: GearKind = l.gloves ?? (plate ? 'plate' : l.outfit === 'leather' || l.outfit === 'apron' ? 'leather' : 'none')
  const gloveTrim = l.gloveTrim ?? l.trim
  const handCol = gloves === 'plate' ? tone(gloveTrim, 0.95) : gloves === 'leather' ? (leather(l.gloveCol)) : gloves === 'cloth' ? (l.gloveCol ?? tone(l.top, 0.78)) : skeletal ? '#e8e2cf' : l.skin
  const browCol = skeletal ? DARK : tone(l.beard ?? (isHair(l.head) || l.style || l.head === 'crown' || l.head === 'goggles' || l.head === 'circlet' ? l.hair : '#3a2a22'), 0.55)
  return {
    fixed: '#ffffff',
    skin: l.skin,
    hair: l.hair,
    top: bare ? l.skin : l.top,
    bottom: l.bottom,
    trim: l.trim,
    legs: legCol,
    shin: shinCol,
    boot: bootCol,
    bootTrim,
    upper: bare || l.outfit === 'rags' ? l.skin : l.top,
    fore: bare || l.outfit === 'rags' || l.outfit === 'apron' || l.outfit === 'tunic' ? l.skin : l.top,
    hand: handCol,
    gloveTrim,
    metal: l.metal ?? '#c9d3e4',
    glow: l.glow ?? '#7ff4ff',
    iris: l.eye ?? '#7a4a2a',
    lid: tone(l.skin, 0.9),
    brow: browCol,
    cape: l.cape ?? l.top,
    headCol: l.headCol ?? l.hair,
    headTrim: l.headTrim ?? l.trim,
    beard: l.beard ?? l.hair,
    eyeGlow: l.eyeGlow ?? '#7dff8a',
    ribbon: l.ribbon ?? RIBBON,
    // A pink over green is only olive: a goblin's nose and ears take a rust red.
    blush: l.ears === 'goblin' ? mixHex(l.skin, '#c23a26', 0.74) : mixHex(l.skin, '#ff6a7a', l.fem ? 0.4 : 0.3),
    mouth: l.fierce ? '#3a141c' : l.fem ? '#8a2f40' : '#6a2a34',
    belt: l.outfit === 'leather' ? l.trim : LEATHER,
    gold: GOLD,
    wood: WOOD,
    leather: LEATHER,
    dark: DARK,
    skinLo: tone(l.skin, 0.86),
    // The gem eye: a dark stone with the iris in it, and the iris lit from below.
    eyeDark: mixHex(DARK, l.eye ?? '#7a4a2a', 0.22),
    irisLit: mixHex(l.eye ?? '#7a4a2a', '#ffffff', 0.18),
    wing: l.wings ?? l.skin,
    tailSkin: l.tail ?? l.skin,
    /** Plate that is worn (`kit.ts` gives it to every breastplate, pad, bracer and greave): not the blade's metal. */
    armor: l.metal ?? '#c9d3e4',
    // The hero's own shield (`rigs/shields.ts`).
    shFace: l.shield?.face ?? '#c9d3e4', shRim: l.shield?.rim ?? GOLD, shMark: l.shield?.mark ?? GOLD, shGem: l.shield?.gem ?? '#7ff4ff'
  }
}
