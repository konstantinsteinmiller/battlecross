import { Euler, ExtrudeGeometry, Quaternion, Shape, Vector3, type BufferGeometry } from 'three'
import type { ChestTier } from '../../data/loot'
import { CHEST_HINGE, chestParts, mawParts, TONGUE_ROOT } from '../chest'
import {
  RigBuilder, board, cap, ell, gradY, lathe, lens, limb, mixHex, paintBy, rbox, rcone, rcyl, rock, rod, sph, spike, stripUv, tone, torus, tube,
  type Rig, type V3
} from '../kit'
import { HEAD_BONES, HYDRA_BODY_Y, LINK, NECKS, SOCKET_Q, ofNeck, type HeadBone } from './hydraRig'
import { buildSnake } from './snakeRig'

/**
 * ─── Things that are not people ──────────────────────────────────────────────
 *
 * Wolves, spiders, treants, golems, elementals, naga, wyverns, the dragon and
 * the Aether-Tech turrets. Same kit and rules as the humanoid (rounded parts,
 * one skinned mesh), built to the hero's standard (roadmap #74): every part
 * shaded (a light back, a pale belly, darker toward the ground), limbs in
 * jointed segments, eyes that GLARE from under a brow instead of a doll's
 * eyes, and a silhouette of their own: a ruff and fangs, bark ridges and twig
 * fingers, boulders with light in their cracks, membrane wings on finger bones.
 *
 * Bone names matter: `anim.ts` poses each family by them. The two-legged ones
 * (treant, golem, elemental, naga) share the humanoid's names, elbows
 * (`fore`) and knees (`shin`, `foot`) included, and so its choreography; each
 * carries a `weapon` bone whose +Z runs to where its blow lands (down the arm
 * for a fist, up the shaft for a trident): a swing's trail is read from it.
 */

/** A fist is its own weapon: the bone points down the arm. */
const FIST: V3 = [Math.PI / 2, 0, 0]

const DARK = '#1b1626'
const MOUTH_RED = '#7a2030'
const TONGUE = '#d8707a'
export const BONE_WHITE = '#f4ecd8'

const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x)

/** Lowest and highest y of a geometry, in its own space. */
const yRange = (g: BufferGeometry): [number, number] => {
  const p = g.attributes.position!
  let lo = Infinity
  let hi = -Infinity
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < lo) lo = y; if (y > hi) hi = y }
  return [lo, hi]
}

/** A part shaded darker below and lighter above (in its own space, before it is placed). */
export const shade = (g: BufferGeometry, hex: string, lo = 0.72, hi = 1.12): BufferGeometry => gradY(g, tone(hex, lo), tone(hex, hi))

/** An animal's coat: a pale underside, the coat, a darker back. */
const coat = (g: BufferGeometry, belly: string, fur: string, back: string): BufferGeometry => {
  const [lo, hi] = yRange(g)
  const span = Math.max(1e-5, hi - lo)
  return paintBy(g, (_x, y) => {
    const k = (y - lo) / span
    return k < 0.38 ? mixHex(belly, fur, clamp01(k / 0.38) ** 0.7) : mixHex(fur, back, clamp01((k - 0.38) / 0.62) * 0.85)
  })
}

/** A geometry turned so its +Y runs from `a` to `b`, and set there: a strut, a spar, a finger bone. */
const between = (g: BufferGeometry, a: V3, b: V3): BufferGeometry => {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const len = d.length() || 1e-3
  g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.divideScalar(len)))
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
  return g
}

/** A flat outline (x across, y forward), extruded thin and laid on the ground plane (forward = +Z). */
export const plate = (pts: Array<[number, number]>, thick: number): BufferGeometry => {
  const s = new Shape()
  s.moveTo(pts[0]![0], pts[0]![1])
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i]![0], pts[i]![1])
  s.closePath()
  const g = new ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 2 })
  g.translate(0, 0, -thick / 2)
  g.rotateX(Math.PI / 2)
  g.computeVertexNormals()
  // Indexed like every kit part, so it merges with them (each face keeps its own corners).
  g.setIndex(Array.from({ length: g.attributes.position!.count }, (_, i) => i))
  return stripUv(g)
}

/**
 * Eyes that glare: a dark socket, the eye lit inside it, a catch of light,
 * and a brow drawn down over the inner corner. `tilt` slants the eye (inner
 * corner low), the look of something that means it.
 */
export const glare = (b: RigBuilder, bone: string, x: number, y: number, z: number, r: number, iris: string, o: { brow?: string; tilt?: number; socket?: string; yaw?: number } = {}): void => {
  const tilt = o.tilt ?? 0.32
  b.mirror((s) => {
    const yaw = s * (o.yaw ?? 0.25)
    b.part(bone, lens(r * 1.3, r * 0.95, r * 0.55, 8, 6), o.socket ?? DARK, { p: [s * x, y, z], r: [0, yaw, -s * tilt], outline: false })
    b.part(bone, lens(r, r * 0.6, r * 0.45, 8, 6), iris, { p: [s * x, y - r * 0.05, z + r * 0.12], r: [0, yaw, -s * tilt], glow: true, outline: false })
    b.part(bone, sph(r * 0.2, 5, 4), '#ffffff', { p: [s * (x - r * 0.25), y + r * 0.12, z + r * 0.52], glow: true, outline: false })
    if (o.brow) b.part(bone, rbox(r * 2.6, r * 0.6, r * 1.1, 0.5, 8, 6), o.brow, { p: [s * x, y + r * 0.85, z - r * 0.05], r: [0.25, yaw, s * 0.42] })
  })
}

// ─── Four legs: wolf, void stalker, frost howler ─────────────────────────────

type BeastVariant = 'rat' | 'mole' | 'boreMole' | 'wolf' | 'wolfSire' | 'pup' | 'dog' | 'stalker' | 'howler' | 'spiritWolf' | 'spiritBear' | 'brownBear' | 'bearCub' | 'hellhound' | 'frostHound' | 'acolyte' | 'chimera' | 'centaur' | 'sphinx'

const BEAST: Record<BeastVariant, { fur: string; back: string; belly: string; eye: string; accent: string; nose: string }> = {
  // The Undercroft's moles: velvet grey-brown, a rosy nose, eyes like pinheads (`buildMole`).
  // The first level's stray rat draws from its own palette (`RAT`, `buildRat`).
  rat: { fur: '#7c6e62', back: '#564a40', belly: '#b8aa98', eye: '#e8303a', accent: '#e8a4a8', nose: '#f08a98' },
  mole: { fur: '#7a6a5e', back: '#4e433b', belly: '#a89a8a', eye: '#1b1626', accent: '#e8a0a8', nose: '#f0a0aa' },
  // The Undercroft's Bore Mole (#251): a steel-grey, scarred hide, a pale belly, eyes like coals (`buildBoreMole`).
  boreMole: { fur: '#6a6470', back: '#3e3a46', belly: '#9a8f98', eye: '#ff8a2a', accent: '#d8dce8', nose: '#f0a0aa' },
  wolf: { fur: '#8e98ac', back: '#58627a', belly: '#e4e8f0', eye: '#ffb02a', accent: '#c8ced8', nose: '#2a2430' },
  // The den's sire: the same wolf a shade darker (he is the male); its pups lighter and softer than the grown wolves.
  wolfSire: { fur: '#6c758a', back: '#39415a', belly: '#c4cad8', eye: '#ffb02a', accent: '#a8afbf', nose: '#241e2a' },
  // The first level's stray dog (`sim/dog.ts`): the wolf's body in a warm brown with a cream belly and dark, friendly eyes.
  dog: { fur: '#b07a44', back: '#7a4c26', belly: '#f0dfc0', eye: '#2a1c14', accent: '#d8a868', nose: '#241810' },
  pup: { fur: '#a6aebf', back: '#7a8499', belly: '#eef0f6', eye: '#ffc24a', accent: '#d4d9e4', nose: '#2a2430' },
  stalker: { fur: '#4a2a8a', back: '#24104a', belly: '#9a6ae8', eye: '#f0c0ff', accent: '#b06aff', nose: '#14081f' },
  howler: { fur: '#dce6f4', back: '#8ea8cc', belly: '#ffffff', eye: '#7fe8ff', accent: '#9fd8ff', nose: '#3a4a66' },
  // The Beastcaller's companions (#86): a leaf-green wolf, a honey-brown bear (its own body, `buildBear`).
  spiritWolf: { fur: '#6fbf7a', back: '#3f7a4a', belly: '#e8f4d8', eye: '#ffe07a', accent: '#b8f0a0', nose: '#24301f' },
  spiritBear: { fur: '#a8784a', back: '#6a4a2a', belly: '#e8d0a8', eye: '#ffe07a', accent: '#d8a860', nose: '#2a1c14' },
  // The first level's she-bear in her den (owner, 2026-12-16): a wild brown bear, darker than the Beastcaller's, small dark eyes;
  // her cub a lighter, softer brown.
  brownBear: { fur: '#6e4628', back: '#43291a', belly: '#a88462', eye: '#2a1408', accent: '#8a6040', nose: '#1c120c' },
  bearCub: { fur: '#94643c', back: '#6a4428', belly: '#d2b08a', eye: '#2a1408', accent: '#b0845a', nose: '#241810' },
  // The Breaking's hounds (afterplay §6), placeholder looks: a wolf in coal and ember with a burning mane, one in
  // blue-black with an icy one; the sphinx's acolyte a sand-gold cat of a beast.
  hellhound: { fur: '#3a1a16', back: '#1e0c0a', belly: '#8a3a1c', eye: '#ffd24a', accent: '#ff7a1a', nose: '#140808' },
  frostHound: { fur: '#1e2a44', back: '#0e1426', belly: '#5a7aa8', eye: '#9fe8ff', accent: '#7fd0ff', nose: '#080c18' },
  acolyte: { fur: '#d8b06a', back: '#9a7a3a', belly: '#f4e4bc', eye: '#7fe8d0', accent: '#3fa8c0', nose: '#3a2a1a' },
  // The Breaking's bosses (afterplay §5), placeholder looks: a tawny lion with a fiery mane (its goat head and
  // serpent tail are parts of their own), a chestnut horse body for the Centaur Warchief to sit in.
  chimera: { fur: '#c88a3a', back: '#8a5420', belly: '#ecd2a0', eye: '#ffd24a', accent: '#ff7a1a', nose: '#2a1810' },
  // (No head: `eye` is its hooves, `accent` its tail, `nose` the fur at the waist and round the hooves.)
  centaur: { fur: '#8a5230', back: '#6a3e24', belly: '#a06a40', eye: '#3a322c', accent: '#3a2a22', nose: '#8a7050' },
  // The Sphinx (afterplay §5.4): the lion's colours; its own body is `buildSphinx`.
  sphinx: { fur: '#e0b868', back: '#a8823a', belly: '#f6e6c0', eye: '#7fe8d0', accent: '#2a5ab8', nose: '#3a2a1a' }
}

/**
 * The Chimera's head: a goat's, not a wolf's. A narrow skull running out into a long face and a small blunt muzzle, a chin beard,
 * ears held out sideways, eyes at the sides with a bar of a pupil, and two great ridged horns sweeping up and back. On the `head`
 * bone, so its bite and roar drive it as the wolf's do.
 */
const goatHead = (b: RigBuilder, P: { fur: string; back: string; belly: string; eye: string; nose: string }): void => {
  const HAIR = '#e6dcc6'
  const HAIR_LO = '#b8a888'
  const HAIR_HI = '#f6f0e2'
  const HORN = '#d8c9a0'
  const HORN_LO = '#8e7e58'
  b.painted('head', coat(ell(0.13, 0.145, 0.16, 12, 9), HAIR_HI, HAIR, HAIR_LO), { p: [0, 0.09, 0.04] })
  b.painted('head', coat(ell(0.085, 0.1, 0.21, 10, 7), HAIR_HI, HAIR, HAIR_LO), { p: [0, 0.0, 0.22], r: [0.35, 0, 0] })
  b.painted('head', coat(ell(0.07, 0.065, 0.085, 9, 6), HAIR_HI, HAIR, HAIR_LO), { p: [0, -0.1, 0.37] })
  b.part('head', ell(0.05, 0.035, 0.04, 8, 5), P.nose, { p: [0, -0.095, 0.44] })
  b.painted('head', shade(ell(0.055, 0.04, 0.12, 8, 5), HAIR, 0.8, 1), { p: [0, -0.15, 0.3] })
  b.part('head', lens(0.06, 0.014, 0.03, 8, 3), DARK, { p: [0, -0.125, 0.4], outline: false })
  // The beard: a tuft hanging from the chin.
  b.part('head', spike(0.04, 0.22, 5), HAIR_LO, { p: [0, -0.27, 0.3], r: [Math.PI + 0.12, 0, 0] })
  b.part('head', spike(0.028, 0.14, 5), tone(HAIR_LO, 0.85), { p: [0, -0.22, 0.34], r: [Math.PI + 0.3, 0, 0], outline: false })
  b.mirror((s) => {
    // Ears out to the sides, a little drooped; a brow ridge; the eye at the side with its bar of a pupil.
    b.painted('head', shade(ell(0.12, 0.028, 0.055, 8, 5), HAIR, 0.8, 1), { p: [s * 0.22, 0.08, -0.01], r: [0, 0, -s * 0.35] })
    b.part('head', ell(0.045, 0.018, 0.04, 6, 4), tone(P.nose, 1.6), { p: [s * 0.21, 0.075, 0.005], r: [0, 0, -s * 0.35], outline: false })
    b.part('head', ell(0.06, 0.02, 0.055, 6, 4), HAIR_LO, { p: [s * 0.1, 0.19, 0.13], r: [0, 0, -s * 0.3] })
    b.part('head', sph(0.036, 8, 6), P.eye, { p: [s * 0.115, 0.13, 0.15], glow: true, outline: false })
    b.part('head', lens(0.032, 0.011, 0.012, 6, 3), DARK, { p: [s * 0.146, 0.13, 0.15], r: [0, s * 1.35, 0], outline: false })
    // The horns: ridged cones in a chain, up from the brow, out and back, the points turned down.
    const pts: V3[] = [[0.06, 0.2, 0.0], [0.095, 0.33, -0.03], [0.125, 0.42, -0.11], [0.14, 0.45, -0.23], [0.135, 0.42, -0.35], [0.115, 0.35, -0.44]]
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k]!
      const c = pts[k + 1]!
      const w = 0.052 - k * 0.009
      b.part('head', between(rcone(w, w - 0.008, Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) * 1.06, 0.008, 5), [s * a[0], a[1], a[2]], [s * c[0], c[1], c[2]]), k % 2 ? HORN_LO : HORN)
    }
  })
}

/**
 * The Chimera's tail is only a serpent: a scaled green body rising from the rump in an S and curving forward over the back, a wedge of a
 * head with two lit eyes, fangs and a forked tongue. (No wolf's brush under it.) On the `tail` bone: its lash is drawn back high and
 * whipped forward (`anim.ts`).
 */
const serpentTail = (b: RigBuilder): void => {
  const GREEN = '#4a9a3a'
  const GREEN_HI = '#6ad84a'
  const BELLY = '#d8e89a'
  const pts: Array<[V3, number]> = [
    [[0, -0.02, -0.04], 0.082], [[0, 0.07, -0.15], 0.075], [[0, 0.2, -0.22], 0.069], [[0, 0.34, -0.22], 0.062],
    [[0, 0.46, -0.16], 0.054], [[0, 0.54, -0.07], 0.047]
  ]
  for (let k = 0; k < pts.length - 1; k++) {
    const [a, ra] = pts[k]!
    const [c, rc] = pts[k + 1]!
    b.part('tail', between(rcone(ra, rc, Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) * 1.08, 0.01, 6), a, c), k % 2 ? GREEN_HI : GREEN)
    // A pale belly strip on the inside of the curve, every other ring.
    if (k % 2 === 0) b.part('tail', spike(rc * 0.5, rc * 1.4, 4), BELLY, { p: [0, c[1] - rc * 0.1, c[2] + rc * 0.8], r: [0.6, 0, 0], outline: false })
  }
  const h: V3 = [0, 0.57, 0.03]
  b.part('tail', ell(0.062, 0.048, 0.11, 9, 6), GREEN_HI, { p: h, r: [0.5, 0, 0] })
  b.part('tail', ell(0.045, 0.03, 0.06, 7, 5), tone(GREEN_HI, 1.1), { p: [0, h[1] - 0.04, h[2] + 0.09], r: [0.7, 0, 0] })
  b.mirror((s) => {
    b.part('tail', sph(0.018, 6, 5), '#d8ff7a', { p: [s * 0.045, h[1] + 0.025, h[2] + 0.045], glow: true, outline: false })
    b.part('tail', spike(0.009, 0.05, 4), BONE_WHITE, { p: [s * 0.02, h[1] - 0.085, h[2] + 0.12], r: [Math.PI - 0.2, 0, 0], outline: false })
  })
  // The forked tongue.
  for (const s of [-1, 1] as const) b.part('tail', spike(0.006, 0.07, 3), '#d8283a', { p: [s * 0.012, h[1] - 0.115, h[2] + 0.17], r: [1.2, 0, s * -0.3], outline: false })
}

/**
 * A lower jaw that opens (owner, 2026-12-24: wolves, bears and rats bite, they do not only swing their feet): a `jaw` bone at the hinge,
 * the jaw on it, and inside a dark red mouth with a tongue and lower fangs, all of it hidden in the muzzle while the mouth is shut.
 * `at` the hinge, `c` the jaw's middle and `r` its half sizes (both from the head bone), `tip` how far it slopes up to the front.
 */
const bitingJaw = (b: RigBuilder, at: V3, c: V3, r: V3, fur: string, o: { roof: V3, tip?: number, fang?: number }): void => {
  b.bone('jaw', 'head', at)
  const from = (x: number, y: number, z: number): V3 => [x - at[0], y - at[1], z - at[2]]
  const rot: V3 = [-(o.tip ?? 0), 0, 0]
  b.painted('jaw', shade(ell(r[0], r[1], r[2], 8, 5), fur, 0.75, 0.95), { p: from(...c), r: rot })
  b.part('jaw', ell(r[0] * 0.78, r[1] * 0.5, r[2] * 0.82, 6, 3), MOUTH_RED, { p: from(c[0], c[1] + r[1] * 0.68, c[2]), r: rot, outline: false })
  b.part('jaw', ell(r[0] * 0.42, r[1] * 0.36, r[2] * 0.62, 5, 3), TONGUE, { p: from(c[0], c[1] + r[1] * 1.08, c[2] + r[2] * 0.12), r: rot, outline: false })
  // The roof of the mouth: seen only while it is open.
  b.part('head', ell(r[0] * 0.8, r[1] * 0.45, r[2] * 0.75, 6, 3), MOUTH_RED, { p: o.roof, outline: false })
  const f = o.fang ?? r[0] * 0.2
  b.mirror((s) => { b.part('jaw', spike(f, f * 3.4, 4), BONE_WHITE, { p: from(s * r[0] * 0.5, c[1] + r[1] * 1.1 + (o.tip ?? 0) * r[2] * 0.6, c[2] + r[2] * 0.62), outline: false }) })
}

