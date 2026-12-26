import { BufferAttribute, CanvasTexture, LinearFilter, LinearMipmapLinearFilter, PlaneGeometry, type Texture } from 'three'

/**
 * ─── The elder drake's shadow (owner, 2026-12-25) ────────────────────────────
 *
 * "The dragon silhouette in the tutorial level is too rough, too edgy, make it look like a more realistic elder western dragon." It was
 * three flat polygons of straight lines. Now it is one drawing in curves, seen from above in a glide: a horned head on a long neck, a deep
 * chest, bat's wings on an arm with a thumb claw and four fingers, the skin between them torn with age, the hind legs tucked back, a
 * barbed tail with a spade. Like a real shadow its edge is soft, and the skin of the wings lets a little light through.
 *
 * It lies on a sheet of `COLS × ROWS` cells which `bendDrake` bends: the wings beat on two joints, the tail whips, the legs kick, the
 * neck looks about. One texture, one draw, and nothing overlaps, so no part is darker than another by accident.
 *
 * Drawn in hundredths of a shape unit, the nose up (−y); only the right half is written, the left is its mirror.
 */
const HALF = 5.7
const COLS = 40
const ROWS = 40
/** The drawing's middle lies this far behind the shoulders (units): the tail is longer than the neck. */
const BACK = 0.95
/** The wing's root, from the middle (units): inside it nothing beats. */
const ROOT = 0.62

type Ctx = CanvasRenderingContext2D
type P = readonly [number, number]

const BODY = 'M0,-464 C6,-463 11,-456 13,-446 C15,-436 13,-428 16,-418 C20,-406 33,-398 35,-383 C36,-370 25,-360 21,-346 C15,-316 15,-282 20,-248 '
  + 'C25,-212 40,-190 58,-164 C76,-138 80,-100 75,-60 C69,-14 48,28 46,70 C45,100 54,126 46,158 C36,200 29,242 24,292 C19,352 13,424 8,488 C6,504 5,518 5,530 L0,530 Z'
/** Swept back over the neck: the great horn, a lesser one, the frill's spikes at the jaw. */
const HORNS = [
  'M10,-402 C34,-396 54,-372 65,-338 C73,-310 74,-282 65,-250 C61,-284 46,-322 12,-358 Z',
  'M29,-389 C48,-392 72,-382 91,-358 C73,-366 52,-370 30,-366 Z',
  'M25,-372 C38,-364 49,-350 53,-330 C43,-341 32,-348 20,-350 Z'
]
const SPADE = 'M0,500 C6,518 14,534 46,546 C54,549 55,556 47,562 C30,574 12,598 0,640 Z'
/** The barbs along the tail, smaller toward its end: where, and how long. */
const BARBS: readonly P[] = [[236, 25], [288, 23], [340, 20], [390, 17], [438, 14]]

/** The wing's skin: over the arm to the wrist, along the first finger to the tip, back in scallops from finger to finger, into the flank. */
const SKIN = 'M50,-172 C104,-150 190,-160 292,-206 C398,-212 494,-150 556,-26 C512,-34 470,14 478,122 C446,84 384,116 356,212 C330,152 262,146 220,232 C188,168 116,140 46,172 L40,-60 Z'
/** What the years tore out of it, from the edge and from the middle; not all of it out of both wings. */
const TEARS = [
  'M508,38 C496,30 480,8 468,-22 C470,14 482,46 500,62 Z',
  'M434,122 C424,100 414,62 416,22 C402,62 398,104 408,142 Z',
  'M312,176 C304,146 296,122 300,88 C282,122 276,152 284,182 Z',
  'M160,176 C152,152 150,126 160,98 C136,124 126,150 132,176 Z',
  'M262,86 C264,68 272,56 280,52 C284,70 280,92 270,106 C264,102 262,96 262,86 Z'
]
const SHOULDER: P = [56, -122], ELBOW: P = [168, -74], WRIST: P = [296, -200]
/** Wrist to tip, each with the point its curve bends by. */
const FINGERS: ReadonlyArray<readonly [P, P]> = [[[436, -178], [556, -26]], [[414, -90], [478, 122]], [[346, -30], [356, 212]], [[262, 10], [220, 232]]]

/** A limb along a bent line, thick at its root and thin at its end. */
const limb = (c: Ctx, a: P, b: P, e: P, w0: number, w1: number): void => {
  const n = 18, left: P[] = [], right: P[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t
    const x = u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], y = u * u * a[1] + 2 * u * t * b[1] + t * t * e[1]
    const dx = u * (b[0] - a[0]) + t * (e[0] - b[0]), dy = u * (b[1] - a[1]) + t * (e[1] - b[1]), l = Math.hypot(dx, dy) || 1
    const w = (w0 + (w1 - w0) * t) / 2
    left.push([x - dy / l * w, y + dx / l * w]); right.push([x + dy / l * w, y - dx / l * w])
  }
  c.beginPath()
  for (const [x, y] of [...left, ...right.reverse()]) c.lineTo(x, y)
  c.closePath()
  c.fill()
  c.beginPath(); c.arc(a[0], a[1], w0 / 2, 0, 7); c.fill()
}

