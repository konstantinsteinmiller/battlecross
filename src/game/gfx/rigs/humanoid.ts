import { SphereGeometry, type BufferGeometry } from 'three'
import type { ShieldLook } from './shields'
import { sceneQuality } from '../../engine/quality'
import {
  RigBuilder, blade, dome, ell, gradY, lathe, lens, limb, mixHex, rbox, rcone, rcyl, rod, sph, spike, stripUv, tone, torus, tube, xform,
  type Rig, type V3
} from '../kit'

/**
 * ─── The chibi humanoid (GDD §2.1) ───────────────────────────────────────────
 *
 * One parametric builder for the hero, every townsperson and every two-legged
 * monster: head 45 % of the height, torso 30 %, legs 25 %. Still a chibi, no
 * longer a doll: the limbs have elbows, knees and feet, the hands are mittens
 * with a thumb, the torso has a waist and shoulders and sits on a neck, the
 * face has brows, lids that blink, a nose, cheeks and a mouth that opens, the
 * hair has volume and a strand or two that swings, and the clothes are layered
 * by outfit (collar, sleeves, belt and buckle, boots, gloves, plates, a hood).
 *
 * Everything is rounded primitives merged into ONE skinned mesh plus one
 * outline hull: 3 draws a character. Vertex colours only, smooth normals.
 * Triangles: the hero ≤ ~3.2 k, a standard enemy ≤ ~2.2 k, and a leaner build
 * of both on a weak device (`sceneQuality() === 'low'`).
 *
 * The weapon hangs on its own `weapon` bone under the right hand (the off hand
 * item on `offhand`), authored along +Z from the grip, so a swing can let the
 * blade lead or lag the wrist and a trail knows where the tip is.
 */

export type HeadGear =
  | 'none' | 'short' | 'long' | 'spiky' | 'bun' | 'ponytail' | 'hood' | 'helm' | 'greathelm' | 'crown' | 'wizard' | 'bandana'
  | 'horns' | 'bald' | 'goggles' | 'skull' | 'cap' | 'leathercap' | 'circlet' | 'hat' | 'magehat' | 'skullmask'

/** Hand and foot gear, worn as its own layer over the body outfit. */
export type GearKind = 'none' | 'cloth' | 'leather' | 'plate'

export type Held =
  | 'none' | 'sword' | 'dagger' | 'greatsword' | 'axe' | 'hammer' | 'staff' | 'wand' | 'gun' | 'cannon' | 'club' | 'bow'
  | 'sling' | 'scythe' | 'flask'

export type OffHand = 'none' | 'shield' | 'tome' | 'orb' | 'syringe' | 'battery' | 'dagger' | 'gun'

export interface Look {
  skin: string
  /** Hair, or the colour of whatever is on the head. */
  hair: string
  head: HeadGear
  /** Outfit: top, legs, trim. */
  top: string
  bottom: string
  trim: string
  outfit: 'tunic' | 'robe' | 'plate' | 'leather' | 'rags' | 'bare' | 'apron'
  held: Held
  off: OffHand
  /** The hero's shield is the item's own (`shields.ts`); everybody else's the plain round one. */
  shield?: ShieldLook
  /** Weapon metal / wood, and its glow (staff orbs, guns). */
  metal?: string
  glow?: string
  ears?: 'none' | 'pointy' | 'goblin'
  /** Glowing eyes (demons, the dead, void things). */
  eyeGlow?: string
  /** Iris colour (default: a warm brown). */
  eye?: string
  cape?: string
  wings?: string
  tail?: string
  beard?: string
  /** Shoulder plates (knights, warlords). */
  pauldrons?: boolean
  /** A bulkier body (chiefs, giants, demons). */
  bulk?: number
  /** Ghostly: drawn see-through (summoned spirits). */
  ghost?: boolean
  /** A robe's hood, worn down on the shoulders (the head keeps its own gear). */
  cowl?: boolean
  /** The hero: built at the higher detail level. */
  hero?: boolean
  /** The hair worn UNDER head gear (a helmet, a hat): its fringe and nape show. */
  style?: HairStyle
  /** A foe's face (#74): brows drawn down over the inner corner, a scowl
   *  over the eye, fangs, no blush. Set on every enemy as its rig is made. */
  fierce?: boolean
  /** The hero's weapon quality (2..5, #277): the sword's blade grows with it and glows along its fuller. None: the plain blade. */
  edge?: number
  /** A girl's face (the girl hero, roadmap #71): lashes, finer arched brows,
   *  rosier lips and cheeks. Same head, same proportions. */
  fem?: boolean
  /** The tie of a ponytail (default: a red ribbon). */
  ribbon?: string
  /** The head gear's own colour and trim (default: `hair` and `trim`). */
  headCol?: string
  headTrim?: string
  /** The stone or leaf tucked into a mage hat's band (`magehat`): the item's tier colour, lit. Unset: the look's glow. */
  headGem?: string
  /** Gloves: 'none' is bare hands. Unset: whatever the body outfit implies. */
  gloves?: GearKind
  gloveTrim?: string
  /** Boots: 'none' is simple shoes. Unset: whatever the body outfit implies. */
  boots?: GearKind
  bootTrim?: string
  /** The leather of the gloves and boots, where an item has a colour of its own (the hero's gear). */
  gloveCol?: string
  bootCol?: string
  /** A badge on the chest: Sunford's sun, in this colour (the caravan's guards, #254 / #259). */
  emblem?: string
  /** The Void Warden's gear (owner, 2026-12-24): a crystal in the breastplate with glowing cracks, brass borders, a wine-red skirt, a chain
   *  across the chest, a ring of keys. */
  jailer?: boolean
}

/** 0 = a weak device, 1 = everybody, 2 = the hero. */
export type Detail = 0 | 1 | 2

const DARK = '#1b1626'
const LEATHER = '#4a3528'
const GOLD = '#d8ae4a'
const BRASS = '#a8823f'
const WINE = '#7a3044'
const VOID_LIGHT = '#c56bff'
const WOOD = '#8a5a34'

// Proportions at scale 1 (total height ~1.42 m).
const HIP_Y = 0.37
const THIGH = 0.165
const SHIN = 0.15
const WAIST_Y = 0.05
const NECK_Y = 0.385
export const HEAD_R = 0.31
/** Head centre above the head bone. */
export const CY = 0.27
const SHOULDER_X = 0.225
const SHOULDER_Y = 0.325
const UPPER = 0.135
const FORE = 0.125
const EYE_Y = CY - 0.03
const EYE_X = 0.118
const EYE_RY = 0.112

/** Leg segment lengths (the animation grounds the feet with them). */
export const LEG = { thigh: THIGH, shin: SHIN } as const

/**
 * How each weapon sits in a hanging hand: the rest rotation of the `weapon`
 * bone. Blades point forward and up; staves stand upright; guns and bows lie
 * along the forearm, so raising the arm aims them.
 */
const WEAPON_REST: Record<Held, V3> = {
  none: [Math.PI / 2, 0, 0], sword: [-0.5, 0, 0], dagger: [-0.35, 0, 0], greatsword: [-0.62, 0, 0], axe: [-0.5, 0, 0],
  hammer: [-0.5, 0, 0], club: [-0.5, 0, 0], staff: [-1.45, 0, 0], wand: [-0.6, 0, 0], scythe: [-1.45, 0, 0],
  gun: [1.2, 0, 0], cannon: [1.2, 0, 0], bow: [1.3, 0.3, -0.1], sling: [0.3, 0, 0], flask: [0.05, 0, 0]
}

const OFF_REST: Record<OffHand, V3> = {
  none: [0, 0, 0], shield: [0, 0, 0], tome: [-0.3, 0, 0], orb: [0, 0, 0], syringe: [-0.4, 0, 0], battery: [0, 0, 0],
  dagger: [-0.35, 0, 0], gun: [1.2, 0, 0]
}

// ─── Parts ───────────────────────────────────────────────────────────────────

/** The skull: a sphere with a jaw that narrows and cheeks that do not. Keeps
 *  the sphere's own normals (the change is too small for the ramp to see, and
 *  recomputing them would split the seam the hull is pushed along). */
export const headGeo = (ws: number, hs: number): BufferGeometry => {
  const g = new SphereGeometry(HEAD_R, ws, hs)
  const pos = g.attributes.position!
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    const y = pos.getY(i)
    let z = pos.getZ(i)
    const ny = y / HEAD_R
    if (ny < 0) {
      x *= 1 - 0.17 * Math.pow(-ny, 1.6)
      z *= 1 - 0.07 * -ny
    }
    x *= 1 + 0.05 * Math.exp(-((ny + 0.28) * (ny + 0.28)) / 0.07)
    if (z > HEAD_R * 0.55) z *= 0.975
    pos.setXYZ(i, x, y, z)
  }
  return stripUv(g)
}

/**
 * A blade is built flat, its width along X, and held turned a quarter round its own length: edge and guard lie along the weapon's
 * Y, in the plane of the forearm, as a hand closes round a hilt (the owner, 2026-12-24; they lay across it). So the edge leads
 * a cut as the axe's does, whose head was always on −Y.
 */
const EDGE_ON: V3 = [0, 0, Math.PI / 2]