export const buildBeast = (variant: BeastVariant): Rig => {
  if (variant === 'rat') return buildRat()
  if (variant === 'spiritBear' || variant === 'brownBear' || variant === 'bearCub') return buildBear(variant)
  if (variant === 'sphinx') return buildSphinx()
  if (variant === 'mole') return buildMole()
  if (variant === 'centaur') return buildCentaur()
  if (variant === 'boreMole') return buildBoreMole()
  const P = BEAST[variant]
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.46, 0])
  b.bone('head', 'body', [0, 0.12, 0.36])
  b.bone('tail', 'body', [0, 0.1, -0.4])
  const big = variant === 'howler' ? 1.12 : 1
  // ── The body: a deep chest, lean haunches, a ruff at the neck ──
  b.painted('body', coat(ell(0.25 * big, 0.27 * big, 0.3, 12, 8), P.belly, P.fur, P.back), { p: [0, 0.03, 0.12] })
  b.painted('body', coat(ell(0.2, 0.21, 0.27, 12, 8), P.belly, P.fur, P.back), { p: [0, 0.02, -0.2] })
  const ruff = variant === 'howler' ? 9 : 7
  for (let i = 0; i < ruff; i++) {
    const a = -1.75 + (3.5 * i) / (ruff - 1)
    b.part('body', spike(0.075 * big, 0.26 * big, 5), tone(P.fur, 1.08), { p: [Math.sin(a) * 0.19 * big, 0.1 + Math.cos(a) * 0.17 * big, 0.3], r: [-0.75, 0, -a] })
  }
  for (let i = 0; i < 4; i++) b.part('body', spike(0.05, 0.16, 5), P.back, { p: [0, 0.27 - i * 0.01, 0.1 - i * 0.14], r: [-0.9, 0, 0] })
  // ── Legs: the front straight, the hind with a hock; paws with claws ──
  for (const [n, x, z] of [['legFL', -0.16, 0.24], ['legFR', 0.16, 0.24], ['legBL', -0.16, -0.26], ['legBR', 0.16, -0.26]] as const) {
    b.bone(n, 'body', [x, -0.1, z])
    const hind = n[3] === 'B'
    if (hind) {
      b.painted(n, coat(ell(0.1, 0.15, 0.13, 10, 6), P.belly, P.fur, P.back), { p: [0, -0.03, 0.01] })
      b.painted(n, shade(limb(0.06, 0.045, 0.17, 7, 2), P.fur, 0.75, 1), { p: [0, -0.13, -0.05], r: [-0.4, 0, 0] })
      b.painted(n, shade(limb(0.045, 0.04, 0.1, 6, 2), P.back, 0.8, 1), { p: [0, -0.27, -0.1], r: [0.55, 0, 0] })
    } else {
      b.painted(n, shade(limb(0.075, 0.058, 0.2, 7, 2), P.fur, 0.78, 1.05), { p: [0, 0.02, 0], r: [0.1, 0, 0] })
      b.painted(n, shade(limb(0.055, 0.045, 0.16, 7, 2), P.fur, 0.75, 1), { p: [0, -0.17, 0.02] })
    }
    b.painted(n, shade(ell(0.075, 0.048, 0.1, 8, 5), P.back, 0.6, 0.9), { p: [0, -0.33, 0.05] })
    for (let t = -1; t <= 1; t++) b.part(n, spike(0.016, 0.06, 4), BONE_WHITE, { p: [t * 0.035, -0.35, 0.14], r: [1.6, 0, 0], outline: false })
  }
  if (variant === 'chimera') goatHead(b, P)
  else {
  // ── The head: a skull, a long muzzle, a jaw with fangs, ears laid back a little ──
  b.painted('head', coat(sph(0.2, 12, 9), P.belly, P.fur, P.back), { p: [0, 0.08, 0.04] })
  b.painted('head', coat(ell(0.1, 0.085, 0.18, 10, 6), P.belly, P.fur, P.back), { p: [0, 0.01, 0.25] })
  b.part('head', ell(0.045, 0.035, 0.035, 8, 5), P.nose, { p: [0, 0.055, 0.42] })
  bitingJaw(b, [0, -0.04, 0.08], [0, -0.075, 0.22], [0.085, 0.045, 0.14], P.belly, { roof: [0, -0.062, 0.24] })
  b.part('head', lens(0.07, 0.016, 0.03, 8, 3), DARK, { p: [0, -0.04, 0.35], outline: false })
  b.mirror((s) => {
    b.part('head', spike(0.02, 0.08, 4), BONE_WHITE, { p: [s * 0.045, -0.06, 0.34], r: [Math.PI, 0, 0], outline: false })
    b.part('head', spike(0.055, 0.17, 5), tone(P.fur, 1.05), { p: [s * 0.17, 0.02, 0.05], r: [0.3, 0, s * 1.9] })
    b.painted('head', shade(rcone(0.085, 0.012, 0.24, 0.012, 7), P.back, 0.85, 1.15), { p: [s * 0.12, 0.28, -0.03], r: [-0.35, 0, -s * 0.3] })
    b.part('head', rcone(0.05, 0.008, 0.15, 0.008, 6), variant === 'stalker' ? P.accent : '#6a4a5a', { p: [s * 0.122, 0.27, 0.005], r: [-0.35, 0, -s * 0.3], outline: false })
  })
  glare(b, 'head', 0.085, 0.12, 0.2, 0.045, P.eye, { brow: tone(P.back, 0.9) })
  }
  // ── The tail ──
  if (variant === 'chimera') {
    serpentTail(b)
  } else if (variant === 'stalker') {
    // A whip of segments tipped with void light.
    for (let k = 0; k < 4; k++) b.part('body', spike(0.06, 0.22, 5), P.accent, { p: [0, 0.3, 0.24 - k * 0.15], r: [-0.5, 0, 0] })
    b.painted('tail', shade(rcone(0.06, 0.02, 0.5, 0.012, 7), P.fur), { p: [0, 0.05, -0.26], r: [-1.3, 0, 0] })
    b.part('tail', spike(0.06, 0.18, 5), P.accent, { p: [0, 0.14, -0.55], r: [-1.1, 0, 0], glow: true })
  } else {
    b.painted('tail', coat(ell(0.085, 0.085, 0.15, 8, 6), P.belly, P.fur, P.back), { p: [0, 0.03, -0.08], r: [0.6, 0, 0] })
    b.painted('tail', coat(ell(0.1, 0.1, 0.15, 8, 6), P.belly, P.fur, P.back), { p: [0, 0.11, -0.2], r: [0.9, 0, 0] })
    b.part('tail', ell(0.07, 0.07, 0.1, 8, 5), tone(P.belly, 0.98), { p: [0, 0.19, -0.3], r: [1.1, 0, 0] })
  }
  if (variant === 'howler') {
    // Frost grown out of its back.
    for (let k = 0; k < 5; k++) b.part('body', spike(0.06, 0.32 - Math.abs(k - 2) * 0.05, 5), k % 2 ? '#bfe6ff' : '#e8f8ff', { p: [(k % 2 ? 0.06 : -0.06), 0.3, 0.2 - k * 0.12], r: [-0.5, 0, (k % 2 ? -0.3 : 0.3)] })
  } else if (variant === 'chimera') {
    // The lion's mane, a ring of flame-coloured points round its neck.
    for (let k = 0; k < 7; k++) {
      const a = -1.6 + (3.2 * k) / 6
      b.part('head', spike(0.08, 0.26, 5), k % 2 ? P.accent : tone(P.accent, 0.8), { p: [Math.sin(a) * 0.2, 0.1 + Math.cos(a) * 0.16, -0.1], r: [-1.1, 0, -a] })
    }
  } else if (variant === 'hellhound' || variant === 'frostHound') {
    // The hellhounds' mane: the howler's row of points, burning (or frozen) and lit from within.
    for (let k = 0; k < 5; k++) b.part('body', spike(0.06, 0.32 - Math.abs(k - 2) * 0.05, 5), k % 2 ? P.accent : P.eye, { p: [(k % 2 ? 0.06 : -0.06), 0.3, 0.2 - k * 0.12], r: [-0.5, 0, (k % 2 ? -0.3 : 0.3)], glow: true })
  }
  return b.build({ height: 0.95 * big })
}

// ─── The centaur ─────────────────────────────────────────────────────────────

/**
 * The Centaur Warchief's lower half (owner, 2026-12-24: a true centaur, not a man on a horse): a chestnut horse as far as the
 * withers and no further, no neck and no head. The warrior, a humanoid rig of his own, grows out of it at the bone `waist`
 * (`gfx/rigs/index.ts`). The beasts' bone names, so their gait drives the four legs.
 */
const buildCentaur = (): Rig => {
  const TAU = Math.PI * 2
  const P = BEAST.centaur
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.46, 0])
  b.bone('tail', 'body', [0, 0.2, -0.42])
  b.bone('waist', 'body', [0, 0.335, 0.212])
  // ── The body: a deep chest, a lean barrel, round quarters, and the shoulders rising to the man's waist ──
  b.painted('body', coat(ell(0.2, 0.215, 0.21, 12, 9), P.belly, P.fur, P.back), { p: [0, 0.115, 0.15] })
  b.painted('body', coat(ell(0.18, 0.17, 0.3, 12, 8), P.belly, P.fur, P.back), { p: [0, 0.13, -0.08] })
  b.painted('body', coat(ell(0.19, 0.19, 0.2, 12, 9), P.belly, P.fur, P.back), { p: [0, 0.14, -0.3] })
  b.painted('body', shade(limb(0.155, 0.118, 0.2, 12, 2), P.fur, 0.9, 1.05), { p: [0, 0.325, 0.212] })
  // ── A belt of fur where man and horse meet: two rows of tufts ──
  for (const [n, y, r, l, sh] of [[12, 0.265, 0.128, 0.17, 0.92], [12, 0.31, 0.115, 0.14, 1.08]] as const) for (let k = 0; k < n; k++) {
    const a = TAU * (k + (sh > 1 ? 0.5 : 0)) / n
    b.part('body', spike(0.05, l, 5), tone(P.nose, sh), { p: [Math.sin(a) * r, y + 0.03, 0.212 + Math.cos(a) * r], r: [2.75 * Math.cos(a), 0, -2.75 * Math.sin(a)] })
  }
  // ── Legs: long, a knee in front and a hock behind, feathered over dark hooves ──
  for (const [n, x, z] of [['legFL', -0.14, 0.24], ['legFR', 0.14, 0.24], ['legBL', -0.14, -0.29], ['legBR', 0.14, -0.29]] as const) {
    b.bone(n, 'body', [x, -0.1, z])
    const hind = n[3] === 'B'
    if (hind) {
      b.painted(n, coat(ell(0.095, 0.17, 0.14, 10, 7), P.belly, P.fur, P.back), { p: [0, 0.09, -0.01] })
      b.painted(n, shade(limb(0.075, 0.048, 0.18, 8, 2), P.fur, 0.8, 1), { p: [0, 0.04, 0.01], r: [0.5, 0, 0] })
      b.painted(n, shade(limb(0.048, 0.04, 0.2, 8, 2), P.back, 0.85, 1.1), { p: [0, -0.09, -0.07], r: [-0.25, 0, 0] })
    } else {
      b.painted(n, shade(limb(0.088, 0.056, 0.24, 8, 2), P.fur, 0.8, 1.05), { p: [0, 0.14, 0] })
      b.painted(n, shade(limb(0.052, 0.04, 0.2, 8, 2), P.back, 0.85, 1.1), { p: [0, -0.07, 0.005] })
    }
    const fz = hind ? -0.01 : 0.005
    for (let k = 0; k < 6; k++) {
      const a = TAU * k / 6
      b.part(n, spike(0.045, 0.13, 5), tone(P.nose, k % 2 ? 0.95 : 1.08), { p: [Math.sin(a) * 0.045, -0.24, fz + Math.cos(a) * 0.045], r: [2.8 * Math.cos(a), 0, -2.8 * Math.sin(a)] })
    }
    b.part(n, rcone(0.066, 0.05, 0.075, 0.008, 9), P.eye, { p: [0, -0.3225, fz + 0.01] })
  }
  // ── The tail: long dark hair, thrown back and falling ──
  b.part('tail', rcone(0.05, 0.06, 0.18, 0.012, 7), P.accent, { p: [0, 0.0, -0.06], r: [-1.9, 0, 0] })
  // (Each strand starts at its own height: level tops lay in one plane.)
  for (const [x, l, y, z] of [[0, 0.44, -0.02, -0.15], [0.04, 0.33, -0.05, -0.13], [-0.04, 0.32, -0.08, -0.13]] as const) b.part('tail', spike(0.065, l, 6), tone(P.accent, x ? 0.85 : 1), { p: [x, y - l / 2, z], r: [Math.PI, 0, 0] })
  return b.build({ height: 0.84 })
}

// ─── The mole ─────────────────────────────────────────────────────────────────

/**
 * A mole, not a small wolf: a fat velvet barrel of a body with no neck, a long rosy snout with a fringe of whiskers, eyes like
 * pinheads and no ears to speak of, great pale shovel hands with a fan of claws held out in front, tiny hind feet and a stub of
 * a tail. The beast's bone names, so its gait and bite drive it.
 */
const buildMole = (): Rig => {
  const P = BEAST.mole
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.3, 0])
  b.bone('head', 'body', [0, 0.04, 0.36])
  b.bone('tail', 'body', [0, 0.02, -0.38])
  b.painted('body', coat(ell(0.3, 0.3, 0.42, 14, 10), P.belly, P.fur, P.back), { p: [0, 0.02, 0] })
  b.painted('body', coat(ell(0.22, 0.22, 0.2, 12, 8), P.belly, P.fur, P.back), { p: [0, 0.0, -0.3] })
  // The shovel hands out in front, claws spread; the hind feet small.
  for (const [n, x, z] of [['legFL', -0.27, 0.22], ['legFR', 0.27, 0.22], ['legBL', -0.17, -0.26], ['legBR', 0.17, -0.26]] as const) {
    b.bone(n, 'body', [x, -0.12, z])
    if (n[3] === 'F') {
      b.painted(n, shade(limb(0.09, 0.07, 0.14, 8, 2), P.fur, 0.78, 1.05), { p: [0, -0.04, 0.0] })
      b.painted(n, shade(ell(0.15, 0.05, 0.17, 10, 6), '#d8b8a8', 0.8, 1.05), { p: [0, -0.15, 0.1] })
      for (let t = -2; t <= 2; t++) b.part(n, spike(0.022, 0.12, 4), BONE_WHITE, { p: [t * 0.055, -0.15, 0.27 - Math.abs(t) * 0.02], r: [1.5, 0, t * 0.12], outline: false })
    } else {
      b.painted(n, shade(limb(0.07, 0.055, 0.12, 7, 2), P.fur, 0.75, 1), { p: [0, -0.04, 0] })
      b.painted(n, shade(ell(0.07, 0.04, 0.1, 8, 5), '#d8b8a8', 0.8, 1), { p: [0, -0.14, 0.05] })
    }
  }
  // The head: a small round skull running out into a long pink snout; pinhead eyes; whiskers.
  b.painted('head', coat(sph(0.17, 12, 9), P.belly, P.fur, P.back), { p: [0, 0.03, 0.02] })
  b.part('head', ell(0.075, 0.07, 0.22, 10, 6), P.nose, { p: [0, -0.01, 0.26] })
  b.part('head', sph(0.05, 8, 6), '#ff8a98', { p: [0, 0.0, 0.46] })
  b.mirror((s) => {
    b.part('head', sph(0.022, 6, 5), P.eye, { p: [s * 0.1, 0.09, 0.15], outline: false })
    b.part('head', sph(0.008, 4, 3), '#ffffff', { p: [s * 0.1, 0.1, 0.168], glow: true, outline: false })
    for (let k = 0; k < 3; k++) b.part('head', spike(0.006, 0.12, 3), '#e8dccc', { p: [s * 0.07, -0.01 - k * 0.012, 0.42], r: [1.5, 0, s * (1.3 + k * 0.18)], outline: false })
    b.part('head', rcone(0.05, 0.012, 0.07, 0.01, 5), P.fur, { p: [s * 0.13, 0.15, -0.02], r: [-0.3, 0, -s * 0.5] })
  })
  // It bites like every other beast (owner, 2026-12-24): a small mouth under the root of the snout, two front teeth over it.
  bitingJaw(b, [0, -0.07, 0.1], [0, -0.09, 0.2], [0.062, 0.03, 0.1], P.belly, { roof: [0, -0.072, 0.2] })
  b.mirror((s) => { b.part('head', spike(0.014, 0.06, 4), BONE_WHITE, { p: [s * 0.018, -0.085, 0.268], r: [Math.PI, 0, 0], outline: false }) })
  b.painted('tail', shade(rcone(0.05, 0.025, 0.2, 0.012, 6), '#c89a98'), { p: [0, 0.03, -0.14], r: [-1.2, 0, 0] })
  return b.build({ height: 0.6 })
}

/**
 * The first level's stray rat (owner, 2026-12-15: "players get bored after the dummy, nothing on the way"): a big grey-brown rat
 * on the road between the dummy and the two goblins, two blows of the first sword. A long body low to the ground, a pointed snout
 * with a pink tip, round pink-lined ears, beady red eyes, two yellow front teeth and a long bare tail in segments.
 */
const RAT = { fur: '#7c6e62', back: '#564a40', belly: '#b8aa98', ear: '#e8a4a8', eye: '#e8303a', tail: '#d89a98' }
const buildRat = (): Rig => {
  const P = RAT
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.24, 0])
  b.bone('head', 'body', [0, 0.05, 0.3])
  b.bone('tail', 'body', [0, 0.02, -0.3])
  b.painted('body', coat(ell(0.2, 0.18, 0.34, 12, 8), P.belly, P.fur, P.back), { p: [0, 0.01, -0.02] })
  b.painted('body', coat(ell(0.15, 0.14, 0.16, 10, 7), P.belly, P.fur, P.back), { p: [0, 0.02, 0.2] })
  // Four short legs with pink paws.
  for (const [n, x, z] of [['legFL', -0.12, 0.2], ['legFR', 0.12, 0.2], ['legBL', -0.14, -0.2], ['legBR', 0.14, -0.2]] as const) {
    b.bone(n, 'body', [x, -0.08, z])
    b.painted(n, shade(limb(0.05, 0.04, 0.12, 6, 2), P.fur, 0.75, 1), { p: [0, -0.04, 0] })
    b.part(n, ell(0.045, 0.025, 0.06, 6, 4), P.ear, { p: [0, -0.15, 0.03] })
  }
  // The head: a skull running out into a pointed snout, the pink nose on its tip; whiskers; teeth.
  b.painted('head', coat(sph(0.13, 10, 8), P.belly, P.fur, P.back), { p: [0, 0.02, 0.02] })
  b.painted('head', coat(rcone(0.1, 0.035, 0.2, 0.02, 8), P.belly, P.fur, P.back), { p: [0, -0.005, 0.2], r: [Math.PI / 2, 0, 0] })
  b.part('head', sph(0.035, 8, 6), '#f08a98', { p: [0, 0.0, 0.31] })
  b.mirror((s) => {
    b.part('head', sph(0.024, 6, 5), P.eye, { p: [s * 0.075, 0.07, 0.1], glow: true, outline: false })
    b.part('head', ell(0.075, 0.08, 0.025, 8, 6), P.fur, { p: [s * 0.1, 0.14, -0.02], r: [-0.2, s * 0.35, 0] })
    b.part('head', ell(0.05, 0.055, 0.012, 8, 6), P.ear, { p: [s * 0.104, 0.142, 0.006], r: [-0.2, s * 0.35, 0], outline: false })
    for (let k = 0; k < 3; k++) b.part('head', spike(0.005, 0.12, 3), '#e8dccc', { p: [s * 0.04, -0.005 - k * 0.012, 0.27], r: [1.5, 0, s * (1.3 + k * 0.18)], outline: false })
    b.part('head', rbox(0.018, 0.04, 0.012, 0.3, 3, 2), '#f4d870', { p: [s * 0.011, -0.055, 0.27], outline: false })
  })
  bitingJaw(b, [0, -0.05, 0.07], [0, -0.076, 0.175], [0.056, 0.026, 0.1], P.belly, { roof: [0, -0.062, 0.18], tip: 0.24 })
  // The bare tail: three cones in a line, curving down and back.
  b.painted('tail', shade(rcone(0.035, 0.024, 0.22, 0.008, 6), P.tail), { p: [0, -0.02, -0.1], r: [-1.75, 0, 0] })
  b.painted('tail', shade(rcone(0.024, 0.014, 0.22, 0.006, 6), P.tail), { p: [0, -0.06, -0.31], r: [-1.85, 0, 0] })
  b.painted('tail', shade(rcone(0.014, 0.004, 0.2, 0.003, 5), P.tail), { p: [0, -0.1, -0.51], r: [-1.95, 0, 0] })
  return b.build({ height: 0.45 })
}