const side = (c: Ctx, right: boolean): void => {
  // The wing: its skin with the tears cut out, then the bones over it.
  c.globalAlpha = 0.76
  c.fill(new Path2D(SKIN))
  c.globalAlpha = 1
  c.globalCompositeOperation = 'destination-out'
  TEARS.forEach((t, i) => { if (right ? i !== 3 : i !== 0 && i !== 4) c.fill(new Path2D(t)) })
  c.globalCompositeOperation = 'source-over'
  for (const [by, tip] of FINGERS) limb(c, WRIST, by, tip, 15, 3)
  limb(c, SHOULDER, [118, -112], ELBOW, 52, 28)
  limb(c, ELBOW, [228, -118], WRIST, 28, 18)
  limb(c, [294, -206], [312, -232], [336, -246], 15, 1)
  // The hind leg trailing, its claws spread.
  limb(c, [34, 112], [104, 136], [100, 212], 54, 22)
  limb(c, [100, 210], [92, 244], [104, 272], 22, 14)
  for (const [bx, by, x, y] of [[92, 288, 82, 312], [106, 296, 106, 324], [122, 288, 132, 310]] as const) limb(c, [104, 268], [bx, by], [x, y], 12, 1)
  for (const h of HORNS) c.fill(new Path2D(h))
  for (const [y, long] of BARBS) { const w = 31 - y * 0.05; c.beginPath(); c.moveTo(w - 8, y - 12); c.quadraticCurveTo(w + long * 0.7, y, w + long, y + long * 1.3); c.quadraticCurveTo(w + long * 0.4, y + 14, w - 9, y + 14); c.fill() }
  c.fill(new Path2D(BODY))
  c.fill(new Path2D(SPADE))
}

/** The silhouette, white on nothing, its edge as soft as the shadow of a thing high up. */
export const paintDrake = (size: number): HTMLCanvasElement => {
  const make = (s: number): [HTMLCanvasElement, Ctx] => { const k = document.createElement('canvas'); k.width = k.height = s; return [k, k.getContext('2d')!] }
  const [sharp, c] = make(size)
  const k = size / (HALF * 200)
  c.fillStyle = '#fff'
  // Each half on its own sheet: a tear cut in one wing must not cut the other's bones.
  for (const s of [1, -1]) {
    const [half, h] = make(size)
    h.fillStyle = '#fff'
    h.setTransform(k * s, 0, 0, k, size / 2, size / 2 - BACK * 100 * k)
    side(h, s === 1)
    // (No seam down the middle: each half's body reaches a hair over it.)
    h.fillRect(-1.5, -440, 3, 960)
    c.globalCompositeOperation = 'lighten'
    c.drawImage(half, 0, 0)
  }
  // Soft without `filter` (Safari has none): shifted copies laid over each other, each at its share.
  const [soft, o] = make(size)
  const R = size * 0.003, ring: P[] = [[0, 0]]
  for (const [r, n] of [[0.5, 6], [1, 10]] as const) for (let i = 0; i < n; i++) ring.push([Math.cos(i / n * 6.2832) * r * R, Math.sin(i / n * 6.2832) * r * R])
  o.globalCompositeOperation = 'lighter'
  o.globalAlpha = 1 / ring.length
  for (const [x, y] of ring) o.drawImage(sharp, x, y)
  return soft
}

/** Its texture; null where there is nothing to draw with (a test without a page). */
export const drakeTexture = (size: number): Texture | null => {
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return null
  const t = new CanvasTexture(paintDrake(size))
  t.minFilter = LinearMipmapLinearFilter
  t.magFilter = LinearFilter
  t.anisotropy = 4
  return t
}

/** The sheet it lies on: flat on the ground, the nose toward +z, the shoulders at the origin. */
export const drakeSheet = (): PlaneGeometry => {
  const g = new PlaneGeometry(HALF * 2, HALF * 2, COLS, ROWS).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0, -BACK)
  // Turning the plane leaves rounding dust in the heights: it lies flat.
  const p = g.attributes.position!
  for (let i = 0; i < p.count; i++) p.setY(i, 0)
  g.setAttribute('rest', p.clone())
  return g
}

/** How the drake holds itself at a moment, all of it in shape units and radians. */
export interface DrakePose {
  /** The arm and the hand of the wings, from the shoulder: 0 spread, up to about 1.15 raised, down to about −0.75 pressed under it. */
  arm: number; hand: number
  /** Leaning into its path, −1…1: the lower wing is seen wider. */
  bank: number
  /** Seconds, for the waves that never stop. */
  t: number
}

/** The wrist, where the wing's hand begins (units from the middle). */
const WRIST_X = 2.96
/** The light falls a little from the front: what is raised throws its shadow further back. */
const LIGHT = 0.42
/** Where a hind leg hangs out behind the wing (the drawing's leg, units on the sheet: z behind the shoulders). */
const LEG_Z = -1.25