const weaponParts = (b: RigBuilder, held: Held, metal: string, glowHex: string, q: Detail, edge = 0): void => {
  const w = 'weapon'
  const hi = q === 2
  const along: V3 = [Math.PI / 2, 0, 0]
  const steel = (g: BufferGeometry): BufferGeometry => gradY(g, tone(metal, 0.86), tone(metal, 1.1))
  switch (held) {
    case 'sword': {
      // A better sword is longer and broader, and a glowing strip runs through the blade along its fuller (#277). The strip is
      // thicker than the blade, so it shows on both faces and shares no face with it.
      const up = edge >= 2 ? Math.min(edge, 5) - 1 : 0
      const len = 0.5 * (1 + 0.16 * up)
      const wide = 0.085 * (1 + 0.1 * up)
      b.painted(w, steel(blade(len, wide, 0.03, 0.72, hi ? 8 : 6)), { p: [0, 0, 0.07], r: EDGE_ON })
      if (up) b.part(w, rbox(wide * 0.26, 0.052, len * 0.66, 0.6, 6, 4), glowHex, { p: [0, 0, 0.07 + len * 0.4], r: EDGE_ON, glow: true, outline: false })
      b.part(w, rbox(0.2, 0.05, 0.05, 0.6, 5, 3), GOLD, { p: [0, 0, 0.06], r: EDGE_ON })
      b.part(w, rod(0.024, 0.13), WOOD, { p: [0, 0, 0], r: along })
      b.part(w, sph(0.034, 5, 3), GOLD, { p: [0, 0, -0.07] })
      break
    }
    case 'dagger':
      b.painted(w, steel(blade(0.27, 0.07, 0.026, 0.6, 6)), { p: [0, 0, 0.05], r: EDGE_ON })
      b.part(w, rbox(0.12, 0.04, 0.04, 0.6, 4, 3), GOLD, { p: [0, 0, 0.045], r: EDGE_ON })
      b.part(w, rod(0.022, 0.1), LEATHER, { p: [0, 0, 0], r: along })
      break
    case 'greatsword':
      b.painted(w, steel(blade(0.84, 0.135, 0.04, 0.78, hi ? 8 : 6)), { p: [0, 0, 0.1], r: EDGE_ON })
      b.part(w, rbox(0.34, 0.065, 0.065, 0.6, 5, 3), GOLD, { p: [0, 0, 0.09], r: EDGE_ON })
      b.part(w, rod(0.028, 0.25), LEATHER, { p: [0, 0, -0.03], r: along })
      b.part(w, sph(0.045, 5, 3), GOLD, { p: [0, 0, -0.16] })
      break
    case 'axe':
      b.part(w, rod(0.026, 0.66), WOOD, { p: [0, 0, 0.2], r: along })
      // The edge faces the way the arm chops: weapon −Y.
      b.painted(w, steel(rbox(0.05, 0.3, 0.24, 0.5, 8, 5)), { p: [0, -0.12, 0.44] })
      b.part(w, spike(0.05, 0.14, 5), metal, { p: [0, 0.07, 0.45] })
      b.part(w, rbox(0.075, 0.09, 0.12, 0.6, 6, 4), tone(metal, 0.7), { p: [0, 0, 0.45] })
      break
    case 'hammer':
      b.part(w, rod(0.028, 0.68), WOOD, { p: [0, 0, 0.2], r: along })
      b.painted(w, steel(rbox(0.2, 0.36, 0.22, 0.42, 8, 6)), { p: [0, 0, 0.5] })
      b.part(w, rbox(0.215, 0.1, 0.235, 0.5, 6, 4), GOLD, { p: [0, 0, 0.5] })
      break
    case 'club':
      b.painted(w, gradY(rcone(0.04, 0.105, 0.56, 0.03, 7), tone(WOOD, 0.8), tone(WOOD, 1.1)), { p: [0, 0, 0.24], r: along })
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1
        b.part(w, spike(0.03, 0.07, 4), '#d8d2c4', { p: [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.42 - k * 0.05], r: [0, 0, a - Math.PI / 2] })
      }
      break
    case 'staff':
      // Its foot stands on the ground when the fist holds it at the chest (`anim.ts`, `holdStaff`).
      b.part(w, rod(0.024, STAFF_FOOT + 0.76), WOOD, { p: [0, 0, (0.76 - STAFF_FOOT) / 2], r: along })
      b.part(w, torus(0.085, 0.022, 3, 7), GOLD, { p: [0, 0, 0.8] })
      b.part(w, sph(0.07, 7, 5), glowHex, { p: [0, 0, 0.8], glow: true, outline: false })
      b.part(w, spike(0.04, 0.1, 4), GOLD, { p: [0, 0, 0.92], r: along })
      break
    case 'wand':
      b.part(w, rod(0.018, 0.36), '#e9e2ff', { p: [0, 0, 0.15], r: along })
      b.part(w, sph(0.05, 6, 5), glowHex, { p: [0, 0, 0.35], glow: true, outline: false })
      b.part(w, torus(0.03, 0.012, 4, 6), GOLD, { p: [0, 0, 0.03] })
      break
    case 'scythe':
      b.part(w, rod(0.024, 1.16), WOOD, { p: [0, 0, 0.26], r: along })
      // The blade hooks toward weapon −Y, the way the arm reaps.
      b.painted(w, steel(blade(0.52, 0.13, 0.03, 0.5, 6)), { p: [0, -0.02, 0.8], r: [1.95, 0, 0] })
      b.part(w, rbox(0.06, 0.08, 0.1, 0.6, 6, 4), tone(metal, 0.7), { p: [0, 0, 0.8] })
      break
    case 'gun':
      // Barrel along +Z, sights on +Y, the grip in the hand.
      b.part(w, rbox(0.075, 0.1, 0.3, 0.5, 6, 5), metal, { p: [0, 0.035, 0.13] })
      b.part(w, rod(0.028, 0.18), tone(metal, 0.7), { p: [0, 0.05, 0.32], r: along })
      b.part(w, rbox(0.055, 0.12, 0.065, 0.6, 6, 4), WOOD, { p: [0, -0.03, 0.01], r: [0.3, 0, 0] })
      b.part(w, sph(0.03, 5, 4), glowHex, { p: [0, 0.05, 0.4], glow: true, outline: false })
      b.part(w, rbox(0.085, 0.05, 0.1, 0.6, 6, 4), glowHex, { p: [0, 0.05, 0.1], glow: true, outline: false })
      break
    case 'cannon':
      b.part(w, rcyl(0.11, 0.56, 0.04, 8, 1), metal, { p: [0, 0.05, 0.26], r: along })
      b.part(w, tube(0.125, 0.125, 0.06, 8), GOLD, { p: [0, 0.05, 0.48], r: along })
      b.part(w, tube(0.125, 0.125, 0.06, 8), GOLD, { p: [0, 0.05, 0.1], r: along })
      b.part(w, sph(0.07, 6, 5), glowHex, { p: [0, 0.05, 0.55], glow: true, outline: false })
      b.part(w, rbox(0.05, 0.12, 0.06, 0.6, 6, 4), WOOD, { p: [0, -0.05, 0.02] })
      break
    case 'bow':
      // Limbs along ±Y (upright once the arm is raised), the belly toward +Z: a torus' arc turned so it is centred on its belly.
      b.painted(w, gradY(xform(torus(BOW_R, 0.024, 4, 14, BOW_HALF * 2), [0, 0, 0], [0, 0, Math.PI / 2 - BOW_HALF]), tone(WOOD, 0.85), tone(WOOD, 1.15)), { p: [0, 0, -BOW_R], r: [0, Math.PI / 2, Math.PI / 2] })
      b.part(w, rod(0.032, 0.13), LEATHER, { p: [0, 0, 0.01] })
      for (const s of [-1, 1]) b.part(w, sph(0.03, 6, 4), tone(WOOD, 0.7), { p: [0, s * BOW_TIP, BOW_BRACE] })
      // The string, a half from each tip to the nock point (`anim.ts` pulls them back with the drawing hand, #261).
      b.bone('strU', w, [0, BOW_TIP, BOW_BRACE])
      b.bone('strL', w, [0, -BOW_TIP, BOW_BRACE])
      b.part('strU', rod(0.011, BOW_TIP, 4), '#fff6e0', { p: [0, -BOW_TIP / 2, 0], outline: false })
      b.part('strL', rod(0.011, BOW_TIP, 4), '#fff6e0', { p: [0, BOW_TIP / 2, 0], outline: false })
      // The arrow on the string: nock at the bone, along +Z through the grip; the flying one leaves from here.
      b.bone('nock', w, [0, 0, BOW_BRACE])
      b.part('nock', rod(0.016, 0.62, 4), '#e2cf9e', { p: [0, 0, 0.31], r: [Math.PI / 2, 0, 0], outline: false })
      b.part('nock', rcone(0.038, 0.004, 0.11, 0.006, 5), '#dfe6f0', { p: [0, 0, 0.66], r: [Math.PI / 2, 0, 0] })
      b.part('nock', rbox(0.09, 0.01, 0.13, 0.3, 3, 3), '#d8402e', { p: [0, 0, 0.08], outline: false })
      // The quiver on the back, its mouth over the left shoulder (the drawing hand's), red fletchings standing out of it.
      b.part('torso', rcyl(0.055, 0.34, 0.02, 8, 1), LEATHER, { p: [-0.05, 0.2, -0.2], r: [-0.2, 0, -0.45] })
      for (const [x, z] of [[-0.12, -0.2], [-0.1, -0.24], [-0.14, -0.23]] as const) b.part('torso', rbox(0.04, 0.008, 0.07, 0.3, 3, 3), '#c23a2c', { p: [x, 0.39, z], r: [-0.2, 0, -0.45], outline: false })
      break
    case 'sling':
      b.part(w, rod(0.008, 0.2, 4), LEATHER, { p: [0, 0, 0.1], r: along, outline: false })
      b.part(w, sph(0.065, 6, 5), '#9a9a9a', { p: [0, 0, 0.2] })
      break
    case 'flask':
      // Held by its throat (the owner, 2026-12-24): the neck runs through the fist, the cork stands over the thumb and the belly
      // hangs below the hand, a little away from the wrist so a wide sleeve does not go into it.
      b.part(w, sph(0.085, 8, 6), glowHex, { p: [0, -0.025, -0.135], glow: true })
      b.part(w, rod(0.027, 0.17), '#d8e2ee', { p: [0, -0.004, 0.005], r: along })
      b.part(w, rod(0.034, 0.045), WOOD, { p: [0, 0, 0.105], r: along })
      break
    default:
      break
  }
}

const offParts = (b: RigBuilder, off: OffHand, metal: string, trim: string, glowHex: string, own?: ShieldLook): void => {
  const o = 'offhand'
  const along: V3 = [Math.PI / 2, 0, 0]
  const flatX: V3 = [0, 0, Math.PI / 2]
  switch (off) {
    case 'shield':
      // Strapped to the outside of the hand: its face is −X, so a forearm
      // brought across the body turns it to the front.
      if (own) [metal, trim] = [own.rim, own.face]
      b.painted(o, gradY(lathe([[0, -0.035], [0.27, -0.016], [0.27, 0.016], [0, 0.035]], 10), tone(metal, 0.9), tone(metal, 1.1)), { p: [-0.075, 0.04, 0.02], r: flatX })
      b.part(o, lathe([[0, -0.04], [0.17, -0.02], [0.17, 0.02], [0, 0.04]], 8), trim, { p: [-0.09, 0.04, 0.02], r: flatX })
      b.part(o, sph(0.065, 5, 4), own?.gem ?? '#ffe9a8', { p: [-0.135, 0.04, 0.02] })
      break
    // A book lies on the open palm and an orb floats over it (+X here is up from the palm: `PALM_ARM` in `clips.ts`).
    case 'tome':
      b.part(o, rbox(0.07, 0.26, 0.2, 0.5, 6, 4), trim, { p: [0.09, -0.05, 0.01] })
      // The pages show towards his right, the spine is on his left: it opens for reading from left to right.
      b.part(o, rbox(0.08, 0.22, 0.16, 0.5, 6, 4), '#f4ead2', { p: [0.09, -0.05, -0.02] })
      b.part(o, rbox(0.085, 0.07, 0.07, 0.6, 5, 4), GOLD, { p: [0.09, -0.05, 0.01] })
      break
    case 'orb':
      b.part(o, sph(0.1, 8, 6), glowHex, { p: [0.17, -0.03, 0], glow: true })
      b.part(o, torus(0.125, 0.016, 3, 8), GOLD, { p: [0.17, -0.03, 0], r: [0, Math.PI / 2, 0.25] })
      break
    case 'syringe':
      b.part(o, rod(0.04, 0.26, 6), '#d8e2ee', { p: [0, 0, 0.14], r: along })
      b.part(o, rod(0.03, 0.14), glowHex, { p: [0, 0, 0.14], r: along, glow: true, outline: false })
      b.part(o, spike(0.012, 0.1, 4), '#eef2fa', { p: [0, 0, 0.32], r: along })
      break
    case 'battery':
      b.part(o, rcyl(0.07, 0.2, 0.02, 7, 1), metal, { p: [0, 0.02, 0.1] })
      b.part(o, rcyl(0.055, 0.1, 0.02, 7, 1), glowHex, { p: [0, 0.04, 0.1], glow: true, outline: false })
      break
    case 'dagger':
      b.painted(o, gradY(blade(0.25, 0.065, 0.026, 0.6, 6), tone(metal, 0.86), tone(metal, 1.1)), { p: [0, 0, 0.05], r: EDGE_ON })
      b.part(o, rbox(0.11, 0.04, 0.04, 0.6, 4, 3), GOLD, { p: [0, 0, 0.045], r: EDGE_ON })
      b.part(o, rod(0.022, 0.1), LEATHER, { p: [0, 0, 0], r: along })
      break
    case 'gun':
      b.part(o, rbox(0.07, 0.09, 0.26, 0.5, 6, 5), metal, { p: [0, 0.03, 0.12] })
      b.part(o, rbox(0.05, 0.11, 0.06, 0.6, 6, 4), WOOD, { p: [0, -0.03, 0.01], r: [0.3, 0, 0] })
      b.part(o, sph(0.028, 5, 4), glowHex, { p: [0, 0.04, 0.27], glow: true, outline: false })
      break
    default:
      break
  }
}