// ─── The Bore Mole (#251) ────────────────────────────────────────────────────

/**
 * The Undercroft's boss: the mole grown to the size of a wagon and armed. A heavy grey barrel of a body with a ridge of stone plates down its
 * back, enormous shovel hands each ending in four long razor claws of steel, small coal-red eyes, and on its forehead a steel bore: a collar,
 * a cone ringed with cutting bands and a point, aimed where it looks. The beast's bone names, so its gait and bite drive it (the bore is part
 * of the head: it leads every lunge).
 */
const buildBoreMole = (): Rig => {
  const P = BEAST.boreMole
  const STEEL = '#c4c8d4'
  const STEEL_LO = '#868a98'
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.34, 0])
  b.bone('head', 'body', [0, 0.06, 0.4])
  b.bone('tail', 'body', [0, 0.02, -0.42])
  b.painted('body', coat(ell(0.34, 0.33, 0.46, 14, 10), P.belly, P.fur, P.back), { p: [0, 0.02, 0] })
  b.painted('body', coat(ell(0.25, 0.25, 0.22, 12, 8), P.belly, P.fur, P.back), { p: [0, 0.0, -0.34] })
  // A ridge of stone plates down the back, each a little smaller than the one before, overlapping its neighbour.
  for (let k = 0; k < 4; k++) {
    b.part('body', rbox(0.3 - k * 0.03, 0.1, 0.22, 0.4, 6, 4), k % 2 ? '#6e6874' : '#7c7684', { p: [0, 0.31 - k * 0.012, 0.22 - k * 0.19], r: [-0.12 + k * 0.05, 0, 0] })
  }
  // The great shovel hands in front, each with four razor claws; the hind feet small.
  for (const [n, x, z] of [['legFL', -0.3, 0.24], ['legFR', 0.3, 0.24], ['legBL', -0.19, -0.3], ['legBR', 0.19, -0.3]] as const) {
    b.bone(n, 'body', [x, -0.14, z])
    if (n[3] === 'F') {
      b.painted(n, shade(limb(0.11, 0.09, 0.16, 8, 2), P.fur, 0.78, 1.05), { p: [0, -0.04, 0.0] })
      b.painted(n, shade(ell(0.18, 0.06, 0.2, 10, 6), '#7a6e78', 0.8, 1.05), { p: [0, -0.17, 0.1] })
      for (let t = -2; t <= 1; t++) {
        const s = t + 0.5
        b.part(n, spike(0.03, 0.42, 4), STEEL, { p: [s * 0.075, -0.17, 0.3 - Math.abs(s) * 0.025], r: [1.45, 0, s * 0.14], outline: false })
        b.part(n, spike(0.012, 0.3, 3), STEEL_LO, { p: [s * 0.075 + 0.02, -0.17, 0.32 - Math.abs(s) * 0.025], r: [1.45, 0, s * 0.14], outline: false })
      }
    } else {
      b.painted(n, shade(limb(0.08, 0.06, 0.13, 7, 2), P.fur, 0.75, 1), { p: [0, -0.04, 0] })
      b.painted(n, shade(ell(0.08, 0.045, 0.11, 8, 5), '#7a6e78', 0.8, 1), { p: [0, -0.15, 0.05] })
    }
  }
  // The head: a round skull with the bore on its forehead, pointing where it looks.
  b.painted('head', coat(sph(0.2, 12, 9), P.belly, P.fur, P.back), { p: [0, 0.03, 0.02] })
  b.part('head', ell(0.09, 0.08, 0.2, 10, 6), P.nose, { p: [0, -0.06, 0.24] })
  b.mirror((s) => {
    b.part('head', sph(0.03, 6, 5), P.eye, { p: [s * 0.12, 0.1, 0.13], outline: false })
    b.part('head', sph(0.012, 4, 3), '#fff2c0', { p: [s * 0.12, 0.11, 0.155], glow: true, outline: false })
    b.part('head', rcone(0.06, 0.014, 0.08, 0.01, 5), P.fur, { p: [s * 0.16, 0.16, -0.04], r: [-0.3, 0, -s * 0.5] })
  })
  // The bore: a collar, a cone ringed with cutting bands, and a point.
  b.part('head', rcyl(0.15, 0.1, 0.02, 12, 1), STEEL_LO, { p: [0, 0.13, 0.2], r: [Math.PI / 2, 0, 0] })
  b.part('head', rcone(0.13, 0.03, 0.5, 0.02, 12), STEEL, { p: [0, 0.14, 0.5], r: [Math.PI / 2, 0, 0] })
  for (let k = 0; k < 4; k++) {
    const rr = 0.125 - k * 0.026
    b.part('head', torus(rr, 0.02 + k * 0.001, 6, 14), k % 2 ? STEEL_LO : '#e8ecf4', { p: [0, 0.14, 0.34 + k * 0.1], r: [Math.PI / 2, 0, 0], outline: false })
  }
  b.part('head', spike(0.03, 0.14, 6), '#f4f6fb', { p: [0, 0.14, 0.77], r: [Math.PI / 2, 0, 0], outline: false })
  b.painted('tail', shade(rcone(0.06, 0.03, 0.24, 0.012, 6), '#8a7e86'), { p: [0, 0.03, -0.16], r: [-1.2, 0, 0] })
  return b.build({ height: 0.8 })
}

// ─── The Sphinx (#229) ───────────────────────────────────────────────────────

/**
 * The Egyptian sphinx, not a lion in a headdress: a tawny lion's body (a deep chest, lean haunches, paws with claws, a
 * tufted tail) that rises into a human neck, a broad gold-and-lapis collar, and a human head: a straight nose, painted
 * eyes, a plaited ceremonial beard, the striped royal headdress (gold bands over lapis, a flared cloth behind, two
 * lappets down the chest) with the cobra on the brow, and on the back a pair of great feathered wings, cream with
 * gold tips. Bone names are the beast's (`head`, `tail`, the four legs) and the wyvern's (`wingL`, `wingR`), so its gait,
 * bite, roar and wing beat are the beast's own (`anim.ts`).
 */
const buildSphinx = (): Rig => {
  const P = BEAST.sphinx
  const SKIN = '#d9a06a'
  const SKIN_LO = '#f0c490'
  const SKIN_HI = '#b8804a'
  const LAPIS = '#2a5ab8'
  const GOLD = '#e8c060'
  const CREAM = '#f6f0e0'
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.46, 0])
  b.bone('head', 'body', [0, 0.34, 0.3])
  b.bone('tail', 'body', [0, 0.1, -0.4])
  // ── The lion's body, the chest rising into a neck ──
  b.painted('body', coat(ell(0.25, 0.27, 0.3, 10, 7), P.belly, P.fur, P.back), { p: [0, 0.03, 0.12] })
  b.painted('body', coat(ell(0.2, 0.21, 0.27, 10, 7), P.belly, P.fur, P.back), { p: [0, 0.02, -0.2] })
  b.painted('body', coat(ell(0.15, 0.2, 0.15, 8, 6), P.belly, P.fur, P.back), { p: [0, 0.22, 0.27], r: [-0.25, 0, 0] })
  b.painted('body', shade(limb(0.085, 0.075, 0.18, 8, 2), SKIN, 0.8, 1.1), { p: [0, 0.34, 0.32], r: [-0.15, 0, 0] })
  // ── Legs: the front straight, the hind with a hock; paws with claws ──
  for (const [n, x, z] of [['legFL', -0.16, 0.24], ['legFR', 0.16, 0.24], ['legBL', -0.16, -0.26], ['legBR', 0.16, -0.26]] as const) {
    b.bone(n, 'body', [x, -0.1, z])
    if (n[3] === 'B') {
      b.painted(n, coat(ell(0.1, 0.15, 0.13, 8, 5), P.belly, P.fur, P.back), { p: [0, -0.03, 0.01] })
      b.painted(n, shade(limb(0.06, 0.045, 0.17, 7, 2), P.fur, 0.75, 1), { p: [0, -0.13, -0.05], r: [-0.4, 0, 0] })
      b.painted(n, shade(limb(0.045, 0.04, 0.1, 6, 2), P.back, 0.8, 1), { p: [0, -0.27, -0.1], r: [0.55, 0, 0] })
    } else {
      b.painted(n, shade(limb(0.075, 0.058, 0.2, 7, 2), P.fur, 0.78, 1.05), { p: [0, 0.02, 0], r: [0.1, 0, 0] })
      b.painted(n, shade(limb(0.055, 0.045, 0.16, 7, 2), P.fur, 0.75, 1), { p: [0, -0.17, 0.02] })
    }
    b.painted(n, shade(ell(0.075, 0.048, 0.1, 8, 5), P.back, 0.6, 0.9), { p: [0, -0.33, 0.05] })
    for (let t = -1; t <= 1; t += 2) b.part(n, spike(0.016, 0.06, 4), BONE_WHITE, { p: [t * 0.035, -0.35, 0.14], r: [1.6, 0, 0], outline: false })
  }
  // ── The collar: broad rings of gold and lapis laid over the shoulders ──
  for (let k = 0; k < 3; k++) b.part('body', torus(0.17 + k * 0.045, 0.022, 4, 12, Math.PI * 2), k % 2 ? LAPIS : GOLD, { p: [0, 0.3 - k * 0.025, 0.3 + k * 0.012], r: [Math.PI / 2 - 0.35, 0, 0] })
  // ── The tail: a lion's, with a tuft ──
  b.painted('tail', coat(ell(0.085, 0.085, 0.15, 8, 6), P.belly, P.fur, P.back), { p: [0, 0.03, -0.08], r: [0.6, 0, 0] })
  b.painted('tail', coat(ell(0.1, 0.1, 0.15, 8, 6), P.belly, P.fur, P.back), { p: [0, 0.11, -0.2], r: [0.9, 0, 0] })
  b.part('tail', ell(0.07, 0.07, 0.1, 8, 5), P.back, { p: [0, 0.19, -0.3], r: [1.1, 0, 0] })
  // ── The head: a man's face ──
  b.painted('head', coat(sph(0.19, 10, 7), SKIN_LO, SKIN, SKIN_HI), { p: [0, 0.14, 0.02] })
  b.part('head', ell(0.034, 0.048, 0.05, 6, 4), SKIN, { p: [0, 0.1, 0.205], r: [0.25, 0, 0] })
  b.part('head', lens(0.07, 0.016, 0.03, 8, 3), '#8a4a3a', { p: [0, 0.035, 0.19], outline: false })
  b.mirror((s) => {
    // Painted eyes: a white almond, a lit iris, the long dark line of kohl drawn out to the temple.
    b.part('head', ell(0.04, 0.02, 0.014, 6, 4), '#fff8e8', { p: [s * 0.075, 0.15, 0.178], r: [0, s * 0.35, s * -0.12], outline: false })
    b.part('head', sph(0.016, 5, 4), P.eye, { p: [s * 0.075, 0.15, 0.188], glow: true, outline: false })
    b.part('head', ell(0.058, 0.01, 0.01, 4, 3), '#1b1626', { p: [s * 0.1, 0.156, 0.172], r: [0, s * 0.45, s * -0.18], outline: false })
    b.part('head', ell(0.036, 0.008, 0.01, 4, 3), '#1b1626', { p: [s * 0.075, 0.195, 0.18], r: [0, s * 0.35, s * -0.1], outline: false })
    b.part('head', ell(0.03, 0.045, 0.02, 5, 4), SKIN_HI, { p: [s * 0.19, 0.12, 0.0] })
  })
  // The plaited ceremonial beard, hanging forward from the chin.
  b.part('head', rbox(0.045, 0.17, 0.04, 0.4, 3, 2), GOLD, { p: [0, -0.04, 0.18], r: [0.35, 0, 0] })
  b.part('head', rbox(0.05, 0.04, 0.045, 0.4, 3, 2), LAPIS, { p: [0, -0.14, 0.2], r: [0.35, 0, 0] })
  // ── The royal headdress: lapis, crossed by gold bands from ear to ear ──
  b.painted('head', coat(sph(0.225, 10, 7), '#4a7ad8', LAPIS, '#1c3f8a'), { p: [0, 0.19, -0.07] })
  for (const t of [-0.13, -0.04, 0.05, 0.12]) {
    const rho = Math.sqrt(0.225 * 0.225 - t * t) + 0.004
    b.part('head', torus(rho, 0.012, 3, 10, Math.PI), GOLD, { p: [0, 0.19, -0.07 + t], outline: false })
  }
  // The flared cloth behind, in bands, and the two lappets down the chest.
  for (let k = 0; k < 4; k++) b.part('head', rbox(0.3 + k * 0.09, 0.09, 0.05, 0.4, 3, 2), k % 2 ? GOLD : LAPIS, { p: [0, 0.13 - k * 0.09, -0.24 - k * 0.03], r: [-0.18, 0, 0] })
  b.mirror((s) => {
    for (let k = 0; k < 3; k++) b.part('head', rbox(0.085, 0.11, 0.035, 0.4, 3, 2), k % 2 ? GOLD : LAPIS, { p: [s * 0.2, 0.05 - k * 0.11, 0.1 + k * 0.015], r: [0.12, 0, 0] })
  })
  // The gold brow band and the cobra of kingship on it.
  b.part('head', torus(0.205, 0.016, 3, 10, Math.PI * 0.95), GOLD, { p: [0, 0.2, 0.0], r: [Math.PI / 2 - 0.55, 0, Math.PI * 0.025], outline: false })
  b.part('head', rcone(0.03, 0.014, 0.09, 0.01, 6), GOLD, { p: [0, 0.3, 0.17], r: [-0.25, 0, 0] })
  b.part('head', sph(0.018, 6, 5), '#c0282a', { p: [0, 0.35, 0.185], glow: true, outline: false })
  // ── The wings: feathers fanned from the shoulder, cream with gold tips ──
  for (const s of [-1, 1] as const) {
    const t = s < 0 ? 'L' : 'R'
    b.bone('wing' + t, 'body', [s * 0.2, 0.27, 0.02], [0, s * 0.18, s * 0.5])
    const feather = (alpha: number, len: number, wide: number, y: number, col: string, tip: boolean): void => {
      const dx = s * Math.cos(alpha)
      const dz = -Math.sin(alpha)
      const yaw = Math.atan2(dx, dz)
      const c = 0.07 + len / 2
      b.part('wing' + t, ell(wide, 0.012, len / 2, 5, 3), col, { p: [dx * c, y, dz * c], r: [0, yaw, 0] })
      if (tip) b.part('wing' + t, ell(wide * 0.7, 0.014, 0.05, 4, 3), GOLD, { p: [dx * (0.07 + len + 0.03), y, dz * (0.07 + len + 0.03)], r: [0, yaw, 0], outline: false })
    }
    // Primaries: long, the leading ones longest; secondaries under them; coverts over the arm.
    for (let k = 0; k < 6; k++) feather(-0.2 + k * 0.19, 0.62 - Math.abs(k - 1) * 0.03, 0.055, (k % 2) * 0.03, k % 2 ? CREAM : '#ffffff', true)
    for (let k = 0; k < 4; k++) feather(0.0 + k * 0.27, 0.4, 0.07, -0.07 + (k % 2) * 0.03, k % 2 ? '#ffffff' : CREAM, false)
    for (let k = 0; k < 3; k++) feather(0.05 + k * 0.33, 0.22, 0.08, 0.075 + (k % 2) * 0.03, k % 2 ? CREAM : '#fffaf0', false)
    b.part('wing' + t, ell(0.05, 0.04, 0.09, 5, 3), GOLD, { p: [0, 0, 0], outline: false })
  }
  return b.build({ height: 1.25 })
}

// ─── The Beastcaller's bear (#86) ──────────────────────────────────────────

/**
 * Call Bear's companion: not a wolf in brown. A heavy body with the hump of
 * muscle over the shoulders, thick pillar legs on broad paws with long pale
 * claws, a round head with a short muzzle and small round ears, a stub of a
 * tail. Bone names are the wolf's, so the beast's gait and bite drive it.
 */
const buildBear = (variant: 'spiritBear' | 'brownBear' | 'bearCub' = 'spiritBear'): Rig => {
  const P = BEAST[variant]
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.5, 0])
  b.bone('head', 'body', [0, 0.06, 0.46])
  b.bone('tail', 'body', [0, 0.06, -0.46])
  // ── The body: a deep barrel, the shoulder hump standing above it ──
  b.painted('body', coat(ell(0.34, 0.33, 0.36, 12, 9), P.belly, P.fur, P.back), { p: [0, 0.04, 0.14] })
  b.painted('body', coat(ell(0.31, 0.3, 0.34, 12, 9), P.belly, P.fur, P.back), { p: [0, 0.0, -0.22] })
  b.painted('body', coat(ell(0.24, 0.16, 0.22, 10, 7), P.fur, P.back, tone(P.back, 0.9)), { p: [0, 0.3, 0.2] })
  // ── Legs: thick pillars, broad paws, long claws ──
  for (const [n, x, z] of [['legFL', -0.21, 0.28], ['legFR', 0.21, 0.28], ['legBL', -0.2, -0.32], ['legBR', 0.2, -0.32]] as const) {
    b.bone(n, 'body', [x, -0.16, z])
    const hind = n[3] === 'B'
    b.painted(n, coat(ell(0.13, hind ? 0.18 : 0.15, 0.15, 9, 6), P.belly, P.fur, P.back), { p: [0, -0.01, 0] })
    b.painted(n, shade(limb(0.095, 0.085, 0.2, 8, 2), P.fur, 0.7, 1), { p: [0, -0.12, hind ? -0.02 : 0.02], r: [hind ? -0.15 : 0.08, 0, 0] })
    b.painted(n, shade(ell(0.11, 0.06, 0.13, 9, 5), P.back, 0.6, 0.9), { p: [0, -0.3, 0.05] })
    for (let t = -1.5; t <= 1.5; t++) b.part(n, spike(0.018, 0.08, 4), BONE_WHITE, { p: [t * 0.04, -0.33, 0.17], r: [1.7, 0, 0], outline: false })
  }
  // ── The head: round, a short broad muzzle, small round ears ──
  b.painted('head', coat(sph(0.23, 12, 9), P.belly, P.fur, P.back), { p: [0, 0.06, 0.02] })
  b.painted('head', coat(ell(0.13, 0.1, 0.14, 10, 7), P.belly, tone(P.belly, 0.92), P.fur), { p: [0, -0.03, 0.22] })
  bitingJaw(b, [0, -0.08, 0.07], [0, -0.118, 0.205], [0.105, 0.05, 0.13], tone(P.belly, 0.92), { roof: [0, -0.108, 0.22] })
  b.part('head', ell(0.06, 0.045, 0.04, 8, 5), P.nose, { p: [0, 0.03, 0.35] })
  b.part('head', lens(0.08, 0.016, 0.03, 8, 3), DARK, { p: [0, -0.08, 0.31], outline: false })
  b.mirror((s) => {
    b.part('head', spike(0.02, 0.06, 4), BONE_WHITE, { p: [s * 0.05, -0.1, 0.3], r: [Math.PI, 0, 0], outline: false })
    b.painted('head', coat(ell(0.075, 0.075, 0.04, 8, 6), P.belly, P.fur, P.back), { p: [s * 0.16, 0.25, -0.02], r: [-0.2, 0, -s * 0.35] })
    b.part('head', ell(0.045, 0.045, 0.02, 8, 5), tone(P.belly, 0.85), { p: [s * 0.16, 0.25, 0.03], r: [-0.2, 0, -s * 0.35], outline: false })
  })
  glare(b, 'head', 0.09, 0.12, 0.19, 0.04, P.eye, { brow: tone(P.back, 0.9), tilt: 0.25 })
  // ── A stub of a tail ──
  b.painted('tail', coat(ell(0.08, 0.08, 0.07, 8, 6), P.belly, P.fur, P.back), { p: [0, 0.05, -0.02] })
  return b.build({ height: 1.15 })
}