/**
 * The sheet at a moment (roadmap #288: "right now it is a grey image moved over the ground"). A wing is an arm and a hand on two joints:
 * raised or pressed down, each is seen shorter by its own angle, and thrown back by its own height, so a beat closes and opens the whole
 * outline. The tail is a whip whose wave grows to its end, the hind legs kick by turns, the neck reaches and looks about.
 */
export const bendDrake = (g: PlaneGeometry, { arm, hand, bank, t }: DrakePose): void => {
  const at = g.attributes.position as BufferAttribute, p = at.array as Float32Array, r = (g.attributes.rest as BufferAttribute).array
  // Pressed down, the body is lifted by its wings: a little larger on the ground, and the chest ahead of the hips.
  const lift = 1 - 0.035 * arm
  // It runs every frame, on weak phones too: each angle is worked out once per side or per row, not per point.
  for (let s = 0; s < 3; s++) {
    const side = s - 1, A = arm + bank * side * 0.28, B = hand + bank * side * 0.34, leg = t * 3.4 + (side > 0 ? 0 : 2.2)
    CA[s] = Math.cos(A); SA[s] = Math.sin(A); CB[s] = Math.cos(B); SB[s] = Math.sin(B)
    FOLD[s] = Math.max(0, B) * 0.22
    KICK[s] = 0.34 * Math.sin(leg) - 0.26 * Math.min(0, arm)
    SPLAY[s] = side * 0.16 * Math.cos(leg)
  }
  const slow = Math.sin(t * 1.4) * 0.018, look = Math.sin(t * 1.7 + 1) * 0.13 + Math.sin(t * 0.9) * 0.08, reach = 0.09 * Math.sin(t * 2.3) - 0.05 * arm
  let row = NaN, tail = 0, neck = 0, whip = 0, rear = 0
  for (let i = 0; i < p.length; i += 3) {
    const x = r[i]!, z = r[i + 2]!, side = Math.sign(x), ax = Math.abs(x), s = side + 1
    if (z !== row) {
      row = z
      tail = Math.max(0, -1.5 - z)
      neck = Math.max(0, z - 1.5)
      whip = tail > 0 ? Math.sin(t * 3.1 - tail * 0.95) * tail * 0.2 + slow * tail * tail : 0
      // (Behind the wings there is only the tail: its rows move as one, or the sheet would fold beside it.)
      rear = Math.min(1, Math.max(0, tail - 0.9) / 1.2)
    }
    const inner = Math.min(Math.max(0, ax - ROOT), WRIST_X - ROOT), outer = Math.max(0, ax - WRIST_X)
    const X = Math.min(ax, ROOT) + inner * CA[s]! + outer * CB[s]!
    const high = inner * SA[s]! + outer * SB[s]!
    // The middle, by how far a point is from the spine.
    const mid = Math.max(0, 1 - ax / 1.5)
    // Raised it folds back a little as well; pressed down it reaches forward.
    let Z = z - Math.max(0, high) * LIGHT - high * 0.1 - outer * FOLD[s]! + reach * neck * mid
    let off = whip * (mid + (1 - mid) * rear) + look * neck * mid
    // The legs trail and kick, one after the other, pulled up as the wings come down.
    if (ax > 0.4 && ax < 1.75 && z < LEG_Z && z > -4) {
      const w = Math.sin(Math.PI * (ax - 0.4) / 1.35) * Math.min(1, (LEG_Z - z) / 0.9)
      Z += w * KICK[s]!
      off += w * SPLAY[s]!
    }
    p[i] = (side * X + off) * lift
    p[i + 2] = Z * lift
  }
  at.needsUpdate = true
}
/** Per side (left, middle, right): the wing's two joints and the leg, filled by `bendDrake`. */
const CA = new Float64Array(3), SA = new Float64Array(3), CB = new Float64Array(3), SB = new Float64Array(3)
const FOLD = new Float64Array(3), KICK = new Float64Array(3), SPLAY = new Float64Array(3)

/** A wingbeat (s): slow for a body this size, and quicker down than up. */
export const FLAP_S = 1.5
/** Its beats and its glides: this many beats, then as long as one of them on spread wings, never quite still. */
const BEATS = 3
/** The arm's angle `t` seconds into a flight. */
const armAt = (t: number): number => {
  const ph = (Math.max(0, t) / FLAP_S) % (BEATS + 1)
  const glide = 0.16 + 0.1 * Math.sin(t * 2.1)
  if (ph >= BEATS) return glide
  const k = ph % 1
  // Up in 58 % of the beat, down in the rest.
  const wave = k < 0.58 ? -Math.cos(Math.PI * k / 0.58) : Math.cos(Math.PI * (k - 0.58) / 0.42)
  // Into the first beat and out of the last from the glide.
  const e = Math.min(1, Math.min(ph, BEATS - ph) / 0.3), w = e * e * (3 - 2 * e)
  return glide + (0.2 + 0.93 * wave - glide) * w
}
/** The pose of a drake `t` seconds into its glide: the hand comes after the arm. */
export const drakePose = (t: number, bank = 0): DrakePose => ({ arm: armAt(t), hand: armAt(t - 0.2) * 1.12, bank, t })