export type HairStyle = 'short' | 'long' | 'spiky' | 'bun' | 'ponytail'
const isHair = (h: HeadGear): h is HairStyle => h === 'short' || h === 'long' || h === 'spiky' || h === 'bun' || h === 'ponytail'
/** The ponytail's tie, unless the look names one. */
const RIBBON = '#e0505e'

/** Head gear whose own swinging part (a plume, a hat's point, a hood's tip) takes the back hair bone. */
const GEAR_SWINGS: ReadonlySet<HeadGear> = new Set<HeadGear>(['hood', 'helm', 'greathelm', 'wizard', 'magehat', 'bandana'])

/**
 * A head of hair. `under` = worn under a hat or a helmet: only what shows is
 * built (the fringe over the brow, the hair at the nape), tucked in so it
 * cannot poke through the gear. `swing` false pins the back hair to the head
 * (the gear above it owns the swinging bone).
 */
/** How far back of the head's middle the hair dome is centred (a fuller crown behind than over the brow). */
export const HAIR_DOME_Z = -0.018
/**
 * The hair dome's radius at its vertices, for faces that stand at `face`: a faceted dome's flat faces sag inside its
 * vertices (by the half-angle of a segment around it and of a ring down it). Built at `face` itself the low tiers' 9
 * segments sagged 2 cm, and over the brow, where the dome is set back and the gap to the skin is a centimetre, the face
 * showed through the hair in tan wedges (the owner, 2026-12-15); the cutscenes' close-ups, at full detail, hid it.
 */
export const hairDomeR = (face: number, theta: number, seg: number, rings: number): number =>
  face / (Math.cos(Math.PI / seg) * Math.cos(theta / rings / 2))

/** How far a bare head's fringe lock's middle stands out of the hair dome, in rig metres. */
export const LOCK_PROUD = 0.012
/** A bare head's fringe lock's half-thickness, along the dome's radius. */
const LOCK_THICK = 0.035

const hairParts = (b: RigBuilder, style: HairStyle, c: string, q: Detail, under: boolean, swing: boolean, ribbon = RIBBON): void => {
  const lo = tone(c, 0.8)
  const hi = tone(c, 1.12)
  const cy = CY
  const seg = q === 2 ? 13 : q === 1 ? 11 : 9
  // The dome's radius, for the locks that lie on it (set by `cap`).
  let domeR = HEAD_R * 1.065
  const cap = (theta: number, tilt: number, grow = 1.065): void => {
    domeR = HEAD_R * grow
    if (under) return
    const rings = q === 2 ? 6 : 5
    b.painted('head', gradY(dome(hairDomeR(HEAD_R * grow, theta, seg, rings), theta, seg, rings), lo, hi), { p: [0, cy + 0.008, HAIR_DOME_Z], r: [tilt, 0, 0] })
  }
  /**
   * A clump of fringe over the brow (lower and flatter under a brim). Bare-headed it lies ON the dome: set out along the
   * dome's radius so a clear clump of it stands proud, with no ink of its own (the owner, 2026-12-15: "brownish outlines in
   * his hair" on the first level). Half buried, as it was, it met the dome at a glancing angle, and from the play camera,
   * where the screen-wide outline is thickest in metres, it showed as broken slivers ringed in ink; from a cutscene's close
   * camera it read as a fringe.
   */
  const lock = (x: number, y: number, z: number, rz: number, sx = 0.11, sy = 0.075): void => {
    if (under) {
      b.part('head', ell(sx, sy * 0.8, 0.045, 6, 3), hi, { p: [x, cy + y - 0.045, z + 0.012], r: [0.25, 0, rz] })
      return
    }
    const dx = x
    const dy = y - 0.008
    const dz = z - HAIR_DOME_Z
    const d = Math.hypot(dx, dy, dz)
    const k = (domeR + LOCK_PROUD) / d
    // Laid flat on the dome (its thin axis along the radius), turned in that plane by `rz`: a broad highlight from above
    // and from the front alike, never a plate seen edge-on.
    const ux = dx / d
    const uy = dy / d
    const uz = dz / d
    b.part('head', ell(sx, sy, LOCK_THICK, 6, 3), hi, { p: [dx * k, cy + 0.008 + dy * k, HAIR_DOME_Z + dz * k], r: [Math.atan2(-uy, uz), Math.asin(ux), rz], outline: false })
  }
  /** Back hair: on the swinging bone, or pinned at the same place. */
  const pivot: V3 = style === 'long' || style === 'ponytail' ? HAIR_B[style]! : style === 'bun' && !under ? HAIR_B.bun! : NAPE
  const back = (g: BufferGeometry, p: V3, r: V3 = [0, 0, 0], outline = true): void => {
    if (swing) b.painted('hairB', g, { p, r, outline })
    else b.painted('head', g, { p: [pivot[0] + p[0], pivot[1] + p[1], pivot[2] + p[2]], r, outline })
  }
  switch (style) {
    case 'short':
      cap(1.75, -0.3)
      lock(-0.13, 0.19, 0.215, 0.45)
      lock(0.03, 0.225, 0.245, -0.1, 0.12, 0.07)
      lock(0.17, 0.17, 0.18, -0.55, 0.1, 0.07)
      // A cowlick and a tuft at the nape: the strands that swing.
      if (!under) b.part('hairF', spike(0.055, 0.16, 4), hi, { p: [0, 0.06, 0], r: [0.5, 0, 0.2] })
      back(gradY(ell(0.2, 0.11, 0.1, 7, 4), lo, c), [0, -0.1, 0.02])
      break
    case 'long':
      cap(1.8, -0.3, 1.075)
      lock(-0.12, 0.2, 0.225, 0.4)
      lock(0.07, 0.215, 0.24, -0.3, 0.13, 0.07)
      // A curtain down the back, and two locks beside the face.
      back(gradY(ell(0.29, 0.3, 0.12, 9, 6), lo, c), [0, -0.27, 0])
      b.part(under ? 'head' : 'hairF', ell(0.055, 0.17, 0.06, 5, 4), c, { p: under ? [-0.275, cy - 0.1, 0.03] : [-0.275, -0.4, -0.03] })
      b.part(under ? 'head' : 'hairF', ell(0.055, 0.17, 0.06, 5, 4), c, { p: under ? [0.275, cy - 0.1, 0.03] : [0.275, -0.4, -0.03] })
      break
    case 'spiky':
      cap(1.6, -0.25, 1.05)
      if (!under) {
        for (let k = 0; k < 5; k++) {
          const a = (k - 2) * 0.42
          b.part(k % 2 ? 'hairF' : 'head', spike(0.08, 0.25, 5), hi, k % 2
            ? { p: [Math.sin(a) * 0.2, 0.02 + Math.cos(a) * 0.05, -0.12], r: [-0.2, 0, -a * 0.9] }
            : { p: [Math.sin(a) * 0.2, cy + 0.3 + Math.cos(a) * 0.05, -0.02], r: [-0.2, 0, -a * 0.9] })
        }
      }
      lock(-0.1, 0.2, 0.225, 0.5, 0.09, 0.07)
      lock(0.1, 0.2, 0.225, -0.5, 0.09, 0.07)
      back(gradY(spike(0.1, 0.2, 5), lo, c), [0, -0.08, -0.03], [-2.4, 0, 0])
      break
    case 'bun':
      cap(1.75, -0.3)
      lock(-0.1, 0.205, 0.235, 0.35)
      lock(0.1, 0.205, 0.235, -0.35)
      if (under) back(gradY(ell(0.2, 0.11, 0.1, 7, 4), lo, c), [0, -0.1, 0.02])
      else back(gradY(sph(0.125, 8, 6), c, hi), [0, 0.03, 0])
      b.part(under ? 'head' : 'hairF', ell(0.04, 0.13, 0.045, 5, 4), c, { p: under ? [-0.27, cy - 0.08, 0.03] : [-0.27, -0.38, -0.03] })
      b.part(under ? 'head' : 'hairF', ell(0.04, 0.13, 0.045, 5, 4), c, { p: under ? [0.27, cy - 0.08, 0.03] : [0.27, -0.38, -0.03] })
      break
    case 'ponytail': {
      // The girl hero (roadmap #71): a side-swept fringe and a high ponytail
      // tied with a ribbon that swings on the hair spring. Under a helmet the
      // tail still shows below its rim. (Kept lean: the hero's triangle
      // budget holds for her in the heaviest gear too.)
      cap(1.8, -0.3, 1.07)
      // Two broad locks sweep across the brow from her right.
      lock(-0.11, 0.2, 0.225, 0.5, 0.15, 0.075)
      lock(0.12, 0.185, 0.215, -0.15, 0.13, 0.068)
      // The tail hangs down and back from the tie: full near the top, a soft
      // point at the end.
      const tail = lathe([[0, -0.44], [0.045, -0.39], [0.095, -0.26], [0.1, -0.13], [0.07, -0.03], [0.045, 0]], q === 0 ? 5 : 6)
      back(gradY(tail, lo, hi), [0, -0.01, -0.02], [0.42, 0, 0])
      // The ribbon around its root, square to the tail.
      const tie = (g: BufferGeometry): BufferGeometry => gradY(g, tone(ribbon, 0.82), tone(ribbon, 1.12))
      back(tie(torus(0.052, 0.026, 3, 5)), [0, -0.005, -0.012], [-1.15, 0, 0], false)
      break
    }
  }
}