// ─── The war boar (Tusker, #74) ──────────────────────────────────────────────

/**
 * The Goblin King's war boar: a deep, humped body on short legs, a bristle
 * ridge down the spine, a low head with a long snout and great curling tusks,
 * red war barding with gold rivets on its flanks, and a saddle (`saddle` bone)
 * the King sits in (`gfx/rigs/index.ts` seats the rider). Bone names are the
 * wolf's, so the beast's gait and bite drive it.
 */
export const buildBoar = (): Rig => {
  const hide = '#6e4a38'
  const back = '#3e2a20'
  const belly = '#a88068'
  const snout = '#c88a7a'
  const tusk = '#f4ecd8'
  const cloth = '#8a2a1c'
  const gold = '#d9a83a'
  const leather = '#5a3a24'
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.5, 0])
  b.bone('head', 'body', [0, 0.02, 0.52])
  b.bone('tail', 'body', [0, 0.1, -0.5])
  b.bone('saddle', 'body', [0, 0.42, -0.04])
  // ── The body: a hump over the shoulders, sloping to the haunch ──
  b.painted('body', coat(ell(0.36, 0.36, 0.42, 12, 9), belly, hide, back), { p: [0, 0.06, 0.16] })
  b.painted('body', coat(ell(0.32, 0.31, 0.38, 12, 9), belly, hide, back), { p: [0, 0.0, -0.26] })
  // The bristle ridge, tall over the hump.
  for (let k = 0; k < 9; k++) {
    const t = k / 8
    b.part('body', spike(0.05, 0.22 - Math.abs(t - 0.3) * 0.16, 4), back, { p: [(k % 2 ? 0.03 : -0.03), 0.39 - t * 0.1, 0.42 - t * 0.78], r: [-0.5, 0, (k % 2 ? -0.2 : 0.2)] })
  }
  // War barding: a red cloth down each flank, a gold-studded hem.
  b.mirror((s) => {
    const cl = plate(([[0, 0.24], [0.3, 0.2], [0.34, -0.22], [0, -0.3]] as Array<[number, number]>).map(([x, y]) => [x, y] as [number, number]), 0.025)
    b.painted('body', gradY(cl, tone(cloth, 0.7), tone(cloth, 1.15)), { p: [s * 0.34, 0.06, -0.02], r: [0, 0, s * (Math.PI / 2 - 0.12)] })
    for (let k = 0; k < 4; k++) b.part('body', sph(0.025, 5, 4), gold, { p: [s * 0.37, -0.22, 0.2 - k * 0.15], outline: false })
  })
  // The saddle: a leather seat on a blanket, a horn at the front.
  b.painted('saddle', shade(rbox(0.42, 0.1, 0.44, 0.4, 8, 6), leather, 0.7, 1.15), { p: [0, 0, 0] })
  b.painted('saddle', shade(rbox(0.5, 0.04, 0.54, 0.3, 8, 4), cloth, 0.75, 1.1), { p: [0, -0.06, 0] })
  b.part('saddle', rcone(0.04, 0.02, 0.14, 0.01, 6), gold, { p: [0, 0.1, 0.2] })
  // ── Legs: short, thick, on dark hooves ──
  for (const [n, x, z] of [['legFL', -0.2, 0.3], ['legFR', 0.2, 0.3], ['legBL', -0.2, -0.32], ['legBR', 0.2, -0.32]] as const) {
    b.bone(n, 'body', [x, -0.18, z])
    const hind = n[3] === 'B'
    b.painted(n, coat(ell(0.12, hind ? 0.17 : 0.14, 0.14, 9, 6), belly, hide, back), { p: [0, -0.02, 0] })
    b.painted(n, shade(limb(0.075, 0.06, 0.2, 7, 2), hide, 0.65, 1), { p: [0, -0.1, hind ? -0.02 : 0.02], r: [hind ? -0.2 : 0.1, 0, 0] })
    b.painted(n, shade(rcone(0.07, 0.06, 0.07, 0.015, 7), '#2a1e1a', 0.7, 1.1), { p: [0, -0.3, 0.02] })
  }
  // ── The head: low and heavy, a long snout, tusks curling up ──
  b.painted('head', coat(ell(0.25, 0.24, 0.27, 12, 9), belly, hide, back), { p: [0, 0.0, 0.05] })
  b.painted('head', coat(rcone(0.17, 0.12, 0.3, 0.04, 10), belly, hide, back), { p: [0, -0.05, 0.3], r: [Math.PI / 2, 0, 0] })
  b.part('head', rcyl(0.12, 0.05, 0.03, 10, 2), snout, { p: [0, -0.05, 0.46], r: [Math.PI / 2, 0, 0] })
  b.mirror((s) => {
    b.part('head', sph(0.03, 5, 4), '#3a1e1e', { p: [s * 0.045, -0.04, 0.48], outline: false })
    // The tusks: out of the lower jaw, curling up and back.
    curl(b, 'head', [[s * 0.1, -0.12, 0.36], [s * 0.2, -0.08, 0.44], [s * 0.25, 0.06, 0.42], [s * 0.22, 0.16, 0.34]], 0.045, 0.01, '#d8c8a8', tusk)
    // Small ears, laid back.
    b.painted('head', shade(rcone(0.08, 0.012, 0.18, 0.01, 6), back, 0.8, 1.1), { p: [s * 0.17, 0.2, -0.06], r: [-0.9, 0, -s * 0.5] })
  })
  glare(b, 'head', 0.12, 0.08, 0.19, 0.045, '#ff7a3a', { brow: back, tilt: 0.45 })
  // A short tail with a tuft.
  b.painted('tail', shade(limb(0.03, 0.02, 0.18, 5, 2), hide), { r: [2.4, 0, 0] })
  b.part('tail', spike(0.05, 0.12, 4), back, { p: [0, 0.1, -0.12], r: [2.2, 0, 0] })
  return b.build({ height: 1.1 })
}

// ─── Eight legs (six drawn): spider, brood spider, brood mother ──────────────

type SpiderVariant = 'spider' | 'brood' | 'mother'

const SPIDER: Record<SpiderVariant, { body: string; mark: string; eye: string }> = {
  spider: { body: '#5a3f8f', mark: '#b48cff', eye: '#ff6ab0' },
  brood: { body: '#6a2a9a', mark: '#ff6ab0', eye: '#ffe07a' },
  mother: { body: '#3a1a5a', mark: '#ff4a8a', eye: '#ffe07a' }
}

export const buildSpider = (variant: SpiderVariant): Rig => {
  const P = SPIDER[variant]
  const big = variant === 'spider' ? 1 : 1.12
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.36, 0])
  b.bone('head', 'body', [0, 0.02, 0.22])
  // The abdomen: banded, a glowing mark on top, bristles.
  const abd = ell(0.3 * big, 0.26 * big, 0.36 * big, 12, 8)
  const [lo, hi] = yRange(abd)
  paintBy(abd, (_x, y, z) => {
    const k = (y - lo) / (hi - lo)
    const band = Math.abs(Math.sin(z * 17)) > 0.82 && k > 0.35
    return band ? tone(P.mark, 0.75) : mixHex(tone(P.body, 0.6), tone(P.body, 1.15), k)
  })
  b.painted('body', abd, { p: [0, 0.08, -0.3] })
  b.part('body', ell(0.09, 0.03, 0.15, 8, 5), P.mark, { p: [0, 0.08 + 0.255 * big, -0.3], glow: true, outline: false })
  for (let i = 0; i < 6; i++) b.part('body', spike(0.025, 0.12, 4), tone(P.body, 0.55), { p: [(i % 2 ? 0.12 : -0.12), 0.24, -0.16 - i * 0.07], r: [-0.8, 0, (i % 2 ? -0.5 : 0.5)] })
  b.painted('body', shade(ell(0.2, 0.15, 0.22, 12, 8), P.body, 0.65, 1.15), { p: [0, 0.04, 0.06] })
  if (variant !== 'spider') {
    // Spines along the back, egg-white sacs under it.
    for (let i = 0; i < 4; i++) b.part('body', spike(0.045, 0.24, 5), P.mark, { p: [0, 0.3 * big, -0.12 - i * 0.12], r: [-0.4, 0, 0] })
  }
  // The head: a cluster of lit eyes, jaws and fangs.
  b.painted('head', shade(sph(0.16, 10, 8), P.body, 0.7, 1.15), { p: [0, 0.04, 0.04] })
  b.mirror((s) => {
    b.part('head', sph(0.045, 7, 5), P.eye, { p: [s * 0.055, 0.1, 0.165], glow: true, outline: false })
    b.part('head', sph(0.026, 6, 4), P.eye, { p: [s * 0.115, 0.12, 0.13], glow: true, outline: false })
    b.part('head', sph(0.022, 6, 4), P.eye, { p: [s * 0.035, 0.16, 0.14], glow: true, outline: false })
    b.painted('head', shade(ell(0.05, 0.075, 0.05, 8, 5), P.body, 0.6, 1), { p: [s * 0.055, -0.05, 0.15] })
    b.part('head', spike(0.022, 0.13, 5), BONE_WHITE, { p: [s * 0.05, -0.13, 0.19], r: [Math.PI - 0.35, 0, s * 0.15] })
    b.painted('head', shade(limb(0.025, 0.02, 0.14, 5, 2), P.body), { p: [s * 0.12, 0, 0.12], r: [-0.9, 0, s * 0.4] })
  })
  // Legs: a femur up and out, a knee, a long shin down to the ground.
  for (let k = 0; k < 3; k++) {
    b.mirror((s, t) => {
      const n = `leg${t}${k}`
      b.bone(n, 'body', [s * 0.15, 0.02, 0.1 - k * 0.15], [0, s * (k - 1) * 0.5, 0])
      const f = 0.34 * big
      const kx = s * 0.8 * f
      const ky = 0.6 * f
      b.painted(n, shade(limb(0.045, 0.036, f, 6, 2), P.body, 0.7, 1.1), { p: [0, 0, 0], r: [0, 0, s * 2.214] })
      b.part(n, sph(0.046, 6, 5), tone(P.body, 0.8), { p: [kx, ky, 0] })
      const shin = (0.36 + 0.02 + ky) / 0.93
      b.painted(n, gradY(limb(0.038, 0.016, shin, 6, 2), DARK, tone(P.body, 0.75)), { p: [kx, ky, 0], r: [0, 0, s * 0.38] })
      b.part(n, spike(0.02, 0.1, 4), tone(P.mark, 0.8), { p: [kx + s * 0.03, ky - 0.08, 0], r: [0, 0, -s * 0.9], outline: false })
    })
  }
  return b.build({ height: 0.8 * big })
}

// ─── Treant ──────────────────────────────────────────────────────────────────

type TreantVariant = 'treant' | 'elder' | 'thorn' | 'blight'

const TREANT: Record<TreantVariant, { bark: string; leaf: string; leaf2: string; eye: string; extra: string }> = {
  treant: { bark: '#7a5a3a', leaf: '#4f9a3e', leaf2: '#8fd45a', eye: '#ffe07a', extra: '#a8e06a' },
  elder: { bark: '#5a4632', leaf: '#3a7f36', leaf2: '#6fbf4a', eye: '#ffe07a', extra: '#ffd24a' },
  thorn: { bark: '#3e2a26', leaf: '#4a2a3a', leaf2: '#7a3a4a', eye: '#ff6a4a', extra: '#c8303a' },
  // The corrupted treant (afterplay §6): a treant gone sick, ash bark and bruised leaves.
  blight: { bark: '#4a3a3e', leaf: '#5a3a6a', leaf2: '#8a5a9a', eye: '#b8ff5a', extra: '#9ae04a' }
}

/** Bark: furrows running up it (by the angle round the trunk), darker toward the roots. */
const bark = (g: BufferGeometry, hex: string): BufferGeometry => {
  const [lo, hi] = yRange(g)
  return paintBy(g, (x, y, z) => {
    const k = (y - lo) / Math.max(1e-5, hi - lo)
    const furrow = Math.abs(Math.sin(Math.atan2(x, z) * 6 + y * 4)) > 0.78
    return tone(hex, (furrow ? 0.62 : 1) * (0.75 + 0.35 * k))
  })
}

export const buildTreant = (variant: TreantVariant): Rig => {
  const P = TREANT[variant]
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('hips', 'root', [0, 0.34, 0])
  b.bone('torso', 'hips', [0, 0.02, 0])
  b.bone('head', 'torso', [0, 0.5, 0])
  b.mirror((s, t) => {
    b.bone('arm' + t, 'torso', [s * 0.36, 0.42, 0])
    b.bone('fore' + t, 'arm' + t, [0, -0.22, 0])
    b.bone('hand' + t, 'fore' + t, [0, -0.2, 0])
    if (s > 0) b.bone('weapon', 'handR', [0, 0, 0], FIST)
    else b.bone('offhand', 'handL', [0, 0, 0], FIST)
    b.bone('leg' + t, 'hips', [s * 0.16, 0, 0])
    b.bone('shin' + t, 'leg' + t, [0, -0.18, 0])
    b.bone('foot' + t, 'shin' + t, [0, -0.14, 0])
    // Legs of root: thick, and splaying into root toes at the ground.
    b.painted('leg' + t, bark(limb(0.15, 0.125, 0.18, 9, 2), P.bark), {})
    b.painted('shin' + t, bark(limb(0.125, 0.11, 0.14, 9, 2), P.bark), {})
    b.painted('foot' + t, shade(rock(0.13, s > 0 ? 3 : 5, 8, 6), P.bark, 0.6, 0.9), { p: [0, -0.02, 0.03], s: [1, 0.6, 1.2] })
    for (let r = -1; r <= 1; r++) b.painted('foot' + t, shade(rcone(0.05, 0.012, 0.22, 0.01, 6), P.bark, 0.6, 0.95), { p: [r * 0.07, -0.05, 0.13], r: [1.35, r * 0.4, 0] })
    // Arms of branch: a mossy shoulder, twigs off the forearm, twig fingers.
    b.painted('arm' + t, bark(limb(0.1, 0.085, 0.22, 8, 2), P.bark), {})
    b.painted('arm' + t, shade(sph(0.15, 9, 7), P.leaf, 0.75, 1.2), { p: [0, 0.03, 0] })
    b.painted('fore' + t, bark(limb(0.085, 0.075, 0.2, 8, 2), P.bark), {})
    b.part('fore' + t, spike(0.03, 0.2, 5), tone(P.bark, 0.9), { p: [s * 0.08, -0.08, -0.02], r: [0, 0, -s * 0.9] })
    b.part('fore' + t, sph(0.06, 6, 5), P.leaf2, { p: [s * 0.16, -0.0, -0.02] })
    b.painted('hand' + t, shade(rock(0.13, s > 0 ? 7 : 11, 8, 6), P.bark, 0.7, 1.05), {})
    for (let f = -1; f <= 1; f++) b.painted('hand' + t, shade(rcone(0.035, 0.008, 0.2, 0.008, 5), P.bark, 0.7, 1), { p: [f * 0.06, -0.12, 0.04], r: [Math.PI - 0.3, 0, f * 0.3] })
  })
  // The trunk: wide at the base, furrowed, a knot of a face with a mouth like a split.
  b.painted('torso', bark(lathe([[0, -0.08], [0.36, -0.08], [0.31, 0.18], [0.28, 0.48], [0.21, 0.62], [0, 0.66]], 14), P.bark), {})
  glare(b, 'torso', 0.11, 0.38, 0.26, 0.06, P.eye, { brow: tone(P.bark, 0.75), tilt: 0.4 })
  b.part('torso', lens(0.13, 0.045, 0.06, 10, 4), DARK, { p: [0, 0.2, 0.27], outline: false })
  for (let k = -1; k <= 1; k++) b.part('torso', spike(0.022, 0.06, 4), tone(P.bark, 1.4), { p: [k * 0.06, 0.225, 0.315], r: [Math.PI, 0, 0], outline: false })
  b.part('torso', sph(0.05, 6, 5), tone(P.bark, 0.85), { p: [0, 0.3, 0.29] })
  // The crown: leaf clusters in two tones, branches through them, moss hanging off.
  const clusters: Array<[number, number, number, number]> = [[0, 0.32, 0, 0.34], [-0.24, 0.42, 0.08, 0.24], [0.22, 0.46, -0.06, 0.24], [0.06, 0.58, 0.14, 0.2], [-0.12, 0.5, -0.2, 0.22]]
  clusters.forEach(([x, y, z, r], i) => b.painted('head', shade(sph(r, 10, 8), i % 2 ? P.leaf2 : P.leaf, 0.7, 1.2), { p: [x, y, z] }))
  b.mirror((s) => { b.part('head', spike(0.04, 0.32, 5), tone(P.bark, 0.9), { p: [s * 0.3, 0.38, 0.05], r: [0, 0, -s * 1.1] }) })
  for (let k = 0; k < 3; k++) b.part('head', cap(0.025, 0.24, 5, 2), tone(P.leaf, 0.85), { p: [-0.2 + k * 0.2, 0.06, 0.24 - Math.abs(k - 1) * 0.06] })
  if (variant === 'elder') {
    // Blossom and age: a glowing bloom, a beard of moss, antler branches.
    b.part('head', sph(0.16, 10, 8), P.extra, { p: [0, 0.66, 0.1], glow: true })
    for (let k = 0; k < 4; k++) b.part('torso', spike(0.035, 0.2, 5), tone(P.leaf, 0.9), { p: [(k - 1.5) * 0.06, 0.12, 0.27], r: [Math.PI - 0.2, 0, (k - 1.5) * 0.15] })
    b.mirror((s) => { b.part('torso', rcone(0.06, 0.012, 0.36, 0.01, 6), P.bark, { p: [s * 0.3, 0.58, 0], r: [0, 0, -s * 0.9] }) })
  }
  if (variant === 'thorn') {
    for (let k = 0; k < 10; k++) {
      const a = k * 2.4
      b.part('torso', spike(0.035, 0.18, 4), P.extra, { p: [Math.sin(a) * 0.3, 0.05 + (k % 5) * 0.11, Math.cos(a) * 0.3], r: [Math.PI / 2, a, 0] })
    }
  }
  return b.build({ height: 1.9 })
}

// ─── Golem ───────────────────────────────────────────────────────────────────

type GolemVariant = 'iron' | 'colossus' | 'cinder' | 'gargoyle' | 'cyclops'

const GOLEM: Record<GolemVariant, { stone: string; plate: string; core: string; crack: string }> = {
  iron: { stone: '#8f9bb0', plate: '#5d6a82', core: '#ffb04a', crack: '#ffb04a' },
  colossus: { stone: '#aab8cf', plate: '#4a5878', core: '#7ff4ff', crack: '#7ff4ff' },
  cinder: { stone: '#4a3a36', plate: '#2a2020', core: '#ff7a1a', crack: '#ff5a1a' },
  // The gargoyle (afterplay §6): weathered grey stone, a demon's violet heart.
  gargoyle: { stone: '#7a7a86', plate: '#4a4a56', core: '#c45aff', crack: '#a04ae0' },
  // The Cyclops (afterplay §5.3), placeholder: a giant of leathery hide and iron straps, one great eye.
  cyclops: { stone: '#b8906a', plate: '#5a4a3a', core: '#ffb04a', crack: '#8a5a3a' }
}