/**
 * What is on the head. A hair style is the head gear of the bare-headed; any
 * other kind is worn OVER the look's `style` of hair (when it has one), which
 * then shows only where the gear leaves it room: the fringe and the nape.
 */
const headGear = (b: RigBuilder, l: Look, q: Detail): void => {
  if (isHair(l.head)) { hairParts(b, l.head, l.hair, q, false, true, l.ribbon); return }
  // Legacy looks colour their gear with `hair`; a look with gear AND hair names the gear's colour.
  const c = l.headCol ?? l.hair
  const trim = l.headTrim ?? l.trim
  const lo = tone(c, 0.8)
  const hi = tone(c, 1.12)
  const cy = CY
  const bone = 'head'
  const seg = q === 2 ? 13 : q === 1 ? 11 : 9
  const under = (): void => { if (l.style) hairParts(b, l.style, l.hair, q, true, !GEAR_SWINGS.has(l.head), l.ribbon) }
  switch (l.head) {
    case 'hood':
      b.painted(bone, gradY(dome(HEAD_R * 1.17, 1.84, seg, 7), lo, hi), { p: [0, cy + 0.02, -0.04], r: [-0.56, 0, 0] })
      // The face sits in the hood's shadow; the point flops behind.
      b.part(bone, torus(HEAD_R * 1.02, 0.04, 3, 10, Math.PI * 1.25), hi, { p: [0, cy - 0.015, 0.09], r: [0.18, 0, -Math.PI * 0.125] })
      b.painted('hairB', gradY(spike(0.15, 0.26, 6), lo, c), { p: [0, 0.03, -0.06], r: [-1.1, 0, 0] })
      if (l.style) {
        // Only the fringe finds its way out of a hood.
        b.part(bone, ell(0.1, 0.055, 0.045, 6, 4), tone(l.hair, 1.1), { p: [-0.1, cy + 0.15, 0.25], r: [0.25, 0, 0.45] })
        b.part(bone, ell(0.1, 0.055, 0.045, 6, 4), tone(l.hair, 1.1), { p: [0.11, cy + 0.14, 0.24], r: [0.25, 0, -0.5] })
      }
      break
    case 'helm':
      // Open-faced: a skull cap, a brow band with a nasal, cheek guards. The face stays in view.
      b.painted(bone, gradY(dome(HEAD_R * 1.1, 1.72, seg, 6), lo, hi), { p: [0, cy + 0.02, -0.01], r: [-0.22, 0, 0] })
      b.part(bone, rbox(0.5, 0.06, 0.07, 0.6, 6, 3), trim, { p: [0, cy + 0.115, 0.285] })
      b.part(bone, rbox(0.05, 0.17, 0.05, 0.6, 4, 3), hi, { p: [0, cy + 0.035, 0.315] })
      b.mirror((s) => { b.part(bone, rbox(0.07, 0.25, 0.2, 0.55, 5, 3), c, { p: [s * 0.3, cy - 0.08, 0.04] }) })
      // The crest is a plume: it swings.
      b.painted('hairB', gradY(ell(0.045, 0.15, 0.2, 5, 4), tone(trim, 0.8), tone(trim, 1.15)), { p: [0, 0.1, 0.02] })
      under()
      break
    case 'greathelm':
      b.painted(bone, gradY(sph(HEAD_R * 1.12, seg, 9), lo, hi), { p: [0, cy, 0] })
      b.part(bone, rbox(0.42, 0.07, 0.08, 0.6, 7, 4), DARK, { p: [0, cy + 0.02, 0.3], outline: false })
      b.part(bone, rbox(0.06, 0.26, 0.07, 0.6, 5, 4), hi, { p: [0, cy - 0.1, 0.325] })
      b.mirror((s) => {
        b.part(bone, spike(0.055, 0.3, 5), l.jailer ? hi : trim, { p: [s * 0.2, cy + 0.36, 0], r: [0, 0, -s * 0.5] })
        if (l.eyeGlow) b.part(bone, sph(0.032, 5, 4), l.eyeGlow, { p: [s * 0.1, cy + 0.02, 0.325], glow: true, outline: false })
      })
      if (l.jailer) b.part(bone, rbox(0.41, 0.06, 0.09, 0.5, 5, 3), trim, { p: [0, cy + 0.09, 0.305] })
      b.painted('hairB', gradY(ell(0.04, 0.2, 0.16, 6, 5), tone(l.jailer ? hi : trim, 0.8), tone(l.jailer ? hi : trim, 1.15)), { p: [0, 0.06, -0.08] })
      break
    case 'crown':
      // A bald head (hair the skin's colour: the Goblin King) gets no hair: its dome stood up inside the ring, and from the high
      // camera the crown read green (owner, 2026-12-17).
      if (l.hair !== l.skin) hairParts(b, l.style ?? 'short', l.hair, q, false, true, l.ribbon)
      b.part(bone, tube(0.225, 0.2, 0.1, 10), '#ffd24a', { p: [0, cy + 0.32, 0] })
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2
        b.part(bone, spike(0.042, 0.12, 4), '#ffd24a', { p: [Math.sin(a) * 0.215, cy + 0.41, Math.cos(a) * 0.215] })
      }
      b.part(bone, sph(0.036, 5, 4), '#ff4a6a', { p: [0, cy + 0.325, 0.215], glow: true, outline: false })
      break
    case 'circlet':
      // A band across the brow over a full head of hair, with a stone at the front.
      hairParts(b, l.style ?? 'short', l.hair, q, false, true, l.ribbon)
      b.part(bone, torus(HEAD_R * 1.045, 0.026, 3, 12), c, { p: [0, cy + 0.15, -0.01], r: [Math.PI / 2 - 0.2, 0, 0] })
      b.part(bone, spike(0.04, 0.09, 4), c, { p: [0, cy + 0.245, 0.29], r: [0.35, 0, 0] })
      b.part(bone, sph(0.034, 5, 4), l.glow ?? trim, { p: [0, cy + 0.2, 0.305], glow: true, outline: false })
      break
    case 'wizard':
      b.part(bone, lathe([[0, -0.02], [0.45, -0.008], [0.45, 0.008], [0, 0.02]], 11), c, { p: [0, cy + 0.2, 0], r: [-0.08, 0, 0] })
      b.painted(bone, gradY(lathe([[0.27, -0.13], [0.135, 0.13], [0, 0.14]], 9), lo, c), { p: [0, cy + 0.33, -0.02], r: [-0.14, 0, 0] })
      b.part(bone, tube(0.275, 0.262, 0.07, 10), trim, { p: [0, cy + 0.25, -0.01], r: [-0.1, 0, 0] })
      // The point of the hat flops.
      b.painted('hairB', gradY(spike(0.135, 0.32, 7), c, hi), { p: [0, 0.15, 0], r: [-0.25, 0, 0] })
      b.part('hairB', sph(0.04, 5, 4), trim, { p: [0, 0.31, -0.045] })
      under()
      break
    case 'magehat': {
      // A mage's pointed hat (owner, 2026-12-12: the uncommon hat of the first level showed as the traveller's hat; "as cute as Vivi's"):
      // far too big for the head, a wide soft brim that droops all round, a tall cone that folds over backward halfway up and hangs its
      // tip, a broad band with a buckle, a patch sewn on. Felt in the item's colour, the band in its accent, and in the band the leaf
      // (or stone) of its tier, lit. Tipped back so the face shows under the brim; the cone above the fold swings (`hairB`).
      const tx = MAGE_HAT_TILT[0]
      const tz = MAGE_HAT_TILT[2]
      /** A point of the hat (x across, y up its axis, z forward) in the head's space. */
      const at = (x: number, y: number, z: number): V3 => {
        const x1 = x * Math.cos(tz) - y * Math.sin(tz)
        const y1 = x * Math.sin(tz) + y * Math.cos(tz)
        return [x1 + MAGE_HAT_AT[0], y1 * Math.cos(tx) - z * Math.sin(tx) + MAGE_HAT_AT[1], y1 * Math.sin(tx) + z * Math.cos(tx) + MAGE_HAT_AT[2]]
      }
      const gem = l.headGem ?? l.glow ?? trim
      // The brim: thick felt, drooping toward its edge, a rolled rim.
      b.painted(bone, gradY(lathe([[0, -0.014], [0.46, -0.05], [0.56, -0.115], [0.585, -0.1], [0.45, -0.012], [0, 0.03]], 9), lo, c), { p: at(0, 0, 0), r: MAGE_HAT_TILT })
      // The cone's lower half, a little crumpled (wider at its foot than the head).
      b.painted(bone, gradY(lathe([[0.315, 0], [0.3, 0.09], [0.225, 0.25], [0.175, 0.315], [0, 0.325]], 8), lo, hi), { p: at(0, 0.02, -0.01), r: MAGE_HAT_TILT })
      // The band and its buckle.
      b.part(bone, tube(0.318, 0.332, 0.085, 9), trim, { p: at(0, 0.075, -0.01), r: MAGE_HAT_TILT })
      b.part(bone, rbox(0.105, 0.105, 0.04, 0.35, 3, 2), GOLD, { p: at(0.03, 0.078, 0.325), r: [tx, 0.09, tz] })
      // The leaf tucked into the band, on the side the fold leans away from.
      b.part(bone, ell(0.032, 0.085, 0.018, 5, 3), gem, { p: at(-0.2, 0.15, 0.265), r: [tx - 0.3, -0.65, tz + 0.5], glow: true, outline: false })
      // A patch sewn on the cone.
      b.part(bone, rbox(0.1, 0.09, 0.03, 0.3, 3, 2), tone(c, 1.28), { p: at(0.17, 0.21, 0.165), r: [tx - 0.5, 0.8, tz], outline: false })
      // Above the fold: the cone leans back, breaks, and its tip hangs behind.
      b.painted('hairB', gradY(lathe([[0.18, -0.03], [0.17, 0.05], [0.13, 0.2], [0.07, 0.25], [0, 0.255]], 7), c, hi), { p: [0, 0, 0], r: [tx - 0.62, 0, 0.1] })
      b.painted('hairB', gradY(spike(0.125, 0.4, 6), hi, c), { p: [0.025, 0.07, -0.27], r: [-2.05, 0, 0.12] })
      under()
      break
    }
    case 'hat':
      // A traveller's hat: a wide brim turned up at one side, a low crown, a band and a feather.
      b.part(bone, lathe([[0, -0.018], [0.43, -0.008], [0.43, 0.008], [0, 0.018]], 11), c, { p: [0, cy + 0.205, -0.01], r: [-0.1, 0, 0.07] })
      b.painted(bone, gradY(lathe([[0.262, -0.1], [0.215, 0.06], [0.15, 0.1], [0, 0.11]], 9), lo, hi), { p: [0, cy + 0.31, -0.02], r: [-0.1, 0, 0] })
      b.part(bone, tube(0.268, 0.262, 0.055, 10), trim, { p: [0, cy + 0.245, -0.015], r: [-0.1, 0, 0] })
      b.painted(bone, gradY(ell(0.03, 0.17, 0.06, 5, 4), tone(trim, 0.9), '#ffffff'), { p: [0.24, cy + 0.36, -0.08], r: [-0.5, 0, -0.5] })
      under()
      break
    case 'cap':
      b.painted(bone, gradY(dome(HEAD_R * 1.085, 1.6, seg, 5), lo, hi), { p: [0, cy + 0.03, -0.01], r: [-0.15, 0, 0] })
      b.part(bone, rbox(0.34, 0.045, 0.22, 0.6, 7, 4), c, { p: [0, cy + 0.14, 0.33], r: [0.25, 0, 0] })
      b.part(bone, sph(0.035, 5, 4), hi, { p: [0, cy + 0.36, -0.06] })
      if (l.style) under()
      else b.painted('hairB', gradY(ell(0.2, 0.1, 0.1, 7, 4), tone(c, 0.6), tone(c, 0.75)), { p: [0, -0.1, 0.02] })
      break
    case 'leathercap':
      // A stitched leather cap with ear flaps, a seam over the crown and a stud.
      b.painted(bone, gradY(dome(HEAD_R * 1.08, 1.68, seg, 6), lo, hi), { p: [0, cy + 0.02, -0.015], r: [-0.26, 0, 0] })
      b.part(bone, rbox(0.045, 0.05, 0.6, 0.6, 4, 5), tone(c, 1.3), { p: [0, cy + 0.305, -0.03], r: [-0.26, 0, 0] })
      b.part(bone, torus(HEAD_R * 1.065, 0.028, 3, 9, Math.PI * 1.1), trim, { p: [0, cy + 0.13, 0.0], r: [Math.PI / 2 - 0.26, 0, -Math.PI * 0.05] })
      b.mirror((s) => {
        b.painted(bone, gradY(ell(0.045, 0.13, 0.11, 4, 3), lo, c), { p: [s * 0.305, cy - 0.06, 0.0] })
        b.part(bone, sph(0.022, 4, 3), GOLD, { p: [s * 0.335, cy - 0.13, 0.02] })
      })
      under()
      break
    case 'bandana':
      b.painted(bone, gradY(dome(HEAD_R * 1.055, 1.5, seg, 5), lo, hi), { p: [0, cy + 0.02, -0.01], r: [-0.2, 0, 0] })
      b.part(bone, sph(0.05, 5, 4), c, { p: [0.14, cy + 0.14, -0.27] })
      b.part('hairB', ell(0.045, 0.13, 0.03, 5, 4), c, { p: [-0.03, -0.1, 0], r: [0, 0, 0.25] })
      b.part('hairB', ell(0.04, 0.11, 0.03, 5, 4), hi, { p: [0.05, -0.08, -0.01], r: [0, 0, -0.3] })
      under()
      break
    case 'horns':
      for (const s of [-1, 1] as const) {
        b.painted(bone, gradY(spike(0.08, 0.36, 6), lo, hi), { p: [s * 0.22, cy + 0.3, 0.02], r: [0.2, 0, -s * 0.55] })
      }
      break
    case 'goggles':
      // Hair of its own (the look's colour), goggles pushed up on the brow.
      hairParts(b, l.style ?? 'spiky', l.hair, q, false, true, l.ribbon)
      b.part(bone, tube(HEAD_R * 1.09, HEAD_R * 1.09, 0.05, 10), LEATHER, { p: [0, cy + 0.13, -0.01], r: [-0.3, 0, 0] })
      b.mirror((s) => {
        b.part(bone, torus(0.082, 0.026, 3, 7), '#b9c4d6', { p: [s * 0.115, cy + 0.185, 0.262], r: [0.3, s * 0.3, 0] })
        b.part(bone, lens(0.062, 0.062, 0.03, 5, 4), l.glow ?? '#7ff4ff', { p: [s * 0.115, cy + 0.185, 0.262], r: [-0.3, s * 0.3, 0], glow: true, outline: false })
      })
      break
    case 'skullmask': {
      // A bone-white skull mask over the face, the look's own hair round it (the second archer over the first level's bridge).
      // Modelled as a skull's face: a plate over the face, a brow ridge, two deep sockets, cheekbones, a heart-shaped nose
      // hole, a row of teeth over a dark gap, and a crack over one brow. Every raised piece stands 1.5 cm or more off the
      // plate, never in its surface (z-fighting, `zfight.test.ts`).
      hairParts(b, l.style ?? 'short', l.hair, q, false, true, l.ribbon)
      const BONE_HI = '#ece6d6', BONE_LO = '#d3c9b2', HOLE = '#231a1c'
      b.part(bone, ell(HEAD_R * 0.95, HEAD_R * 0.84, HEAD_R * 0.5, 12, 9), BONE_HI, { p: [0, cy, HEAD_R * 0.56] })
      // The brow ridge, one bar across the forehead.
      b.part(bone, ell(0.215, 0.042, 0.06, 10, 6), BONE_LO, { p: [0, cy + 0.125, 0.3] })
      b.mirror((sd) => {
        // A socket: dark, wide, a little slanted towards the nose.
        b.part(bone, ell(0.078, 0.068, 0.04, 8, 6), HOLE, { p: [sd * 0.1, cy + 0.05, 0.3], r: [0, 0, sd * -0.22], outline: false })
        // A cheekbone under it.
        b.part(bone, ell(0.055, 0.034, 0.042, 7, 5), BONE_LO, { p: [sd * 0.168, cy - 0.03, 0.285] })
        // One half of the nose hole: two leaning drops make the heart.
        b.part(bone, ell(0.02, 0.036, 0.02, 5, 4), HOLE, { p: [sd * 0.017, cy - 0.04, 0.326], r: [0, 0, sd * 0.38], outline: false })
      })
      // The teeth: a dark gap, five teeth in front of it.
      b.part(bone, rbox(0.17, 0.045, 0.03, 0.4, 6, 4), HOLE, { p: [0, cy - 0.125, 0.305], outline: false })
      for (let i = -2; i <= 2; i++) {
        b.part(bone, rbox(0.026, 0.04, 0.022, 0.35, 4, 3), BONE_HI, { p: [i * 0.032, cy - 0.125, 0.327], outline: false })
      }
      // A crack over the left brow (not on the low tier).
      if (q > 0) b.part(bone, rod(0.007, 0.085, 4), HOLE, { p: [0.07, cy + 0.19, 0.276], r: [-0.5, 0, 0.45], outline: false })
      break
    }
    default:
      break
  }
}

const hasFace = (l: Look): boolean => l.head !== 'greathelm'

/** Where the swinging part of each head's hair (or plume, or hat point) hinges. */
const NAPE: V3 = [0, CY - 0.05, -0.27]
/** The mage hat's seat on the head (the middle of its brim) and its tilt: back, and a little to one side. */
const MAGE_HAT_AT: V3 = [0, CY + 0.2, -0.03]
const MAGE_HAT_TILT: V3 = [-0.24, 0, 0.06]
/** Where its cone folds (0.3 up its axis), in the head's space: the hinge of the part that swings. */
const MAGE_HAT_FOLD: V3 = [
  MAGE_HAT_AT[0] - 0.3 * Math.sin(MAGE_HAT_TILT[2]),
  MAGE_HAT_AT[1] + 0.3 * Math.cos(MAGE_HAT_TILT[2]) * Math.cos(MAGE_HAT_TILT[0]),
  MAGE_HAT_AT[2] + 0.3 * Math.cos(MAGE_HAT_TILT[2]) * Math.sin(MAGE_HAT_TILT[0])
]
const HAIR_B: Partial<Record<HeadGear, V3>> = {
  long: [0, CY + 0.02, -0.26], bun: [0, CY + 0.3, -0.13], ponytail: [0, CY + 0.16, -0.285], hood: [0, CY + 0.25, -0.24], helm: [0, CY + 0.33, -0.05],
  greathelm: [0, CY + 0.33, -0.05], wizard: [0, CY + 0.44, -0.05], magehat: MAGE_HAT_FOLD, bandana: [0, CY + 0.14, -0.3]
}

/**
 * Build a chibi humanoid. Bones: root, hips, torso, neck, head, the face
 * (browL/R, lids, mouth), hairF, hairB, armL/R → foreL/R → handL/R, weapon
 * (right hand), offhand (left hand), legL/R → shinL/R → footL/R, plus cape,
 * cape2, tail and wingL/R when the look has them.
 */