export const buildGolem = (variant: GolemVariant): Rig => {
  const P = GOLEM[variant]
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('hips', 'root', [0, 0.38, 0])
  b.bone('torso', 'hips', [0, 0.02, 0])
  b.bone('head', 'torso', [0, 0.62, 0])
  b.mirror((s, t) => {
    b.bone('arm' + t, 'torso', [s * 0.48, 0.48, 0])
    b.bone('fore' + t, 'arm' + t, [0, -0.22, 0])
    b.bone('hand' + t, 'fore' + t, [0, -0.24, 0])
    if (s > 0) b.bone('weapon', 'handR', [0, 0, 0], FIST)
    else b.bone('offhand', 'handL', [0, 0, 0], FIST)
    b.bone('leg' + t, 'hips', [s * 0.2, 0, 0])
    b.bone('shin' + t, 'leg' + t, [0, -0.18, 0])
    b.bone('foot' + t, 'shin' + t, [0, -0.16, 0])
    // Legs: short pillars of stone, a slab of a foot.
    b.painted('leg' + t, shade(rock(0.15, s > 0 ? 21 : 23, 8, 6), P.stone, 0.6, 0.95), { p: [0, -0.08, 0], s: [1, 1.15, 1] })
    b.painted('shin' + t, shade(rock(0.14, s > 0 ? 25 : 27, 8, 6), P.stone, 0.6, 0.95), { p: [0, -0.06, 0] })
    b.painted('foot' + t, shade(rbox(0.26, 0.1, 0.34, 0.35, 8, 6), P.plate, 0.6, 1), { p: [0, -0.02, 0.04] })
    // Arms: a boulder shoulder under a plate, a huge forearm, a fist like a rock.
    b.painted('arm' + t, shade(rock(0.2, s > 0 ? 31 : 33, 9, 7), P.stone, 0.7, 1.1), { p: [0, -0.06, 0] })
    b.painted('arm' + t, shade(rbox(0.34, 0.12, 0.32, 0.4, 8, 6), P.plate, 0.7, 1.15), { p: [s * 0.04, 0.12, 0], r: [0, 0, -s * 0.35] })
    for (let k = 0; k < 2; k++) b.part('arm' + t, sph(0.025, 5, 4), tone(P.plate, 1.5), { p: [s * (0.0 + k * 0.1), 0.19 - k * 0.03, 0.14], outline: false })
    b.painted('fore' + t, shade(rock(0.19, s > 0 ? 35 : 37, 9, 7), P.stone, 0.65, 1.05), { p: [0, -0.1, 0.02], s: [1, 1.2, 1] })
    b.part('fore' + t, rod(0.018, 0.22, 4), P.crack, { p: [s * 0.13, -0.1, 0.08], r: [0, 0, s * 0.2], glow: true, outline: false })
    b.painted('hand' + t, shade(rock(0.19, s > 0 ? 41 : 43, 9, 7), P.plate, 0.6, 1), {})
  })
  // The body: a heap of boulders round a core whose light leaks out of the cracks.
  b.painted('torso', shade(rock(0.42, 51, 12, 9), P.stone, 0.62, 1.12), { p: [0, 0.32, -0.02], s: [1.05, 0.88, 0.78] })
  b.painted('torso', shade(rock(0.24, 53, 9, 7), P.stone, 0.62, 1.05), { p: [0, 0.02, 0], s: [1.2, 0.7, 1] })
  b.painted('torso', shade(rbox(0.5, 0.36, 0.14, 0.4, 10, 8), P.plate, 0.7, 1.2), { p: [0, 0.38, 0.26] })
  b.part('torso', sph(0.12, 10, 8), P.core, { p: [0, 0.34, 0.33], glow: true, outline: false })
  b.part('torso', torus(0.15, 0.035, 6, 14), tone(P.plate, 0.7), { p: [0, 0.34, 0.33] })
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.3
    b.part('torso', rod(0.016, 0.24, 4), P.crack, { p: [Math.cos(a) * 0.26, 0.34 + Math.sin(a) * 0.2, 0.28], r: [0, 0, a + Math.PI / 2], glow: true, outline: false })
  }
  // The head: small, sunk between the shoulders, a slit of light for eyes under a brow of rock.
  b.painted('head', shade(rock(0.2, 61, 9, 7), P.stone, 0.65, 1.1), { p: [0, 0.08, 0.02], s: [1.1, 0.85, 1] })
  if (variant === 'cyclops') {
    // The one great eye: a white ball, a burning iris, a heavy lid of brow.
    b.part('head', sph(0.1, 10, 8), '#f4ecd8', { p: [0, 0.09, 0.15] })
    b.part('head', sph(0.05, 8, 6), P.core, { p: [0, 0.09, 0.235], glow: true, outline: false })
    b.part('head', sph(0.022, 6, 5), DARK, { p: [0, 0.09, 0.278], outline: false })
  } else b.part('head', rbox(0.22, 0.045, 0.06, 0.5, 8, 4), P.core, { p: [0, 0.08, 0.2], glow: true, outline: false })
  b.painted('head', shade(rbox(0.32, 0.08, 0.14, 0.4, 8, 6), P.plate, 0.8, 1.2), { p: [0, 0.15, 0.15], r: [0.3, 0, 0] })
  if (variant === 'colossus') {
    // Crystal grown through it.
    for (let k = 0; k < 5; k++) b.part('torso', spike(0.08, 0.42 - k * 0.04, 5), k % 2 ? '#7ff4ff' : '#c8faff', { p: [-0.3 + k * 0.15, 0.62, -0.18], r: [-0.5, 0, (k - 2) * 0.25], glow: k % 2 === 0 })
    b.mirror((s) => { b.part('head', rcone(0.07, 0.015, 0.3, 0.012, 7), P.plate, { p: [s * 0.18, 0.26, 0], r: [0, 0, -s * 0.5] }) })
  }
  if (variant === 'cinder') {
    for (let k = 0; k < 4; k++) b.part('torso', rock(0.09, 70 + k, 6, 5), '#ff7a1a', { p: [-0.24 + k * 0.16, 0.6, -0.1], glow: true })
  }
  return b.build({ height: 2 })
}

// ─── Elementals and other floating things ────────────────────────────────────

type ElementalVariant = 'fire' | 'emberLord' | 'void' | 'essence'

/** Each variant's glow, body, depth and heart. The Blood Alchemist's homunculus
 *  (#95) is a bubbly drop of life essence: pink and crimson, a warm glow. */
const ELEMENTAL_TONES: Record<ElementalVariant, [string, string, string, string]> = {
  fire: ['#ffd27a', '#ff7a1a', '#d83a10', '#3a1a14'],
  emberLord: ['#ffd27a', '#ff7a1a', '#d83a10', '#3a1a14'],
  void: ['#d8a8ff', '#8a4ae0', '#4a1a9a', '#1c0c38'],
  essence: ['#ffc8d8', '#ff4a6a', '#a81838', '#4a0c1c']
}

export const buildElemental = (variant: ElementalVariant): Rig => {
  const [hot, mid, deep, coal] = ELEMENTAL_TONES[variant]
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('hips', 'root', [0, 0.5, 0])
  b.bone('torso', 'hips', [0, 0, 0])
  b.bone('head', 'torso', [0, 0.46, 0])
  b.mirror((s, t) => {
    b.bone('arm' + t, 'torso', [s * 0.34, 0.34, 0])
    b.bone('fore' + t, 'arm' + t, [0, -0.13, 0])
    b.bone('hand' + t, 'fore' + t, [0, -0.13, 0])
    if (s > 0) b.bone('weapon', 'handR', [0, 0, 0], FIST)
    else b.bone('offhand', 'handL', [0, 0, 0], FIST)
    b.painted('arm' + t, gradY(limb(0.08, 0.07, 0.13, 7, 2), mid, hot), { glow: true })
    b.painted('fore' + t, gradY(limb(0.07, 0.06, 0.13, 7, 2), mid, hot), { glow: true })
    // A fist of flame: a coal at its heart, tongues licking up off it.
    b.part('hand' + t, sph(0.12, 8, 6), mid, { glow: true })
    b.part('hand' + t, rock(0.075, s > 0 ? 3 : 4, 6, 5), coal, { p: [0, -0.02, 0.05] })
    for (let k = 0; k < 3; k++) b.part('hand' + t, spike(0.05, 0.2, 5), k === 1 ? hot : mid, { p: [(k - 1) * 0.06, 0.1, 0], r: [0, 0, (k - 1) * -0.4], glow: true, outline: false })
  })
  // The body: layers of flame round a coal heart, tongues off the shoulders, a wisp below.
  b.painted('torso', gradY(lathe([[0, -0.5], [0.09, -0.32], [0.26, 0], [0.3, 0.24], [0.2, 0.44], [0, 0.5]], 12), deep, mid), { glow: true })
  b.painted('torso', gradY(lathe([[0, -0.22], [0.16, 0.02], [0.19, 0.24], [0.1, 0.38], [0, 0.42]], 10), mid, hot), { p: [0, 0, 0.07], glow: true, outline: false })
  b.part('torso', rock(0.1, 9, 7, 5), coal, { p: [0, 0.16, 0.2] })
  b.part('torso', sph(0.06, 6, 5), '#ffffff', { p: [0, 0.16, 0.27], glow: true, outline: false })
  for (let k = 0; k < 6; k++) {
    const a = (k / 5 - 0.5) * 2.4
    b.part('torso', spike(0.07, 0.3 - Math.abs(a) * 0.04, 5), k % 2 ? hot : mid, { p: [Math.sin(a) * 0.26, 0.36, Math.cos(a) * 0.04 - 0.04], r: [-0.3, 0, -a * 0.6], glow: true })
  }
  // Coals that orbit it (they hang off the body: the body's own sway turns them).
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.6
    b.part('torso', rock(0.055, 12 + k, 6, 4), coal, { p: [Math.cos(a) * 0.42, 0.1 + (k % 2) * 0.22, Math.sin(a) * 0.42] })
  }
  // The head: a coal skull cracked with light, eyes that burn.
  b.part('head', rock(0.24, 17, 10, 8), coal, { p: [0, 0.14, 0] })
  for (let k = 0; k < 3; k++) b.part('head', rod(0.014, 0.16, 4), hot, { p: [(k - 1) * 0.1, 0.24 - Math.abs(k - 1) * 0.06, 0.18], r: [0.3, 0, (k - 1) * 0.6], glow: true, outline: false })
  glare(b, 'head', 0.09, 0.14, 0.2, 0.055, '#ffffff', { socket: hot, tilt: 0.45 })
  for (let k = 0; k < 5; k++) {
    b.part('head', spike(0.09 - Math.abs(k - 2) * 0.012, 0.42 - Math.abs(k - 2) * 0.07, 6), k % 2 ? mid : hot, { p: [(k - 2) * 0.1, 0.36, -0.04], r: [-0.2, 0, -(k - 2) * 0.32], glow: true })
  }
  if (variant === 'emberLord') {
    b.mirror((s) => { b.part('head', rcone(0.07, 0.015, 0.36, 0.012, 7), coal, { p: [s * 0.24, 0.3, 0], r: [-0.3, 0, -s * 0.75] }) })
    b.part('torso', torus(0.3, 0.04, 6, 16), coal, { p: [0, 0.16, 0], r: [Math.PI / 2, 0, 0] })
    for (let k = 0; k < 6; k++) b.part('torso', spike(0.035, 0.12, 4), hot, { p: [Math.cos(k) * 0.3, 0.2, Math.sin(k) * 0.3], glow: true, outline: false })
  }
  return b.build({ height: 1.5 })
}

// ─── Naga ────────────────────────────────────────────────────────────────────

type NagaVariant = 'naga' | 'oracle' | 'serpent' | 'seaDemon' | 'leviathan'

const NAGA: Record<NagaVariant, { scale: string; belly: string; fin: string; eye: string; gold: string }> = {
  naga: { scale: '#2fb0a0', belly: '#d8f4e4', fin: '#1f7a8a', eye: '#ffe07a', gold: '#d9a83a' },
  oracle: { scale: '#26c8b0', belly: '#eafff4', fin: '#6a4fe0', eye: '#e8d0ff', gold: '#ffd24a' },
  serpent: { scale: '#1f6a9a', belly: '#bfe8f4', fin: '#0f3a6a', eye: '#7fffd0', gold: '#c9a24a' },
  // The Breaking's serpents (afterplay §6): a sea-demon in drowned black-teal (the hydra's spawn has a rig of its own, `snakeRig.ts`).
  seaDemon: { scale: '#1a3a44', belly: '#6a9aa0', fin: '#a02a3a', eye: '#ff5a4a', gold: '#5a6a6a' },
  // The Leviathan (afterplay §5.5), placeholder: a great sea-serpent in deep-water blue with coral fins.
  leviathan: { scale: '#1e4a7a', belly: '#9ac8e0', fin: '#e05a4a', eye: '#ffe07a', gold: '#3a6a8a' }
}

/** A serpent's length: banded belly scales below, the coat above. */
const scales = (g: BufferGeometry, P: { scale: string; belly: string }): BufferGeometry => {
  const [lo, hi] = yRange(g)
  return paintBy(g, (_x, y, z) => {
    const k = (y - lo) / Math.max(1e-5, hi - lo)
    if (k < 0.35) return Math.abs(Math.sin(z * 40)) > 0.75 ? tone(P.belly, 0.82) : P.belly
    return tone(P.scale, 0.8 + 0.35 * k)
  })
}

export const buildNaga = (variant: NagaVariant): Rig => {
  const P = NAGA[variant]
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('hips', 'root', [0, 0.42, 0])
  b.bone('torso', 'hips', [0, 0.02, 0])
  b.bone('head', 'torso', [0, 0.42, 0])
  b.bone('tail1', 'hips', [0, -0.1, -0.1])
  b.bone('tail2', 'tail1', [0, -0.2, -0.3])
  b.bone('tail3', 'tail2', [0, -0.06, -0.34])
  b.mirror((s, t) => {
    b.bone('arm' + t, 'torso', [s * 0.235, 0.33, 0])
    b.bone('fore' + t, 'arm' + t, [0, -0.14, 0])
    b.bone('hand' + t, 'fore' + t, [0, -0.13, 0])
    // The trident stands upright in a hanging hand; the oracle strikes with a bare one.
    if (s > 0) b.bone('weapon', 'handR', [0, 0, 0.06], variant === 'oracle' ? FIST : [-1.45, 0, 0])
    else b.bone('offhand', 'handL', [0, 0, 0], FIST)
    b.painted('arm' + t, shade(limb(0.065, 0.055, 0.14, 7, 2), P.scale, 0.8, 1.1), {})
    b.painted('fore' + t, shade(limb(0.055, 0.05, 0.13, 7, 2), P.scale, 0.8, 1.1), {})
    b.part('fore' + t, torus(0.06, 0.018, 5, 12), P.gold, { p: [0, -0.07, 0], r: [Math.PI / 2, 0, 0] })
    b.part('fore' + t, spike(0.03, 0.14, 4), P.fin, { p: [s * 0.04, -0.04, -0.05], r: [-1.2, 0, s * 0.5] })
    b.painted('hand' + t, shade(sph(0.07, 8, 6), P.scale, 0.8, 1.1), {})
    for (let f = -1; f <= 1; f++) b.part('hand' + t, spike(0.012, 0.06, 4), BONE_WHITE, { p: [f * 0.03, -0.06, 0.04], r: [Math.PI - 0.4, 0, 0], outline: false })
  })
  // The torso: scaled, a pale front, a gold collar; fins down the spine.
  b.painted('torso', scales(ell(0.2, 0.235, 0.17, 12, 8), P), { p: [0, 0.2, 0] })
  b.part('torso', torus(0.16, 0.025, 5, 16), P.gold, { p: [0, 0.37, 0.01], r: [Math.PI / 2 - 0.2, 0, 0] })
  b.part('torso', sph(0.035, 6, 5), P.eye, { p: [0, 0.34, 0.16], glow: true, outline: false })
  // The coil: fat segments curling behind, banded underneath, a fin ridge, a tail fin.
  b.painted('hips', scales(ell(0.23, 0.2, 0.24, 10, 7), P), { p: [0, -0.1, -0.02] })
  b.painted('tail1', scales(ell(0.2, 0.17, 0.27, 10, 7), P), { p: [0, -0.14, -0.14] })
  b.painted('tail2', scales(ell(0.15, 0.13, 0.25, 10, 7), P), { p: [0, -0.03, -0.16] })
  b.painted('tail3', shade(rcone(0.11, 0.02, 0.38, 0.015, 8), P.scale, 0.75, 1.1), { p: [0, 0, -0.14], r: [-Math.PI / 2, 0, 0] })
  for (const [bone, z, h] of [['hips', -0.02, 0.2], ['tail1', -0.14, 0.18], ['tail2', -0.16, 0.14]] as const) {
    b.part(bone, spike(0.04, h, 4), P.fin, { p: [0, (bone === 'hips' ? 0.08 : bone === 'tail1' ? 0.02 : 0.1), z], r: [-0.6, 0, 0] })
  }
  b.part('tail3', plate([[0, 0.05], [0.16, -0.12], [0, -0.06], [-0.16, -0.12]], 0.03), P.fin, { p: [0, 0, -0.32] })
  // The head: a hood spread behind it, a long jaw with fangs, slit eyes.
  b.painted('head', shade(sph(0.25, 14, 10), P.scale, 0.75, 1.15), { p: [0, 0.25, 0] })
  b.painted('head', shade(ell(0.16, 0.1, 0.16, 10, 6), P.scale, 0.8, 1.1), { p: [0, 0.16, 0.18] })
  b.part('head', ell(0.13, 0.05, 0.13, 10, 5), P.belly, { p: [0, 0.1, 0.2] })
  b.part('head', lens(0.11, 0.015, 0.03, 8, 3), DARK, { p: [0, 0.12, 0.33], outline: false })
  b.mirror((s) => {
    b.part('head', spike(0.016, 0.07, 4), BONE_WHITE, { p: [s * 0.05, 0.1, 0.32], r: [Math.PI, 0, 0], outline: false })
    // The hood: a fan of fin behind each cheek, its colour darkening to the edge.
    const hood = plate(([[0, 0.18], [0.24, 0.1], [0.3, -0.12], [0.12, -0.26], [0, -0.2]] as Array<[number, number]>).map(([x, y]) => [s * x, y] as [number, number]), 0.03)
    b.painted('head', gradY(hood, tone(P.fin, 0.6), tone(P.fin, 1.25)), { p: [s * 0.12, 0.26, -0.08], r: [0, -s * 0.5, s * 1.35] })
  })
  glare(b, 'head', 0.1, 0.27, 0.22, 0.055, P.eye, { brow: tone(P.scale, 0.75), tilt: 0.4 })
  b.part('head', spike(0.05, 0.3, 5), P.fin, { p: [0, 0.48, -0.06], r: [-0.6, 0, 0] })
  if (variant === 'oracle') {
    b.part('handL', sph(0.13, 10, 8), '#7fe8ff', { p: [0, 0.06, 0.16], glow: true })
    b.part('head', torus(0.22, 0.025, 5, 16), P.gold, { p: [0, 0.5, -0.04], r: [Math.PI / 2 + 0.3, 0, 0] })
    for (let k = 0; k < 5; k++) b.part('head', spike(0.025, 0.12, 4), P.gold, { p: [Math.cos(k * 0.6 + 1.6) * 0.22, 0.5 + Math.sin(k * 0.6 + 1.6) * 0.06, -0.04], r: [0, 0, k * 0.6 - 1.2], outline: false })
  } else if (variant !== 'leviathan') {
    // A trident (the Leviathan strikes with its claws).
    b.part('weapon', rcyl(0.024, 1, 0.012, 8, 2), P.gold, { p: [0, 0, 0.3], r: [Math.PI / 2, 0, 0] })
    b.part('weapon', rbox(0.2, 0.04, 0.04, 0.5, 6, 4), P.gold, { p: [0, 0, 0.78] })
    for (let k = -1; k <= 1; k++) b.part('weapon', rcone(0.03, 0.006, 0.22, 0.006, 6), '#e8f4ff', { p: [k * 0.08, 0, 0.9], r: [Math.PI / 2, 0, 0] })
  }
  return b.build({ height: 1.6 })
}

// ─── Wings: a membrane on finger bones ───────────────────────────────────────

/**
 * One wing on `bone`, spreading toward `s` (−1 left, +1 right): a membrane
 * scalloped between its fingers, shaded lighter toward the leading edge, the
 * arm and finger bones over it, a claw at the wrist. `span` and `chord` in
 * metres; the root sits at the bone.
 */