export const buildHumanoid = (l: Look, detail?: Detail): Rig => {
  const q: Detail = detail ?? (sceneQuality() === 'low' ? 0 : l.hero ? 2 : 1)
  const k = l.bulk ?? 1
  /** Limbs thicken less than the trunk does. */
  const kl = 1 + (k - 1) * 0.7
  const skeletal = l.head === 'skull'
  const face = hasFace(l)
  const bare = l.outfit === 'bare'
  const robe = l.outfit === 'robe'
  const plate = l.outfit === 'plate'
  /** Radial segments of a limb, by detail. */
  const R = q === 2 ? 8 : q === 1 ? 7 : 6
  /** Rings in a limb's rounded ends. */
  const CS = q === 2 ? 2 : 1
  const metal = l.metal ?? '#c9d3e4'
  const glowHex = l.glow ?? '#7ff4ff'
  const skin = l.skin
  const skinLo = tone(skin, 0.86)

  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('hips', 'root', [0, HIP_Y, 0])
  b.bone('torso', 'hips', [0, WAIST_Y, 0])
  b.bone('neck', 'torso', [0, NECK_Y, 0])
  b.bone('head', 'neck', [0, 0.035, 0])
  if (face) {
    b.mirror((s, t) => { b.bone('brow' + t, 'head', [s * EYE_X, EYE_Y + EYE_RY + 0.045, 0.268]) })
    b.bone('lids', 'head', [0, EYE_Y + EYE_RY, 0.25])
    b.bone('mouth', 'head', [0, CY - 0.165, 0.272])
  }
  b.bone('hairF', 'head', [0, CY + HEAD_R * 0.97, 0.06])
  b.bone('hairB', 'head', HAIR_B[l.head] ?? ((l.style === 'long' || l.style === 'ponytail') && !GEAR_SWINGS.has(l.head) ? HAIR_B[l.style]! : NAPE))
  b.mirror((s, t) => {
    b.bone('arm' + t, 'torso', [s * SHOULDER_X * k, SHOULDER_Y, 0])
    b.bone('fore' + t, 'arm' + t, [0, -UPPER, 0])
    b.bone('hand' + t, 'fore' + t, [0, -FORE, 0])
    b.bone('leg' + t, 'hips', [s * 0.095 * k, 0, 0])
    b.bone('shin' + t, 'leg' + t, [0, -THIGH, 0])
    b.bone('foot' + t, 'shin' + t, [0, -SHIN, 0])
  })
  b.bone('weapon', 'handR', [0, -0.05, 0.015], WEAPON_REST[l.held])
  b.bone('offhand', 'handL', [0, -0.05, 0.015], OFF_REST[l.off])
  if (l.cape) {
    b.bone('cape', 'torso', [0, 0.35, -0.13 * k])
    b.bone('cape2', 'cape', [0, -0.3, 0])
  }
  if (l.tail) b.bone('tail', 'hips', [0, 0.05, -0.16])
  if (l.wings) b.mirror((s, t) => { b.bone('wing' + t, 'torso', [s * 0.1, 0.3, -0.16]) })

  // ── Legs: thigh, shin, foot ──
  const unshod = bare || l.outfit === 'rags'
  /** Foot gear: its own layer when the look names one, else what the outfit implies. */
  const boots: GearKind | 'bare' = l.boots ?? (unshod ? 'bare' : plate ? 'plate' : robe ? 'cloth' : 'leather')
  const bootTrim = l.bootTrim ?? l.trim
  const legCol = unshod ? skin : l.bottom
  const shinCol = boots === 'plate' ? tone(bootTrim, 0.92) : boots === 'cloth' ? tone(l.bottom, 0.72) : boots === 'leather' ? tone(l.bootCol ?? LEATHER, 1.12) : legCol
  const bootCol = boots === 'bare' ? skin : boots === 'plate' ? bootTrim : boots === 'cloth' ? tone(l.bottom, 0.6) : boots === 'leather' ? (l.bootCol ?? LEATHER) : '#3a2c2a'
  const thin = skeletal ? 0.6 : 1
  b.mirror((_s, t) => {
    b.painted('leg' + t, gradY(limb(0.094 * kl * thin, 0.074 * kl * thin, THIGH, R, CS), tone(legCol, 0.9), legCol), {})
    b.painted('shin' + t, gradY(limb(0.07 * kl * thin, 0.058 * kl * thin, SHIN, R, 1), tone(shinCol, 0.86), shinCol), {})
    // A boot with a toe: longer forward than back, flat underneath.
    b.painted('foot' + t, gradY(rbox(0.13 * kl, 0.088, 0.225, 0.55, q === 2 ? 8 : 6, q === 2 ? 5 : 4), tone(bootCol, 0.8), bootCol), { p: [0, -0.011, 0.045] })
    if (boots === 'leather') {
      // The boot's cuff, turned down over the shin, with a band of the tier's colour.
      b.part('shin' + t, tube(0.084 * kl, 0.072 * kl, 0.05, R), tone(LEATHER, 1.45), { p: [0, -0.02, 0] })
      if (q > 0) b.part('shin' + t, tube(0.073 * kl, 0.07 * kl, 0.022, R), bootTrim, { p: [0, -0.065, 0] })
    } else if (boots === 'cloth') {
      b.part('shin' + t, tube(0.076 * kl, 0.072 * kl, 0.03, R), bootTrim, { p: [0, -0.012, 0] })
    } else if (boots === 'plate') {
      // A greave with a knee cop, and a ridge down the sabaton.
      b.part('shin' + t, sph(0.064 * kl, 5, 3), tone(bootTrim, 1.15), { p: [0, 0.0, 0.035] })
      if (q === 2) {
        b.part('shin' + t, tube(0.076 * kl, 0.07 * kl, 0.03, R), tone(bootTrim, 1.2), { p: [0, -SHIN + 0.05, 0] })
        b.part('foot' + t, rbox(0.045, 0.05, 0.2, 0.6, 5, 4), tone(bootTrim, 1.25), { p: [0, 0.028, 0.06] })
      }
    }
  })

  // ── Hips and torso: a waist between them, so the two can twist apart ──
  const topCol = bare ? skin : l.top
  const pelvisCol = l.bottom
  b.painted('hips', gradY(ell(0.17 * k, 0.115, 0.14 * k, q === 2 ? 10 : 8, q === 2 ? 6 : 5), tone(pelvisCol, 0.85), pelvisCol), { p: [0, 0.0, 0] })
  const trunk = (): BufferGeometry => lathe([
    [0, -0.03], [0.148 * k, -0.03], [0.156 * k, 0.03], [0.186 * k, 0.15], [0.202 * k, 0.26], [0.168 * k, 0.335], [0.085, 0.385], [0, 0.39]
  ], q === 2 ? 11 : q === 1 ? 9 : 8)
  if (skeletal) {
    // A ribcage: a narrow chest with dark gaps between the ribs.
    b.part('torso', ell(0.15, 0.17, 0.11, 9, 6), skin, { p: [0, 0.22, 0] })
    b.part('torso', rcyl(0.03, 0.2, 0.01, 6, 1), skin, { p: [0, 0.06, -0.02] })
    for (let i = 0; i < 3; i++) b.part('torso', rbox(0.2, 0.022, 0.03, 0.5, 6, 3), DARK, { p: [0, 0.16 + i * 0.065, 0.1], outline: false })
  } else {
    b.painted('torso', gradY(trunk(), tone(topCol, 0.84), tone(topCol, 1.04)), { s: [1, 1, 0.8] })
  }

  switch (l.outfit) {
    case 'robe': {
      // The skirt hangs from the hips; the legs walk under it.
      b.painted('hips', gradY(lathe([[0.31 * k, -0.33], [0.275 * k, -0.2], [0.2 * k, -0.02], [0.158 * k, 0.07]], q === 0 ? 9 : 12), tone(l.top, 0.74), tone(l.top, 0.98)), { s: [1, 1, 0.86] })
      b.part('hips', tube(0.318 * k, 0.312 * k, 0.045, q === 0 ? 9 : 12), l.trim, { p: [0, -0.305, 0], s: [1, 1, 0.86] })
      // A sash, and a stripe down the front.
      b.part('hips', tube(0.172 * k, 0.166 * k, 0.06, 10), l.trim, { p: [0, 0.06, 0], s: [1, 1, 0.82] })
      b.part('hips', ell(0.03, 0.09, 0.02, 5, 4), l.trim, { p: [0.03, -0.04, 0.165 * k], r: [-0.25, 0, 0] })
      b.part('torso', rbox(0.055, 0.3, 0.03, 0.5, 5, 4), l.trim, { p: [0, 0.2, 0.152 * k], r: [-0.07, 0, 0] })
      if (l.cowl || l.head === 'hood') b.part('torso', torus(0.15, 0.05, 4, 8), tone(l.head === 'hood' ? (l.headCol ?? l.hair) : l.top, 0.9), { p: [0, 0.37, -0.02], r: [Math.PI / 2 - 0.25, 0, 0] })
      else b.part('torso', tube(0.1, 0.125, 0.05, 8), l.trim, { p: [0, 0.375, 0.0] })
      break
    }
    case 'plate': {
      // Breastplate, gorget, a skirt of plates, a belt.
      b.painted('torso', gradY(ell(0.2 * k, 0.17, 0.125, 8, 5), tone(l.trim, 0.9), tone(l.trim, 1.18)), { p: [0, 0.225, 0.075] })
      if (q === 2) b.part('torso', ell(0.035, 0.1, 0.02, 4, 3), tone(l.trim, 1.3), { p: [0, 0.24, 0.195] })
      b.part('torso', tube(0.105, 0.135, 0.06, 8), l.trim, { p: [0, 0.378, 0] })
      b.painted('hips', gradY(lathe([[0.215 * k, -0.105], [0.19 * k, -0.02], [0.16 * k, 0.07]], 10), tone(l.jailer ? WINE : l.trim, 0.8), l.jailer ? WINE : l.trim), { s: [1, 1, 0.84] })
      b.part('hips', tube(0.168 * k, 0.164 * k, 0.05, 10), LEATHER, { p: [0, 0.055, 0], s: [1, 1, 0.83] })
      b.part('hips', rbox(0.065, 0.06, 0.03, 0.6, 4, 3), GOLD, { p: [0, 0.055, 0.137 * k] })
      break
    }
    case 'apron': {
      b.part('torso', rbox(0.26 * k, 0.3, 0.05, 0.5, 7, 5), l.trim, { p: [0, 0.16, 0.145 * k], r: [-0.06, 0, 0] })
      b.part('hips', rbox(0.3 * k, 0.24, 0.05, 0.5, 7, 5), l.trim, { p: [0, -0.06, 0.135 * k], r: [0.08, 0, 0] })
      b.part('hips', tube(0.172 * k, 0.168 * k, 0.045, 10), tone(l.trim, 0.7), { p: [0, 0.06, 0], s: [1, 1, 0.83] })
      b.part('torso', tube(0.095, 0.12, 0.04, 8), tone(l.trim, 0.7), { p: [0, 0.37, 0.01], r: [-0.3, 0, 0] })
      break
    }
    case 'rags': {
      // A torn vest over bare skin, a loincloth, wraps.
      b.part('hips', lathe([[0.21 * k, -0.1], [0.185 * k, 0], [0.16 * k, 0.06]], 9), l.bottom, { s: [1, 1, 0.84] })
      b.part('hips', tube(0.168 * k, 0.164 * k, 0.04, 9), l.trim, { p: [0, 0.055, 0], s: [1, 1, 0.83] })
      b.part('torso', ell(0.075, 0.18, 0.04, 5, 4), tone(l.top, 0.75), { p: [-0.07 * k, 0.21, 0.135 * k], r: [0, 0, 0.5] })
      break
    }
    case 'bare': {
      if (!skeletal) {
        b.part('hips', lathe([[0.2 * k, -0.09], [0.185 * k, 0], [0.16 * k, 0.06]], 9), l.bottom, { s: [1, 1, 0.84] })
        b.part('hips', tube(0.168 * k, 0.164 * k, 0.04, 9), l.trim, { p: [0, 0.055, 0], s: [1, 1, 0.83] })
        // A chest that reads as muscle: a lighter plate of it.
        b.part('torso', ell(0.15 * k, 0.1, 0.05, 7, 4), tone(skin, 1.1), { p: [0, 0.25, 0.12 * k], outline: false })
      }
      break
    }
    default: {
      // Tunic and leather: a skirt of the tunic under a belt with a buckle.
      b.painted('hips', gradY(lathe([[0.215 * k, -0.105], [0.195 * k, -0.02], [0.16 * k, 0.07]], 10), tone(l.top, 0.78), tone(l.top, 0.94)), { s: [1, 1, 0.84] })
      b.part('hips', tube(0.17 * k, 0.166 * k, 0.05, 10), l.outfit === 'leather' ? tone(l.trim, 1.0) : LEATHER, { p: [0, 0.055, 0], s: [1, 1, 0.83] })
      b.part('hips', rbox(0.065, 0.06, 0.03, 0.6, 4, 3), GOLD, { p: [0, 0.055, 0.139 * k] })
      // A collar, open at the throat.
      b.part('torso', tube(0.1, 0.125, 0.05, 8), tone(l.top, 1.2), { p: [0, 0.372, 0.005], r: [-0.2, 0, 0] })
      if (l.outfit === 'leather') {
        // A strap across the chest and a pouch on the hip.
        b.part('torso', rbox(0.05, 0.42, 0.03, 0.5, 4, 3), tone(l.trim, 1.15), { p: [0, 0.19, 0.145 * k], r: [-0.06, 0, 0.72] })
        b.part('hips', rbox(0.08, 0.09, 0.06, 0.55, 4, 3), tone(l.trim, 1.25), { p: [0.15 * k, 0.0, 0.07] })
      } else if (q > 0) {
        b.part('torso', rbox(0.05, 0.2, 0.025, 0.5, 5, 4), tone(l.top, 1.22), { p: [0, 0.24, 0.158 * k], r: [-0.08, 0, 0] })
      }
      break
    }
  }
  if (l.jailer) {
    // The breastplate's ellipsoid, a little proud of it: what lies on it follows it.
    const on = (x: number, y: number, up = 0.004): [number, number, number] =>
      [x, y, 0.075 + 0.125 * Math.sqrt(Math.max(0.05, 1 - (x / (0.2 * k)) ** 2 - ((y - 0.225) / 0.17) ** 2)) + up]
    b.part('torso', torus(0.036, 0.011, 4, 8), BRASS, { p: on(0, 0.255) })
    b.part('torso', ell(0.028, 0.028, 0.022, 6, 4), VOID_LIGHT, { p: on(0, 0.255, 0.008), glow: true, outline: false })
    for (const [x0, y0, x1, y1] of [[0.034, 0.275, 0.075, 0.312], [0.075, 0.312, 0.098, 0.302], [-0.036, 0.27, -0.085, 0.292], [0.026, 0.226, 0.07, 0.186], [0.07, 0.186, 0.1, 0.18], [-0.02, 0.22, -0.034, 0.17]] as const) {
      const p = on((x0 + x1) / 2, (y0 + y1) / 2, 0.003)
      const slope = (on(x1, y1)[2] - on(x0, y0)[2])
      const len = Math.hypot(x1 - x0, y1 - y0)
      b.part('torso', rbox(len * 1.12, 0.011, 0.012, 0.3, 3, 2), VOID_LIGHT, { p, r: [0, -Math.atan2(slope, len), Math.atan2(y1 - y0, x1 - x0)], glow: true, outline: false })
    }
    // The chain, from his right shoulder to his left side; the keys on their ring at the hip.
    for (let i = 0; i < 7; i++) {
      const x = 0.13 - i * 0.044, y = 0.318 - i * 0.029 - Math.sin((i / 6) * Math.PI) * 0.028
      b.part('torso', torus(0.024, 0.008, 3, 5), i % 2 ? tone(l.trim, 0.72) : tone(l.trim, 0.9), { p: on(x, y, i % 2 ? 0.012 : 0.007), r: [0, i % 2 ? 1.1 : 0, -0.6], s: [1.4, 0.8, 1], outline: false })
    }
    b.part('hips', lathe([[0.224 * k, -0.118], [0.224 * k, -0.092], [0.205 * k, -0.092]], 10), BRASS, { s: [1, 1, 0.84] })
    b.part('hips', torus(0.034, 0.007, 3, 6), BRASS, { p: [-0.135 * k, -0.005, 0.128 * k], r: [0, -0.5, 0] })
    for (const s of [-1, 0, 1]) {
      b.part('hips', rbox(0.012, 0.075, 0.012, 0.3, 3, 2), tone(BRASS, 1.1), { p: [(-0.135 + s * 0.022) * k, -0.07, 0.142 * k], r: [0, 0, s * 0.3], outline: false })
      b.part('hips', rbox(0.026, 0.012, 0.011, 0.3, 3, 2), tone(BRASS, 1.1), { p: [(-0.135 + s * 0.034) * k + 0.008, -0.1, 0.143 * k], r: [0, 0, s * 0.3], outline: false })
    }
    b.part('torso', lathe([[0.176 * k, -0.012], [0.186 * k, 0.012], [0.17 * k, 0.014]], 10), BRASS, { p: [0, 0.112, 0.03], s: [1, 1, 0.8] })
  }
  if (l.emblem && !skeletal) {
    // Sunford's sun on the left of the chest (the strap crosses the other side): a disc and eight rays, proud of the coat.
    const ex = 0.085 * k
    const ey = 0.265
    const ez = 0.158 * k
    b.part('torso', ell(0.048 * k, 0.048, 0.02, 8, 4), l.emblem, { p: [ex, ey, ez], r: [-0.08, 0, 0], outline: false })
    for (let q = 0; q < 8; q++) {
      const a = (q / 8) * Math.PI * 2
      b.part('torso', rcone(0.017, 0.003, 0.04, 0.003, 4), tone(l.emblem, 0.92), { p: [ex + Math.cos(a) * 0.068 * k, ey + Math.sin(a) * 0.068, ez - 0.004], r: [-0.08, 0, a - Math.PI / 2], s: [1, 1, 0.45], outline: false })
    }
  }
  if (l.pauldrons) {
    b.mirror((s) => {
      b.painted('torso', gradY(dome(0.155 * k, 1.5, 8, 3), tone(l.trim, 0.9), tone(l.trim, 1.2)), { p: [s * 0.25 * k, 0.33, 0], r: [0, 0, -s * 0.5] })
      if (l.jailer) b.part('torso', torus(0.156 * k, 0.014, 3, 8), BRASS, { p: [s * 0.25 * k, 0.33, 0], r: [Math.PI / 2, s * 0.5, 0] })
      if (q === 2) b.part('torso', spike(0.035, 0.08, 4), tone(l.trim, 1.25), { p: [s * 0.3 * k, 0.43, 0], r: [0, 0, -s * 0.5] })
    })
  }

  // ── Neck ──
  if (!skeletal) b.part('neck', tube(0.07, 0.078, 0.09, 8), skinLo, { p: [0, 0.0, 0] })
  else b.part('neck', rcyl(0.03, 0.1, 0.01, 6, 1), skin, { p: [0, 0, 0] })

  // ── Arms: shoulder, upper arm, forearm, a mitten with a thumb ──
  const longSleeve = robe || plate || l.outfit === 'leather'
  const upperCol = bare || l.outfit === 'rags' ? skin : l.top
  const foreCol = bare || l.outfit === 'rags' || l.outfit === 'apron' || l.outfit === 'tunic' ? skin : l.top
  /** Hand gear: its own layer when the look names one, else what the outfit implies. */
  const gloves: GearKind = l.gloves ?? (plate ? 'plate' : l.outfit === 'leather' || l.outfit === 'apron' ? 'leather' : 'none')
  const gloveTrim = l.gloveTrim ?? l.trim
  const handCol = gloves === 'plate' ? tone(gloveTrim, 0.95) : gloves === 'leather' ? (l.gloveCol ?? LEATHER) : gloves === 'cloth' ? (l.gloveCol ?? tone(l.top, 0.78)) : skeletal ? '#e8e2cf' : skin
  b.mirror((s, t) => {
    b.painted('arm' + t, gradY(limb(0.08 * kl * thin, 0.064 * kl * thin, UPPER, R, CS), tone(upperCol, 0.88), upperCol), {})
    if (robe) {
      // A wide sleeve that opens at the wrist.
      b.painted('fore' + t, gradY(lathe([[0, -FORE - 0.02], [0.105 * kl, -FORE - 0.02], [0.092 * kl, -FORE * 0.55], [0.066 * kl, 0.02], [0, 0.05]], R), tone(l.top, 0.8), l.top), {})
      b.part('fore' + t, tube(0.108 * kl, 0.108 * kl, 0.03, R), l.trim, { p: [0, -FORE - 0.005, 0] })
    } else {
      b.painted('fore' + t, gradY(limb(0.062 * kl * thin, 0.052 * kl * thin, FORE, R, 1), tone(foreCol, 0.9), foreCol), {})
      if (!longSleeve && !bare && l.outfit !== 'rags' && q > 0) {
        // The hem of a short sleeve.
        b.part('arm' + t, tube(0.082 * kl, 0.086 * kl, 0.035, R), tone(l.top, 1.2), { p: [0, -UPPER + 0.04, 0] })
      }
      if (plate || l.outfit === 'leather') {
        // A bracer.
        b.part('fore' + t, tube(0.07 * kl, 0.066 * kl, 0.075, R), plate ? l.trim : tone(l.trim, 1.2), { p: [0, -FORE + 0.045, 0] })
      } else if (l.outfit === 'rags' && q > 0) {
        b.part('fore' + t, tube(0.062 * kl, 0.058 * kl, 0.04, R), l.top, { p: [0, -FORE + 0.03, 0] })
      }
    }
    b.painted('hand' + t, gradY(ell(0.064 * kl, 0.074 * kl, 0.058 * kl, q === 2 ? 8 : 6, q === 2 ? 5 : 4), tone(handCol, 0.9), handCol), { p: [0, -0.042, 0.004] })
    if (q > 0) b.part('hand' + t, ell(0.026 * kl, 0.036 * kl, 0.026 * kl, 4, 3), handCol, { p: [-s * 0.048 * kl, -0.03, 0.036], r: [0, 0, s * 0.5] })
    if (gloves === 'plate') {
      // A gauntlet: a flared cuff and a ridge of knuckles.
      b.part('hand' + t, tube(0.086 * kl, 0.064 * kl, 0.06, R), tone(gloveTrim, 1.15), { p: [0, 0.012, 0] })
      if (q === 2) b.part('hand' + t, rbox(0.1 * kl, 0.03, 0.05, 0.6, 5, 3), tone(gloveTrim, 1.3), { p: [0, -0.07, 0.03] })
    } else if (gloves === 'leather') {
      b.part('hand' + t, tube(0.08 * kl, 0.064 * kl, 0.05, R), tone(LEATHER, 1.45), { p: [0, 0.01, 0] })
      if (q > 0) b.part('hand' + t, tube(0.068 * kl, 0.066 * kl, 0.018, R), gloveTrim, { p: [0, -0.012, 0] })
    } else if (gloves === 'cloth') {
      b.part('hand' + t, tube(0.07 * kl, 0.064 * kl, 0.028, R), gloveTrim, { p: [0, 0.004, 0] })
    }
  })

  // ── Head and face ──
  const hs = q === 2 ? 10 : q === 1 ? 9 : 7
  const ws = q === 2 ? 14 : q === 1 ? 12 : 10
  b.painted('head', gradY(headGeo(ws, hs), tone(skin, 0.94), tone(skin, 1.03)), { p: [0, CY, 0] })
  if (face) {
    const iris = l.eye ?? '#7a4a2a'
    const lidCol = tone(skin, 0.9)
    const browCol = skeletal ? DARK : tone(l.beard ?? (isHair(l.head) || l.style || l.head === 'crown' || l.head === 'goggles' || l.head === 'circlet' ? l.hair : '#3a2a22'), 0.55)
    b.mirror((s, t) => {
      const ry = s * 0.37
      if (skeletal || l.eyeGlow) {
        // Sockets with a light inside.
        b.part('head', lens(0.086, 0.104, 0.03, 6, 4), DARK, { p: [s * EYE_X, EYE_Y, 0.262], r: [0, ry, 0], outline: false })
        b.part('head', sph(0.04, 5, 4), l.eyeGlow ?? '#7dff8a', { p: [s * EYE_X, EYE_Y, 0.285], glow: true, outline: false })
      } else {
        // A big dark gem of an eye, the iris lit from below, a catch-light on top.
        b.part('head', lens(0.08, EYE_RY, 0.036, q === 2 ? 8 : 6, q === 2 ? 5 : 4), mixHex(DARK, iris, 0.22), { p: [s * EYE_X, EYE_Y, 0.258], r: [0, ry, 0], outline: false })
        b.part('head', lens(0.058, 0.058, 0.022, q === 2 ? 5 : 4, 3), mixHex(iris, '#ffffff', 0.18), { p: [s * EYE_X + s * 0.006, EYE_Y - 0.042, 0.276], r: [0, ry, 0], outline: false })
        b.part('head', sph(0.027, 4, 3), '#ffffff', { p: [s * EYE_X - 0.022, EYE_Y + 0.04, 0.294], glow: true, outline: false })
        if (q === 2) b.part('head', sph(0.013, 4, 3), '#ffffff', { p: [s * EYE_X + 0.024, EYE_Y - 0.03, 0.296], glow: true, outline: false })
        // The lid: a sliver at the top of the eye that drops over it to blink.
        b.part('lids', lens(0.088, EYE_RY * 1.04, 0.044, 6, 4), lidCol, { p: [s * EYE_X, -EYE_RY, 0.012], r: [0, ry, 0], outline: false })
        // Its lash line (a bolder one on a girl's face).
        b.part('lids', lens(l.fem ? 0.09 : 0.084, l.fem ? 0.024 : 0.016, 0.02, 4, 2), DARK, { p: [s * EYE_X, -EYE_RY * 2 + 0.012, 0.03], r: [0, ry, 0], outline: false })
        if (l.fierce) {
          // The scowl: a heavy upper lid slanting down to the nose.
          b.part('head', lens(0.094, EYE_RY * 0.5, 0.03, 6, 3), lidCol, { p: [s * EYE_X, EYE_Y + EYE_RY * 0.62, 0.272], r: [0, ry, s * 0.4], outline: false })
        }
        if (l.fem) {
          // A lash flicking out at the outer corner, over the lid.
          b.part('head', spike(0.018, 0.075, 3), DARK, { p: [s * (EYE_X + 0.07), EYE_Y + EYE_RY * 0.72, 0.258], r: [0.2, ry, -s * 1.0], outline: false })
        }
      }
      // A girl's brows are finer and arched; a boy's thicker and straighter.
      // A foe's are heavy and drawn down over the inner corner.
      if (!skeletal && l.fierce) b.part('brow' + t, ell(0.072, 0.024, 0.026, 5, 3), browCol, { p: [0, -0.012, 0.004], r: [0, ry, s * 0.48], outline: false })
      else if (!skeletal) b.part('brow' + t, l.fem ? ell(0.064, 0.012, 0.018, 4, 3) : ell(0.062, 0.017, 0.02, 4, 3), browCol, { r: [0, ry, -s * (l.fem ? 0.2 : 0.12)], outline: false })
    })
    if (skeletal) {
      // A row of teeth; the jaw drops when it shouts.
      b.part('head', lens(0.03, 0.04, 0.02, 4, 3), DARK, { p: [0, CY - 0.11, 0.285], outline: false })
      b.part('mouth', rbox(0.2, 0.075, 0.07, 0.5, 6, 4), '#cfc8b4', { p: [0, -0.01, -0.02], outline: false })
      for (let i = -1; i <= 1; i++) b.part('mouth', rbox(0.012, 0.06, 0.02, 0.6, 4, 3), DARK, { p: [i * 0.05, 0, 0.018], outline: false })
    } else {
      b.part('mouth', lens(l.fierce ? 0.06 : 0.046, l.fierce ? 0.028 : 0.034, 0.016, 4, 3), l.fierce ? '#3a141c' : l.fem ? '#8a2f40' : '#6a2a34', { outline: false })
      b.part('head', lens(0.021, 0.018, 0.024, 4, 3), tone(skin, 0.86), { p: [0, CY - 0.095, 0.296], outline: false })
      if (l.fierce) {
        // Fangs over the lip (on the head: the mouth's bone flattens what it carries when shut).
        b.mirror((s) => { b.part('head', spike(0.011, 0.04, 3), '#f4ecd8', { p: [s * 0.032, CY - 0.152, 0.29], r: [Math.PI, 0, 0], outline: false }) })
      } else if (q > 0) {
        const blush = mixHex(skin, '#ff6a7a', l.fem ? 0.4 : 0.3)
        b.mirror((s) => { b.part('head', lens(0.05, 0.028, 0.012, 4, 2), blush, { p: [s * 0.2, CY - 0.115, 0.215], r: [0, s * 0.8, 0], outline: false }) })
      }
    }
  }
  if (l.ears === 'pointy' || l.ears === 'goblin') {
    const len = l.ears === 'goblin' ? 0.34 : 0.2
    b.mirror((s) => {
      b.painted('head', gradY(spike(0.085, len, 5), skin, tone(skin, 0.86)), { p: [s * (0.3 + len * 0.3), CY + 0.03, 0], r: [0, 0, -s * 1.25] })
    })
  } else if (face && !skeletal && l.head !== 'hood' && l.head !== 'helm' && l.head !== 'leathercap') {
    b.mirror((s) => { b.part('head', ell(0.03, 0.055, 0.04, 4, 3), skinLo, { p: [s * 0.3, CY - 0.04, -0.01] }) })
  }
  if (l.beard) {
    b.painted('head', gradY(ell(0.2, 0.19, 0.13, 8, 5), tone(l.beard, 0.82), l.beard), { p: [0, CY - 0.25, 0.165] })
    b.mirror((s) => { b.part('head', ell(0.07, 0.03, 0.03, 4, 3), l.beard!, { p: [s * 0.065, CY - 0.125, 0.285], r: [0, 0, -s * 0.35] }) })
  }
  headGear(b, l, q)

  // ── Extras ──
  if (l.cape) {
    const c0 = tone(l.cape, 0.72)
    // Two panels, so the hem can trail behind the shoulders.
    b.painted('cape', gradY(lathe([[0, -0.34], [0.24 * k, -0.34], [0.17 * k, 0], [0, 0.025]], 8), tone(l.cape, 0.88), tone(l.cape, 1.05)), { s: [1, 1, 0.34], p: [0, 0, -0.015] })
    b.painted('cape2', gradY(lathe([[0, -0.36], [0.3 * k, -0.36], [0.235 * k, 0.0], [0, 0.03]], 8), c0, tone(l.cape, 0.9)), { s: [1, 1, 0.32], p: [0, 0, -0.02] })
    // The clasp at the throat.
    b.part('torso', sph(0.035, 5, 4), GOLD, { p: [0, 0.365, 0.125] })
    b.part('torso', torus(0.14 * k, 0.035, 4, 6, Math.PI), l.cape, { p: [0, 0.36, -0.01], r: [Math.PI / 2 - 0.25, 0, Math.PI] })
  }
  if (l.tail) b.painted('tail', gradY(spike(0.06, 0.42, 5), l.tail, tone(l.tail, 0.8)), { p: [0, 0.05, -0.2], r: [-1.2, 0, 0] })
  if (l.wings) {
    b.mirror((s, t) => {
      const g: BufferGeometry = rbox(0.5, 0.42, 0.04, 0.45, 8, 5)
      b.painted('wing' + t, gradY(g, tone(l.wings!, 0.75), tone(l.wings!, 1.1)), { p: [s * 0.27, 0.12, 0], r: [0, 0, s * 0.35] })
      b.part('wing' + t, spike(0.03, 0.16, 4), tone(l.wings!, 1.3), { p: [s * 0.46, 0.34, 0], r: [0, 0, -s * 0.6] })
    })
  }

  weaponParts(b, l.held, metal, glowHex, q, l.edge ?? 0)
  offParts(b, l.off, metal, l.trim, glowHex, l.shield)

  // The weapon hand is the figure's own RIGHT (owner, 2026-12-17: they held the sword in the left hand and the shield in the right):
  // the rig is built with its "R" side at +X, which is the left of a figure facing +Z, so it is mirrored. A bow stays in the left
  // hand, drawn with the right, as an archer holds it: an archer's rig is not mirrored.
  const rig = b.build({ height: 1.42, mirror: l.held !== 'bow' })
  // Eyes open, mouth shut: the rest pose of the face (bind pose has both wide).
  rig.bones.lids?.scale.set(1, LID_OPEN, LID_FLAT)
  rig.bones.mouth?.scale.set(1, skeletal ? 1 : MOUTH_SHUT, 1)
  return rig
}

/** The lid bone's scale with the eye open (1 = shut). */
/**
 * The bow (#261): a shallow longbow, an arc of radius `BOW_R` over ±`BOW_HALF` with its belly at the grip; its tips and its
 * braced string in weapon space (limbs along ±Y, the belly toward +Z). `anim.ts` draws the string from here.
 */
const BOW_R = 1.0
const BOW_HALF = 0.55
export const BOW_TIP = BOW_R * Math.sin(BOW_HALF)
export const BOW_BRACE = -BOW_R * (1 - Math.cos(BOW_HALF))
export const LID_OPEN = 0.17
export const LID_FLAT = 0.5
export const MOUTH_SHUT = 0.32

export const HUMAN_BONES = [
  'root', 'hips', 'torso', 'neck', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'weapon', 'offhand',
  'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR', 'hairF', 'hairB'
] as const

/** Where a weapon's tip is along its bone's +Z — the trail of a swing starts here. */
export const WEAPON_REACH: Record<Held, number> = {
  none: 0.16, sword: 0.58, dagger: 0.33, greatsword: 0.95, axe: 0.58, hammer: 0.64, staff: 0.9, wand: 0.4, gun: 0.42,
  cannon: 0.6, club: 0.54, bow: 0.1, sling: 0.24, scythe: 0.92, flask: 0.2
}

/** Where the trail's inner edge sits, as a share of the reach (the part of the
 *  weapon that cuts: a blade's whole length, an axe's or a hammer's head). */
export const WEAPON_EDGE: Record<Held, number> = {
  none: 0, sword: 0.22, dagger: 0.2, greatsword: 0.2, axe: 0.42, hammer: 0.45, staff: 0.7, wand: 0.6, gun: 0.8,
  cannon: 0.8, club: 0.4, bow: 0, sling: 0.6, scythe: 0.5, flask: 0.3
}

/** How far a staff reaches down from the fist that holds it: to the ground, from chest height. */
export const STAFF_FOOT = 0.62

export type { V3 }