const wing = (b: RigBuilder, bone: string, s: -1 | 1, span: number, chord: number, skin: string, bones: string, claw: string, o: { edge?: string; vein?: string } = {}): void => {
  const wrist: [number, number] = [0.5 * span, 0.12 * chord]
  const tips: [[number, number], [number, number], [number, number]] = [[1 * span, -0.08 * chord], [0.86 * span, -0.62 * chord], [0.5 * span, -0.92 * chord]]
  const outline: Array<[number, number]> = [
    [0, 0.14 * chord], [wrist[0], wrist[1] + 0.04 * chord], tips[0],
    [0.8 * span, -0.34 * chord], tips[1],
    [0.58 * span, -0.6 * chord], tips[2],
    [0.24 * span, -0.62 * chord], [0, -0.38 * chord]
  ]
  const pts = outline.map(([x, y]) => [s * x, y] as [number, number])
  const mem = plate(pts, 0.022 * span)
  // Lighter at the leading edge (+z), the colour deepening toward the trailing scallops.
  let zlo = Infinity
  let zhi = -Infinity
  const p = mem.attributes.position!
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < zlo) zlo = z; if (z > zhi) zhi = z }
  paintBy(mem, (_x, _y, z) => mixHex(tone(skin, 0.7), o.edge ?? tone(skin, 1.2), ((z - zlo) / Math.max(1e-5, zhi - zlo)) ** 1.6))
  b.painted(bone, mem, { p: [0, 0.02, 0] })
  const arm = (a: V3, c: V3, r: number): void => { b.painted(bone, shade(between(rod(r, Math.hypot(c[0] - a[0], c[2] - a[2]), 5), a, c), bones, 0.8, 1.1), {}) }
  const w: V3 = [s * wrist[0], 0.03, wrist[1]]
  arm([0, 0.03, 0.1 * chord], w, 0.045 * span)
  for (const t of tips) arm(w, [s * t[0], 0.03, t[1]], 0.026 * span)
  // Veins of light through the membrane (over it, so they read from above).
  if (o.vein) {
    for (let i = 0; i < tips.length - 1; i++) {
      const m: V3 = [s * (tips[i]![0] + tips[i + 1]![0]) * 0.45, 0.045, (tips[i]![1] + tips[i + 1]![1]) * 0.45]
      b.part(bone, between(rod(0.006 * span, 1, 4), w, m), o.vein, { glow: true, outline: false })
    }
  }
  b.part(bone, spike(0.035 * span, 0.14 * span, 5), claw, { p: [w[0], 0.08, w[2] + 0.03], r: [-0.4, 0, 0] })
}

// ─── Wyvern and dragon ───────────────────────────────────────────────────────

type WyvernVariant = 'wyvern' | 'matriarch' | 'spiritHawk' | 'hatchling'

/** Hide, belly, wing skin and eye. The Beastcaller's hawk (#86) is the small wyvern in a hawk's browns. */
const WYVERN_TONES: Record<WyvernVariant, [string, string, string, string]> = {
  wyvern: ['#d8683a', '#ffd9a8', '#b8482a', '#ffe07a'],
  matriarch: ['#8a3a6a', '#f4c8e0', '#5a1a4a', '#ff8ad8'],
  spiritHawk: ['#b8864a', '#f4e4c0', '#7a5a34', '#ffe07a'],
  // The Breaking's drake hatchling (afterplay §6), in young amber.
  hatchling: ['#c9782a', '#ffe0a8', '#8a3a1a', '#ff4a2a']
}

/** One feathered wing in down and three rows of quills, lying flat behind the arm; the root sits at the bone. */
const featherWing = (b: RigBuilder, bone: string, s: -1 | 1, down: string, quill: string, tip: string, claw: string): void => {
  const E: V3 = [s * 0.25, 0.025, 0.09], H: V3 = [s * 0.51, 0.07, 0.03]
  const arm = (a: V3, c: V3, r: number): void => { b.painted(bone, shade(between(rod(r, Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), 7), a, c), down, 0.8, 1.1), {}) }
  arm([0, 0, 0], E, 0.055); arm(E, H, 0.042)
  // (Each quill lies a little over the last: none share a plane.)
  const feather = (at: V3, to: number, len: number, w: number, c: string, y: number): void => {
    b.part(bone, plate([[-w, 0], [-w, -0.62 * len], [0, -len], [w, -0.62 * len], [w, 0]], 0.014), c, { p: [at[0], at[1] + y, at[2]], r: [0.06, -s * to, s * 0.12] })
  }
  for (let i = 0; i < 6; i++) { const k = i / 5; feather(H, 1.45 - 1.35 * k, 0.55 - 0.12 * k, 0.048, i % 2 ? tone(tip, 1.12) : tip, 0.004 * (i % 3)) }
  for (let i = 0; i < 6; i++) { const k = i / 6; feather([H[0] + (0.02 * s - H[0]) * k, 0.05 - 0.04 * k, 0.05], 0.12 - 0.2 * k, 0.4, 0.05, i % 2 ? quill : tone(quill, 0.9), -0.02 + 0.005 * (i % 3)) }
  for (let i = 0; i < 7; i++) { const k = i / 7; feather([H[0] * (1 - k), 0.085 - 0.05 * k, 0.07], 0.2, 0.2, 0.04, i % 2 ? down : tone(down, 1.12), 0.008 + 0.012 * (i % 2)) }
  b.part(bone, spike(0.02, 0.11, 5), claw, { p: [H[0] + s * 0.05, H[1] + 0.02, H[2] + 0.03], r: [1.1, 0, -s * 0.9] })
}

/** The harpy (#324): a fierce bird-woman leaning into the wind, on the wyvern's bone names in places of her own, so she flies and stoops as it does. */
export const buildHarpy = (): Rig => {
  const down = '#74488a', quill = '#5c386e', tip = '#3a2348', lilac = '#c9add0', skin = '#e2b48c', shank = '#e2ab48', claw = '#3a3034', strap = '#7a4a2c'
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.9, 0])
  b.bone('neck', 'body', [0, 0.23, 0.15])
  b.bone('head', 'neck', [0, 0.11, 0.055])
  b.bone('tail', 'body', [0, -0.1, -0.26])
  const feathers = (g: BufferGeometry): BufferGeometry => coat(g, lilac, down, quill)
  b.painted('body', feathers(ell(0.155, 0.146, 0.17, 12, 8)), { p: [0, -0.1, -0.15], r: [0.5, 0, 0] })
  b.painted('body', feathers(cap(0.12, 0.16, 10, 3)), { p: [0, -0.02, -0.08], r: [0.65, 0, 0] })
  b.painted('body', feathers(ell(0.17, 0.15, 0.15, 12, 9)), { p: [0, 0.11, 0.04], r: [0.45, 0, 0] })
  b.part('body', torus(0.135, 0.022, 5, 14), strap, { p: [0, 0.045, -0.01], r: [2.2, 0, 0], s: [1.1, 1.0, 1] })
  b.painted('neck', shade(limb(0.065, 0.055, 0.12, 8, 2), skin, 0.8, 1), { p: [0, 0.07, 0.03], r: [0.35, 0, 0] })
  b.mirror((s, t) => {
    b.bone('wing' + t, 'body', [s * 0.16, 0.19, 0.06])
    b.bone('leg' + t, 'body', [s * 0.108, -0.16, -0.13])
    featherWing(b, 'wing' + t, s, down, quill, tip, claw)
    b.painted('leg' + t, feathers(ell(0.095, 0.15, 0.11, 9, 7)), { p: [0, -0.06, 0.03], r: [-0.25, 0, 0] })
    b.painted('leg' + t, shade(limb(0.04, 0.028, 0.2, 6, 2), shank, 0.8, 1.05), { p: [s * 0.01, -0.27, 0.03], r: [0.45, 0, 0] })
    for (let k = -1; k <= 1; k++) {
      b.part('leg' + t, limb(0.024, 0.02, 0.09, 5, 1), shank, { p: [s * 0.01 + k * 0.045, -0.39, 0.06], r: [1.35, k * 0.5, 0] })
      b.part('leg' + t, spike(0.018, 0.1, 5), claw, { p: [s * 0.01 + k * 0.075, -0.45, 0.115], r: [2.7, 0, k * -0.2], outline: false })
    }
    b.part('leg' + t, spike(0.018, 0.1, 5), claw, { p: [s * 0.01, -0.43, -0.09], r: [3.3, 0, 0], outline: false })
  })
  for (let k = -2; k <= 2; k++) b.part('tail', plate([[-0.05, 0], [-0.055, -0.4], [0, -0.58], [0.055, -0.4], [0.05, 0]], 0.014), k % 2 ? quill : tone(quill, 0.82), { p: [k * 0.02, 0.006 * Math.abs(k), 0], r: [-0.32, -k * 0.27, 0] })
  // The head: a stern face under a crest of long feathers.
  b.painted('head', shade(ell(0.125, 0.15, 0.135, 12, 9), skin, 0.8, 1.05), { p: [0, 0.14, 0.04] })
  b.part('head', spike(0.024, 0.08, 4), tone(skin, 0.92), { p: [0, 0.11, 0.185], r: [1.9, 0, 0], outline: false })
  b.part('head', ell(0.034, 0.008, 0.012, 7, 4), '#8a4a48', { p: [0, 0.045, 0.158], outline: false })
  b.painted('head', shade(sph(0.136, 12, 8), quill, 0.8, 1.1), { p: [0, 0.2, -0.035] })
  for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) {
    const back = 0.15 - 0.62 * r - 0.1 * Math.abs(k)
    b.part('head', spike(0.045, 0.24 - 0.02 * Math.abs(k), 4), (r + k) % 2 ? tip : quill, { p: [k * 0.05, 0.33 - 0.055 * r - 0.02 * Math.abs(k), 0.05 - 0.07 * r], r: [back - 0.35, 0, -k * 0.3] })
  }
  glare(b, 'head', 0.052, 0.155, 0.13, 0.03, '#ffb02a', { brow: tip })
  return b.build({ height: 1.75 })
}

/** Every other flier here is one mesh on one rig (owner, 2026-12-24): the pack hawk is the Wyvern Matriarch in browns, and small. */
export const buildWyvern = (variant: WyvernVariant = 'wyvern'): Rig => {
  const [hide, belly, skin, eye] = WYVERN_TONES[variant]
  const horn = '#f4e8d0'
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.9, 0])
  b.bone('neck', 'body', [0, 0.14, 0.3])
  b.bone('head', 'neck', [0, 0.2, 0.22])
  b.bone('tail', 'body', [0, 0, -0.36])
  b.mirror((s, t) => {
    b.bone('wing' + t, 'body', [s * 0.2, 0.18, 0])
    b.bone('leg' + t, 'body', [s * 0.14, -0.2, -0.04])
    wing(b, 'wing' + t, s, 0.95, 0.62, skin, hide, horn)
    // Legs: a thigh, a shin, talons.
    b.painted('leg' + t, coat(ell(0.09, 0.12, 0.11, 8, 6), belly, hide, tone(hide, 0.8)), { p: [0, -0.04, 0] })
    b.painted('leg' + t, shade(limb(0.05, 0.04, 0.16, 6, 2), hide, 0.7, 1), { p: [0, -0.12, 0.02], r: [0.3, 0, 0] })
    for (let k = -1; k <= 1; k++) b.part('leg' + t, spike(0.022, 0.09, 4), horn, { p: [k * 0.035, -0.29, 0.1], r: [1.7, k * 0.3, 0], outline: false })
  })
  b.painted('body', coat(ell(0.28, 0.27, 0.42, 12, 8), belly, hide, tone(hide, 0.75)), {})
  for (let k = 0; k < 4; k++) b.part('body', spike(0.05, 0.18, 5), skin, { p: [0, 0.27, 0.2 - k * 0.16], r: [-0.7, 0, 0] })
  b.painted('neck', coat(cap(0.11, 0.2, 8, 3), belly, hide, tone(hide, 0.8)), { p: [0, 0.08, 0.08], r: [0.8, 0, 0] })
  b.part('neck', spike(0.04, 0.14, 5), skin, { p: [0, 0.2, 0.0], r: [-0.8, 0, 0] })
  // The head: a long snout, a lower jaw with teeth, swept horns, eyes under a ridge.
  b.painted('head', coat(sph(0.2, 12, 9), belly, hide, tone(hide, 0.8)), { p: [0, 0.06, 0.04] })
  b.painted('head', coat(ell(0.12, 0.09, 0.2, 10, 6), belly, hide, tone(hide, 0.85)), { p: [0, 0.02, 0.24] })
  b.painted('head', shade(ell(0.1, 0.05, 0.17, 8, 5), belly, 0.75, 0.95), { p: [0, -0.07, 0.22] })
  b.part('head', lens(0.08, 0.015, 0.03, 8, 3), DARK, { p: [0, -0.03, 0.38], outline: false })
  b.mirror((s) => {
    b.painted('head', shade(rcone(0.06, 0.012, 0.3, 0.01, 7), horn, 0.8, 1.05), { p: [s * 0.12, 0.22, -0.08], r: [-0.85, 0, -s * 0.25] })
    b.part('head', spike(0.016, 0.06, 4), BONE_WHITE, { p: [s * 0.05, -0.05, 0.36], r: [Math.PI, 0, 0], outline: false })
    b.part('head', sph(0.02, 5, 4), DARK, { p: [s * 0.04, 0.07, 0.43], outline: false })
  })
  glare(b, 'head', 0.1, 0.1, 0.2, 0.05, eye, { brow: tone(hide, 0.75) })
  // The tail: tapering, a spade of skin at its end.
  b.painted('tail', shade(rcone(0.14, 0.02, 0.72, 0.015, 8), hide, 0.75, 1.1), { p: [0, 0, -0.34], r: [-Math.PI / 2, 0, 0] })
  b.part('tail', plate([[0, 0.06], [0.14, -0.08], [0, -0.26], [-0.14, -0.08]], 0.025), skin, { p: [0, 0.02, -0.68] })
  return b.build({ height: 1.9 })
}

type DragonVariant = 'void' | 'ally' | 'drake' | 'elder'

const DRAGON: Record<DragonVariant, { hide: string; top: string; belly: string; skin: string; skinEdge: string; horn: string; hornBase: string; glow: string; mouth: string }> = {
  // The Void Dragon: near-black violet, lit only where it means harm.
  void: { hide: '#22113e', top: '#3e2474', belly: '#7a66a8', skin: '#1e0c3c', skinEdge: '#5a32a0', horn: '#efe6f8', hornBase: '#3a2a4a', glow: '#c87aff', mouth: '#2a0a24' },
  ally: { hide: '#5a3aa8', top: '#8a6ae0', belly: '#e0d0f8', skin: '#3a2478', skinEdge: '#9a7ae8', horn: '#f8f0ff', hornBase: '#6a5a80', glow: '#e0a8ff', mouth: '#4a1a3a' },
  drake: { hide: '#1e4a52', top: '#2f7a7a', belly: '#9ad0c0', skin: '#123a40', skinEdge: '#3fa0a0', horn: '#e0f0e8', hornBase: '#2a4a48', glow: '#5ff0e0', mouth: '#1a2a2a' },
  // The Breaking's Elder Dragon (afterplay §5.7) in ember red and old bone.
  elder: { hide: '#5a1a12', top: '#8a2a1a', belly: '#e8b080', skin: '#3a0e0a', skinEdge: '#ff6a3a', horn: '#f4ead8', hornBase: '#5a4a3a', glow: '#ffb03a', mouth: '#2a0a06' }
}

/** A run of segments along `pts` (a horn, a curling spine), tapering from `r0` to `r1`, shaded `base` → `tip`. */
const curl = (b: RigBuilder, bone: string, pts: V3[], r0: number, r1: number, base: string, tip: string): void => {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!
    const c = pts[i + 1]!
    const ka = i / (pts.length - 1)
    const kb = (i + 1) / (pts.length - 1)
    const len = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2])
    const g = rcone(r0 + (r1 - r0) * ka, Math.max(0.006, r0 + (r1 - r0) * kb), len * 1.08, Math.min(0.012, r1 * 0.5 + 0.004), 7)
    b.painted(bone, between(gradY(g, mixHex(base, tip, ka), mixHex(base, tip, kb)), a, c), {})
  }
}

/**
 * The dragons are ONE mesh on one rig in colours of their own (owner, 2026-12-24): the Void Dragon, the ally, the Elder Dragon and
 * the intro's drake; the foes' `scale` makes them bigger or smaller. (The Hydra is a figure of its own: `buildHydra`.)
 */
export const buildDragon = (variant: DragonVariant): Rig => {
  const P = DRAGON[variant]
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.78, 0])
  // A chain wherever it bends (#74): a neck of two, a tail of three, legs of
  // shoulder or thigh, shin and foot, so it moves as an animal, not a figure.
  b.bone('neck', 'body', [0, 0.24, 0.5])
  b.bone('neck2', 'neck', [0, 0.16, 0.13])
  b.bone('head', 'neck2', [0, 0.2, 0.17])
  b.bone('jaw', 'head', [0, -0.04, 0.1])
  b.bone('tail1', 'body', [0, 0, -0.56])
  b.bone('tail2', 'tail1', [0, 0, -0.52])
  b.bone('tail3', 'tail2', [0, 0, -0.46])
  const hide = (g: BufferGeometry): BufferGeometry => coat(g, P.belly, P.hide, P.top)
  // ── Wings: big, membrane dark with a lit leading edge, veins of light ──
  b.mirror((s, t) => {
    // Held up and swept back at rest: a dragon spreads, it does not hang its wings out flat.
    b.bone('wing' + t, 'body', [s * 0.32, 0.36, -0.02], [0, s * 0.28, s * 0.42])
    wing(b, 'wing' + t, s, 1.75, 1.05, P.skin, P.hide, P.horn, { edge: P.skinEdge, vein: P.glow })
  })
  // ── The body: a deep chest over the haunches, shoulders the wings grow from ──
  const chest = ell(0.5, 0.5, 0.52, 14, 10)
  const [lo, hi] = yRange(chest)
  paintBy(chest, (_x, y, z) => {
    const k = (y - lo) / (hi - lo)
    if (k < 0.34) return Math.abs(Math.sin(z * 16)) > 0.82 ? tone(P.belly, 0.72) : P.belly
    return mixHex(P.hide, P.top, clamp01((k - 0.34) / 0.66))
  })
  b.painted('body', chest, { p: [0, 0.06, 0.26] })
  b.painted('body', hide(ell(0.42, 0.4, 0.48, 12, 9)), { p: [0, -0.02, -0.26] })
  b.mirror((s) => { b.painted('body', hide(ell(0.22, 0.2, 0.26, 10, 7)), { p: [s * 0.3, 0.3, 0.04] }) })
  // Cracks of light across the chest, the heart of it showing through.
  b.part('body', sph(0.11, 8, 6), P.glow, { p: [0, -0.02, 0.74], glow: true, outline: false })
  for (let k = 0; k < 5; k++) {
    const a = -1.1 + k * 0.55
    b.part('body', rod(0.014, 0.26, 4), P.glow, { p: [Math.sin(a) * 0.2, -0.04 + Math.cos(a) * 0.14, 0.7], r: [0.4, 0, a], glow: true, outline: false })
  }
  // Spines down the back, tall at the shoulders, each tipped with light.
  for (let k = 0; k < 7; k++) {
    const h = 0.36 - Math.abs(k - 2) * 0.045
    b.painted('body', gradY(spike(0.085 - Math.abs(k - 2) * 0.006, h, 5), P.skin, P.glow), { p: [0, 0.46 - Math.max(0, k - 3) * 0.05, 0.5 - k * 0.17], r: [-0.55, 0, 0] })
  }
  // ── Four legs: heavy shoulders and thighs, digitigrade hind legs, claws ──
  for (const [n, x, z] of [['legFL', -0.32, 0.36], ['legFR', 0.32, 0.36], ['legBL', -0.34, -0.34], ['legBR', 0.34, -0.34]] as const) {
    const s = x < 0 ? -1 : 1
    const front = n[3] === 'F'
    const shin = 'shin' + n.slice(3)
    const foot = 'foot' + n.slice(3)
    b.bone(n, 'body', [x, -0.2, z])
    if (front) {
      // Shoulder, forearm from the elbow, a foot that stays flat on the ground.
      b.bone(shin, n, [0, -0.2, 0.02])
      b.bone(foot, shin, [0, -0.32, 0.03])
      b.painted(n, hide(ell(0.15, 0.24, 0.17, 9, 6)), { p: [s * 0.02, -0.04, 0] })
      b.painted(shin, shade(limb(0.1, 0.08, 0.32, 8, 2), P.hide, 0.7, 1.05), {})
    } else {
      // Thigh, then a shin running back to the hock and a long foot forward from it (digitigrade).
      b.bone(shin, n, [0, -0.2, -0.05])
      b.bone(foot, shin, [0, -0.33, 0.06])
      b.painted(n, hide(ell(0.2, 0.28, 0.25, 9, 6)), { p: [s * 0.02, -0.02, 0] })
      b.painted(shin, shade(limb(0.1, 0.08, 0.24, 8, 2), P.hide, 0.7, 1.05), { r: [-0.55, 0, 0] })
      b.painted(shin, shade(limb(0.075, 0.065, 0.2, 7, 2), P.hide, 0.65, 1), { p: [0, -0.2, -0.125], r: [0.5, 0, 0] })
    }
    b.painted(foot, shade(ell(0.15, 0.07, 0.2, 8, 5), P.hide, 0.5, 0.85), { p: [0, 0.01, 0.06] })
    for (let k = -1; k <= 1; k++) b.painted(foot, gradY(spike(0.034, 0.14, 4), P.hornBase, P.horn), { p: [k * 0.075, -0.01, 0.24], r: [1.65, k * 0.25, 0], outline: false })
  }
  // ── The neck: three segments in an S, pale plates under, spines over ──
  b.painted('neck', hide(ell(0.22, 0.22, 0.25, 10, 8)), { p: [0, 0.04, 0.02], r: [0.7, 0, 0] })
  b.painted('neck2', hide(ell(0.19, 0.19, 0.22, 10, 8)), { p: [0, 0.02, 0.01], r: [0.9, 0, 0] })
  b.painted('neck2', hide(ell(0.17, 0.17, 0.2, 10, 8)), { p: [0, 0.14, 0.11], r: [0.6, 0, 0] })
  b.painted('neck', gradY(spike(0.06, 0.24, 5), P.skin, P.glow), { p: [0, 0.22, -0.08], r: [-0.85, 0, 0] })
  for (let k = 1; k < 3; k++) b.painted('neck2', gradY(spike(0.06, 0.24 - k * 0.03, 5), P.skin, P.glow), { p: [0, 0.16 + (k - 1) * 0.1, -0.09 + (k - 1) * 0.12], r: [-0.85, 0, 0] })
  // ── The head: a wedge of a skull, a long snout, brow ridges, horns that sweep back ──
  b.painted('head', hide(ell(0.26, 0.22, 0.3, 12, 9)), { p: [0, 0.1, 0] })
  b.painted('head', hide(ell(0.18, 0.13, 0.34, 12, 8)), { p: [0, 0.05, 0.34] })
  b.painted('head', hide(ell(0.14, 0.1, 0.13, 10, 6)), { p: [0, 0.06, 0.6] })
  b.part('head', ell(0.13, 0.03, 0.28, 8, 4), P.mouth, { p: [0, -0.04, 0.34], outline: false })
  b.mirror((s) => {
    b.painted('head', shade(rbox(0.15, 0.07, 0.24, 0.5, 8, 6), P.hide, 0.7, 1.2), { p: [s * 0.13, 0.22, 0.12], r: [0.2, s * 0.2, s * 0.32] })
    b.part('head', sph(0.03, 5, 4), DARK, { p: [s * 0.06, 0.12, 0.7], outline: false })
    // The great horns: three segments curling back and up.
    curl(b, 'head', [[s * 0.15, 0.24, -0.06], [s * 0.22, 0.42, -0.26], [s * 0.25, 0.5, -0.5], [s * 0.22, 0.46, -0.7]], 0.085, 0.012, P.hornBase, P.horn)
    // A lesser horn below each.
    curl(b, 'head', [[s * 0.22, 0.1, -0.08], [s * 0.34, 0.14, -0.26], [s * 0.38, 0.12, -0.4]], 0.05, 0.01, P.hornBase, P.horn)
    // A frill of spines at the cheek.
    for (let k = 0; k < 3; k++) b.part('head', spike(0.04, 0.2 - k * 0.03, 4), P.skin, { p: [s * 0.24, 0.0 - k * 0.06, -0.02 - k * 0.04], r: [0.4, 0, s * (1.6 + k * 0.25)] })
    // Teeth along the upper jaw.
    for (let k = 0; k < 4; k++) b.part('head', spike(0.018, 0.07 - (k % 2) * 0.015, 4), BONE_WHITE, { p: [s * (0.11 - k * 0.01), -0.05, 0.3 + k * 0.1], r: [Math.PI, 0, 0], outline: false })
  })
  glare(b, 'head', 0.15, 0.17, 0.22, 0.06, P.glow, { brow: tone(P.hide, 0.8), tilt: 0.42 })
  // ── The jaw: hinged, lined with teeth, dark inside ──
  b.painted('jaw', shade(ell(0.15, 0.06, 0.34, 10, 6), P.belly, 0.7, 0.95), { p: [0, -0.05, 0.28] })
  b.part('jaw', ell(0.12, 0.025, 0.28, 8, 4), P.mouth, { p: [0, -0.005, 0.28], outline: false })
  b.mirror((s) => { for (let k = 0; k < 3; k++) b.part('jaw', spike(0.016, 0.06, 4), BONE_WHITE, { p: [s * (0.1 - k * 0.012), 0.01, 0.2 + k * 0.12], outline: false }) })
  // ── The tail: long, plated under, spined, a blade of a spade at its end ──
  // Three segments, each a little into the next so a bend never opens a gap.
  b.painted('tail1', shade(rcone(0.3, 0.19, 0.62, 0.02, 10), P.hide, 0.62, 1.05), { p: [0, 0, -0.26], r: [-Math.PI / 2, 0, 0] })
  b.painted('tail2', shade(rcone(0.19, 0.11, 0.58, 0.015, 9), P.hide, 0.62, 1.05), { p: [0, 0, -0.24], r: [-Math.PI / 2, 0, 0] })
  b.painted('tail3', shade(rcone(0.11, 0.02, 0.6, 0.012, 8), P.hide, 0.62, 1.05), { p: [0, 0, -0.26], r: [-Math.PI / 2, 0, 0] })
  for (const [bone, y, z, k] of [['tail1', 0.27, -0.14, 0], ['tail1', 0.22, -0.42, 1], ['tail2', 0.17, -0.12, 2], ['tail2', 0.13, -0.36, 3], ['tail3', 0.09, -0.14, 4]] as const) {
    b.painted(bone, gradY(spike(0.065 - k * 0.008, 0.24 - k * 0.025, 5), P.skin, P.glow), { p: [0, y, z], r: [-0.6, 0, 0] })
  }
  b.painted('tail3', gradY(plate([[0, 0.1], [0.24, -0.08], [0.06, -0.2], [0, -0.42], [-0.06, -0.2], [-0.24, -0.08]], 0.035), P.skin, P.skinEdge), { p: [0, 0.03, -0.56] })
  return b.build({ height: 2.4 })
}

// ─── The Hydra ───────────────────────────────────────────────────────────────

const HYDRA = { hide: '#2f6a2a', top: '#57a13f', belly: '#cfd6a4', fin: '#7a2430', finEdge: '#c2485a', horn: '#d8cbb0', hornBase: '#5a4a3a', glow: '#b8ff5a', mouth: '#5a1420', eye: '#ffd23a', flesh: '#a32a30', bone: '#f0e4c8', char: '#241a16' }

/**
 * The Hydra (owner, 2026-12-29: "a full redesign"): a broad, wingless bulk on four pillars of legs, and round its shoulders seven
 * sockets for seven long necks (`hydraRig.ts`), each with a head of its own. The fight says which of them are there.
 */
export const buildHydra = (): Rig => {
  const P = HYDRA
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, HYDRA_BODY_Y, 0])
  b.bone('tail1', 'body', [0, 0.02, -0.62])
  b.bone('tail2', 'tail1', [0, 0, -0.52])
  b.bone('tail3', 'tail2', [0, 0, -0.46])
  const hide = (g: BufferGeometry): BufferGeometry => coat(g, P.belly, P.hide, P.top)
  // ── The body: a barrel of a chest, a hump the necks grow from, heavy haunches ──
  const chest = ell(0.56, 0.52, 0.5, 14, 9)
  const [lo, hi] = yRange(chest)
  paintBy(chest, (x, y, z) => {
    const k = (y - lo) / (hi - lo)
    if (z > 0.12 && Math.abs(x) < 0.34 && k < 0.72) return Math.abs(Math.sin(y * 17)) > 0.86 ? tone(P.belly, 0.74) : P.belly
    return k < 0.24 ? P.belly : mixHex(P.hide, P.top, clamp01((k - 0.24) / 0.76))
  })
  b.painted('body', chest, { p: [0, 0.02, 0.24] })
  b.painted('body', hide(ell(0.42, 0.3, 0.36, 11, 7)), { p: [0, 0.18, 0.28] })
  b.painted('body', hide(ell(0.5, 0.44, 0.52, 12, 8)), { p: [0, -0.02, -0.3] })
  b.part('body', sph(0.1, 8, 6), P.glow, { p: [0, -0.02, 0.71], glow: true, outline: false })
  for (let k = 0; k < 5; k++) b.painted('body', gradY(spike(0.07 - k * 0.004, 0.24 - k * 0.02, 5), P.fin, P.finEdge), { p: [0, 0.46 - Math.max(0, k - 1) * 0.035, -0.02 - k * 0.16], r: [-0.6, 0, 0] })
  // ── Four pillars: broad, bowed outward, clawed ──
  for (const [n, x, z] of [['legFL', -0.43, 0.34], ['legFR', 0.43, 0.34], ['legBL', -0.43, -0.4], ['legBR', 0.43, -0.4]] as const) {
    const s = x < 0 ? -1 : 1, front = n[3] === 'F', shin = 'shin' + n.slice(3), foot = 'foot' + n.slice(3)
    b.bone(n, 'body', [x, -0.2, z])
    b.bone(shin, n, [s * 0.02, -0.2, front ? 0.02 : -0.05])
    b.bone(foot, shin, [0, front ? -0.32 : -0.33, front ? 0.03 : 0.06])
    b.painted(n, hide(ell(front ? 0.2 : 0.24, front ? 0.28 : 0.31, front ? 0.22 : 0.28, 9, 6)), { p: [s * 0.03, -0.03, 0] })
    b.painted(shin, shade(limb(0.135, 0.11, front ? 0.32 : 0.33, 8, 2), P.hide, 0.7, 1.08), front ? {} : { r: [-0.12, 0, 0] })
    b.painted(foot, shade(ell(0.17, 0.08, 0.21, 8, 5), P.hide, 0.5, 0.9), { p: [0, 0.01, 0.06] })
    for (let k = -1; k <= 1; k++) b.painted(foot, gradY(spike(0.038, 0.14, 4), P.hornBase, P.horn), { p: [k * 0.085, -0.01, 0.25], r: [1.65, k * 0.25, 0], outline: false })
  }
  // ── The tail, thick at the root ──
  b.painted('tail1', shade(rcone(0.36, 0.22, 0.64, 0.02, 9), P.hide, 0.8, 1.35), { p: [0, 0, -0.26], r: [-Math.PI / 2, 0, 0] })
  b.painted('tail2', shade(rcone(0.22, 0.125, 0.58, 0.015, 8), P.hide, 0.8, 1.35), { p: [0, 0, -0.24], r: [-Math.PI / 2, 0, 0] })
  b.painted('tail3', shade(rcone(0.125, 0.02, 0.6, 0.012, 7), P.hide, 0.8, 1.35), { p: [0, 0, -0.26], r: [-Math.PI / 2, 0, 0] })
  for (const [bone, y, z, k] of [['tail1', 0.31, -0.14, 0], ['tail1', 0.26, -0.42, 1], ['tail2', 0.19, -0.14, 2], ['tail2', 0.15, -0.36, 3]] as const) b.painted(bone, gradY(spike(0.06 - k * 0.007, 0.2 - k * 0.02, 5), P.fin, P.finEdge), { p: [0, y, z], r: [-0.6, 0, 0] })
  b.painted('tail3', gradY(plate([[0, 0.1], [0.17, -0.1], [0, -0.42], [-0.17, -0.1]], 0.035), P.fin, P.finEdge), { p: [0, 0.03, -0.56] })
  // ── Seven necks, each the same ──
  for (let k = 0; k < NECKS.length; k++) hydraNeck(b, k)
  return b.build({ height: 2.6 })
}

const hydraNeck = (b: RigBuilder, k: number): void => {
  const P = HYDRA, n = (x: HeadBone): string => ofNeck(x, k), slot = NECKS[k]!
  const e = new Euler().setFromQuaternion(SOCKET_Q[k]!)
  b.bone(n('socket'), 'body', [...slot.p], [e.x, e.y, e.z])
  b.bone(n('cut'), n('socket'), [0, 0, 0])
  b.bone(n('sear'), n('socket'), [0, 0, 0])
  b.bone(n('neck'), n('socket'), [0, 0, 0])
  b.bone(n('neck2'), n('neck'), [0, LINK, 0])
  b.bone(n('neck3'), n('neck2'), [0, LINK, 0])
  b.bone(n('neck4'), n('neck3'), [0, LINK, 0])
  b.bone(n('head'), n('neck4'), [0, LINK, 0])
  b.bone(n('jaw'), n('head'), [0, -0.04, 0.1])
  // The neck: one skin from the shoulders to the skull, pale plates in front (`shareNecks` gives it its joints).
  const neck = lathe([[0.31, -0.1], [0.25, 0.04], [0.215, 0.18], [0.195, 0.36], [0.18, 0.54], [0.168, 0.74], [0.16, 0.95], [0.12, 1.2]], 7)
  b.painted(n('neck'), paintBy(neck, (x, y, z) => z > Math.abs(x) * 0.9 ? tone(P.belly, Math.abs(Math.sin(y * 19)) > 0.8 ? 0.76 : 1) : mixHex(P.hide, P.top, clamp01(0.3 - z * 3.4))))
  for (let i = 0; i < 4; i++) b.painted(n(HEAD_BONES[1 + i]!), gradY(spike(0.05, 0.19 - i * 0.012, 3), P.fin, P.finEdge), { p: [0, 0.17, -0.225 + i * 0.013], r: [-1.05, 0, 0] })
  // The skull, a broad blunt snout, horns that curl back, a frill at the cheek.
  const h = n('head'), hide = (g: BufferGeometry): BufferGeometry => coat(g, P.belly, P.hide, P.top)
  b.painted(h, hide(ell(0.21, 0.17, 0.245, 8, 5)), { p: [0, 0.08, 0.07] })
  b.painted(h, hide(rbox(0.28, 0.175, 0.42, 0.5, 8, 5)), { p: [0, 0.04, 0.33] })
  b.part(h, ell(0.11, 0.025, 0.23, 6, 3), P.mouth, { p: [0, -0.04, 0.31], outline: false })
  b.mirror((s) => {
    b.painted(h, shade(rbox(0.12, 0.06, 0.2, 0.5, 5, 4), P.hide, 0.75, 1.2), { p: [s * 0.11, 0.185, 0.18], r: [0.2, s * 0.2, s * 0.3] })
    b.part(h, lens(0.066, 0.048, 0.028, 5, 4), DARK, { p: [s * 0.12, 0.135, 0.25], r: [0, s * 0.3, -s * 0.42], outline: false })
    b.part(h, lens(0.052, 0.032, 0.024, 5, 4), P.eye, { p: [s * 0.122, 0.132, 0.258], r: [0, s * 0.3, -s * 0.42], glow: true, outline: false })
    // (One horn, curled back as it grows.)
    const horn = lathe([[0.062, -0.04], [0.054, 0.14], [0.038, 0.3], [0.02, 0.44], [0, 0.54]], 5), hp = horn.attributes.position!
    for (let i = 0; i < hp.count; i++) { const y = Math.max(0, hp.getY(i)); hp.setXYZ(i, hp.getX(i) + s * (0.34 * y - 0.5 * y * y), hp.getY(i) - 0.7 * y * y, hp.getZ(i) - 0.25 * y - 1.25 * y * y) }
    horn.computeVertexNormals()
    b.painted(h, gradY(horn, P.hornBase, P.horn), { p: [s * 0.1, 0.2, -0.02] })
    b.painted(h, gradY(lathe([[0, -0.012], [0.19, 0], [0, 0.012]], 5), P.fin, P.finEdge), { p: [s * 0.2, 0.06, -0.06], r: [Math.PI / 2 - 0.2, s * 0.5, 0] })
    for (let i = 0; i < 3; i++) b.part(h, lathe([[0.02, -0.035], [0, 0.04]], 3), BONE_WHITE, { p: [s * (0.105 - i * 0.008), -0.05, 0.26 + i * 0.1], r: [Math.PI, 0, 0], outline: false })
  })
  b.painted(n('jaw'), shade(ell(0.12, 0.05, 0.25, 7, 4), P.belly, 0.72, 0.98), { p: [0, -0.04, 0.18] })
  // What is left when it is cut: a stub of it, and on that raw flesh and a bone, or, burnt shut, a black crust with a last glow in it.
  b.painted(n('socket'), shade(rcone(0.236, 0.196, 0.22, 0.004, 6), P.hide, 0.8, 1.1), { p: [0, 0.01, 0], outline: false })
  b.painted(n('cut'), gradY(ell(0.215, 0.075, 0.215, 6, 3), tone(P.flesh, 0.6), P.flesh), { p: [0, 0.125, 0] })
  b.part(n('cut'), sph(0.065, 5, 3), P.bone, { p: [0, 0.185, 0], outline: false })
  b.painted(n('sear'), gradY(ell(0.225, 0.07, 0.225, 7, 3), P.char, tone(P.char, 1.7)), { p: [0, 0.12, 0] })
  b.part(n('sear'), lathe([[0.075, 0], [0.11, 0.012], [0.145, 0]], 6), '#ff6a1c', { p: [0, 0.172, 0], glow: true, outline: false })
}

// ─── Aether-Tech turrets ─────────────────────────────────────────────────────

export const buildTurret = (variant: 'gatling' | 'rocket'): Rig => {
  const shell = variant === 'gatling' ? '#4a8fb8' : '#c9783a'
  const metal = '#b9c4d6'
  const glowHex = variant === 'gatling' ? '#4ff0c8' : '#ffb04a'
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.36, 0])
  b.bone('head', 'body', [0, 0.26, 0])
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2
    b.painted('root', shade(cap(0.05, 0.36, 6, 2), metal), { p: [Math.sin(a) * 0.22, 0.2, Math.cos(a) * 0.22], r: [Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6] })
  }
  b.painted('body', shade(rcyl(0.2, 0.2, 0.06, 12, 2), shell), {})
  b.painted('head', shade(rbox(0.42, 0.34, 0.44, 0.5, 12, 8), shell, 0.7, 1.15), { p: [0, 0.12, 0] })
  b.part('head', sph(0.085, 8, 6), glowHex, { p: [0, 0.2, 0.2], glow: true, outline: false })
  if (variant === 'gatling') {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2
      b.part('head', rcyl(0.04, 0.46, 0.012, 8, 2), metal, { p: [Math.cos(a) * 0.07, 0.08 + Math.sin(a) * 0.07, 0.42], r: [Math.PI / 2, 0, 0] })
    }
  } else {
    b.mirror((s) => {
      b.part('head', rcyl(0.09, 0.4, 0.03, 10, 2), metal, { p: [s * 0.14, 0.1, 0.32], r: [Math.PI / 2, 0, 0] })
      b.part('head', sph(0.07, 8, 6), '#ff5a3a', { p: [s * 0.14, 0.1, 0.52] })
    })
  }
  return b.build({ height: 1.1 })
}

/**
 * The mule (#300; owner, 2026-12-26): one animal for the escort's cart, the robbed caravan and the trader's wagon, a rig of its own that
 * walks in their shafts (`RigView.mule`). Facing +Z, its feet on the ground under the origin. Bones: `body`, `head` (it nods, grazes, looks up), `tail`,
 * four legs. `hat`: the robbed caravan's (#254), a bandit's hat left on it.
 */
export const buildMule = (hat = false): Rig => {
  const coat = '#7a5e46', strap = '#5a3e28', dark = '#3e2c1e', pale = '#d8c4a6'
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.8, 0])
  b.bone('head', 'body', [0, 0.22, 0.48])
  b.bone('tail', 'body', [0, 0.12, -0.46])
  // A round barrel of a body, a long head with tall ears, a bristly mane.
  b.painted('body', shade(ell(0.3, 0.27, 0.52, 14, 10), coat), {})
  b.part('body', ell(0.22, 0.13, 0.36, 10, 6), pale, { p: [0, -0.15, 0] })
  b.part('body', ell(0.05, 0.12, 0.3, 6, 4), dark, { p: [0, 0.27, 0.32], r: [0.5, 0, 0] })
  b.painted('head', shade(ell(0.14, 0.17, 0.3, 12, 8), coat), { p: [0, 0.02, 0.16], r: [0.5, 0, 0] })
  b.part('head', ell(0.11, 0.09, 0.09, 10, 6), pale, { p: [0, -0.1, 0.38] })
  b.mirror((s) => {
    b.part('head', ell(0.05, 0.16, 0.03, 8, 6), coat, { p: [s * 0.08, 0.2, 0.02], r: [-0.3, 0, s * 0.3] })
    b.part('head', sph(0.025, 6, 4), DARK, { p: [s * 0.1, 0.06, 0.24] })
  })
  for (const [n, x, z] of [['legFL', -0.17, 0.3], ['legFR', 0.17, 0.3], ['legBL', -0.17, -0.3], ['legBR', 0.17, -0.3]] as const) {
    b.bone(n, 'body', [x, -0.12, z])
    b.part(n, limb(0.07, 0.05, 0.56, 8, 2), tone(coat, 0.85), {})
    b.part(n, ell(0.066, 0.058, 0.074, 7, 4), dark, { p: [0, -0.62, 0.01] })
  }
  if (hat) {
    // The hat the raiders left on it: a slouched brim and a dented crown, a red band (theirs), cocked over one ear.
    b.part('head', rcyl(0.2, 0.025, 0.01, 10, 1), '#4a3a2c', { p: [0.02, 0.2, 0.08], r: [0.15, 0, 0.18] })
    b.part('head', rcone(0.11, 0.08, 0.14, 0.03, 8), '#5a4634', { p: [0.035, 0.28, 0.08], r: [0.15, 0, 0.18] })
    b.part('head', tube(0.112, 0.105, 0.035, 8), '#b3211c', { p: [0.025, 0.235, 0.08], r: [0.15, 0, 0.18] })
  }
  // The harness: a collar (the reins run from its sides) and a pad on the back.
  b.part('body', torus(0.24, 0.04, 6, 14), strap, { p: [0, 0.06, 0.4], r: [0.25, 0, 0] })
  b.part('body', ell(0.06, 0.06, 0.2, 8, 5), strap, { p: [0, 0.21, -0.04] })
  // The tail, a tuft at its end. (It hung forward, into the belly.)
  b.part('tail', limb(0.03, 0.02, 0.34, 6, 2), coat, { p: [0, 0.02, 0.0], r: [0.3, 0, 0] })
  b.part('tail', ell(0.045, 0.1, 0.045, 7, 5), dark, { p: [0, -0.36, -0.115], r: [0.2, 0, 0] })
  return b.build({ height: 1.3 })
}

/**
 * The caravan of the road to Oakhaven (roadmap #85), and the robbed one on the first level's road (#254): a covered cart, the goods
 * stacked under its canvas. Facing +Z, about 2.6 m long with the mule (`buildMule`) in its shafts, `CART_MULE_Z` ahead of the middle,
 * which is the unit's. Bones: `wheelL` / `wheelR` (they turn).
 */
export const CART_MULE_Z = 0.55
export const buildCart = (): Rig => {
  const wood = '#9a6a3a'
  const canvas = '#d8c08a'
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('wheelL', 'root', [-0.66, 0.42, -0.62])
  b.bone('wheelR', 'root', [0.66, 0.42, -0.62])
  // The shafts from the cart to the harness.
  b.mirror((s) => { b.part('root', rod(0.035, 1.25, 6), wood, { p: [s * 0.36, 0.72, -0.05], r: [Math.PI / 2, 0, 0] }) })
  // The cart: a bed of planks with a board along each side and at each end, its goods, a canvas over hoops.
  b.part('root', rbox(1.12, 0.32, 1.25, 0.25, 10, 6), wood, { p: [0, 0.72, -0.82] })
  b.mirror((s) => {
    b.part('root', board(0.07, 0.24, 1.3), '#7a5230', { p: [s * 0.575, 0.93, -0.82] })
  })
  for (const z of [-1.455, -0.185]) b.part('root', board(1.16, 0.24, 0.07), '#7a5230', { p: [0, 0.93, z] })
  b.part('root', rbox(0.42, 0.34, 0.4, 0.3, 10, 8), '#c9a26a', { p: [-0.26, 1.02, -1.08] })
  b.part('root', rcyl(0.2, 0.42, 0.06, 12, 2), '#7a4a2a', { p: [0.24, 1.06, -0.62] })
  b.painted('root', shade(ell(0.6, 0.5, 0.7, 16, 10), canvas, 0.8, 1.08), { p: [0, 1.06, -0.9], s: [1, 0.85, 1] })
  // The hoops under the canvas show through as dark bands: it reads as a wagon's top.
  for (const z of [-1.38, -0.9, -0.42]) {
    const k = 1 - Math.pow((z + 0.9) / 0.7, 2)
    b.part('root', torus(0.6 * Math.sqrt(Math.max(0.05, k)) + 0.012, 0.035, 6, 20, Math.PI), '#6a4a2e', { p: [0, 1.06, z], s: [1, 0.85, 1] })
  }
  // Wheels: a rim, a hub.
  for (const w of ['wheelL', 'wheelR'] as const) {
    b.part(w, torus(0.36, 0.06, 8, 22), '#6a4a2e', { r: [0, Math.PI / 2, 0] })
    b.part(w, rcyl(0.1, 0.14, 0.03, 10, 2), '#3e2c1e', { r: [0, 0, Math.PI / 2] })
  }
  return b.build({ height: 1.7 })
}

/** The reins' length at rest (m): `chaseProps.ts` stretches them by the reach over this. */
export const REIN_LEN = 1

/**
 * The trader's wagon of the chase at the Whispering Woods (#260): an open wagon the hero stands in, a bench for the trader, his goods
 * stacked behind the bench, and room in its shafts for the mule (`buildMule`, `WAGON_MULE_Z` ahead). Forward is +Z.
 */
export const WAGON_MULE_Z = 1.85
export const buildWagon = (): Rig => {
  const wood = '#9a6a3a'
  const dark = '#6a4a2e'
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('wheelL', 'root', [-0.74, 0.44, -1.02])
  b.bone('wheelR', 'root', [0.74, 0.44, -1.02])
  b.bone('wheelFL', 'root', [-0.7, 0.36, 0.32])
  b.bone('wheelFR', 'root', [0.7, 0.36, 0.32])
  // The shafts from the wagon to the harness.
  b.mirror((s) => { b.part('root', rod(0.035, 1.55, 6), wood, { p: [s * 0.36, 0.74, 1.32], r: [Math.PI / 2, 0, 0] }) })
  // The reins (#261), from the collar's sides to the trader's hands: a strap of `REIN_LEN` along each bone's +Y, which
  // `chaseProps.ts` turns onto his hand and stretches to it every frame. At rest they reach back to the bench.
  b.mirror((s, t) => {
    const from = new Vector3(s * 0.25, 0.86, WAGON_MULE_Z + 0.385)
    const dir = new Vector3(s * 0.12, 1.12, 0.86).sub(from).normalize()
    const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir))
    b.bone('rein' + t, 'root', [from.x, from.y, from.z], [e.x, e.y, e.z])
    b.part('rein' + t, rbox(0.03, REIN_LEN, 0.008, 0.004, 1, 1), '#4a3222', { p: [0, REIN_LEN / 2, 0], outline: false })
  })
  // The bed: a floor of planks, low sides, a tailboard; open at the back, where he stands.
  // (Boards, `kit.ts` `board`: the floor was a diamond from above and the sides were wedges.) The floor is solid from side to
  // side; a board runs along each side, two high, on three posts; the tailboard is low, for him to step over.
  b.part('root', board(1.3, 0.14, 2.3), wood, { p: [0, 0.7, -0.4] })
  b.mirror((s) => {
    b.part('root', board(0.08, 0.17, 2.26), dark, { p: [s * 0.66, 0.85, -0.4] })
    b.part('root', board(0.08, 0.17, 2.3), '#7a5634', { p: [s * 0.675, 1.02, -0.4] })
    for (const z of [-1.45, -0.4, 0.65]) b.part('root', board(0.1, 0.42, 0.1), '#5a3e26', { p: [s * 0.7, 0.93, z] })
  })
  b.part('root', board(1.22, 0.16, 0.07), dark, { p: [0, 0.86, -1.53] })
  // The bench, its back, and the trader's goods stacked behind it.
  b.part('root', board(1.18, 0.1, 0.34), dark, { p: [0, 1.02, 0.66] })
  b.part('root', board(1.18, 0.28, 0.06), wood, { p: [0, 1.2, 0.47] })
  b.part('root', board(0.42, 0.36, 0.4), '#c9a26a', { p: [-0.3, 0.97, 0.16], r: [0, 0.12, 0] })
  b.part('root', board(0.38, 0.3, 0.36), '#b48a52', { p: [0.31, 0.94, 0.12], r: [0, -0.2, 0] })
  b.part('root', board(0.3, 0.24, 0.3), '#d8b57a', { p: [-0.26, 1.27, 0.12], r: [0, 0.4, 0] })
  b.part('root', rcyl(0.19, 0.42, 0.05, 10, 2), '#7a4a2a', { p: [0.34, 0.99, -0.32] })
  b.part('root', ell(0.24, 0.18, 0.2, 8, 5), '#d8c08a', { p: [-0.32, 0.9, -0.34] })
  b.part('root', ell(0.08, 0.06, 0.08, 6, 4), '#3e8a4a', { p: [0.36, 1.24, -0.32] })
  // Wheels: a rim, a hub, four spokes.
  for (const [w, R] of [['wheelL', 0.42], ['wheelR', 0.42], ['wheelFL', 0.34], ['wheelFR', 0.34]] as const) {
    b.part(w, torus(R, 0.055, 6, 18), dark, { r: [0, Math.PI / 2, 0] })
    b.part(w, rcyl(0.09, 0.14, 0.03, 8, 2), '#3e2c1e', { r: [0, 0, Math.PI / 2] })
    for (const a of [0, Math.PI / 2]) b.part(w, rod(0.025, R * 2 - 0.04, 4), wood, { r: [a, 0, 0] })
  }
  return b.build({ height: 1.7 })
}

/**
 * The first level's stray dog (owner, 2026-12-15: players took the wolf-built dog for a wolf): Sunford's dog (`townAnimals.ts`,
 * `animalKits('dog')` in its first coat) as a rig, so the beast's own walk and sit (`anim.ts`) move it. Round where a wolf is lean:
 * a body of three balls, a pale chest, posts for legs with round paws, a ball of a head with a square muzzle, floppy ears and a
 * pink tongue, a tail that stands up. Its bones are the beast's (`legFL`… hang from `body`). Sizes are the town dog's times
 * `PET_K`: drawn at the stray's own scale, it stands as big on screen as the dog in the square.
 */
const PET_K = 1.55
const PET_COAT = { fur: '#c8884a', belly: '#f4e4cc', ear: '#8a5428', eye: '#2a1a14', nose: '#1b1626', tongue: '#e86a7a' }
export const buildPetDog = (coat?: { top: string; bottom: string; trim: string; leather: string; iris: string }): Rig => {
  const K = PET_K
  const C = coat ? { fur: coat.top, belly: coat.trim, ear: coat.bottom, eye: coat.iris, nose: coat.leather, tongue: PET_COAT.tongue } : PET_COAT
  const b = new RigBuilder()
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.32 * K, 0])
  b.bone('head', 'body', [0, 0.21 * K, 0.27 * K])
  b.bone('tail', 'body', [0, 0.12 * K, -0.26 * K])
  // The body: three balls along it (each a little smaller toward the rump), the pale chest under the front one.
  b.part('body', sph(0.15 * K, 12, 9), C.fur, { p: [0, 0.06 * K, 0.13 * K] })
  b.part('body', sph(0.148 * K, 12, 9), C.fur, { p: [0, 0.06 * K, 0] })
  b.part('body', sph(0.144 * K, 12, 9), C.fur, { p: [0, 0.06 * K, -0.13 * K] })
  b.part('body', sph(0.1 * K, 10, 7), C.belly, { p: [0, 0.01 * K, 0.17 * K] })
  // Four posts with a round paw each.
  for (const [n, sx, sz] of [['legFL', -1, 1], ['legFR', 1, 1], ['legBL', -1, -1], ['legBR', 1, -1]] as const) {
    b.bone(n, 'body', [sx * 0.085 * K, 0, sz * 0.15 * K])
    b.part(n, rcyl(0.043 * K, 0.3 * K, 0.01, 8, 1), C.fur, { p: [0, -0.15 * K, 0] })
    b.part(n, sph(0.046 * K, 8, 6), C.belly, { p: [0, -0.3 * K, 0.012 * K], s: [1, 0.75, 1] })
  }
  // The head: a ball, the square muzzle and its nose, floppy ears down the sides, eyes, and the tongue out.
  b.part('head', sph(0.12 * K, 12, 9), C.fur)
  b.part('head', rbox(0.11 * K, 0.07 * K, 0.15 * K, 0.35, 6, 4), C.belly, { p: [0, -0.035 * K, 0.125 * K] })
  b.part('head', sph(0.03 * K, 8, 6), C.nose, { p: [0, -0.008 * K, 0.205 * K] })
  b.mirror((s) => {
    b.part('head', ell(0.028 * K, 0.09 * K, 0.06 * K, 8, 6), C.ear, { p: [s * 0.125 * K, -0.03 * K, -0.005 * K], r: [0, 0, s * 0.25] })
    b.part('head', sph(0.021 * K, 8, 6), C.eye, { p: [s * 0.045 * K, 0.035 * K, 0.105 * K], outline: false })
  })
  b.part('head', rbox(0.044 * K, 0.012 * K, 0.04 * K, 0.4, 4, 3), C.tongue, { p: [0, -0.084 * K, 0.165 * K], r: [0.25, 0, 0], outline: false })
  // The tail, up and back.
  b.part('tail', rcone(0.05 * K, 0.03 * K, 0.27 * K, 0.01, 8), C.fur, { p: [0, 0.09 * K, -0.1 * K], r: [-0.84, 0, 0] })
  return b.build({ height: (0.32 + 0.21 + 0.12) * K })
}

/**
 * Every creature rig the game can build, by a short name: what the tests
 * (coplanar faces, triangle budgets) and the benches walk, so a variant added
 * here is checked without anyone adding it to a list.
 */
export const CREATURE_BUILDS: Record<string, () => Rig> = {
  wolf: () => buildBeast('wolf'),
  petDog: () => buildPetDog(),
  rat: buildRat,
  stalker: () => buildBeast('stalker'),
  howler: () => buildBeast('howler'),
  hellhound: () => buildBeast('hellhound'),
  frostHound: () => buildBeast('frostHound'),
  acolyte: () => buildBeast('acolyte'),
  chimera: () => buildBeast('chimera'),
  centaur: () => buildBeast('centaur'),
  sphinx: () => buildBeast('sphinx'),
  spiritWolf: () => buildBeast('spiritWolf'),
  spiritBear: () => buildBeast('spiritBear'),
  brownBear: () => buildBeast('brownBear'),
  bearCub: () => buildBeast('bearCub'),
  boar: buildBoar,
  cart: () => buildCart(),
  mule: () => buildMule(),
  raidersMule: () => buildMule(true),
  traderWagon: buildWagon,
  spider: () => buildSpider('spider'),
  brood: () => buildSpider('brood'),
  mother: () => buildSpider('mother'),
  treant: () => buildTreant('treant'),
  elder: () => buildTreant('elder'),
  thorn: () => buildTreant('thorn'),
  blight: () => buildTreant('blight'),
  golem: () => buildGolem('iron'),
  colossus: () => buildGolem('colossus'),
  cinder: () => buildGolem('cinder'),
  gargoyle: () => buildGolem('gargoyle'),
  cyclops: () => buildGolem('cyclops'),
  fire: () => buildElemental('fire'),
  emberLord: () => buildElemental('emberLord'),
  void: () => buildElemental('void'),
  essence: () => buildElemental('essence'),
  naga: () => buildNaga('naga'),
  oracle: () => buildNaga('oracle'),
  serpent: () => buildNaga('serpent'),
  seaDemon: () => buildNaga('seaDemon'),
  hydraSpawn: () => buildSnake('hydraSpawn'),
  viper: () => buildSnake('viper'),
  leviathan: () => buildNaga('leviathan'),
  wyvern: () => buildWyvern('wyvern'),
  matriarch: () => buildWyvern('matriarch'),
  spiritHawk: () => buildWyvern('spiritHawk'),
  harpy: () => buildHarpy(),
  hatchling: () => buildWyvern('hatchling'),
  dragon: () => buildDragon('void'),
  drake: () => buildDragon('drake'),
  ally: () => buildDragon('ally'),
  hydra: () => buildHydra(),
  elderDragon: () => buildDragon('elder'),
  gatling: () => buildTurret('gatling'),
  rocket: () => buildTurret('rocket')
}

/**
 * The mimic (roadmap #225): the game's own treasure chest (`gfx/chest.ts`), part for part, with a monster shut inside (owner,
 * 2026-12-24: nobody may tell it from a real one). Facing +Z, about a metre wide. Bones: `body` (the box, it hops and squashes),
 * `lid` (hinged where the chest's is: it snaps open and shut like a jaw; thrown off when the mimic dies), `tongue` (drawn in to
 * nothing while the lid is shut). `plain`: the same rig without the monster, a real chest (the 3D lab's).
 */
export const buildMimic = (tier = 'iron', plain = false): Rig => {
  const kind: ChestTier = tier === 'wood' || tier === 'gold' ? tier : 'iron'
  const b = new RigBuilder()
  const at = { base: [0, 0.1, 0], lid: CHEST_HINGE, tongue: TONGUE_ROOT } as const
  b.bone('root', null, [0, 0, 0])
  b.bone('body', 'root', [0, 0.1, 0])
  b.bone('lid', 'body', [0, CHEST_HINGE[1] - 0.1, CHEST_HINGE[2]])
  b.bone('tongue', 'body', [0, TONGUE_ROOT[1] - 0.1, TONGUE_ROOT[2]])
  // The monster hangs on bones of its own: the sculpted chest is the sculpted mimic without them (`sculpt/partGeo.ts`).
  b.bone('maw', 'body', [0, 0, 0])
  b.bone('fangs', 'lid', [0, 0, 0])
  for (const q of [...chestParts(kind), ...(plain ? [] : mawParts())]) {
    const o = at[q.on]
    const on = q.on === 'tongue' ? 'tongue' : q.on === 'lid' ? (q.maw ? 'fangs' : 'lid') : q.maw ? 'maw' : 'body'
    b.painted(on, q.solid, { p: [-o[0], -o[1], -o[2]], glow: !!q.glow, outline: !q.bare, hull: q.hull })
  }
  return b.build({ height: 0.95 })
}
